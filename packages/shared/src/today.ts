import { MEALS, type Meal, MONTH_PLAN, type PlanItem } from "./plan.ts";

const FIRST_PLAN_MONDAY = "2026-12-21";
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const mondayOf = (year: number, month: number, day: number) => {
  const weekday = (new Date(Date.UTC(year, month, day)).getUTCDay() + 6) % 7;
  return Date.UTC(year, month, day - weekday);
};

function weeksSince(start: string, date: Date): number {
  const [year, month, day] = start.split("-").map(Number);
  const elapsed = mondayOf(date.getFullYear(), date.getMonth(), date.getDate()) - mondayOf(year!, month! - 1, day!);
  return Math.round(elapsed / WEEK_MS);
}

export type PlanPosition = { week: number; day: number };

export function planPosition(date: Date, start?: string | null): PlanPosition {
  const weeks = weeksSince(start ?? FIRST_PLAN_MONDAY, date);
  const length = MONTH_PLAN.length;
  return { week: ((weeks % length) + length) % length, day: (date.getDay() + 6) % 7 };
}

export function planOptions(meal: Meal): PlanItem[] {
  const options = new Map<string, PlanItem>();
  for (const week of MONTH_PLAN) {
    for (const items of week) {
      for (const item of items) if (item.meal === meal) options.set(item.name, item);
    }
  }
  return [...options.values()];
}

export function mealAt(hour: number): Meal {
  if (hour < 10) return "cafe";
  if (hour < 14) return "almoco";
  if (hour < 18) return "lanche";
  if (hour < 21) return "jantar";
  return "sobremesa";
}

export function currentMeal(hour: number, done: ReadonlySet<Meal>): Meal | undefined {
  const pending = MEALS.filter((meal) => !done.has(meal));
  const from = MEALS.indexOf(mealAt(hour));
  return pending.find((meal) => MEALS.indexOf(meal) >= from) ?? pending[0];
}
