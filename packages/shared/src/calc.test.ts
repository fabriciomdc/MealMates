import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, kcalPerServing, remainingKcal, sumKcal } from "./calc.ts";
import { MONTH_PLAN } from "./plan.ts";

test("soma e saldo do dia", () => {
  const items = [{ kcal: 380 }, { kcal: 500 }];
  assert.equal(sumKcal(items), 880);
  assert.equal(remainingKcal(1800, items), 920);
});

test("calorias por porção", () => {
  assert.equal(kcalPerServing([{ kcal: 600 }, { kcal: 400 }], 4), 250);
  assert.equal(kcalPerServing([{ kcal: 600 }], 0), 0);
});

test("virada de mês", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
});

test("plano com 4 semanas completas e perto da meta", () => {
  assert.equal(MONTH_PLAN.length, 4);
  for (const week of MONTH_PLAN) {
    assert.equal(week.length, 7);
    for (const day of week) {
      const total = sumKcal(day);
      assert.ok(total >= 1600 && total <= 2000, `total fora da faixa: ${total}`);
    }
  }
});
