import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// The Next.js bundler resolves extensionless TypeScript imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/\/(list-page|origin-filter|origin-compact|appearance-format|difficulty)$/.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { renderLlmsTxt } = await import("../lib/llms-txt.ts");

const graphs = [{ id: "graphs", label: "grafi" }];
const lio = (id, tags) => ({
  short_id: id, full_name: `Uzdevums ${id}`, difficulty_rating: 4, source_id: "LIO",
  origin_olympiad: "LIO", origin_year: "2023/2024", olymp_stage: "national", highlighted_tags: tags,
});
const text = renderLlmsTxt({
  siteUrl: "https://programme.lv",
  tasks: [
    ...["a", "b", "c", "d", "e"].map((id) => lio(id, graphs)),
    {
      ...lio("f", [{ id: "sets", label: "kopas" }]),
      appearances: [{ olympiad: "LIO", year: "2027", stage: "school", divisions: [] }],
    },
    { short_id: "piena-iepirkums", full_name: "Piena iepirkums", difficulty_rating: 1, source_id: "PPS" },
  ],
  filterTree: {
    olympiads: [],
    sources: [
      { id: "LIO", kind: "olympiad", count: 6, years: [{ id: "2024", count: 6, stages: [{ id: "national", count: 6, divisions: [] }] }] },
      { id: "PPS", kind: "institution", count: 1, years: [] },
    ],
  },
  languages: ["Python 3.13", "C++17"],
});

test("llms.txt has the structure from llmstxt.org", () => {
  const lines = text.split("\n");
  assert.equal(lines[0], "# Programme.lv");
  assert.match(lines[2], /^> \S/);
  assert.equal(lines.filter((line) => line.startsWith("# ")).length, 1);

  // A section is a heading, at most one paragraph, and links with notes.
  for (const section of text.split(/^## /m).slice(1)) {
    const [, ...blocks] = section.trim().split("\n\n");
    assert.ok(blocks.length === 1 || blocks.length === 2, section);
    for (const line of blocks.at(-1).split("\n")) {
      assert.match(line, /^- \[[^\]]+\]\(https:\/\/programme\.lv\/[^\s)]+\): \S.*$/);
    }
  }
});

test("llms.txt describes the current tasks and languages", () => {
  for (const expected of [
    "Arhīvā ir 7 uzdevumi.",
    "1 - vienkāršs (1), 2 - iesildošs (0)",
    "Pieejamās valodas: Python 3.13, C++17.",
    "(https://programme.lv/tasks?level=1,2): 1 uzdevums iesācējiem",
    "- [LIO 2024, valsts kārta](https://programme.lv/tasks?origin=LIO&year=2024&stage=national): 6 uzdevumi",
    "- [grafi](https://programme.lv/tasks?topic=graphs): 5 uzdevumi",
    "- [Piena iepirkums](https://programme.lv/tasks/piena-iepirkums): grūtība 1/5; PPS",
    "- [Uzdevums a](https://programme.lv/tasks/a): grūtība 4/5; LIO 2024, valsts kārta\n",
    "- [Uzdevums f](https://programme.lv/tasks/f): grūtība 4/5; LIO 2024, valsts kārta; LIO 2027, skolas kārta\n",
  ]) {
    assert.ok(text.includes(expected), expected);
  }
  assert.ok(!text.includes("topic=sets"));
  assert.ok(text.indexOf("/tasks/piena-iepirkums") < text.indexOf("/tasks/a)"), "easier tasks come first");
});
