import test from "node:test";
import assert from "node:assert/strict";
import { availableStock } from "./inventory.mjs";

test("available stock never falls below zero", () => {
  assert.equal(availableStock(10, 4), 6);
  assert.equal(availableStock(4, 10), 0);
  assert.equal(availableStock(5, 5), 0);
});
