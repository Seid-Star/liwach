import fs from "node:fs/promises";
import { db } from "./connection/pool.js";

const d = new URL("./migrations/", import.meta.url);
const c = await db.connect();
try {
  await c.query(
    "CREATE TABLE IF NOT EXISTS schema_migrations(name TEXT PRIMARY KEY)",
  );
  const { rows } = await c.query("SELECT name FROM schema_migrations");
  const done = new Set(rows.map((r) => r.name));
  const fl = (await fs.readdir(d)).filter((f) => f.endsWith(".sql")).sort();
  for (const f of fl) {
    if (done.has(f)) continue;
    const q = await fs.readFile(new URL(f, d), "utf8");
    await c.query("BEGIN");
    await c.query(q);
    await c.query("INSERT INTO schema_migrations VALUES($1)", [f]);
    await c.query("COMMIT");
    console.log("applied", f);
  }
} catch (e) {
  await c.query("ROLLBACK");
  console.error(e.message);
  process.exitCode = 1;
} finally {
  c.release();
  await db.end();
}
