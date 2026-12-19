import assert from "node:assert/strict";
import { test } from "node:test";
import { prepWeek } from "./prep.ts";

test("no fim de semana a semana atual mostra o preparo da próxima", () => {
  assert.equal(prepWeek(3, { week: 3, day: 5 }), 0);
  assert.equal(prepWeek(0, { week: 0, day: 6 }), 1);
});

test("nos dias úteis ou em outra semana mostra o preparo da semana escolhida", () => {
  assert.equal(prepWeek(0, { week: 0, day: 2 }), 0);
  assert.equal(prepWeek(2, { week: 0, day: 5 }), 2);
});
