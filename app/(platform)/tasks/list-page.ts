import type { TaskFilterTree, TaskPreview } from "../../../types/task";
import { stageLabel } from "../../../lib/task/origin-compact";
import {
  emptyTaskFilters,
  sourcesFromFilterTree,
  taskListSearchHref,
  taskMatchesFilters,
  topicOptions,
  type TaskFilterSelection,
} from "./origin-filter";

/** Lists of rarer topics are too short to offer to search engines and assistants. */
const MIN_TASKS_PER_TOPIC = 5;

const plural = new Intl.PluralRules("lv");

export function taskCount(count: number): string {
  return `${count} ${plural.select(count) === "one" ? "uzdevums" : "uzdevumi"}`;
}

export function commonTopics(tasks: TaskPreview[]) {
  return topicOptions(tasks).filter((topic) => topic.count >= MIN_TASKS_PER_TOPIC);
}

type TaskListPage = { path: string; title: string; description: string };

const ALL_TASKS: TaskListPage = {
  path: "/tasks",
  title: "Programmēšanas uzdevumi",
  description:
    "Īsi uzdevumi iesācējiem un Latvijas informātikas olimpiādes (LIO) uzdevumi ar automātisku pārbaudi.",
};

/**
 * What a search result says about the task list. An olympiad round, PPS or a
 * topic is a page of its own; other combinations of filters count as `/tasks`.
 */
export function describeTaskList(filters: TaskFilterSelection, query: string, tasks: TaskPreview[]): TaskListPage {
  const { originId, yearId, stageId, ageGroupId, topicId, levels } = filters;
  const count = tasks.filter((task) => taskMatchesFilters(task, filters, "")).length;
  if (query.trim() !== "" || levels.length > 0 || ageGroupId || (originId && topicId) || count === 0) {
    return ALL_TASKS;
  }

  const path = taskListSearchHref("/tasks", filters, "");
  if (topicId) {
    const label = topicOptions(tasks).find((topic) => topic.id === topicId)?.label ?? topicId;
    return {
      path,
      title: `Programmēšanas uzdevumi: ${label}`,
      description: `${taskCount(count)} ar automātisku pārbaudi. Temats: ${label}.`,
    };
  }
  if (originId === "PPS") {
    return {
      path,
      title: "Programmēšanas uzdevumi iesācējiem",
      description: `${taskCount(count)} pirmajiem soļiem programmēšanā, sagatavoti kopā ar Pirmās programmēšanas skolas (PPS) skolotājiem.`,
    };
  }
  if (originId === "LIO" && (yearId || !stageId)) {
    const round = stageId ? ` ${stageLabel(stageId).toLowerCase()} kārtas` : "";
    return {
      path,
      title: `LIO${yearId ? ` ${yearId}` : ""}${round} uzdevumi`,
      description: `${taskCount(count)} no ${yearId ? `${yearId}. gada ` : ""}Latvijas informātikas olimpiādes (LIO)${round} ar automātisku pārbaudi.`,
    };
  }
  return ALL_TASKS;
}

/** Addresses of the filtered lists that are pages of their own, for the sitemap. */
export function taskListPaths(filterTree: TaskFilterTree, tasks: TaskPreview[]): string[] {
  const lio = sourcesFromFilterTree(filterTree.sources, filterTree.olympiads).find((source) => source.id === "LIO");
  const lists: Partial<TaskFilterSelection>[] = [
    { originId: "PPS" },
    { originId: "LIO" },
    ...(lio?.years ?? []).flatMap((year) => [
      { originId: "LIO", yearId: year.id },
      ...year.stages.map((stage) => ({ originId: "LIO", yearId: year.id, stageId: stage.id })),
    ]),
    ...commonTopics(tasks).map((topic) => ({ topicId: topic.id })),
  ];
  return lists.map((list) => taskListSearchHref("/tasks", { ...emptyTaskFilters, ...list }, ""));
}
