import assert from "node:assert/strict";
import { test } from "node:test";
import { recipeInput } from "./schemas.ts";

const makeSut = (changes: Record<string, unknown> = {}) =>
  recipeInput.safeParse({
    name: "Panqueca",
    category: "Doces",
    servings: 2,
    ingredients: [],
    kcalPerServing: 200,
    ...changes,
  });

test("detalhes da receita são opcionais", () => {
  const result = makeSut();
  assert.equal(result.success, true);
  assert.deepEqual([result.data?.preparation, result.data?.prepMinutes, result.data?.notes], [null, null, null]);
});

test("aceita modo de preparo, tempo e dicas", () => {
  const result = makeSut({ preparation: "Misture tudo.\nLeve ao fogo.", prepMinutes: 15, notes: "Congela bem" });
  assert.equal(result.data?.preparation, "Misture tudo.\nLeve ao fogo.");
  assert.equal(result.data?.prepMinutes, 15);
});

test("recusa tempo inválido e texto longo demais", () => {
  assert.equal(makeSut({ prepMinutes: 0 }).success, false);
  assert.equal(makeSut({ preparation: "a".repeat(5001) }).success, false);
  assert.equal(makeSut({ notes: "a".repeat(1001) }).success, false);
});
