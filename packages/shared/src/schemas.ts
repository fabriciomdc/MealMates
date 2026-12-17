import { z } from "zod";
import { MEALS } from "./plan.ts";

export const RECIPE_CATEGORIES = ["Pratos", "Lanches", "Patês", "Molhos", "Doces"] as const;
export const ACTIVITIES = ["sedentario", "leve", "moderado"] as const;
export const AVATARS = ["ele", "ela"] as const;
export const SEXES = ["feminino", "masculino"] as const;
export type Sex = (typeof SEXES)[number];
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];
export type Activity = (typeof ACTIVITIES)[number];
export type AvatarId = (typeof AVATARS)[number];

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const kcal = z.number().int().min(0).max(10000);
const name = z.string().trim().min(1).max(120);

export const entryInput = z.object({ date, meal: z.enum(MEALS), name, kcal });

export const recipeInput = z
  .object({
    name,
    category: z.enum(RECIPE_CATEGORIES),
    servings: z.number().int().min(1).max(100),
    ingredients: z.array(z.object({ name, kcal })).max(60),
    kcalPerServing: kcal.optional(),
    preparation: z.string().trim().max(5000).nullable().default(null),
    prepMinutes: z.number().int().min(1).max(1440).nullable().default(null),
    notes: z.string().trim().max(1000).nullable().default(null),
  })
  .refine((r) => r.kcalPerServing !== undefined || r.ingredients.length > 0, {
    message: "Informe os ingredientes ou as calorias por porção",
  });

export const profileInput = z.object({
  name,
  dailyGoal: z.number().int().min(1200).max(6000),
  age: z.number().int().min(14).max(110).nullable(),
  heightCm: z.number().int().min(100).max(250).nullable(),
  targetKg: z.number().min(30).max(400).nullable(),
  activity: z.enum(ACTIVITIES).nullable(),
  sex: z.enum(SEXES).nullable(),
  avatar: z.enum(AVATARS),
  planStart: date.nullable().optional(),
});

export const photoInput = z.object({
  data: z
    .string()
    .max(600_000)
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/),
});

export const weightInput = z.object({ date, kg: z.number().min(30).max(400) });

export type EntryInput = z.infer<typeof entryInput>;
export type RecipeInput = z.infer<typeof recipeInput>;
export type ProfileInput = z.infer<typeof profileInput>;
export type WeightInput = z.infer<typeof weightInput>;

export type Profile = ProfileInput & { id: number; email: string };
export type Entry = EntryInput & { id: number; profileId: number };
export type Recipe = {
  id: number;
  name: string;
  category: RecipeCategory;
  servings: number;
  ingredients: { name: string; kcal: number }[];
  kcalPerServing: number;
  preparation: string | null;
  prepMinutes: number | null;
  notes: string | null;
  photoVersion?: number | null;
};
export type Weight = WeightInput & { id: number; profileId: number };
export type DayTotal = { date: string; kcal: number };
export type AuthConfig = { googleClientId: string; devLogin: boolean };
