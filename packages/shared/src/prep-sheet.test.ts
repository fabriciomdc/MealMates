import assert from "node:assert/strict";
import { test } from "node:test";
import { MONTH_PLAN } from "./plan.ts";
import { PREP_SHEETS } from "./prep-sheet.ts";

test("toda semana do plano tem a separação completa do preparo", () => {
  assert.equal(PREP_SHEETS.length, MONTH_PLAN.length);
  for (const sheet of PREP_SHEETS) {
    for (const list of [sheet.need, sheet.freeze, sheet.ready, sheet.cut, sheet.fresh]) assert.ok(list.length > 0);
  }
});
