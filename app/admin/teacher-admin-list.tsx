"use client";

import { useState } from "react";

import Alert from "@/components/alert";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { setTeacher } from "@/lib/class/actions";
import { useClassAction } from "@/lib/class/use-class-action";
import type { Teacher } from "@/types/class";

/** Marks accounts that may create classes. */
export default function TeacherAdminList({ teachers }: { teachers: Teacher[] }) {
  const [username, setUsername] = useState("");
  const { run, pending, error, clearError } = useClassAction();

  return (
    <div className="flex max-w-4xl flex-col gap-3 border border-divider bg-white p-3">
      <form
        className="flex max-w-md items-end gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await run(() => setTeacher(username, true))) setUsername("");
        }}
      >
        <TextField
          label="Lietotājvārds"
          name="teacherUsername"
          autoComplete="off"
          size="sm"
          value={username}
          onChange={setUsername}
        />
        <Button
          type="submit"
          size="sm"
          className="h-9 shrink-0"
          isLoading={pending}
          isDisabled={username.trim() === ""}
        >
          Pievienot skolotāju
        </Button>
      </form>
      {error && <Alert message={error} type="error" onClose={clearError} />}
      {teachers.length > 0 && (
        <ul className="divide-y divide-zinc-200">
          {teachers.map((teacher) => (
            <li key={teacher.username} className="flex items-center justify-between gap-3 py-1.5">
              <span className="min-w-0 text-sm">
                <span className="font-medium">{teacher.username}</span>{" "}
                <span className="text-default-600">
                  {`${teacher.firstname} ${teacher.lastname}`.trim()} (klases: {teacher.class_count})
                </span>
              </span>
              <Button
                size="sm"
                variant="default"
                isDisabled={pending}
                onClick={() => {
                  if (window.confirm(`Vai atņemt skolotāja tiesības: ${teacher.username}? Klases netiks dzēstas.`)) {
                    void run(() => setTeacher(teacher.username, false));
                  }
                }}
              >
                Noņemt
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
