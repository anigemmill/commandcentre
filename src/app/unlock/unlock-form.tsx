"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { unlock, type UnlockState } from "./actions";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary min-h-11">
      {pending ? "Checking…" : "Open preview"}
    </button>
  );
}

export function UnlockForm({ next }: { next: string }) {
  const [state, action] = useActionState<UnlockState, FormData>(unlock, {});
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="passcode" className="text-sm font-medium">
        Passcode
      </label>
      <input
        id="passcode"
        name="passcode"
        type="password"
        autoComplete="current-password"
        required
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "passcode-error" : undefined}
        className="field"
      />
      {state.error && (
        <p id="passcode-error" role="alert" className="text-sm text-[var(--color-danger)]">
          {state.error}
        </p>
      )}
      <Submit />
    </form>
  );
}
