import test, { after } from "node:test";
import assert from "node:assert/strict";
import { pool } from "../src/database/db.js";

after(() => pool.end());
const q = (sql, p) => pool.query(sql, p);
const one = async (sql, p) => (await q(sql, p)).rows[0];
const fails = (code, sql, p) =>
  assert.rejects(q(sql, p), (e) => e.code === code, `expected ${code}`);
const uid = (n) =>
  one("select id from users where username=$1", [n]).then((r) => r.id);
const iid = (t) =>
  one("select id from items where title=$1", [t]).then((r) => r.id);

test("email is unique ignoring case", async () =>
  fails(
    "23505",
    "insert into users(email,username,pass_hash) values('SEID@LIWACH.TEST','x1','h')",
  ));
test("user needs email or phone", () =>
  fails("23514", "insert into users(username,pass_hash) values('x2','h')"));
test("invalid item status is rejected", async () =>
  fails(
    "22P02",
    "insert into items(owner_id,category_id,title,status) select u.id,c.id,'t','BAD' from users u,categories c limit 1",
  ));
test("item max value cannot be below min", async () =>
  fails(
    "23514",
    "insert into items(owner_id,category_id,title,value_min,value_max) select u.id,c.id,'t',9,3 from users u,categories c limit 1",
  ));
test("cannot swap with yourself", async () => {
  const a = await uid("amir"),
    i = await iid("Algorithms textbook");
  await fails(
    "23514",
    "insert into swap_requests(requester_id,recipient_id,offered_item_id,requested_item_id) values($1,$1,$2,$2)",
    [a, i],
  );
});
test("item cannot have two active reservations", async () => {
  const c = await pool.connect();
  try {
    const m = await uid("musa"),
      a = await uid("amir");
    const o = await iid("Algorithms textbook"),
      r = await iid("Football");
    await c.query("begin");
    const sw = (
      await c.query(
        "insert into swap_requests(requester_id,recipient_id,offered_item_id,requested_item_id) values($1,$2,$3,$4) returning id",
        [a, m, o, r],
      )
    ).rows[0].id;
    const ex = (
      await c.query("insert into exchanges(swap_id) values($1) returning id", [
        sw,
      ])
    ).rows[0].id;
    await c.query(
      "insert into reservations(item_id,exchange_id) values($1,$2)",
      [o, ex],
    );
    await assert.rejects(
      c.query("insert into reservations(item_id,exchange_id) values($1,$2)", [
        o,
        ex,
      ]),
      (e) => e.code === "23505",
    );
  } finally {
    await c.query("rollback");
    c.release();
  }
});
test("one review per person per exchange", async () => {
  const r = await one(
    "select exchange_id e, reviewer_id r, reviewee_id v from reviews limit 1",
  );
  await fails(
    "23505",
    "insert into reviews(exchange_id,reviewer_id,reviewee_id,rating) values($1,$2,$3,4)",
    [r.e, r.r, r.v],
  );
});
test("rating must be 1 to 5", async () => {
  const r = await one(
    "select exchange_id e, reviewer_id r, reviewee_id v from reviews limit 1",
  );
  await fails(
    "23514",
    "insert into reviews(exchange_id,reviewer_id,reviewee_id,rating) values($1,$3,$2,6)",
    [r.e, r.r, r.v],
  );
});
test("report needs exactly one target", async () => {
  const a = await uid("amir");
  await fails(
    "23514",
    "insert into reports(reporter_id,category,explanation) values($1,'SPAM','x')",
    [a],
  );
});
test("retried message is not duplicated", async () => {
  const m = await one(
    "select conversation_id c, sender_id s from messages where client_id='demo-1'",
  );
  await fails(
    "23505",
    "insert into messages(conversation_id,sender_id,client_id,body) values($1,$2,'demo-1','again')",
    [m.c, m.s],
  );
});
test("role link cannot repeat", async () => {
  const x = await one("select user_id u, role_id r from user_roles limit 1");
  await fails(
    "23505",
    "insert into user_roles(user_id,role_id) values($1,$2)",
    [x.u, x.r],
  );
});
