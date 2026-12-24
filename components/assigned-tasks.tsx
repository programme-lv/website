import Link from "next/link";

import { cn } from "@/components/cn";
import { TextLink } from "@/components/ui/text-link";
import {
  countSolved,
  formatDueOn,
  isOverdue,
  unsolvedTasks,
} from "@/lib/class/format";
import type { Assignment } from "@/types/class";

const MAX_SHOWN = 6;

/** What the pupil's teachers have assigned, shown above the task list. */
export default function AssignedTasks({
  assignments,
  today,
}: {
  assignments: Assignment[];
  today: string;
}) {
  if (assignments.length === 0) return null;

  return (
    <section
      aria-label="Uzdotie uzdevumi"
      className="mt-4 divide-y divide-zinc-200 rounded-sm border border-zinc-200 bg-white"
    >
      {assignments.map((assignment) => {
        const unsolved = unsolvedTasks(assignment);
        const total = assignment.tasks.length;
        return (
          <div key={assignment.class_id} className="flex flex-col gap-2 px-3 py-2.5">
            <p className="text-sm text-default-700">
              <TextLink href={`/classes/${assignment.class_id}`} weight="medium">
                {assignment.class_name}
              </TextLink>
              {": "}
              {total === 0
                ? "vēl nekas nav uzdots"
                : unsolved.length === 0
                  ? "viss uzdotais ir izpildīts"
                  : `izpildīti ${countSolved(assignment.tasks, assignment.scores)} no ${total}`}
            </p>
            {unsolved.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {unsolved.slice(0, MAX_SHOWN).map((task) => (
                  <li key={task.id} className="max-w-full">
                    <Link
                      href={`/tasks/${task.id}`}
                      className="flex min-h-8 max-w-full items-center gap-2 rounded-sm bg-[#ebebec] px-3 py-1 text-sm text-[#161616] hover:bg-[#e0e0e0]"
                    >
                      <span className="truncate">{task.full_name}</span>
                      {task.due_on && (
                        <span
                          className={cn(
                            "shrink-0",
                            isOverdue(task, today) ? "text-red-700" : "text-default-600",
                          )}
                        >
                          līdz {formatDueOn(task.due_on)}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
                {unsolved.length > MAX_SHOWN && (
                  <li className="flex min-h-8 items-center text-sm">
                    <TextLink href={`/classes/${assignment.class_id}`}>
                      vēl {unsolved.length - MAX_SHOWN}
                    </TextLink>
                  </li>
                )}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
