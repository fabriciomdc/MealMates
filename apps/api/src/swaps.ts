import { swaps } from "@mealmates/db";
import type { PlanItem, Swap, SwapScope } from "@mealmates/shared";
import { and, eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";

type Owner = { db: DrizzleD1Database; profileId: number };

export function listSwaps({ db, profileId }: Owner, scope: SwapScope): Promise<Swap[]> {
  return db
    .select({ key: swaps.key, meal: swaps.meal, name: swaps.name, kcal: swaps.kcal })
    .from(swaps)
    .where(and(eq(swaps.profileId, profileId), eq(swaps.scope, scope)));
}

export async function saveSwaps({ db, profileId }: Owner, scope: SwapScope, key: string, items: PlanItem[]) {
  for (const { meal, name, kcal } of items) {
    await db
      .insert(swaps)
      .values({ profileId, scope, key, meal, name, kcal })
      .onConflictDoUpdate({ target: [swaps.profileId, swaps.scope, swaps.key, swaps.meal], set: { name, kcal } });
  }
}
