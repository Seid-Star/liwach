import { desc, eq } from "drizzle-orm";
import { db } from "../../database/db.js";
import { reviews } from "../../database/schema/trust.js";

// Create a review for another user after an exchange.
export interface CreateReviewInput {
  exchangeId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string;
}

export async function createReview(input: CreateReviewInput) {
  if (input.rating < 1 || input.rating > 5 || !Number.isInteger(input.rating)) {
    throw new Error("Rating must be an integer between 1 and 5");
  }

  if (input.reviewerId === input.revieweeId) {
    throw new Error("You cannot review yourself");
  }

  const [review] = await db
    .insert(reviews)
    .values({
      exchangeId: input.exchangeId,
      reviewerId: input.reviewerId,
      revieweeId: input.revieweeId,
      rating: input.rating,
      comment: input.comment,
    })
    .returning();

  return review;
}

// List reviews received by a user.
export async function getReviewsByUser(userId: string) {
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.revieweeId, userId))
    .orderBy(desc(reviews.createdAt));
}

// Calculate a user's average review rating.
export async function getUserRating(userId: string) {
  const userReviews = await getReviewsByUser(userId);

  if (userReviews.length === 0) {
    return {
      averageRating: 0,
      totalReviews: 0,
    };
  }

  const total = userReviews.reduce(
    (sum, review) => sum + review.rating,
    0,
  );

  return {
    averageRating: Number((total / userReviews.length).toFixed(2)),
    totalReviews: userReviews.length,
  };
}