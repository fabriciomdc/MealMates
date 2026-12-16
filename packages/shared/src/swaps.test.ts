import assert from "node:assert/strict";
import { test } from "node:test";
import type { PlanItem } from "./plan.ts";
import { applySwaps, type Swap, swapInput } from "./swaps.ts";

const makeSut = () => {
  const items: PlanItem[] = [
    { meal: "cafe", name: "Cuscuz", kcal: 380 },
    { meal: "almoco", name: "Frango", kcal: 550 },
  ];
  const swaps: Swap[] = [{ key: "0-1", meal: "almoco", name: "Omelete", kcal: 340 }];
  return { sut: applySwaps, items, swaps };
};

test("a troca substitui só a refeição escolhida naquele dia", () => {
  const { sut, items, swaps } = makeSut();
  assert.deepEqual(
    sut(items, swaps, "0-1").map((item) => item.name),
    ["Cuscuz", "Omelete"],
  );
});

test("outro dia continua com o cardápio original", () => {
  const { sut, items, swaps } = makeSut();
  assert.deepEqual(sut(items, swaps, "0-2"), items);
});

test("a chave da troca precisa combinar com o tipo", () => {
  const items = [{ meal: "cafe", name: "Cuscuz", kcal: 380 }];
  assert.ok(swapInput.safeParse({ scope: "day", key: "2026-12-16", items }).success);
  assert.ok(swapInput.safeParse({ scope: "plan", key: "3-6", items }).success);
  assert.ok(!swapInput.safeParse({ scope: "plan", key: "2026-12-16", items }).success);
  assert.ok(!swapInput.safeParse({ scope: "plan", key: "4-0", items }).success);
});
