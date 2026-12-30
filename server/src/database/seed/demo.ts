import { db, pool, schema as s } from "../db.js";
import { eq, inArray } from "drizzle-orm";

const H = "demo-hash-not-a-real-password";
const N = ["seid", "amir", "musa", "ibrahim", "sebonsa"];
const exists = await db
  .select()
  .from(s.users)
  .where(eq(s.users.username, "seid"));
if (exists.length) {
  console.log("demo data already present");
  await pool.end();
  process.exit(0);
}

const U = await db
  .insert(s.users)
  .values(
    N.map((n) => ({
      email: `${n}@liwach.test`,
      username: n,
      passHash: H,
      verifiedAt: new Date(),
    })),
  )
  .returning();
const u = Object.fromEntries(U.map((x) => [x.username, x.id]));
await db.insert(s.profiles).values(
  N.map((n) => ({
    userId: u[n],
    fullName: n[0].toUpperCase() + n.slice(1),
    city: "Adama",
  })),
);

const R = await db.select().from(s.roles),
  r = Object.fromEntries(R.map((x) => [x.name, x.id]));
const grant: Record<string, string[]> = {
  seid: ["user", "superadmin"],
  sebonsa: ["user", "moderator"],
  ibrahim: ["user", "support"],
  amir: ["user"],
  musa: ["user"],
};
await db
  .insert(s.userRoles)
  .values(
    N.flatMap((n) => grant[n].map((x) => ({ userId: u[n], roleId: r[x] }))),
  );

const C = await db
  .insert(s.categories)
  .values(
    [
      "Electronics",
      "Books",
      "Clothing",
      "Furniture",
      "Sports",
      "Kitchen",
      "Toys",
      "Other",
    ].map((name, i) => ({ name, slug: name.toLowerCase(), sortOrder: i })),
  )
  .returning();
const c = Object.fromEntries(C.map((x) => [x.slug, x.id]));

const spec = [
  ["amir", "electronics", "Scientific calculator"],
  ["amir", "books", "Algorithms textbook"],
  ["musa", "books", "Database systems book"],
  ["musa", "sports", "Football"],
  ["seid", "electronics", "USB keyboard"],
  ["seid", "clothing", "Winter jacket"],
  ["ibrahim", "furniture", "Study desk lamp"],
  ["ibrahim", "kitchen", "Electric kettle"],
  ["sebonsa", "toys", "Chess set"],
  ["sebonsa", "other", "Backpack"],
];
const I = await db
  .insert(s.items)
  .values(
    spec.map(([o, k, title]) => ({
      ownerId: u[o],
      categoryId: c[k],
      title,
      description: `${title} in good shape`,
      condition: "GOOD" as const, 
      city: "Adama",
      status: "ACTIVE" as const,
    })),
  )
  .returning();
const it = Object.fromEntries(I.map((x) => [x.title, x.id]));

const [s1, s2] = await db
  .insert(s.swapRequests)
  .values([
    {
      requesterId: u.amir,
      recipientId: u.musa,
      offeredItemId: it["Scientific calculator"],
      requestedItemId: it["Database systems book"],
      status: "ACCEPTED",
      message: "Swap?",
    },
    {
      requesterId: u.ibrahim,
      recipientId: u.sebonsa,
      offeredItemId: it["Electric kettle"],
      requestedItemId: it["Chess set"],
      status: "PENDING",
      awaitingUserId: u.sebonsa,
    },
  ])
  .returning();
await db.insert(s.swapRequestEvents).values([
  { swapId: s1.id, actorId: u.amir, action: "CREATED" },
  { swapId: s1.id, actorId: u.musa, action: "ACCEPTED" },
  { swapId: s2.id, actorId: u.ibrahim, action: "CREATED" },
]);

const [ex] = await db
  .insert(s.exchanges)
  .values({
    swapId: s1.id,
    status: "COMPLETED",
    place: "ASTU library",
    scheduledAt: new Date(),
    completedAt: new Date(),
  })
  .returning();
await db.insert(s.exchangeItems).values([
  { exchangeId: ex.id, itemId: it["Scientific calculator"], ownerId: u.amir },
  { exchangeId: ex.id, itemId: it["Database systems book"], ownerId: u.musa },
]);
await db.insert(s.exchangeConfirmations).values([
  { exchangeId: ex.id, userId: u.amir },
  { exchangeId: ex.id, userId: u.musa },
]);
await db
  .insert(s.reservations)
  .values(
    [it["Scientific calculator"], it["Database systems book"]].map(
      (itemId) => ({ itemId, exchangeId: ex.id, status: "CONSUMED" as const }),
    ),
  );
await db
  .update(s.items)
  .set({ status: "EXCHANGED" })
  .where(
    inArray(s.items.id, [
      it["Scientific calculator"],
      it["Database systems book"],
    ]),
  );
await db.insert(s.reviews).values([
  {
    exchangeId: ex.id,
    reviewerId: u.amir,
    revieweeId: u.musa,
    rating: 5,
    comment: "Smooth swap",
  },
  { exchangeId: ex.id, reviewerId: u.musa, revieweeId: u.amir, rating: 5 },
]);

const [cv] = await db
  .insert(s.conversations)
  .values({ swapId: s1.id, exchangeId: ex.id })
  .returning();
await db.insert(s.conversationMembers).values([
  { conversationId: cv.id, userId: u.amir },
  { conversationId: cv.id, userId: u.musa },
]);
await db.insert(s.messages).values({
  conversationId: cv.id,
  senderId: u.amir,
  clientId: "demo-1",
  body: "See you at the library",
});
await db.insert(s.notifications).values({
  userId: u.sebonsa,
  type: "SWAP_RECEIVED",
  title: "New swap request",
  refType: "swap",
  refId: s2.id,
});
console.log(
  "demo data: 5 users, 8 categories, 10 items, 2 swaps, 1 completed exchange",
);
await pool.end();
