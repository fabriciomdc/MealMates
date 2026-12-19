import { addDays } from "./calc.ts";
import type { DayTotal } from "./schemas.ts";

export function historyDays(totals: DayTotal[], today: string, length: number): DayTotal[] {
  const byDate = new Map(totals.map((total) => [total.date, total.kcal]));
  return Array.from({ length }, (_, index) => {
    const date = addDays(today, -index);
    return { date, kcal: byDate.get(date) ?? 0 };
  });
}

export function historySummary(days: DayTotal[], goal: number) {
  const logged = days.filter((day) => day.kcal > 0);
  const total = logged.reduce((sum, day) => sum + day.kcal, 0);
  return {
    logged: logged.length,
    average: logged.length ? Math.round(total / logged.length) : 0,
    withinGoal: logged.filter((day) => day.kcal <= goal).length,
  };
}
