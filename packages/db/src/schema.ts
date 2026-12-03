import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  dailyGoal: integer("daily_goal").notNull().default(1800),
});

export const recipes = sqliteTable("recipes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  servings: integer("servings").notNull(),
  ingredients: text("ingredients", { mode: "json" }).$type<{ name: string; kcal: number }[]>().notNull(),
  kcalPerServing: integer("kcal_per_serving").notNull(),
});

export const entries = sqliteTable(
  "entries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profileId: integer("profile_id").notNull().references(() => profiles.id),
    date: text("date").notNull(),
    meal: text("meal", { enum: ["cafe", "almoco", "lanche", "jantar", "sobremesa"] }).notNull(),
    name: text("name").notNull(),
    kcal: integer("kcal").notNull(),
  },
  (t) => [index("entries_profile_date").on(t.profileId, t.date)],
);

export const weights = sqliteTable(
  "weights",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profileId: integer("profile_id").notNull().references(() => profiles.id),
    date: text("date").notNull(),
    kg: real("kg").notNull(),
  },
  (t) => [uniqueIndex("weights_profile_date").on(t.profileId, t.date)],
);
