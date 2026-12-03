import assert from "node:assert/strict";
import { test } from "node:test";
import { MEALS } from "./plan.ts";
import { currentMeal, planOptions, planPosition } from "./today.ts";

test("posição no plano começa na segunda e repete após 4 semanas", () => {
  assert.deepEqual(planPosition(new Date(2026, 11, 3)), { week: 0, day: 3 });
  assert.deepEqual(planPosition(new Date(2026, 11, 29)), { week: 0, day: 1 });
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
