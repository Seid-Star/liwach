import { and, count, desc, eq, lt, ne, or } from "drizzle-orm";
import { db, schema as s } from "../../database/db.js";
import { AppError } from "../../utils/errors.js";
import { pageMeta, paginate } from "../../utils/paginate.js";
import type { CreateMessageBody, ListMessagesQuery } from "./messaging.schema.js";

const toMessage = ({ body, imageKey, ...m }: typeof s.messages.$inferSelect) => ({
  ...m,
  text: body,
  imageUrl: imageKey,
});

async function requireMember(userId: string, conversationId: string) {
  const [member] = await db
    .select()
    .from(s.conversationMembers)
    .where(
      and(
        eq(s.conversationMembers.conversationId, conversationId),
        eq(s.conversationMembers.userId, userId),
      ),
    );
  if (!member) throw new AppError(404, "NOT_FOUND", "Conversation not found");
}

export async function listMessages(
  userId: string,
  conversationId: string,
  query: ListMessagesQuery,
) {
  await requireMember(userId, conversationId);
  const { limit } = paginate({ limit: query.limit });
  const inConversation = eq(s.messages.conversationId, conversationId);

  const rows = await db
    .select()
    .from(s.messages)
    .where(
      and(
        inConversation,
        query.before ? lt(s.messages.createdAt, new Date(query.before)) : undefined,
      ),
    )
    .orderBy(desc(s.messages.createdAt), desc(s.messages.id))
    .limit(limit);
  const [{ total } = { total: 0 }] = await db
    .select({ total: count() })
    .from(s.messages)
    .where(inConversation);

  // Newest page, shown oldest first.
  return { rows: rows.reverse().map(toMessage), meta: pageMeta(1, limit, total) };
}

export async function createMessage(
  userId: string,
  conversationId: string,
  input: CreateMessageBody,
  imageKey?: string,
) {
  await requireMember(userId, conversationId);
  if (!input.text && !imageKey) {
    throw new AppError(400, "VALIDATION_FAILED", "Send text or an image", {
      text: "Required without an image",
    });
  }

  const others = await db
    .select({ id: s.conversationMembers.userId })
    .from(s.conversationMembers)
    .where(
      and(
        eq(s.conversationMembers.conversationId, conversationId),
        ne(s.conversationMembers.userId, userId),
      ),
    );
  for (const other of others) {
    const [block] = await db
      .select()
      .from(s.blocks)
      .where(
        or(
          and(eq(s.blocks.blockerId, userId), eq(s.blocks.blockedId, other.id)),
          and(eq(s.blocks.blockerId, other.id), eq(s.blocks.blockedId, userId)),
        ),
      );
    if (block) throw new AppError(403, "FORBIDDEN", "You cannot message this user");
  }

  const [created] = await db
    .insert(s.messages)
    .values({
      conversationId,
      senderId: userId,
      clientId: input.clientId,
      body: input.text,
      imageKey,
    })
    .onConflictDoNothing({ target: [s.messages.senderId, s.messages.clientId] })
    .returning();
  if (created) return toMessage(created);

  // A retry with the same clientId returns the first message.
  const [existing] = await db
    .select()
    .from(s.messages)
    .where(and(eq(s.messages.senderId, userId), eq(s.messages.clientId, input.clientId)));
  if (!existing || existing.conversationId !== conversationId) {
    throw new AppError(409, "DUPLICATE", "This clientId was already used");
  }
  return toMessage(existing);
}