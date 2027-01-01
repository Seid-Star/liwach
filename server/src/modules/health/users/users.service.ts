import { avg, count, eq } from "drizzle-orm";
import { db } from "../../../database/db.js";
import { profiles, users } from "../../../database/schema/identity.js";
import { reviews } from "../../../database/schema/trust.js";
import { AppError } from "../../../utils/errors.js";
import type { PrivacyInput, UpdateProfileInput } from "./users.schema.js";

type Privacy = { showCity?: boolean; showFullName?: boolean };

const load = async (userId: string) => {
  const [row] = await db
    .select({
      userId: users.id,
      username: users.username,
      status: users.status,
      email: users.email,
      fullName: profiles.fullName,
      bio: profiles.bio,
      avatarKey: profiles.avatarKey,
      city: profiles.city,
      lang: profiles.lang,
      privacy: profiles.privacy,
    })
    .from(users)
    .leftJoin(profiles, eq(profiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) throw new AppError(404, "NOT_FOUND", "Profile not found");

  const [stats] = await db
    .select({ rating: avg(reviews.rating), reviewCount: count() })
    .from(reviews)
    .where(eq(reviews.revieweeId, userId));

  return {
    row,
    rating: stats.rating ? Math.round(Number(stats.rating) * 10) / 10 : null,
    reviewCount: stats.reviewCount,
  };
};

export const getMyProfile = async (userId: string) => {
  const { row, rating, reviewCount } = await load(userId);
  return {
    userId: row.userId,
    username: row.username,
    email: row.email,
    fullName: row.fullName,
    bio: row.bio,
    avatarUrl: row.avatarKey,
    city: row.city,
    lang: row.lang ?? "en",
    privacy: (row.privacy ?? {}) as Privacy,
    rating,
    reviewCount,
  };
};

export const getPublicProfile = async (userId: string) => {
  const { row, rating, reviewCount } = await load(userId);
  if (row.status === "deactivated")
    throw new AppError(404, "NOT_FOUND", "Profile not found");
  const privacy = (row.privacy ?? {}) as Privacy;
  return {
    userId: row.userId,
    username: row.username,
    fullName: privacy.showFullName === false ? null : row.fullName,
    bio: row.bio,
    avatarUrl: row.avatarKey,
    city: privacy.showCity === false ? null : row.city,
    lang: row.lang ?? "en",
    rating,
    reviewCount,
  };
};

export const updateMyProfile = async (
  userId: string,
  patch: UpdateProfileInput,
) => {
  await db
    .insert(profiles)
    .values({ userId, ...patch })
    .onConflictDoUpdate({ target: profiles.userId, set: patch });
  return getMyProfile(userId);
};

export const updatePrivacy = async (userId: string, patch: PrivacyInput) => {
  const current = (await getMyProfile(userId)).privacy;
  const privacy = { ...current, ...patch };
  await db
    .insert(profiles)
    .values({ userId, privacy })
    .onConflictDoUpdate({ target: profiles.userId, set: { privacy } });
  return getMyProfile(userId);
};
