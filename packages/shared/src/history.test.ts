import assert from "node:assert/strict";
import { test } from "node:test";
import { historyDays, historySummary } from "./history.ts";

const totals = [
  { date: "2026-12-19", kcal: 1700 },
  { date: "2026-12-17", kcal: 2100 },
];

test("preenche os dias sem lançamento, do mais recente para o mais antigo", () => {
  assert.deepEqual(historyDays(totals, "2026-12-19", 3), [
    { date: "2026-12-19", kcal: 1700 },
    { date: "2026-12-18", kcal: 0 },
    { date: "2026-12-17", kcal: 2100 },
  ]);
});

test("média e dias dentro da meta consideram só os dias anotados", () => {
  const sut = historySummary(historyDays(totals, "2026-12-19", 3), 1800);
  assert.deepEqual(sut, { logged: 2, average: 1900, withinGoal: 1 });
});

test("sem lançamentos o resumo é zerado", () => {
  assert.deepEqual(historySummary(historyDays([], "2026-12-19", 2), 1800), { logged: 0, average: 0, withinGoal: 0 });
});
