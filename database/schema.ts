/** biome-ignore-all lint/style/noExportedImports: ignore */
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { account, session, user, verification } from "./auth-schema";

const guestBook = sqliteTable("guestBook", {
  email: text().notNull().unique(),
  id: integer().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
});

export const schema = { account, guestBook, session, user, verification };

export { account, guestBook, session, user, verification };
