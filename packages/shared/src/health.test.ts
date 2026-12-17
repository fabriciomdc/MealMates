import assert from "node:assert/strict";
import { test } from "node:test";
import { type BodyData, basalRate, bodyMassIndex, bodyMassLabel, dailyExpenditure, suggestGoal, weightProgress } from "./health.ts";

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

const makeWeights = (...newestFirst: number[]) => newestFirst.map((kg, i) => ({ date: `2026-12-${20 - i}`, kg }));

test("progresso até o peso desejado", () => {
  const sut = weightProgress(makeWeights(85, 90), 80);
  assert.equal(sut?.changeKg, -5);
  assert.equal(sut?.remainingKg, 5);
  assert.equal(sut?.fraction, 0.5);
});

test("peso desejado ultrapassado conta como alcançado", () => {
  assert.equal(weightProgress(makeWeights(79, 90), 80)?.remainingKg, 0);
  assert.equal(weightProgress(makeWeights(71, 60), 70)?.fraction, 1);
});

test("afastar-se da meta não gera progresso negativo", () => {
  assert.equal(weightProgress(makeWeights(92, 90), 80)?.fraction, 0);
});

test("sem registros ou sem peso desejado", () => {
  assert.equal(weightProgress([], 80), null);
  assert.equal(weightProgress(makeWeights(85), null)?.fraction, null);
});
