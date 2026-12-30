import type { Example, StatementImage, Task } from "@/types/task";
import { formatAppearance } from "./appearance-format";
import { DIFFICULTIES } from "./difficulty";
import { PPS_SOURCE_NAME } from "./origin-compact";
import { parseTrace } from "./trace";

export const INTERACTIVE_NOTE = 'Lai garantētu, ka jūsu programmas "vaicājumus" saņem vērtēšanas sistēma, jums ir "jāsinhronizē" (*flush*) izvaddatu plūsma (*stdout*) pēc katra vaicājuma. Vairāk par datu ievadi un izvadi interaktīvajos uzdevumos lasiet [šeit](/help/interactive).';

function codeBlock(content: string): string {
  return `\`\`\`\n${content.replace(/\n$/, "")}\n\`\`\``;
}

/** Statements refer to images by file name and to our pages by path. */
function withFullAddresses(markdown: string, images: StatementImage[], siteUrl: string): string {
  const text = images.reduce(
    (result, image) => result
      .replaceAll(`](${image.filename})`, `](${image.http_url})`)
      .replaceAll(`src="${image.filename}"`, `src="${image.http_url}"`),
    markdown,
  );
  return text
    .replace(/(!\[[^\]]*\]\([^)]*\))\{[^}]*\}/g, "$1")
    .replaceAll("](/", `](${siteUrl}/`);
}

function exampleBlocks(example: Example): string[] {
  const data = example.trace
    ? parseTrace(example.trace).flatMap(({ side, text }) => [
        side === "judge" ? "Vērtēšanas sistēma:" : "Jūsu programma:",
        codeBlock(text),
      ])
    : ["Ievaddati:", codeBlock(example.input), "Izvaddati:", codeBlock(example.output)];
  return example.md_note ? [...data, `Piezīme: ${example.md_note.trim()}`] : data;
}

/**
 * The task page as Markdown, for AI assistants. Sections and their order match
 * `task-page.tsx`.
 */
export function renderTaskMarkdown(task: Task, siteUrl: string): string {
  const statement = task.default_md_statement;
  const subtasks = task.statement_subtasks ?? [];
  const examples = task.examples ?? [];
  const difficulty = DIFFICULTIES[task.difficulty_rating];
  const origin = task.source_id === "PPS"
    ? `Avots: ${PPS_SOURCE_NAME} (PPS)`
    : task.origin_notes_short?.lv || task.origin_notes?.lv;

  const blocks = [
    `# ${task.task_full_name}`,
    [
      `- Uzdevuma lapa: ${siteUrl}/tasks/${encodeURIComponent(task.short_task_id)}`,
      difficulty && `- Grūtība: ${task.difficulty_rating}/5 (${difficulty.label})`,
      origin && `- ${origin}`,
      `- Ierobežojumi: ${task.cpu_time_limit_seconds} s, ${task.memory_limit_megabytes} MB`,
    ].filter(Boolean).join("\n"),
  ];
  const section = (title: string, ...content: (string | undefined)[]) => {
    const present = content.map((block) => block?.trim()).filter((block): block is string => !!block);
    if (present.length > 0) blocks.push(`## ${title}`, ...present);
  };

  section("Stāsts", statement?.story);
  section("Ievaddati", statement?.input);
  section("Izvaddati", statement?.output);
  section("Komunikācija", statement?.talk);
  section(
    "Apakšuzdevumi un to vērtēšana",
    subtasks.map(({ subtask, score, descriptions }) => (
      `- ${subtask}. apakšuzdevums, punkti: ${score}. ${(descriptions.lv ?? "").trim()}`
    )).join("\n"),
    subtasks.length > 0 ? statement?.scoring : undefined,
  );
  if (statement?.example) {
    section("Piemērs", statement.example);
  } else if (examples.length === 1) {
    section("Piemērs", ...exampleBlocks(examples[0]));
  } else {
    section("Piemēri", ...examples.flatMap((example, i) => [`### ${i + 1}. piemērs`, ...exampleBlocks(example)]));
  }
  section(
    "Piezīmes",
    statement?.notes || (task.testing_type === "interactor" ? INTERACTIVE_NOTE : undefined),
    task.appearances?.length ? `Izmantots arī: ${task.appearances.map(formatAppearance).join("; ")}.` : undefined,
  );
  for (const { subtask, inputs } of task.visible_input_subtasks ?? []) {
    section(`${subtask}. apakšuzdevuma ievaddati`, ...inputs.map(({ input }) => codeBlock(input)));
  }

  return withFullAddresses(blocks.join("\n\n"), task.statement_images ?? [], siteUrl) + "\n";
}
