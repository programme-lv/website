import type { TaskAppearance } from "../../types/task";
import { normalizeOriginYear, stageLabel } from "./origin-compact";

export const APPEARANCE_STAGES = ["school", "municipal", "national", "selection"] as const;

export function formatAppearance(appearance: TaskAppearance): string {
  const divisions = appearance.divisions;
  let group = "";
  if (divisions.includes("junior") && divisions.includes("senior") && divisions.length === 2) {
    group = "jaunākā un vecākā grupa";
  } else if (divisions.length === 1) {
    const labels: Record<string, string> = { junior: "jaunākā grupa", senior: "vecākā grupa" };
    group = labels[divisions[0]] ?? divisions[0];
  } else if (divisions.length > 0) {
    group = divisions.join(", ");
  }
  const stage = stageLabel(appearance.stage).toLowerCase();
  return [
    `${appearance.olympiad} ${normalizeOriginYear(appearance.year)}`,
    stage ? `${stage} kārta` : "",
    group,
  ].filter(Boolean).join(", ");
}

// Mirrors the appearance store's normalization and validation, including duplicate tuples.
export function appearancesAreValid(appearances: TaskAppearance[]): boolean {
  const seen = new Set<string>();
  return appearances.every((appearance) => {
    const olympiad = appearance.olympiad.trim();
    const rawYear = appearance.year.trim();
    const year = normalizeOriginYear(rawYear);
    if (!olympiad || ["other", "pps"].includes(olympiad.toLowerCase()) || [...olympiad].length > 100 ||
        /[\p{Cc}\p{Cs}]/u.test(olympiad) || !/^\d{4}(\/\d{4})?$/.test(rawYear) ||
        !/^\d{4}$/.test(year) || year === "0000" ||
        !APPEARANCE_STAGES.some((stage) => stage === appearance.stage) ||
        appearance.divisions.length < 1 || appearance.divisions.length > 2 ||
        appearance.divisions.some((division) => division !== "junior" && division !== "senior") ||
        new Set(appearance.divisions).size !== appearance.divisions.length) {
      return false;
    }
    const key = JSON.stringify([olympiad, year, appearance.stage]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
