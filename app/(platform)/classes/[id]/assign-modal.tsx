"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Modal } from "@heroui/react";
import { IconSearch } from "@tabler/icons-react";

import { taskMatchesFilters } from "@/app/(platform)/tasks/origin-filter";
import { emptyTaskFilters } from "@/app/(platform)/tasks/task-filters";
import Alert from "@/components/alert";
import { cn } from "@/components/cn";
import TaskDifficultyChip from "@/components/task-difficulty-chip";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { assignTasks } from "@/lib/class/actions";
import { useClassAction } from "@/lib/class/use-class-action";
import { listTasks } from "@/lib/task/tasks";
import type { ClassTask } from "@/types/class";

type Props = {
  classId: number;
  assigned: ClassTask[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function AssignModal(props: Props) {
  return (
    <Modal>
      <Modal.Backdrop isOpen={props.isOpen} onOpenChange={props.onOpenChange} variant="blur">
        <Modal.Container placement="center" scroll="inside" size="lg">
          <Modal.Dialog>
            <Modal.Header className="flex flex-row items-center justify-between gap-2 px-4 py-3">
              <Modal.Heading className="text-base font-semibold">Uzdot uzdevumus</Modal.Heading>
              <Modal.CloseTrigger aria-label="Aizvērt" />
            </Modal.Header>
            {/* Unmounted on close, which also clears the selection. */}
            <Modal.Body className="flex max-h-[min(80vh,40rem)] flex-col overflow-hidden px-4 pb-4 text-default-900">
              <TaskPicker {...props} />
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

function TaskPicker({ classId, assigned, onOpenChange }: Props) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [dueOn, setDueOn] = useState("");
  const { run, pending, error, clearError } = useClassAction();
  const tasksQuery = useQuery({ queryKey: ["tasks"], queryFn: listTasks });

  const assignedIds = useMemo(() => new Set(assigned.map((task) => task.id)), [assigned]);
  const tasks = useMemo(
    () =>
      (tasksQuery.data?.data ?? [])
        .filter((task) => taskMatchesFilters(task, emptyTaskFilters, query))
        .sort((a, b) => a.difficulty_rating - b.difficulty_rating),
    [tasksQuery.data, query],
  );
  const failed = tasksQuery.isError || tasksQuery.data?.status === "error";

  const toggle = (id: string) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  return (
    <form
      className="flex min-h-0 flex-1 flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(() => assignTasks(classId, selected, dueOn))) onOpenChange(false);
      }}
    >
      <TextField
        aria-label="Meklēt uzdevumu"
        placeholder="Meklēt uzdevumu"
        size="sm"
        startContent={<IconSearch size={16} aria-hidden />}
        value={query}
        onChange={setQuery}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
      />
      <ul className="h-[24rem] min-h-24 shrink divide-y divide-zinc-200 overflow-y-auto rounded-sm border border-zinc-200">
        {failed && <li className="px-3 py-2 text-sm">Neizdevās ielādēt uzdevumus.</li>}
        {tasksQuery.isSuccess && !failed && tasks.length === 0 && (
          <li className="px-3 py-2 text-sm text-default-600">Nav uzdevumu</li>
        )}
        {tasks.map((task) => {
          const already = assignedIds.has(task.short_id);
          return (
            <li key={task.short_id}>
              <label
                className={cn(
                  "flex min-h-11 items-center gap-3 px-3 py-1.5",
                  already ? "text-default-500" : "cursor-pointer hover:bg-gray-50",
                )}
              >
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-primary"
                  checked={already || selected.includes(task.short_id)}
                  disabled={already}
                  onChange={() => toggle(task.short_id)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{task.full_name}</span>
                  <span className="block truncate text-xs text-default-600">
                    {already ? "jau uzdots" : task.origin_note_short || task.origin_note}
                  </span>
                </span>
                <TaskDifficultyChip difficulty_rating={task.difficulty_rating} />
              </label>
            </li>
          );
        })}
      </ul>
      {error && <Alert message={error} type="error" onClose={clearError} />}
      <div className="flex items-end justify-between gap-3">
        <TextField
          label="Termiņš (neobligāts)"
          name="dueOn"
          type="date"
          className="max-w-52"
          value={dueOn}
          onChange={setDueOn}
        />
        <Button type="submit" className="shrink-0" isLoading={pending} isDisabled={selected.length === 0}>
          {selected.length === 0 ? "Uzdot" : `Uzdot (${selected.length})`}
        </Button>
      </div>
    </form>
  );
}
