"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconPlus } from "@tabler/icons-react";

import Alert from "@/components/alert";
import Button from "@/components/ui/button";
import TextField from "@/components/ui/text-field";
import { createClass } from "@/lib/class/actions";
import { useClassAction } from "@/lib/class/use-class-action";

export default function CreateClassForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const { run, pending, error, clearError } = useClassAction();

  return (
    <form
      className="flex max-w-xl flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const created = await run(() => createClass(name));
        if (created) router.push(`/classes/${created.id}`);
      }}
    >
      <div className="flex items-end gap-2">
        <TextField
          label="Jaunas klases nosaukums"
          name="className"
          autoComplete="off"
          placeholder="10.a programmēšana"
          required
          value={name}
          onChange={setName}
        />
        <Button
          type="submit"
          className="shrink-0"
          icon={<IconPlus size={18} aria-hidden />}
          iconPosition="start"
          isLoading={pending}
          isDisabled={name.trim() === ""}
        >
          Izveidot
        </Button>
      </div>
      {error && <Alert message={error} type="error" onClose={clearError} />}
    </form>
  );
}
