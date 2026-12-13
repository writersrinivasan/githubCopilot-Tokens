import test from "node:test";
import assert from "node:assert/strict";
import { recognizedRevenue } from "./report.mjs";

test("excludes refunded orders from revenue", () => {
  assert.equal(recognizedRevenue([{ amount: 100, refunded: false }, { amount: 40, refunded: true }]), 100);
  assert.equal(recognizedRevenue([]), 0);
});
