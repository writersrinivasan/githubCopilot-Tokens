import test from "node:test";
import assert from "node:assert/strict";
import { monthlyPrice } from "./pricing.mjs";

test("charges for each seat", () => {
  assert.equal(monthlyPrice(1, 25), 25);
  assert.equal(monthlyPrice(4, 25), 100);
  assert.equal(monthlyPrice(0, 25), 0);
});
