import assert from "node:assert/strict";
import { test } from "node:test";
import { type BodyData, basalRate, bodyMassIndex, bodyMassLabel, dailyExpenditure, suggestGoal } from "./health.ts";

const makeSut = (changes: Partial<BodyData> = {}): BodyData => ({
  weightKg: 90,
  heightCm: 175,
  age: 30,
  sex: "masculino",
  activity: "leve",
  targetKg: 80,
  ...changes,
});

test("IMC e faixa", () => {
  assert.equal(bodyMassIndex(90, 175), 29.4);
  assert.equal(bodyMassLabel(29.4), "Sobrepeso");
});

test("basal e gasto diário", () => {
  assert.equal(basalRate(makeSut()), 1849);
  assert.equal(basalRate(makeSut({ sex: "feminino" })), 1683);
  assert.equal(dailyExpenditure(makeSut()), 2542);
});

test("sem dados suficientes não há cálculo", () => {
  assert.equal(basalRate(makeSut({ sex: null })), null);
  assert.equal(suggestGoal(makeSut({ targetKg: null })), null);
});

test("meta para perder peso com prazo", () => {
  assert.deepEqual(suggestGoal(makeSut()), { status: "ok", kcal: 2042, weeks: 22 });
});

test("meta nunca fica abaixo do basal", () => {
  const sut = makeSut({ activity: "sedentario" });
  assert.equal(suggestGoal(sut)?.status, "ok");
  assert.deepEqual(suggestGoal(sut), { status: "ok", kcal: 1849, weeks: 30 });
});

test("meta para ganhar peso", () => {
  assert.deepEqual(suggestGoal(makeSut({ targetKg: 95 })), { status: "ok", kcal: 2842, weeks: 19 });
});

test("não sugere meta para menor de idade nem para peso abaixo do saudável", () => {
  assert.deepEqual(suggestGoal(makeSut({ age: 16 })), { status: "minor" });
  assert.deepEqual(suggestGoal(makeSut({ targetKg: 50 })), { status: "underweight-target" });
});
