import assert from "node:assert/strict";
import { test } from "node:test";
import { MEALS, MONTH_PLAN } from "./plan.ts";
import { currentMeal, hasAlternative, nextAlternative, planPosition } from "./today.ts";

test("posição no plano começa na segunda e repete após 4 semanas", () => {
  assert.deepEqual(planPosition(new Date(2026, 11, 3)), { week: 0, day: 3 });
  assert.deepEqual(planPosition(new Date(2026, 11, 29)), { week: 0, day: 1 });
});

test("trocar mantém a refeição e muda o prato", () => {
  for (const item of MONTH_PLAN[0]![0]!) {
    const other = nextAlternative(item);
    assert.equal(other.meal, item.meal);
    if (hasAlternative(item.meal)) assert.notEqual(other.name, item.name);
    else assert.equal(other.name, item.name);
  }
});

test("destaca a refeição do horário e pula as já feitas", () => {
  assert.equal(currentMeal(15, new Set()), "lanche");
  assert.equal(currentMeal(15, new Set(["lanche"])), "jantar");
  assert.equal(currentMeal(23, new Set(["sobremesa"])), "cafe");
  assert.equal(currentMeal(8, new Set(MEALS)), undefined);
});
