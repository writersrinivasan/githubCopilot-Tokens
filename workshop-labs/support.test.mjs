import test from "node:test";
import assert from "node:assert/strict";
import { urgentCount } from "./support.mjs";

test("counts urgent tickets regardless of case", () => {
  assert.equal(urgentCount([{ severity: "urgent" }, { severity: "URGENT" }, { severity: "normal" }]), 2);
  assert.equal(urgentCount([]), 0);
});
