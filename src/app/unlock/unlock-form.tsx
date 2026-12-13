"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass, controlClass } from "@/components/ui";
import { unlock, type UnlockState } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary")}>
      {pending ? "Checking…" : "Open demo"}
    </button>
  );
}

export function UnlockForm({ next }: { next: string }) {
  const [state, action] = useActionState<UnlockState, FormData>(unlock, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="passcode" className="text-sm font-medium text-ink">
        Passcode
        <input
          id="passcode"
          name="passcode"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "passcode-error" : undefined}
          className={controlClass}
        />
      </label>
      {state.error && (
        <p id="passcode-error" role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <Submit />
    </form>
  );
}
