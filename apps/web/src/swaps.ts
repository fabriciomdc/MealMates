import { type PlanItem, type Swap, type SwapScope, swapsFor } from "@mealmates/shared";
import { api, useApi, useSave } from "./api.ts";

export function useSwaps(scope: SwapScope) {
  const swaps = useApi<Swap[]>(`/swaps?scope=${scope}`);
  const { save, error } = useSave();

  async function choose(key: string, items: PlanItem[]) {
    if (await save(() => api("/swaps", "PUT", { scope, key, items }))) swaps.reload();
  }

  return {
    list: swaps.data ?? [],
    of: (key: string) => swapsFor(swaps.data ?? [], key),
    choose,
    error: error || swaps.error,
    reload: swaps.reload,
  };
}
