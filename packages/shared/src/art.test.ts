import assert from "node:assert/strict";
import { test } from "node:test";
import { dishArt } from "./art.ts";

test("ilustração segue o tipo do prato", () => {
  assert.equal(dishArt("Vitamina de mamão, banana e whey + 1 ovo cozido"), "drink");
  assert.equal(dishArt("Pão francês com patê"), "bread");
  assert.equal(dishArt("Patê de frango (80 g)"), "jar");
  assert.equal(dishArt("Tapioca de frango e queijo e legumes"), "wrap");
  assert.equal(dishArt("Ovos mexidos, arroz, feijão e legumes"), "plate");
  assert.equal(dishArt("2 ovos cozidos e 1 fruta"), "egg");
  assert.equal(dishArt("1 fruta"), "fruit");
  assert.equal(dishArt("3 bolinhas de queijo"), "bowl");
  assert.equal(dishArt("Receita sem palavra conhecida"), "plate");
});
