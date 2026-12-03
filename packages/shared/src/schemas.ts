import { z } from "zod";
import { MEALS } from "./plan.ts";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const kcal = z.number().int().min(0).max(10000);
const name = z.string().trim().min(1).max(120);

export const entryInput = z.object({ profileId: z.number().int().positive(), date, meal: z.enum(MEALS), name, kcal });

export const recipeInput = z
  .object({
    name,
    servings: z.number().int().min(1).max(100),
    ingredients: z.array(z.object({ name, kcal })).max(60),
    kcalPerServing: kcal.optional(),
  })
  .refine((r) => r.kcalPerServing !== undefined || r.ingredients.length > 0, {
    message: "Informe os ingredientes ou as calorias por porção",
  });

export const profileInput = z.object({ name, dailyGoal: z.number().int().min(1200).max(6000) });

export const weightInput = z.object({ date, kg: z.number().min(30).max(400) });

export type EntryInput = z.infer<typeof entryInput>;
export type RecipeInput = z.infer<typeof recipeInput>;
export type ProfileInput = z.infer<typeof profileInput>;
export type WeightInput = z.infer<typeof weightInput>;

export type Profile = ProfileInput & { id: number };
export type Entry = EntryInput & { id: number };
export type Recipe = { id: number; name: string; servings: number; ingredients: { name: string; kcal: number }[]; kcalPerServing: number };
export type Weight = WeightInput & { id: number; profileId: number };
export type DayTotal = { date: string; kcal: number };
