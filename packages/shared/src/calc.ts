export function sumKcal(items: { kcal: number }[]): number {
  return Math.round(items.reduce((total, item) => total + item.kcal, 0));
}

export function remainingKcal(goal: number, items: { kcal: number }[]): number {
  return goal - sumKcal(items);
}

export function kcalPerServing(ingredients: { kcal: number }[], servings: number): number {
  if (servings <= 0) return 0;
  return Math.round(ingredients.reduce((t, i) => t + i.kcal, 0) / servings);
}

/** Data local no formato AAAA-MM-DD (sem converter para UTC). */
export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  return toDateKey(new Date(y!, m! - 1, d! + days));
}
