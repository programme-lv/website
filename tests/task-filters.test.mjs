import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// The Next.js bundler resolves extensionless TypeScript imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/\/lib\/task\/(origin-compact|difficulty)$/.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { emptyTaskFilters, topicOptions, parseTaskListSearchParams, taskListSearchHref, taskMatchesFilters, sourcesFromFilterTree, decorateOriginTree } = await import("../app/(platform)/tasks/origin-filter.ts");

const sources = [
  { id: "LIO", kind: "olympiad", count: 1, years: [] },
  { id: "PPS", kind: "institution", count: 1, years: [] },
  { id: "other", kind: "other", count: 1, years: [] },
];
const task = { full_name: "Piena iepirkums", source_id: "PPS", difficulty_rating: 1 };

test("LIO URL round-trips and structured filters still apply", () => {
  const { filters, query } = parseTaskListSearchParams(new URLSearchParams("origin=LIO&year=2025&stage=national&age=junior"));
  assert.equal(taskListSearchHref("/tasks", filters, query), "/tasks?origin=LIO&year=2025&stage=national&age=junior");
  const lio = { ...task, source_id: "LIO", origin_year: "2024/2025", olymp_stage: "national", origin_divisions: ["junior"] };
  assert.equal(taskMatchesFilters(lio, filters, "", sources), true);
  assert.equal(taskMatchesFilters({ ...lio, olymp_stage: "school" }, filters, "", sources), false);
});

test("institution and other ignore stale olympiad parameters", () => {
  const { filters } = parseTaskListSearchParams(new URLSearchParams("origin=PPS&year=2025&stage=national&age=junior"));
  assert.equal(taskListSearchHref("/tasks", { ...filters, yearId: null, stageId: null, ageGroupId: null }, ""), "/tasks?origin=PPS");
  assert.equal(taskMatchesFilters(task, filters, "piena", sources), true);
  assert.equal(taskMatchesFilters(task, { ...filters, originId: "other" }, "", sources), false);
  assert.equal(taskMatchesFilters({ ...task, source_id: "other" }, { ...filters, originId: "other" }, "", sources), true);
  assert.equal(taskMatchesFilters(task, filters, "not found", sources), false);
});

test("older responses fall back to olympiads and origin_olympiad", () => {
  const fallback = sourcesFromFilterTree(undefined, [{ id: "LIO", count: 1, years: [] }, { id: "other", count: 1, years: [] }]);
  assert.deepEqual(fallback.map((s) => s.kind), ["olympiad", "other"]);
  assert.equal(sourcesFromFilterTree([], fallback).length, 0);
  assert.equal(taskMatchesFilters({ ...task, source_id: undefined, origin_olympiad: "LIO" }, { ...emptyTaskFilters, originId: "LIO" }, "", fallback), true);
  assert.equal(decorateOriginTree(sources)[1].fullName, "Pirmā programmēšanas skola");
});

test("appearances match a complete tuple without duplicating tasks", () => {
  const reused = { ...task, source_id: "LIO", origin_year: "2020", olymp_stage: "national", origin_divisions: ["senior"], appearances: [
    { olympiad: "LIO", year: "2027", stage: "school", divisions: ["junior"] },
    { olympiad: "BOI", year: "2027", stage: "national", divisions: ["senior"] },
    { olympiad: "LIO", year: "2027", stage: "school", divisions: ["junior"] },
  ] };
  const selection = { ...emptyTaskFilters, originId: "LIO", yearId: "2027", stageId: "school", ageGroupId: "junior" };
  assert.equal([reused].filter(t => taskMatchesFilters(t, selection, "", sources)).length, 1);
  assert.equal(taskMatchesFilters(reused, { ...selection, yearId: "2020", stageId: "national", ageGroupId: "senior" }, "", sources), true);
  assert.equal(taskMatchesFilters(reused, { ...selection, stageId: "national" }, "", sources), false);
  assert.equal(taskMatchesFilters(reused, { ...selection, ageGroupId: "senior" }, "", sources), false);
  assert.equal(taskMatchesFilters(reused, { ...selection, originId: "BOI" }, "", sources), false);
  assert.equal(taskMatchesFilters({ ...reused, appearances: undefined }, selection, "", sources), false);
  assert.equal(taskMatchesFilters({ ...reused, appearances: [] }, { ...selection, yearId: "2020", stageId: "national", ageGroupId: "senior" }, "", sources), true);
});

test("difficulty and topic filters combine and round-trip", () => {
  const { filters, query } = parseTaskListSearchParams(new URLSearchParams("level=2,1,9&topic=loops&origin=PPS"));
  assert.deepEqual(filters.levels, [1, 2]);
  assert.equal(taskListSearchHref("/tasks", filters, query), "/tasks?level=1,2&topic=loops&origin=PPS");
  const loops = { ...task, highlighted_tags: [{ id: "loops", label: "cikli" }] };
  assert.equal(taskMatchesFilters(loops, filters, "", sources), true);
  assert.equal(taskMatchesFilters({ ...loops, difficulty_rating: 3 }, filters, "", sources), false);
  assert.equal(taskMatchesFilters(task, filters, "", sources), false);
});

test("search ignores diacritics and finds topics", () => {
  const luize = { ...task, full_name: "Mona Luīze", highlighted_tags: [{ id: "dynamic-programming", label: "dinamiskā programmēšana", abbreviation: "DP" }] };
  for (const query of ["luize", "LUĪZE", " mona ", "dinamiska", "dp"]) {
    assert.equal(taskMatchesFilters(luize, emptyTaskFilters, query), true, query);
  }
  assert.equal(taskMatchesFilters(luize, emptyTaskFilters, "piena"), false);
  assert.equal(taskMatchesFilters({ ...task, full_name: "Ķēde", origin_note: "LIO" }, emptyTaskFilters, "kedeLIO"), false);
});

test("topic options are counted and sorted in Latvian", () => {
  const tag = (id, label) => ({ id, label });
  const options = topicOptions([
    { ...task, highlighted_tags: [tag("grids", "režģi"), tag("sets", "kopas")] },
    { ...task, highlighted_tags: [tag("sets", "kopas")] },
    { ...task, highlighted_tags: [tag("numbers", "ķēdes")] },
    task,
  ]);
  assert.deepEqual(options.map((o) => [o.label, o.count]), [["kopas", 2], ["ķēdes", 1], ["režģi", 1]]);
});
