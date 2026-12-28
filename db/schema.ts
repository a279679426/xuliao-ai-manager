import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const clientProfiles = sqliteTable("client_profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  stage: text("stage").notNull(),
  profileJson: text("profile_json").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
