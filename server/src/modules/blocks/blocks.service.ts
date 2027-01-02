import { and, eq } from "drizzle-orm";
import { db } from "../../database/db.js";
import { blocks } from "../../database/schema/trust.js";
import { users, profiles } from "../../database/schema/identity.js";

// Check whether one user has blocked another.
export async function isBlocked(
  blockerId: string,
  blockedId: string,
): Promise<boolean> {
  const result = await db
    .select({ blockerId: blocks.blockerId })
    .from(blocks)
    .where(
      and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, blockedId),
      ),
    )
    .limit(1);

  return result.length > 0;
}

export async function getBlockedUsers(blockerId: string) {
  return db
    .select({
      id: users.id,
      username: users.username,
      fullName: profiles.fullName,
      avatarKey: profiles.avatarKey,
      blockedAt: blocks.createdAt,
    })
    .from(blocks)
    .innerJoin(users, eq(blocks.blockedId, users.id))
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(blocks.blockerId, blockerId));
}

// Block another user.
export async function blockUser(
  blockerId: string,
  blockedId: string,
) {
  if (blockerId === blockedId) {
    throw new Error("You cannot block yourself");
  }

  const [block] = await db
    .insert(blocks)
    .values({ blockerId, blockedId })
    .onConflictDoNothing()
    .returning();

  return block ?? null;
}

// Remove a block.
export async function unblockUser(
  blockerId: string,
  blockedId: string,
) {
  const [block] = await db
    .delete(blocks)
    .where(
      and(
        eq(blocks.blockerId, blockerId),
        eq(blocks.blockedId, blockedId),
      ),
    )
    .returning();

  return block ?? null;
}