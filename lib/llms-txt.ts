import type { TaskFilterTree, TaskPreview } from "@/types/task";
import { BEGINNER_PATH, commonTopics, taskCount } from "../app/(platform)/tasks/list-page";
import {
  decorateOriginTree,
  emptyTaskFilters,
  sourcesFromFilterTree,
  taskListSearchHref,
  type TaskFilterSelection,
} from "../app/(platform)/tasks/origin-filter";
import { formatAppearance } from "./task/appearance-format";
import { DIFFICULTIES, DIFFICULTY_LEVELS } from "./task/difficulty";

/** Every contest that used the task, so that the list agrees with the counts per round. */
function taskOrigins(task: TaskPreview): string[] {
  if (task.source_id === "PPS") return ["PPS"];
  const original = { olympiad: task.origin_olympiad ?? "", year: task.origin_year ?? "", stage: task.olymp_stage ?? "" };
  return [original, ...(task.appearances ?? [])]
    .filter((origin) => origin.olympiad === "LIO" && origin.stage)
    .map((origin) => formatAppearance({ ...origin, divisions: [] }));
}

/**
 * The text of `/llms.txt`: what the website is and where to start, for AI
 * assistants. The format is described at https://llmstxt.org. Links are absolute
 * so that an assistant can pass them on as they are.
 */
export function renderLlmsTxt({
  siteUrl,
  tasks,
  filterTree,
  languages,
}: {
  siteUrl: string;
  tasks: TaskPreview[];
  filterTree: TaskFilterTree;
  /** Names of the languages in which solutions are accepted. */
  languages: string[];
}): string {
  const link = (title: string, path: string, note: string) => `- [${title}](${siteUrl}${path}): ${note}`;
  const filtered = (filters: Partial<TaskFilterSelection>) =>
    taskListSearchHref("/tasks", { ...emptyTaskFilters, ...filters }, "");

  const sources = decorateOriginTree(sourcesFromFilterTree(filterTree.sources, filterTree.olympiads));
  const lioYears = sources.find((source) => source.id === "LIO")?.years ?? [];
  const ppsCount = sources.find((source) => source.id === "PPS")?.count ?? 0;
  const atLevel = (level: number) => tasks.filter((task) => task.difficulty_rating === level).length;
  const levels = DIFFICULTY_LEVELS.map((level) => `${level} - ${DIFFICULTIES[level].label} (${atLevel(level)})`);

  return `# Programme.lv

> Programme.lv ir programmēšanas uzdevumu arhīvs ar automātisku risinājumu pārbaudi. Tajā ir gan īsi uzdevumi iesācējiem, gan Latvijas informātikas olimpiādes (LIO) uzdevumi.

In English: Programme.lv is an online judge with programming tasks, from short exercises for beginners to tasks from the Latvian Olympiad in Informatics (LIO).

Vietne noder skolēniem, kuri sāk programmēt vai gatavojas informātikas olimpiādei, kā arī studentiem un skolotājiem.

- Arhīvā ir ${taskCount(tasks.length)}. Grūtības pakāpes un uzdevumu skaits: ${levels.join(", ")}.
- Uzdevumus var lasīt bez konta. Lai iesūtītu risinājumu, vajadzīgs konts.
- Risinājumu var rakstīt pārlūkprogrammā. Pieejamās valodas: ${languages.join(", ")}.
- Risinājumu automātiski pārbauda ar testiem. Daudzos uzdevumos punktus var saņemt arī par daļēju risinājumu.
- Programme.lv nav programmēšanas kurss. Tā ir vieta, kur skolā vai citur apgūto nostiprināt ar uzdevumiem.
- Uzdevumi paredzēti patstāvīgai risināšanai.
- Uzdevuma teksts Markdown formātā ir tā paša uzdevuma adresē ar galotni ".md", piemēram, ${siteUrl}/tasks/aplusb.md.

## Kur sākt

${[
    link("Vienkāršie un iesildošie uzdevumi", BEGINNER_PATH, `${taskCount(atLevel(1) + atLevel(2))} iesācējiem (1. un 2. grūtības pakāpe)`),
    link("Pirmās programmēšanas skolas (PPS) uzdevumi", filtered({ originId: "PPS" }), `${taskCount(ppsCount)} pirmajiem soļiem programmēšanā, sagatavoti kopā ar PPS skolotājiem`),
    link("Uzdevumu saraksts", "/tasks", "visi uzdevumi, kurus var meklēt un atlasīt pēc grūtības, temata un avota"),
  ].join("\n")}

## Latvijas informātikas olimpiāde

${lioYears
    .flatMap((year) => year.stages.map((stage) => link(
      formatAppearance({ olympiad: "LIO", year: year.id, stage: stage.id, divisions: [] }),
      filtered({ originId: "LIO", yearId: year.id, stageId: stage.id }),
      taskCount(stage.count),
    )))
    .join("\n")}

## Temati

${commonTopics(tasks)
    .map((topic) => link(topic.label, filtered({ topicId: topic.id }), taskCount(topic.count)))
    .join("\n")}

## Skolotājiem

${link("Klases", "/changelog/klases", "skolotājs izveido klasi, uzdod tai uzdevumus un redz skolēnu rezultātus; lapā aprakstīts, kā iegūt skolotāja kontu")}

## Par vietni

${[
    link("Par mums", "/about", "mērķi, vēsture un saziņa"),
    link("Jaunumi", "/changelog", "jauni uzdevumi un iespējas"),
    link("Interaktīvie uzdevumi", "/help/interactive", "kā risināt uzdevumus, kuros programma sazinās ar vērtēšanas sistēmu"),
  ].join("\n")}

## Visi uzdevumi

Sakārtoti no vieglākajiem līdz grūtākajiem.

${[...tasks]
    .sort((a, b) => a.difficulty_rating - b.difficulty_rating)
    .map((task) => link(
      task.full_name,
      `/tasks/${encodeURIComponent(task.short_id)}`,
      [`grūtība ${task.difficulty_rating}/5`, ...taskOrigins(task)].join("; "),
    ))
    .join("\n")}
`;
}
