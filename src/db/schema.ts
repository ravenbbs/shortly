import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Si cambias algo aquí, cambia también scripts/setup-db.mjs
export const users = sqliteTable("users", {
  id: integer("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  image: text("image"),
});

export const links = sqliteTable(
  "links",
  {
    code: text("code").primaryKey(),
    url: text("url").notNull(),
    userId: integer("user_id").references(() => users.id),
    clicks: integer("clicks").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [index("links_user_id").on(table.userId)]
);
