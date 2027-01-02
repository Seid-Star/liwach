import { and, asc, count, desc, eq, or } from "drizzle-orm";
import { db, schema as s } from "../../database/db.js";
import { AppError } from "../../utils/errors.js";
import { pageMeta, paginate } from "../../utils/paginate.js";
import { getItem } from "../items/items.service.js";
import type { ListExchangesQuery } from "./exchanges.schema.js";

type Row = {
  exchange: typeof s.exchanges.$inferSelect;
  requesterId: string;
  recipientId: string;
};

const columns = {
  exchange: s.exchanges,
  requesterId: s.swapRequests.requesterId,
  recipientId: s.swapRequests.recipientId,
};

const isParticipant = (userId: string) =>
  or(eq(s.swapRequests.requesterId, userId), eq(s.swapRequests.recipientId, userId));

async function toExchange({ exchange: e, requesterId, recipientId }: Row) {
  const links = await db
    .select()
    .from(s.exchangeItems)
    .where(eq(s.exchangeItems.exchangeId, e.id));
  const confirmations = await db
    .select()
    .from(s.exchangeConfirmations)
    .where(eq(s.exchangeConfirmations.exchangeId, e.id));

  return {
    id: e.id,
    swapId: e.swapId,
    participantIds: [requesterId, recipientId],
    items: await Promise.all(links.map((l) => getItem(l.itemId))),
    terms: {}, // the database has no terms column yet
    status: e.status,
    schedule: {
      at: e.scheduledAt,
      place: e.place,
      proposedBy: e.proposedBy,
      accepted: e.scheduleAcceptedAt !== null,
    },
    confirmedBy: confirmations.map((c) => c.userId),
    createdAt: e.createdAt,
    completedAt: e.completedAt,
  };
}

export async function listExchanges(userId: string, query: ListExchangesQuery) {
  const { page, limit, offset } = paginate(query);
  const where = and(
    isParticipant(userId),
    query.status ? eq(s.exchanges.status, query.status) : undefined,
  );
  const join = eq(s.swapRequests.id, s.exchanges.swapId);

  const rows = await db
    .select(columns)
    .from(s.exchanges)
    .innerJoin(s.swapRequests, join)
    .where(where)
    .orderBy(desc(s.exchanges.createdAt), desc(s.exchanges.id))
    .limit(limit)
    .offset(offset);
  const [{ total } = { total: 0 }] = await db
    .select({ total: count() })
    .from(s.exchanges)
    .innerJoin(s.swapRequests, join)
    .where(where);

  return { rows: await Promise.all(rows.map(toExchange)), meta: pageMeta(page, limit, total) };
}

export async function getExchange(userId: string, exchangeId: string) {
  const [row] = await db
    .select(columns)
    .from(s.exchanges)
    .innerJoin(s.swapRequests, eq(s.swapRequests.id, s.exchanges.swapId))
    .where(and(eq(s.exchanges.id, exchangeId), isParticipant(userId)));
  if (!row) throw new AppError(404, "NOT_FOUND", "Exchange not found");

  const history = await db
    .select()
    .from(s.exchangeEvents)
    .where(eq(s.exchangeEvents.exchangeId, exchangeId))
    .orderBy(asc(s.exchangeEvents.createdAt));

  return { ...(await toExchange(row)), history };
}