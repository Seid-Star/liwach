import { and, eq } from "drizzle-orm";
import { db } from "../../database/db.js";
import { blocks } from "../../database/schema/trust.js";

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