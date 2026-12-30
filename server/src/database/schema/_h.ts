import {
  uuid,
  timestamp,
  type UpdateDeleteAction,
} from "drizzle-orm/pg-core";

export const pk = () =>
  uuid("id").primaryKey().defaultRandom();

export const ts = (n: string) =>
  timestamp(n, { withTimezone: true }).notNull().defaultNow();

export const tz = (n: string) =>
  timestamp(n, { withTimezone: true });

export const fk = (
  n: string,
  r: () => any,
  onDelete: UpdateDeleteAction = "restrict",
) => uuid(n).references(r, { onDelete });