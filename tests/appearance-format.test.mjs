import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "./origin-compact") return nextResolve(`${specifier}.ts`, context);
    return nextResolve(specifier, context);
  },
});
const { formatAppearance, appearancesAreValid } = await import("../lib/task/appearance-format.ts");

const appearance = { olympiad: "LIO", year: "2027", stage: "school", divisions: ["junior", "senior"] };

test("appearances omit the age group when both groups are included", () => {
  assert.equal(formatAppearance(appearance), "LIO 2027, skolas kārta");
  assert.equal(formatAppearance({ ...appearance, divisions: ["junior"] }), "LIO 2027, skolas kārta, jaunākā grupa");
  assert.equal(formatAppearance({ ...appearance, divisions: ["senior"] }), "LIO 2027, skolas kārta, vecākā grupa");
  assert.equal(formatAppearance({ ...appearance, divisions: [] }), "LIO 2027, skolas kārta");
});

test("validation mirrors the appearance store", () => {
  assert.equal(appearancesAreValid([]), true);
  assert.equal(appearancesAreValid([appearance]), true);
  assert.equal(appearancesAreValid([{ ...appearance, year: "2026/2027" }]), true);
  for (const bad of [
    { ...appearance, divisions: [] },
    { ...appearance, divisions: ["junior", "junior"] },
    { ...appearance, divisions: ["both"] },
    { ...appearance, stage: "online" },
    { ...appearance, olympiad: "other" },
    { ...appearance, olympiad: "x\nX" },
    { ...appearance, year: "2023/2027" },
    { ...appearance, year: "0000" },
  ]) assert.equal(appearancesAreValid([bad]), false, JSON.stringify(bad));
  assert.equal(appearancesAreValid([appearance, { ...appearance, year: "2026/2027", divisions: ["senior"] }]), false);
});
