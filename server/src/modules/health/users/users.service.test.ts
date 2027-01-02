import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { db, pool } from "../../../database/db.js";
import { users } from "../../../database/schema/identity.js";
import {
  getMyProfile,
  getPublicProfile,
  updateMyProfile,
  updatePrivacy,
} from "./users.service.js";

const idOf = async (name: string) => {
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, name));
  return row.id;
};

afterAll(() => pool.end());

describe("users service", () => {
  it("returns the public profile with the computed rating", async () => {
    const p = await getPublicProfile(await idOf("amir"));
    expect(p.username).toBe("amir");
    expect(p.rating).toBe(5);
    expect(p.reviewCount).toBe(1);
  });

  it("returns 404 for an unknown user", async () => {
    await expect(
      getPublicProfile("00000000-0000-4000-8000-000000000000"),
    ).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
    });
  });

  it("updates the profile and returns the new values", async () => {
    const id = await idOf("musa");
    const before = await getMyProfile(id);
    try {
      const after = await updateMyProfile(id, { bio: "Test bio" });
      expect(after.bio).toBe("Test bio");
    } finally {
      await updateMyProfile(id, { bio: before.bio ?? "" });
    }
  });

  it("hides the city when privacy says so", async () => {
    const id = await idOf("ibrahim");
    try {
      await updatePrivacy(id, { showCity: false });
      expect((await getPublicProfile(id)).city).toBeNull();
      expect((await getMyProfile(id)).city).not.toBeNull();
    } finally {
      await updatePrivacy(id, { showCity: true });
    }
  });
});
