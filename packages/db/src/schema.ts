import { index, integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable(
  "profiles",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    dailyGoal: integer("daily_goal").notNull().default(1800),
    email: text("email").notNull(),
    age: integer("age"),
    heightCm: integer("height_cm"),
    targetKg: real("target_kg"),
    sex: text("sex", { enum: ["feminino", "masculino"] }),
    activity: text("activity", { enum: ["sedentario", "leve", "moderado"] }),
    avatar: text("avatar", { enum: ["ele", "ela"] })
      .notNull()
      .default("ele"),
  },
  (t) => [uniqueIndex("profiles_email").on(t.email)],
);

export const recipes = sqliteTable("recipes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  category: text("category", { enum: ["Pratos", "Lanches", "Patês", "Molhos", "Doces"] })
    .notNull()
    .default("Pratos"),
  servings: integer("servings").notNull(),
  ingredients: text("ingredients", { mode: "json" }).$type<{ name: string; kcal: number }[]>().notNull(),
  kcalPerServing: integer("kcal_per_serving").notNull(),
  preparation: text("preparation"),
  prepMinutes: integer("prep_minutes"),
  notes: text("notes"),
});

export const entries = sqliteTable(
  "entries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profileId: integer("profile_id")
      .notNull()
      .references(() => profiles.id),
    date: text("date").notNull(),
    meal: text("meal", { enum: ["cafe", "almoco", "lanche", "jantar", "sobremesa"] }).notNull(),
    name: text("name").notNull(),
    kcal: integer("kcal").notNull(),
  },
  (t) => [index("entries_profile_date").on(t.profileId, t.date)],
);

export const swaps = sqliteTable(
  "swaps",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profileId: integer("profile_id")
      .notNull()
      .references(() => profiles.id),
    scope: text("scope", { enum: ["day", "plan"] }).notNull(),
    key: text("key").notNull(),
    meal: text("meal", { enum: ["cafe", "almoco", "lanche", "jantar", "sobremesa"] }).notNull(),
    name: text("name").notNull(),
    kcal: integer("kcal").notNull(),
  },
  (t) => [uniqueIndex("swaps_profile_slot").on(t.profileId, t.scope, t.key, t.meal)],
);

export const weights = sqliteTable(
  "weights",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    profileId: integer("profile_id")
      .notNull()
      .references(() => profiles.id),
    date: text("date").notNull(),
    kg: real("kg").notNull(),
  },
  (t) => [uniqueIndex("weights_profile_date").on(t.profileId, t.date)],
);
