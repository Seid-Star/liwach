import { and, asc, count, desc, eq, inArray, or, sql } from "drizzle-orm";
import { db, schema as s } from "../../database/db.js";
import { AppError } from "../../utils/errors.js";
import { pageMeta, paginate } from "../../utils/paginate.js";
import { getItem } from "../items/items.service.js";
import { checkNewSwap } from "./swaps.rules.js";
import type { CreateSwapBody, ListSwapsQuery } from "./swaps.schema.js";

type SwapRow = typeof s.swapRequests.$inferSelect;

async function toSwap(row: SwapRow) {
  const { offeredItemId, requestedItemId, updatedAt, ...swap } = row;
  const [offeredItem, requestedItem] = await Promise.all([
    getItem(offeredItemId),
    getItem(requestedItemId),
  ]);
  return { ...swap, offeredItem, requestedItem };
}

export async function listSwaps(userId: string, query: ListSwapsQuery) {
  const { page, limit, offset } = paginate(query);
  const sent = eq(s.swapRequests.requesterId, userId);
  const received = eq(s.swapRequests.recipientId, userId);
  const box =
    query.box === "sent" ? sent : query.box === "received" ? received : or(sent, received);
  const where = and(
    box,
    query.status ? eq(s.swapRequests.status, query.status) : undefined,
  );

  const rows = await db
    .select()
    .from(s.swapRequests)
    .where(where)
    .orderBy(desc(s.swapRequests.createdAt), desc(s.swapRequests.id))
    .limit(limit)
    .offset(offset);
  const [{ total } = { total: 0 }] = await db
    .select({ total: count() })
    .from(s.swapRequests)
    .where(where);

  return { rows: await Promise.all(rows.map(toSwap)), meta: pageMeta(page, limit, total) };
}

export async function getSwap(userId: string, swapId: string) {
  const [row] = await db
    .select()
    .from(s.swapRequests)
    .where(eq(s.swapRequests.id, swapId));
  // Outsiders get the same 404 as a missing swap.
  if (!row || (row.requesterId !== userId && row.recipientId !== userId)) {
    throw new AppError(404, "NOT_FOUND", "Swap not found");
  }
  const history = await db
    .select()
    .from(s.swapRequestEvents)
    .where(eq(s.swapRequestEvents.swapId, swapId))
    .orderBy(asc(s.swapRequestEvents.createdAt));

  return { ...(await toSwap(row)), history };
}

export async function createSwap(userId: string, body: CreateSwapBody) {
  const [me] = await db
    .select({ status: s.users.status })
    .from(s.users)
    .where(eq(s.users.id, userId));
  const { requested } = checkNewSwap({
    requesterId: userId,
    requesterStatus: me?.status,
    offered: await getItem(body.offeredItemId),
    requested: await getItem(body.requestedItemId),
  });
  const recipientId = requested.owner.userId;

  // A block in either direction hides the item.
  const [block] = await db
    .select()
    .from(s.blocks)
    .where(
      or(
        and(eq(s.blocks.blockerId, userId), eq(s.blocks.blockedId, recipientId)),
        and(eq(s.blocks.blockerId, recipientId), eq(s.blocks.blockedId, userId)),
      ),
    );
  if (block) throw new AppError(404, "NOT_FOUND", "Item not found");

  const row = await db.transaction(async (tx) => {
    // Stops two identical requests from being created at the same moment.
    const key = `${userId}:${body.offeredItemId}:${body.requestedItemId}`.toLowerCase();
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${key}))`);

    const [open] = await tx
      .select({ id: s.swapRequests.id })
      .from(s.swapRequests)
      .where(
        and(
          eq(s.swapRequests.requesterId, userId),
          eq(s.swapRequests.offeredItemId, body.offeredItemId),
          eq(s.swapRequests.requestedItemId, body.requestedItemId),
          inArray(s.swapRequests.status, ["PENDING", "COUNTEROFFERED"]),
        ),
      );
    if (open) throw new AppError(409, "DUPLICATE", "You already sent this request");

    const [created] = await tx
      .insert(s.swapRequests)
      .values({
        requesterId: userId,
        recipientId,
        offeredItemId: body.offeredItemId,
        requestedItemId: body.requestedItemId,
        message: body.message,
        awaitingUserId: recipientId,
      })
      .returning();
    await tx.insert(s.swapRequestEvents).values({
      swapId: created!.id,
      actorId: userId,
      action: "CREATED",
      offeredItemId: body.offeredItemId,
      requestedItemId: body.requestedItemId,
      message: body.message,
    });
    return created!;
  });

  return toSwap(row);
}