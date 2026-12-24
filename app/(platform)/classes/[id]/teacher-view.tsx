"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { IconClock, IconPencil, IconPlus, IconTrash, IconX } from "@tabler/icons-react";

import Alert from "@/components/alert";
import { cn } from "@/components/cn";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { TextLink } from "@/components/ui/text-link";
import {
  assignTasks,
  deleteClass,
  removeMember,
  renameClass,
  unassignTask,
} from "@/lib/class/actions";
import { countSolved, formatDueOn, memberName, sortMembers } from "@/lib/class/format";
import { useClassAction } from "@/lib/class/use-class-action";
import type { ClassDetails, ClassMember } from "@/types/class";

import AssignModal from "./assign-modal";
import InviteModal from "./invite-modal";
import Score from "./score";

const REFRESH_MS = 15_000;

/** Keeps results current while a lesson is running and the page is visible. */
function useLiveResults() {
  const router = useRouter();
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(interval);
  }, [router]);
}

export default function TeacherView({ details }: { details: ClassDetails }) {
  const router = useRouter();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const { run, pending, error, clearError } = useClassAction();
  useLiveResults();

  const remove = async () => {
    if (!window.confirm(`Vai dzēst klasi "${details.name}"? Skolēnu konti un iesūtījumi paliks.`)) return;
    if (await run(() => deleteClass(details.id))) router.push("/classes");
  };

  return (
    <div className="flex flex-col gap-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="wrap-anywhere text-2xl font-medium">{details.name}</h1>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            icon={<IconPlus size={16} aria-hidden />}
            iconPosition="start"
            onClick={() => setInviteOpen(true)}
          >
            Skolēni
          </Button>
          <Button
            size="sm"
            icon={<IconPlus size={16} aria-hidden />}
            iconPosition="start"
            onClick={() => setAssignOpen(true)}
          >
            Uzdevumi
          </Button>
          <Button
            size="sm"
            variant="default"
            aria-pressed={editing}
            icon={editing ? undefined : <IconPencil size={16} aria-hidden />}
            iconPosition="start"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Gatavs" : "Rediģēt"}
          </Button>
        </div>
      </div>

      {error && <Alert message={error} type="error" onClose={clearError} />}

      {editing && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <RenameForm
            key={details.name}
            name={details.name}
            pending={pending}
            onSave={(name) => run(() => renameClass(details.id, name))}
          />
          <Button
            size="sm"
            variant="danger"
            icon={<IconTrash size={16} aria-hidden />}
            iconPosition="start"
            isDisabled={pending}
            onClick={remove}
          >
            Dzēst klasi
          </Button>
        </div>
      )}

      {details.members.length === 0 && details.tasks.length === 0 ? (
        <p className="max-w-[60ch] text-default-700">
          Klase vēl ir tukša. Ar pogu <b>Skolēni</b> iegūsiet saiti, ko nosūtīt
          klasei, bet ar pogu <b>Uzdevumi</b> izvēlēsieties, ko uzdot.
        </p>
      ) : (
        <ResultsTable
          details={details}
          editing={editing}
          pending={pending}
          onDueOnChange={(taskId, dueOn) => run(() => assignTasks(details.id, [taskId], dueOn))}
          onUnassign={(taskId) => run(() => unassignTask(details.id, taskId))}
          onRemoveMember={(member) => {
            if (!window.confirm(`Vai izņemt no klases: ${memberName(member)}?`)) return;
            void run(() => removeMember(details.id, member.uuid));
          }}
        />
      )}

      <InviteModal
        className={details.name}
        joinCode={details.join_code}
        isOpen={inviteOpen}
        onOpenChange={setInviteOpen}
      />
      <AssignModal
        classId={details.id}
        assigned={details.tasks}
        isOpen={assignOpen}
        onOpenChange={setAssignOpen}
      />
    </div>
  );
}

function RenameForm({
  name,
  pending,
  onSave,
}: {
  name: string;
  pending: boolean;
  onSave: (name: string) => void;
}) {
  const [value, setValue] = useState(name);
  return (
    <form
      className="flex min-w-0 flex-1 items-end gap-2 sm:max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(value);
      }}
    >
      <TextField
        label="Klases nosaukums"
        name="className"
        autoComplete="off"
        size="sm"
        value={value}
        onChange={setValue}
      />
      <Button
        size="sm"
        type="submit"
        className="h-9 shrink-0"
        isDisabled={pending || value.trim() === "" || value.trim() === name}
      >
        Saglabāt
      </Button>
    </form>
  );
}

const cell = "border-b border-divider px-3 py-1.5";
const pinned = "sticky left-0 z-10 border-r";

function ResultsTable({
  details,
  editing,
  pending,
  onDueOnChange,
  onUnassign,
  onRemoveMember,
}: {
  details: ClassDetails;
  editing: boolean;
  pending: boolean;
  onDueOnChange: (taskId: string, dueOn: string) => void;
  onUnassign: (taskId: string) => void;
  onRemoveMember: (member: ClassMember) => void;
}) {
  const { tasks } = details;
  const members = useMemo(() => sortMembers(details.members), [details.members]);
  const anyLate = members.some((member) =>
    Object.values(member.scores).some((score) => score.late),
  );
  // Separates the remove buttons from the next column.
  const taskCell = cn(cell, "text-center", editing && "border-l");

  return (
    <>
      <div className="overflow-x-auto rounded-sm border border-zinc-200 bg-white">
        <table className="w-max min-w-full border-separate border-spacing-0">
          <thead>
            <tr className="text-left align-bottom text-sm">
              <th scope="col" className={cn(cell, pinned, "bg-white font-medium")}>
                Skolēns
              </th>
              {tasks.length > 0 && (
                <th scope="col" className={cn(cell, "text-center font-medium")}>
                  Izpildīti
                </th>
              )}
              {tasks.map((task) => (
                <th
                  key={task.id}
                  scope="col"
                  className={cn(taskCell, "min-w-28 font-normal", !editing && "max-w-40")}
                >
                  <TextLink href={`/tasks/${task.id}`}>{task.full_name}</TextLink>
                  {editing ? (
                    <span className="mt-1 flex items-center justify-center gap-1">
                      <input
                        type="date"
                        aria-label={`Termiņš: ${task.full_name}`}
                        className="h-8 rounded-sm border border-zinc-300 px-1 text-sm"
                        disabled={pending}
                        defaultValue={task.due_on ?? ""}
                        key={task.due_on}
                        onBlur={(event) => {
                          const dueOn = event.currentTarget.value;
                          // An incomplete date also reads as empty.
                          if (event.currentTarget.validity.badInput) return;
                          if (dueOn !== (task.due_on ?? "")) onDueOnChange(task.id, dueOn);
                        }}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Noņemt uzdevumu: ${task.full_name}`}
                        icon={<IconX size={16} aria-hidden />}
                        isDisabled={pending}
                        onClick={() => onUnassign(task.id)}
                      />
                    </span>
                  ) : (
                    task.due_on && (
                      <span className="block text-default-600">līdz {formatDueOn(task.due_on)}</span>
                    )
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {members.length === 0 && (
              <tr>
                <td className="px-3 py-3 text-sm text-default-600" colSpan={tasks.length + 2}>
                  Klasei vēl neviens nav pievienojies.
                </td>
              </tr>
            )}
            {members.map((member) => (
              <tr key={member.uuid} className="group">
                <th
                  scope="row"
                  className={cn(cell, pinned, "bg-white text-left font-normal group-hover:bg-gray-50")}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="block max-w-36 sm:max-w-64">
                      <span className="block truncate" title={memberName(member)}>
                        {memberName(member)}
                      </span>
                      <span className="block truncate text-xs text-default-600">{member.username}</span>
                    </span>
                    {editing && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Izņemt no klases: ${memberName(member)}`}
                        icon={<IconX size={16} aria-hidden />}
                        isDisabled={pending}
                        onClick={() => onRemoveMember(member)}
                      />
                    )}
                  </span>
                </th>
                {tasks.length > 0 && (
                  <td className={cn(cell, "text-center text-sm group-hover:bg-gray-50")}>
                    {countSolved(tasks, member.scores)}/{tasks.length}
                  </td>
                )}
                {tasks.map((task) => (
                  <td key={task.id} className={cn(taskCell, "group-hover:bg-gray-50")}>
                    <Score score={member.scores[task.id]} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {anyLate && (
        <p className="flex items-center gap-1 text-sm text-default-600">
          <IconClock size={14} aria-hidden /> iesūtīts pēc termiņa
        </p>
      )}
    </>
  );
}
