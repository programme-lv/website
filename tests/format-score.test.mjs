import assert from "node:assert/strict";
import test from "node:test";

import { formatScoreChange } from "../lib/format-score.ts";

const score = (received_tenths, possible_tenths = 1000) => ({ received_tenths, possible_tenths });

test("a score change shows the maximum once", () => {
  assert.equal(formatScoreChange(score(650), score(900)), "65 → 90 / 100");
  assert.equal(formatScoreChange(score(0), score(125)), "0 → 12.5 / 100");
});

test("a score change shows both maximums if they differ", () => {
  assert.equal(formatScoreChange(score(650, 800), score(900)), "65 / 80 → 90 / 100");
});
