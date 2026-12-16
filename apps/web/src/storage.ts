import type { Meal, PlanItem } from "@mealmates/shared";
import { useState } from "react";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useStored<T>(key: string, fallback: T) {
  const [state, setState] = useState(() => ({ key, value: read(key, fallback) }));
  const value = state.key === key ? state.value : read(key, fallback);
  function set(next: T) {
    setState({ key, value: next });
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return [value, set] as const;
}

export type Swaps = Partial<Record<Meal, PlanItem>>;
const NONE: Swaps = {};
export const useDaySwaps = (dateKey: string) => useStored<Swaps>(`mm:hoje:${dateKey}`, NONE);
export const usePlanSwaps = (week: number, day: number) => useStored<Swaps>(`mm:plano:${week}-${day}`, NONE);
