import type { Assignment, ClassMember, ClassScore, ClassTask } from "@/types/class";

/** `2026-12-29` as `29.12.` */
export function formatDueOn(dueOn: string): string {
  const [, month, day] = dueOn.split("-");
  return `${Number(day)}.${Number(month)}.`;
}

/** Surname first, as in a class register. */
export function memberName(member: ClassMember): string {
  return `${member.lastname} ${member.firstname}`.trim() || member.username;
}

export function sortMembers(members: ClassMember[]): ClassMember[] {
  const collator = new Intl.Collator("lv");
  return [...members].sort(
    (a, b) =>
      collator.compare(memberName(a), memberName(b)) ||
      collator.compare(a.username, b.username),
  );
}

/** Rounded down, so that only a full score shows as 100%. */
export function scorePercent(score: ClassScore): number {
  if (score.possible_tenths <= 0) return 0;
  return Math.floor((score.received_tenths / score.possible_tenths) * 100);
}

export function countSolved(
  tasks: ClassTask[],
  scores: Record<string, ClassScore>,
): number {
  return tasks.filter((task) => scores[task.id]?.solved).length;
}

export function unsolvedTasks(assignment: Assignment): ClassTask[] {
  return assignment.tasks.filter((task) => !assignment.scores[task.id]?.solved);
}

/** `today` is `yyyy-mm-dd` in Latvian time. The due date itself is still on time. */
export function isOverdue(task: ClassTask, today: string): boolean {
  return task.due_on !== null && task.due_on < today;
}
