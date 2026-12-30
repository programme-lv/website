import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

// The Next.js bundler resolves extensionless TypeScript imports.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (/\/(appearance-format|origin-compact|difficulty|trace)$/.test(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { renderTaskMarkdown } = await import("../lib/task/markdown.ts");

const task = {
  short_task_id: "flizes", task_full_name: "Flīzes", source_id: "LIO", origin_olympiad: "LIO",
  origin_notes_short: { lv: "Uzdevums no 2024. g. LIO skolas kārtas; abām grupām." },
  difficulty_rating: 2, cpu_time_limit_seconds: 0.5, memory_limit_megabytes: 64, testing_type: "checker",
  default_md_statement: {
    story: "Dots $N$.\n\n![Flīze](a.png){width=19em}\n\n<img src=\"b.png\" width=300/>", input: "Skaitlis $N$.", output: "Atbilde.",
  },
  statement_images: [
    { filename: "a.png", http_url: "https://api.programme.lv/a.webp" },
    { filename: "b.png", http_url: "https://api.programme.lv/b.webp" },
  ],
  statement_subtasks: [{ subtask: 1, score: 40, descriptions: { lv: "$N \\leq 5$" } }],
  examples: [{ input: "3\n", output: "4\n", md_note: "Skaties attēlu." }, { input: "5", output: "6" }],
  visible_input_subtasks: [{ subtask: 1, inputs: [{ test_id: 1, input: "1\n" }] }],
};

test("a task becomes Markdown with the sections of its page", () => {
  assert.equal(renderTaskMarkdown(task, "https://programme.lv"), `# Flīzes

- Uzdevuma lapa: https://programme.lv/tasks/flizes
- Grūtība: 2/5 (iesildošs)
- Uzdevums no 2024. g. LIO skolas kārtas; abām grupām.
- Ierobežojumi: 0.5 s, 64 MB

## Stāsts

Dots $N$.

![Flīze](https://api.programme.lv/a.webp)

<img src="https://api.programme.lv/b.webp" width=300/>

## Ievaddati

Skaitlis $N$.

## Izvaddati

Atbilde.

## Apakšuzdevumi un to vērtēšana

- 1. apakšuzdevums, punkti: 40. $N \\leq 5$

## Piemēri

### 1. piemērs

Ievaddati:

\`\`\`
3
\`\`\`

Izvaddati:

\`\`\`
4
\`\`\`

Piezīme: Skaties attēlu.

### 2. piemērs

Ievaddati:

\`\`\`
5
\`\`\`

Izvaddati:

\`\`\`
6
\`\`\`

## 1. apakšuzdevuma ievaddati

\`\`\`
1
\`\`\`
`);
});

test("an interactive example says who sent each message", () => {
  const text = renderTaskMarkdown({
    ...task, testing_type: "interactor", visible_input_subtasks: [],
    examples: [{ input: "", output: "", trace: "6\n---\n3\n" }],
  }, "https://programme.lv");
  assert.ok(text.includes("## Piemērs\n\nVērtēšanas sistēma:\n\n```\n6\n```\n\nJūsu programma:\n\n```\n3\n```"));
  assert.ok(text.includes("[šeit](https://programme.lv/help/interactive)"));
});
