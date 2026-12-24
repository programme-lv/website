"use client";

import { useRouter } from "next/navigation";

import Alert from "@/components/alert";
import { cn } from "@/components/cn";
import Button from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { leaveClass } from "@/lib/class/actions";
import { formatDueOn, isOverdue } from "@/lib/class/format";
import { useClassAction } from "@/lib/class/use-class-action";
import type { Assignment } from "@/types/class";

import Score from "./score";

export default function PupilView({
  assignment,
  today,
}: {
  assignment: Assignment;
  today: string;
}) {
  const router = useRouter();
  const { run, pending, error, clearError } = useClassAction();

  const leave = async () => {
    if (!window.confirm(`Vai iziet no klases "${assignment.class_name}"?`)) return;
    if (await run(() => leaveClass(assignment.class_id))) router.push("/tasks");
  };

  return (
    <div className="flex max-w-3xl flex-col gap-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="wrap-anywhere text-2xl font-medium">{assignment.class_name}</h1>
          <p className="text-sm text-default-600">Klasi vada {assignment.teacher_name}</p>
        </div>
        <Button size="sm" variant="default" isLoading={pending} onClick={leave}>
          Iziet no klases
        </Button>
      </div>
      {error && <Alert message={error} type="error" onClose={clearError} />}
      {assignment.tasks.length === 0 ? (
        <p className="text-default-700">Vēl nekas nav uzdots.</p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-sm border border-zinc-200 bg-white">
          {assignment.tasks.map((task) => {
            const score = assignment.scores[task.id];
            return (
              <li key={task.id} className="flex items-center gap-3 px-3 py-2">
                <span className="min-w-0 flex-1">
                  <TextLink href={`/tasks/${task.id}`}>{task.full_name}</TextLink>
                </span>
                {task.due_on && (
                  <span
                    className={cn(
                      "shrink-0 text-sm",
                      !score?.solved && isOverdue(task, today)
                        ? "text-red-700"
                        : "text-default-600",
                    )}
                  >
                    līdz {formatDueOn(task.due_on)}
                  </span>
                )}
                <span className="w-16 shrink-0 text-right">
                  <Score score={score} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-default-600">
        Skolotājs redz jūsu vārdu, kā arī rezultātus un kodu šajos uzdevumos.
      </p>
    </div>
  );
}
