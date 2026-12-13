"use client";

import { useActionState } from "react";
import { addTask, type AddTaskState } from "@/app/(app)/brand-actions";
import { Button, Field, controlClass } from "@/components/ui";
import { AREAS, brands, MAX_TITLE, objectiveOptions, team, type BrandView } from "@/lib/demo/data";

/* The demo's "New task" form. Tasks are kept in this browser only (see brand-actions.ts). */
export function NewTaskForm({ brand }: { brand: BrandView }) {
  const [state, action, pending] = useActionState<AddTaskState, FormData>(addTask, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      {state.error && <p role="alert" className="rounded-lg bg-danger-soft px-4 py-2.5 text-sm text-danger">{state.error}</p>}
      <Field label="Title">
        <input name="title" required maxLength={MAX_TITLE} className={controlClass} autoComplete="off" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Brand">
          <select name="brand" required defaultValue={brand === "all" ? "te-puia" : brand} className={controlClass}>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Area">
          <select name="area" required defaultValue="Content" className={controlClass}>
            {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </Field>
        <Field label="Owner">
          <select name="owner" required defaultValue="ani" className={controlClass}>
            {team.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select name="priority" required defaultValue="normal" className={controlClass}>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </Field>
        <Field label="Due date" optional>
          <input type="date" name="due" className={controlClass} />
        </Field>
        <Field label="Objective" optional hint="Must belong to the brand you chose.">
          <select name="objective" defaultValue="" className={controlClass}>
            <option value="">None</option>
            {brands.map((b) => (
              <optgroup key={b.id} label={b.short}>
                {objectiveOptions.filter((o) => o.brand === b.id).map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
      </div>
      <div>
        <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add task"}</Button>
      </div>
    </form>
  );
}
