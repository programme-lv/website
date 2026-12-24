"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Modal } from "@heroui/react";
import { IconUsers } from "@tabler/icons-react";
import toast from "react-hot-toast";

import Alert from "@/components/alert";
import { cn } from "@/components/cn";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import { assignTasks, listOwnClasses } from "@/lib/class/actions";
import { useClassAction } from "@/lib/class/use-class-action";
import type { ClassSummary } from "@/types/class";

/** Lets a teacher assign the task they are reading. */
export default function AssignToClass({ taskId }: { taskId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        fullWidth
        icon={<IconUsers size={16} aria-hidden />}
        size="sm"
        variant="default"
        onClick={() => setIsOpen(true)}
      >
        Uzdot klasei
      </Button>
      <Modal>
        <Modal.Backdrop isOpen={isOpen} onOpenChange={setIsOpen} variant="blur">
          <Modal.Container placement="center" scroll="inside" size="sm">
            <Modal.Dialog>
              <Modal.Header className="flex flex-row items-center justify-between gap-2 px-4 py-3">
                <Modal.Heading className="text-base font-semibold">Uzdot klasei</Modal.Heading>
                <Modal.CloseTrigger aria-label="Aizvērt" />
              </Modal.Header>
              {/* Unmounted on close, which also clears the selection. */}
              <Modal.Body className="px-4 pb-4 text-default-900">
                <ClassPicker taskId={taskId} onDone={() => setIsOpen(false)} />
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}

function ClassPicker({ taskId, onDone }: { taskId: string; onDone: () => void }) {
  const query = useQuery({
    queryKey: ["own-classes"],
    queryFn: listOwnClasses,
    // Always start from the current assignments, not from an earlier visit.
    gcTime: 0,
    staleTime: 0,
  });

  if (query.isPending) return <p className="text-sm text-default-700">Ielādē klases...</p>;
  if (query.data?.status !== "success") return <p className="text-sm">Neizdevās ielādēt klases.</p>;
  if (query.data.data.length === 0) {
    return (
      <p className="text-sm">
        Vispirms <TextLink href="/classes">izveidojiet klasi</TextLink>.
      </p>
    );
  }
  return <ClassForm classes={query.data.data} taskId={taskId} onDone={onDone} />;
}

function ClassForm({
  classes,
  taskId,
  onDone,
}: {
  classes: ClassSummary[];
  taskId: string;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const isAssigned = (item: ClassSummary) => item.task_ids.includes(taskId);
  const [selected, setSelected] = useState<number[]>(() =>
    classes.length === 1 && !isAssigned(classes[0]) ? [classes[0].id] : [],
  );
  const [dueOn, setDueOn] = useState("");
  const { run, pending, error, clearError } = useClassAction();

  const toggle = (id: number) =>
    setSelected((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const assignToSelected = async () => {
    for (const id of selected) {
      const response = await assignTasks(id, [taskId], dueOn);
      if (response.status !== "success") return response;
    }
    return { status: "success", data: true } as const;
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await run(assignToSelected)) {
          toast.success("Uzdevums uzdots");
          onDone();
        } else {
          // Some classes may already have it.
          void queryClient.invalidateQueries({ queryKey: ["own-classes"] });
        }
      }}
    >
      <ul className="max-h-72 divide-y divide-zinc-200 overflow-y-auto rounded-sm border border-zinc-200">
        {classes.map((item) => {
          const already = isAssigned(item);
          return (
            <li key={item.id}>
              <label
                className={cn(
                  "flex min-h-11 items-center gap-3 px-3 py-1.5",
                  already ? "text-default-500" : "cursor-pointer hover:bg-gray-50",
                )}
              >
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-primary"
                  checked={already || selected.includes(item.id)}
                  disabled={already}
                  onChange={() => toggle(item.id)}
                />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                {already && <span className="shrink-0 text-xs text-default-600">jau uzdots</span>}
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
          Uzdot
        </Button>
      </div>
    </form>
  );
}
