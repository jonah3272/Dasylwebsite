import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const inquiries = sqliteTable("inquiries", {
  id: text("id").primaryKey(),
  receivedAt: integer("received_at", { mode: "timestamp" }).notNull(),
  name: text("name").notNull(),
  company: text("company"),
  email: text("email").notNull(),
  country: text("country"),
  project: text("project").notNull(),
  description: text("description").notNull(),
  budget: text("budget"),
  launch: text("launch"),
  references: text("reference_links"),
  language: text("language").notNull(),
});
