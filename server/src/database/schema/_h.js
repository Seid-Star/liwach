import { uuid, timestamp } from "drizzle-orm/pg-core";
export const pk = () => uuid("id").primaryKey().defaultRandom();
export const ts = (n) =>
  timestamp(n, { withTimezone: true }).notNull().defaultNow();
export const tz = (n) => timestamp(n, { withTimezone: true });
export const fk = (n, r, onDelete = "restrict") =>
  uuid(n).references(r, { onDelete });
