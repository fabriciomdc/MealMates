import { MEALS, MONTH_PLAN, type Meal, type PlanItem } from "./plan.ts";

/** Semana (0–3) e dia (0 = segunda) do plano para uma data. */
export function planPosition(date: Date): { week: number; day: number } {
  return { week: Math.floor((date.getDate() - 1) / 7) % MONTH_PLAN.length, day: (date.getDay() + 6) % 7 };
}

function optionsFor(meal: Meal): PlanItem[] {
  const options = new Map<string, PlanItem>();
  for (const week of MONTH_PLAN) {
    for (const items of week) {
      for (const item of items) if (item.meal === meal) options.set(item.name, item);
    }
  }
  return [...options.values()];
}

/** Há outro prato no plano para trocar nesta refeição? */
export function hasAlternative(meal: Meal): boolean {
  return optionsFor(meal).length > 1;
}

/** Próxima opção diferente para a mesma refeição, percorrendo o plano. */
export function nextAlternative(current: PlanItem): PlanItem {
  const list = optionsFor(current.meal);
  const index = list.findIndex((item) => item.name === current.name);
  return list[(index + 1) % list.length]!;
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
