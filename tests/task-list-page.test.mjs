import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// The Next.js bundler resolves extensionless TypeScript imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/\/(origin-filter|origin-compact|difficulty)$/.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { parseTaskListSearchParams } = await import("../app/(platform)/tasks/origin-filter.ts");
const { describeTaskList, taskListPaths } = await import("../app/(platform)/tasks/list-page.ts");

const task = {
  source_id: "LIO", origin_olympiad: "LIO", origin_year: "2025/2026", olymp_stage: "municipal", origin_divisions: ["junior"],
  difficulty_rating: 1, highlighted_tags: [{ id: "graphs", label: "grafi" }],
};
const tasks = [task, task, { source_id: "PPS", difficulty_rating: 1 }];
const describe = (search) => {
  const { filters, query } = parseTaskListSearchParams(new URLSearchParams(search));
  return describeTaskList(filters, query, tasks);
};

test("an olympiad round, PPS and a topic have their own title and address", () => {
  assert.deepEqual(describe("stage=municipal&year=2026&origin=LIO"), {
    path: "/tasks?origin=LIO&year=2026&stage=municipal",
    title: "LIO 2026 novada kārtas uzdevumi",
    description: "2 uzdevumi no 2026. gada Latvijas informātikas olimpiādes (LIO) novada kārtas ar automātisku pārbaudi.",
  });
  assert.equal(describe("origin=LIO&year=2026").title, "LIO 2026 uzdevumi");
  assert.equal(describe("origin=LIO").title, "LIO uzdevumi");
  assert.equal(describe("origin=PPS").title, "Pirmās programmēšanas skolas (PPS) uzdevumi");
  assert.equal(describe("level=2,1").title, "Programmēšanas uzdevumi iesācējiem");
  assert.equal(describe("level=2,1").path, "/tasks?level=1,2");
  assert.equal(describe("topic=graphs").title, "Programmēšanas uzdevumi: grafi");
});

test("other combinations and empty lists count as the whole list", () => {
  for (const search of [
    "", "q=grafi", "level=1", "origin=LIO&topic=graphs", "origin=LIO&stage=municipal", "origin=other",
    "origin=LIO&year=2026&stage=municipal&age=junior", "origin=LIO&year=1999", "topic=none", "topic=graphs&level=1", "origin=PPS&level=1,2", "q=a&level=1,2",
  ]) {
    assert.equal(describe(search).path, "/tasks", search);
  }
});

test("every address in the sitemap is a page of its own", () => {
  const paths = taskListPaths({
    olympiads: [],
    sources: [{ id: "LIO", kind: "olympiad", count: 2, years: [{ id: "2026", count: 2, stages: [{ id: "municipal", count: 2, divisions: [] }] }] }],
  }, tasks);
  assert.deepEqual(paths, [
    "/tasks?level=1,2", "/tasks?origin=PPS", "/tasks?origin=LIO", "/tasks?origin=LIO&year=2026", "/tasks?origin=LIO&year=2026&stage=municipal",
  ]);
  for (const path of paths) assert.equal(describe(path.split("?")[1]).path, path);
});
