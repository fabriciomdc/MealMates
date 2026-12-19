import assert from "node:assert/strict";
import { test } from "node:test";
import { MONTH_PLAN } from "./plan.ts";
import { PORTIONS } from "./portions.ts";

test("todo prato do plano tem porção definida", () => {
  const missing = MONTH_PLAN.flat(2)
    .map((item) => item.name)
    .filter((name) => !PORTIONS[name]);
  assert.deepEqual(missing, []);
});
