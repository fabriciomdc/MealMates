import assert from "node:assert/strict";
import { test } from "node:test";
import { MEALS } from "./plan.ts";
import { currentMeal, planOptions, planPosition } from "./today.ts";

test("sem data de início, a semana 1 começa na segunda 21/12/2026", () => {
  assert.deepEqual(planPosition(new Date(2026, 11, 3)), { week: 1, day: 3 });
  assert.deepEqual(planPosition(new Date(2026, 11, 29)), { week: 1, day: 1 });
});

test("opções do plano são da própria refeição e sem repetição", () => {
  for (const meal of MEALS) {
    const options = planOptions(meal);
    assert.ok(options.length > 0 && options.every((item) => item.meal === meal));
    assert.equal(new Set(options.map((item) => item.name)).size, options.length);
  }
});

test("destaca a refeição do horário e pula as já feitas", () => {
  assert.equal(currentMeal(15, new Set()), "lanche");
  assert.equal(currentMeal(15, new Set(["lanche"])), "jantar");
  assert.equal(currentMeal(23, new Set(["sobremesa"])), "cafe");
  assert.equal(currentMeal(8, new Set(MEALS)), undefined);
});

test("com data de início, a semana 1 é a semana dessa data e troca na segunda", () => {
  const start = "2026-12-23";
  assert.equal(planPosition(new Date(2026, 11, 21), start).week, 0);
  assert.equal(planPosition(new Date(2026, 11, 27), start).week, 0);
  assert.equal(planPosition(new Date(2026, 11, 28), start).week, 1);
  assert.equal(planPosition(new Date(2027, 0, 18), start).week, 0);
  assert.equal(planPosition(new Date(2026, 11, 17), start).week, 3);
});
