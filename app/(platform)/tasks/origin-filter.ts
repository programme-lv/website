import type { TaskFilterOlympiad, TaskFilterSource, TaskPreview } from "../../../types/task";
import {
  normalizeOriginYear,
  PPS_SOURCE_NAME,
  stageLabel,
} from "../../../lib/task/origin-compact";

export type TaskFilterSelection = {
  originId: string | null;
  yearId: string | null;
  stageId: string | null;
  ageGroupId: string | null;
};

export const emptyTaskFilters: TaskFilterSelection = {
  originId: null,
  yearId: null,
  stageId: null,
  ageGroupId: null,
};

export const TASK_LIST_SEARCH_KEYS = {
  query: "q",
  origin: "origin",
  year: "year",
  stage: "stage",
  age: "age",
} as const;

type SearchParamValue = string | string[] | undefined;
type SearchParamGetter = { get(name: string): string | null };
type SearchParamInput =
  | SearchParamGetter
  | Readonly<Record<string, SearchParamValue>>;

function firstSearchParam(value: SearchParamValue | null): string | null {
  if (value == null) {
    return null;
  }
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw.trim();
  return trimmed === "" ? null : trimmed;
}

function isSearchParamGetter(input: SearchParamInput): input is SearchParamGetter {
  return typeof (input as SearchParamGetter).get === "function";
}

function readSearchParam(input: SearchParamInput, key: string): string | null {
  if (isSearchParamGetter(input)) {
    return firstSearchParam(input.get(key));
  }
  return firstSearchParam(input[key]);
}

export function parseTaskListSearchParams(input: SearchParamInput): {
  filters: TaskFilterSelection;
  query: string;
} {
  const originId = readSearchParam(input, TASK_LIST_SEARCH_KEYS.origin);
  return {
    query: readSearchParam(input, TASK_LIST_SEARCH_KEYS.query) ?? "",
    filters: {
      originId,
      yearId: originId ? readSearchParam(input, TASK_LIST_SEARCH_KEYS.year) : null,
      stageId: originId ? readSearchParam(input, TASK_LIST_SEARCH_KEYS.stage) : null,
      ageGroupId: originId ? readSearchParam(input, TASK_LIST_SEARCH_KEYS.age) : null,
    },
  };
}

export function taskListSearchHref(
  pathname: string,
  filters: TaskFilterSelection,
  query: string,
): string {
  const params = new URLSearchParams();
  const trimmedQuery = query.trim();
  if (trimmedQuery !== "") {
    params.set(TASK_LIST_SEARCH_KEYS.query, trimmedQuery);
  }
  if (filters.originId) {
    params.set(TASK_LIST_SEARCH_KEYS.origin, filters.originId);
    if (filters.yearId) {
      params.set(TASK_LIST_SEARCH_KEYS.year, filters.yearId);
    }
    if (filters.stageId) {
      params.set(TASK_LIST_SEARCH_KEYS.stage, filters.stageId);
    }
    if (filters.ageGroupId) {
      params.set(TASK_LIST_SEARCH_KEYS.age, filters.ageGroupId);
    }
  }
  const qs = params.toString();
  return qs === "" ? pathname : `${pathname}?${qs}`;
}

export function taskFiltersAreActive(value: TaskFilterSelection): boolean {
  return value.originId != null;
}

const SOURCE_NAMES: Record<string, string> = {
  LIO: "Latvijas informātikas olimpiāde",
  BOI: "Baltijas informātikas olimpiāde",
  IOI: "Starptautiskā informātikas olimpiāde",
  PPS: PPS_SOURCE_NAME,
};

const AGE_GROUP_LABELS: Record<string, string> = {
  junior: "Jaunākā (8.–10. kl.)",
  senior: "Vecākā (11.–12. kl.)",
  both: "Abas (8.–12. kl.)",
};

export type AgeGroupNode = {
  id: string;
  label: string;
  count: number;
};

export type StageNode = {
  id: string;
  label: string;
  count: number;
  ageGroups: AgeGroupNode[];
};

export type YearNode = {
  id: string;
  label: string;
  count: number;
  stages: StageNode[];
};

export type OriginNode = {
  id: string;
  label: string;
  fullName: string;
  count: number;
  kind: TaskFilterSource["kind"];
  logo?: "lio" | "pps";
  years: YearNode[];
};

export function normalizeOlympiad(raw?: string): string {
  const value = (raw ?? "").trim();
  return value === "" ? "other" : value;
}

export function normalizeYear(raw?: string): string {
  return normalizeOriginYear(raw);
}

export function divisionKind(divisions?: string[]): string {
  const junior = (divisions ?? []).includes("junior");
  const senior = (divisions ?? []).includes("senior");
  if (junior && senior && (divisions ?? []).length === 2) {
    return "both";
  }
  if (junior && (divisions ?? []).length === 1) {
    return "junior";
  }
  if (senior && (divisions ?? []).length === 1) {
    return "senior";
  }
  return "";
}

export function sourcesFromFilterTree(sources: TaskFilterSource[] | undefined, olympiads: TaskFilterOlympiad[]): TaskFilterSource[] {
  return sources ?? olympiads.map((item) => ({ ...item, kind: item.id === "other" ? "other" : "olympiad" }));
}

export function decorateOriginTree(sources: TaskFilterSource[]): OriginNode[] {
  return sources.map((source) => ({
    id: source.id,
    label: source.id === "other" ? "Citi" : source.id,
    fullName: SOURCE_NAMES[source.id] ?? "",
    count: source.count,
    kind: source.kind,
    logo: source.id === "LIO" ? "lio" : source.id === "PPS" ? "pps" : undefined,
    years: (source.kind === "olympiad" ? source.years : []).map((year) => ({
      id: year.id,
      label: `${year.id}.\u00A0g.`,
      count: year.count,
      stages: year.stages.map((stage) => ({
        id: stage.id,
        label: stageLabel(stage.id),
        count: stage.count,
        ageGroups: stage.divisions.map((division) => ({
          id: division.id,
          count: division.count,
          label: AGE_GROUP_LABELS[division.id] ?? division.id,
        })),
      })),
    })),
  }));
}

export function taskMatchesFilters(
  task: TaskPreview,
  filters: TaskFilterSelection,
  query: string,
  sources?: TaskFilterSource[],
): boolean {
  const kind = sources?.find((item) => item.id === filters.originId)?.kind
    ?? (filters.originId === "PPS" || filters.originId === "other" ? "other" : "olympiad");
  const tuples = [
    {
      source: task.source_id?.trim() || normalizeOlympiad(task.origin_olympiad),
      year: task.origin_year,
      stage: task.olymp_stage,
      divisions: task.origin_divisions,
    },
    ...(task.appearances ?? []).map((appearance) => ({
      source: appearance.olympiad,
      year: appearance.year,
      stage: appearance.stage,
      divisions: appearance.divisions,
    })),
  ];
  if (filters.originId != null && !tuples.some((tuple) => (
    tuple.source === filters.originId && (kind !== "olympiad" || (
      (filters.yearId == null || normalizeYear(tuple.year) === filters.yearId) &&
      (filters.stageId == null || tuple.stage === filters.stageId) &&
      (filters.ageGroupId == null || divisionKind(tuple.divisions) === filters.ageGroupId)
    ))
  ))) {
    return false;
  }
  const needle = query.trim().toLowerCase();
  if (needle === "") {
    return true;
  }
  const haystack = [
    task.full_name,
    task.origin_note,
    task.origin_note_short,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}
