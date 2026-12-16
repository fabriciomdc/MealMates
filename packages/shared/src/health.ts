import type { Activity, Sex } from "./schemas.ts";

const ACTIVITY_FACTORS: Record<Activity, number> = { sedentario: 1.2, leve: 1.375, moderado: 1.55 };
const DEFICIT = 500;
const SURPLUS = 300;
const MIN_GOAL = 1200;
const MAX_GOAL = 6000;
const KCAL_PER_KG = 7700;
const HEALTHY_BMI = 18.5;
const ADULT_AGE = 18;

export type BodyData = {
  weightKg: number | null;
  heightCm: number | null;
  age: number | null;
  sex: Sex | null;
  activity: Activity | null;
  targetKg: number | null;
};

export type GoalSuggestion =
  { status: "ok"; kcal: number; weeks: number | null } | { status: "minor" | "underweight-target" };

export function bodyMassIndex(weightKg: number, heightCm: number): number {
  return Math.round((weightKg / (heightCm / 100) ** 2) * 10) / 10;
}

export function bodyMassLabel(bmi: number): string {
  if (bmi < HEALTHY_BMI) return "Abaixo do peso";
  if (bmi < 25) return "Peso normal";
  if (bmi < 30) return "Sobrepeso";
  return "Obesidade";
}

export function basalRate({ weightKg, heightCm, age, sex }: BodyData): number | null {
  if (weightKg == null || heightCm == null || age == null || sex == null) return null;
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + (sex === "masculino" ? 5 : -161));
}

export function dailyExpenditure(data: BodyData): number | null {
  const basal = basalRate(data);
  return basal == null || data.activity == null ? null : Math.round(basal * ACTIVITY_FACTORS[data.activity]);
}

export function suggestGoal(data: BodyData): GoalSuggestion | null {
  const basal = basalRate(data);
  const expenditure = dailyExpenditure(data);
  const { weightKg, targetKg, heightCm, age } = data;
  if (basal == null || expenditure == null || weightKg == null || targetKg == null || heightCm == null || age == null)
    return null;
  if (age < ADULT_AGE) return { status: "minor" };
  if (bodyMassIndex(targetKg, heightCm) < HEALTHY_BMI) return { status: "underweight-target" };

  const difference = targetKg - weightKg;
  const wanted =
    difference < 0 ? Math.max(expenditure - DEFICIT, basal) : difference > 0 ? expenditure + SURPLUS : expenditure;
  const kcal = Math.min(MAX_GOAL, Math.max(MIN_GOAL, wanted));
  const change = difference < 0 ? expenditure - kcal : kcal - expenditure;
  const weeks = difference !== 0 && change > 0 ? Math.ceil((Math.abs(difference) * KCAL_PER_KG) / (change * 7)) : null;
  return { status: "ok", kcal, weeks };
}
