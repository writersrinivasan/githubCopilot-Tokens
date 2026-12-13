import test from "node:test";
import assert from "node:assert/strict";
import { totalAfterDiscount } from "./checkout.mjs";

test("applies percentage discounts to the total", () => {
  assert.equal(totalAfterDiscount(200, 10), 180);
  assert.equal(totalAfterDiscount(200, 0), 200);
  assert.equal(totalAfterDiscount(80, 100), 0);
});
