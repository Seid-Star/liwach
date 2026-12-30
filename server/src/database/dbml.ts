import fs from "node:fs";
import { is } from "drizzle-orm";
import { PgTable, getTableConfig } from "drizzle-orm/pg-core";
import { pgGenerate } from "drizzle-dbml-generator";
import { schema, pool } from "./db.js";
import * as identity from "./schema/identity.js";
import * as catalog from "./schema/catalog.js";
import * as exchange from "./schema/exchange.js";
import * as messaging from "./schema/messaging.js";
import * as notify from "./schema/notify.js";
import * as trust from "./schema/trust.js";
import * as support from "./schema/support.js";

const out = "./docs/erd.dbml";
pgGenerate({ schema, out, relational: false });

const mods = {
  identity,
  catalog,
  exchange,
  social: { ...messaging, ...notify },
  trust_admin: { ...trust, ...support },
};
const col = {
  identity: "#009788",
  catalog: "#FD9C0D",
  exchange: "#3B82F6",
  social: "#8B5CF6",
  trust_admin: "#EF4444",
};
let g = "\n";
for (const [n, m] of Object.entries(mods) as [
  keyof typeof mods,
  (typeof mods)[keyof typeof mods]
][]) {
  const t = Object.values(m)
    .filter((x) => is(x, PgTable))
    .map((x) => getTableConfig(x).name);
  g += `TableGroup ${n} [color: ${col[n]}] {\n${t.map((x) => `  ${x}`).join("\n")}\n}\n\n`;
}

fs.appendFileSync(out, g);

await pool.end();
