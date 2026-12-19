import assert from "node:assert/strict";
import { test } from "node:test";
import { recipesForDish } from "./dish.ts";

const recipes = [
  "Patê de frango (80 g)",
  "Aveia adormecida",
  "Aveia adormecida + 1 ovo cozido",
  "Pão francês com patê",
  "Hambúrguer de frango (1 un)",
].map((name) => ({ name }));

const sut = (dish: string) => recipesForDish(dish, recipes).map((r) => r.name);

test("receita do próprio prato vem antes das bases relacionadas", () => {
  assert.deepEqual(sut("Pão francês com patê"), ["Pão francês com patê", "Patê de frango (80 g)"]);
  assert.deepEqual(sut("Aveia adormecida + 1 ovo cozido"), ["Aveia adormecida + 1 ovo cozido", "Aveia adormecida"]);
});

test("prato sem receita não recebe uma parecida", () => {
  assert.deepEqual(sut("Hambúrguer caseiro no brioche e batata-doce na airfryer"), []);
});

test("prato com acompanhamento encontra a receita principal", () => {
  assert.deepEqual(recipesForDish("Fricassê de frango, arroz e salada", [{ name: "Fricassê de frango" }]), [
    { name: "Fricassê de frango" },
  ]);
});
