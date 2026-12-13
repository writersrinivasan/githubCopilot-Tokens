import test from "node:test";
import assert from "node:assert/strict";
import { needsReview } from "./fraud.mjs";

test("flags scores at or above the review threshold", () => {
  assert.equal(needsReview(70, 70), true);
  assert.equal(needsReview(71, 70), true);
  assert.equal(needsReview(69, 70), false);
});
