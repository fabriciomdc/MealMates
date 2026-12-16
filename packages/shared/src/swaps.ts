import { z } from "zod";
import { MEALS, type Meal, type PlanItem } from "./plan.ts";

export const SWAP_SCOPES = ["day", "plan"] as const;
export type SwapScope = (typeof SWAP_SCOPES)[number];
export type Swap = PlanItem & { key: string };

const KEY_FORMATS: Record<SwapScope, RegExp> = { day: /^\d{4}-\d{2}-\d{2}$/, plan: /^[0-3]-[0-6]$/ };

export const planKey = (week: number, day: number) => `${week}-${day}`;

export const swapInput = z
  .object({
    scope: z.enum(SWAP_SCOPES),
    key: z.string(),
    items: z
      .array(
        z.object({
          meal: z.enum(MEALS),
          name: z.string().trim().min(1).max(120),
          kcal: z.number().int().min(0).max(10000),
        }),
      )
      .min(1)
      .max(MEALS.length),
  })
  .refine((swap) => KEY_FORMATS[swap.scope].test(swap.key), { message: "Chave inválida para o tipo de troca" });

export function swapsFor(swaps: readonly Swap[], key: string): Partial<Record<Meal, PlanItem>> {
  return Object.fromEntries(
    swaps.filter((swap) => swap.key === key).map(({ meal, name, kcal }) => [meal, { meal, name, kcal }]),
  );
}

export function applySwaps(items: readonly PlanItem[], swaps: readonly Swap[], key: string): PlanItem[] {
  const chosen = swapsFor(swaps, key);
  return items.map((item) => chosen[item.meal] ?? item);
}
