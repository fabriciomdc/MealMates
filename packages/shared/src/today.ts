import { MEALS, MONTH_PLAN, type Meal, type PlanItem } from "./plan.ts";

/** Semana (0–3) e dia (0 = segunda) do plano para uma data. */
export function planPosition(date: Date): { week: number; day: number } {
  return { week: Math.floor((date.getDate() - 1) / 7) % MONTH_PLAN.length, day: (date.getDay() + 6) % 7 };
}

/** Pratos diferentes que o plano de 4 semanas oferece para uma refeição. */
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

/** Refeição pendente a destacar: a do horário ou a seguinte; senão, a primeira em aberto. */
export function currentMeal(hour: number, done: ReadonlySet<Meal>): Meal | undefined {
  const pending = MEALS.filter((meal) => !done.has(meal));
  const from = MEALS.indexOf(mealAt(hour));
  return pending.find((meal) => MEALS.indexOf(meal) >= from) ?? pending[0];
}
