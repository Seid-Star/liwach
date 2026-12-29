import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "../config/env.js";
import * as enums from "./schema/enums.js";
import * as identity from "./schema/identity.js";
import * as catalog from "./schema/catalog.js";
import * as exchange from "./schema/exchange.js";
import * as messaging from "./schema/messaging.js";
import * as notify from "./schema/notify.js";
import * as trust from "./schema/trust.js";
import * as support from "./schema/support.js";

export const schema = {
  ...enums,
  ...identity,
  ...catalog,
  ...exchange,
  ...messaging,
  ...notify,
  ...trust,
  ...support,
};
export const pool = new pg.Pool({ connectionString: env.DATABASE_URL });
export const db = drizzle(pool, { schema });
export type Db = typeof db;
