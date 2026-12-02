"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Button from "@/components/ui/button";
import { loadAppearances, saveAppearances } from "@/lib/task/appearances";
import { APPEARANCE_STAGES, appearancesAreValid } from "@/lib/task/appearance-format";
import { stageLabel } from "@/lib/task/origin-compact";
import type { TaskAppearance } from "@/types/task";

type Initial = Awaited<ReturnType<typeof loadAppearances>>;

export default function AppearancesEditor({ taskId, initial }: { taskId: string; initial: Initial }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [state, setState] = useState(initial.ok ? initial.data : null);
  const [items, setItems] = useState<TaskAppearance[]>(initial.ok ? initial.data.appearances ?? [] : []);
  const [message, setMessage] = useState(initial.ok ? "" : initial.message);
  const [stale, setStale] = useState(false);
  const [busy, setBusy] = useState(false);

  async function reload() {
    setBusy(true);
    const result = await loadAppearances(taskId);
    setBusy(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setState(result.data);
    setItems(result.data.appearances ?? []);
    setStale(false);
    setMessage("Dati atjaunoti; nesaglabātās izmaiņas atmestas.");
  }

  async function save() {
    if (!state) return;
    setBusy(true);
    const result = await saveAppearances(taskId, items, state.revision);
    setBusy(false);
    if (!result.ok) {
      setStale(result.stale);
      setMessage(result.stale
        ? "Dati ir mainīti citur. Atjaunojiet datus un ievadiet izmaiņas vēlreiz."
        : result.message);
      return;
    }
    setState(result.data);
    setItems(result.data.appearances ?? []);
    setMessage("Saglabāts.");
    queryClient.removeQueries({ queryKey: ["tasks"] });
    queryClient.removeQueries({ queryKey: ["task-filters"] });
    router.refresh();
  }

  function update(index: number, patch: Partial<TaskAppearance>) {
    setItems(items.map((item, i) => i === index ? { ...item, ...patch } : item));
  }

  const invalid = !appearancesAreValid(items);
  return (
    <section className="space-y-3 border-t pt-3" aria-labelledby="appearances-heading">
      <h2 id="appearances-heading" className="text-sm font-medium">Izmantots arī</h2>
      {items.map((appearance, index) => (
        <fieldset
          key={index}
          className="border rounded p-3 flex flex-wrap gap-3 items-end"
          disabled={busy || stale}
        >
          <legend>Izmantots arī {index + 1}</legend>
          <label className="text-sm">
            Olimpiāde
            <input
              className="block border rounded p-1"
              value={appearance.olympiad}
              onChange={(event) => update(index, { olympiad: event.target.value })}
            />
          </label>
          <label className="text-sm">
            Gads
            <input
              className="block border rounded p-1"
              placeholder="2027"
              value={appearance.year}
              onChange={(event) => update(index, { year: event.target.value })}
            />
          </label>
          <label className="text-sm">
            Posms
            <select
              className="block border rounded p-1"
              value={appearance.stage}
              onChange={(event) => update(index, { stage: event.target.value })}
            >
              {APPEARANCE_STAGES.map((stage) => (
                <option key={stage} value={stage}>{stageLabel(stage)}</option>
              ))}
            </select>
          </label>
          {[["junior", "Jaunākā"], ["senior", "Vecākā"]].map(([id, label]) => (
            <label key={id} className="text-sm">
              <input
                type="checkbox"
                checked={appearance.divisions.includes(id)}
                onChange={(event) => update(index, {
                  divisions: event.target.checked
                    ? [...appearance.divisions, id]
                    : appearance.divisions.filter((division) => division !== id),
                })}
              /> {label}
            </label>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setItems(items.filter((_, i) => i !== index))}>
            Noņemt
          </Button>
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="default"
          isDisabled={busy || stale || !state}
          onClick={() => setItems([...items, { olympiad: "LIO", year: "", stage: "school", divisions: [] }])}
        >
          Pievienot
        </Button>
        <Button size="sm" isDisabled={busy || stale || !state || invalid} onClick={save}>
          Saglabāt
        </Button>
        <Button size="sm" variant="default" isDisabled={busy} onClick={reload}>
          Atjaunot datus (atmest izmaiņas)
        </Button>
      </div>
      {invalid && (
        <p className="text-sm">
          Norādiet derīgu olimpiādi, gadu, posmu un vismaz vienu grupu. Vienu un to pašu olimpiādi, gadu un posmu nevar pievienot atkārtoti.
        </p>
      )}
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}
