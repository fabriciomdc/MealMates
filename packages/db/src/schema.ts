import { index, integer, jsonb, pgTable, real, serial, text, uniqueIndex } from "drizzle-orm/pg-core";

export const profiles = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    dailyGoal: integer("daily_goal").notNull().default(1800),
    email: text("email").notNull(),
    age: integer("age"),
    heightCm: integer("height_cm"),
    targetKg: real("target_kg"),
    planStart: text("plan_start"),
    sex: text("sex", { enum: ["feminino", "masculino"] }),
    activity: text("activity", { enum: ["sedentario", "leve", "moderado"] }),
    avatar: text("avatar", { enum: ["ele", "ela"] })
      .notNull()
      .default("ele"),
  },
  (t) => [uniqueIndex("profiles_email").on(t.email)],
);

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category", { enum: ["Pratos", "Lanches", "Patês", "Molhos", "Doces"] })
    .notNull()
    .default("Pratos"),
  servings: integer("servings").notNull(),
  ingredients: jsonb("ingredients").$type<{ name: string; kcal: number }[]>().notNull(),
  kcalPerServing: integer("kcal_per_serving").notNull(),
  preparation: text("preparation"),
  prepMinutes: integer("prep_minutes"),
  notes: text("notes"),
});

export const entries = pgTable(
  "entries",
  {
    id: serial("id").primaryKey(),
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

export const swaps = pgTable(
  "swaps",
  {
    id: serial("id").primaryKey(),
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

export const weights = pgTable(
  "weights",
  {
    id: serial("id").primaryKey(),
    profileId: integer("profile_id")
      .notNull()
      .references(() => profiles.id),
    date: text("date").notNull(),
    kg: real("kg").notNull(),
  },
  (t) => [uniqueIndex("weights_profile_date").on(t.profileId, t.date)],
);

export const recipePhotos = pgTable("recipe_photos", {
  recipeId: integer("recipe_id")
    .primaryKey()
    .references(() => recipes.id, { onDelete: "cascade" }),
  data: text("data").notNull(),
  version: integer("version").notNull(),
});
