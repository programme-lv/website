import assert from "node:assert/strict";
import test from "node:test";

const { statementSummary } = await import("../lib/task/summary.ts");

test("Markdown and formulas become readable text", () => {
  assert.equal(
    statementSummary("Dots **skaitlis** $N$ ($1 \\leq N \\leq 10^5$).\n\n![Attēls](a.png){width=19em}\n\n- `ls` un [saite](https://x.lv) ."),
    "Dots skaitlis N (1 ≤ N ≤ 105). ls un saite.",
  );
});

test("long text is cut at a word", () => {
  const summary = statementSummary("vārds, ".repeat(100));
  assert.ok(summary.length <= 203);
  assert.match(summary, /vārds\.\.\.$/);
});
