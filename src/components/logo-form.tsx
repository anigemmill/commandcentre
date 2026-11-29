"use client";
import { useActionState, useRef, useState } from "react";
import { logoAction } from "@/app/actions";
import { Button } from "@/components/ui";

/* Upload or remove the organisation's logo. Checks happen on the server (src/server/logo.ts). */
export function LogoForm({ orgId, current, canEdit, enabled, orgName }: { orgId: string; current: string | null; canEdit: boolean; enabled: boolean; orgName: string }) {
  const [state, action, pending] = useActionState(logoAction, undefined);
  const [picked, setPicked] = useState<string | null>(null);
  const ref = useRef<HTMLFormElement>(null);
  const shown = picked ?? current;

  return (
    <form ref={ref} action={action} className="flex flex-col gap-5">
      <input type="hidden" name="org_id" value={orgId} />
      <div className="grid gap-4 sm:grid-cols-2">
        {(["bg-brand", "bg-surface"] as const).map((bg) => (
          <div key={bg} className={`flex h-28 items-center justify-center rounded-lg border border-line ${bg}`}>
            {shown ? (
              // eslint-disable-next-line @next/next/no-img-element -- preview of the person's own file
              <img src={shown} alt={`${orgName} logo on ${bg === "bg-brand" ? "the brand colour" : "white"}`} className="max-h-16 max-w-[80%] object-contain" />
            ) : (
              <span className={`text-sm ${bg === "bg-brand" ? "text-on-brand-muted" : "text-muted"}`}>No logo yet</span>
            )}
          </div>
        ))}
      </div>
      {!enabled ? (
        <p className="text-sm text-muted">Logo uploads aren&apos;t switched on here yet (file storage isn&apos;t set up for this environment).</p>
      ) : canEdit ? (
        <>
          <label className="block text-sm font-medium text-ink">
            Logo file
            <span className="mt-0.5 block font-normal text-muted">PNG, JPEG or WebP, up to 2 MB. A transparent PNG works best. SVG isn&apos;t supported yet.</span>
            <input
              type="file"
              name="logo"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const f = e.target.files?.[0];
                setPicked(f ? URL.createObjectURL(f) : null);
              }}
              className="mt-2 block w-full text-sm text-muted file:mr-4 file:min-h-10 file:cursor-pointer file:rounded-pill file:border file:border-ink file:bg-transparent file:px-4 file:text-sm file:font-medium file:text-ink"
            />
          </label>
          <p role="status" aria-live="polite" className={state?.error ? "text-sm text-danger" : "text-sm text-success"}>
            {state?.error ?? (state?.ok ? "Saved. Everyone in the organisation now sees this logo." : "")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={pending || !picked}>{current ? "Replace logo" : "Upload logo"}</Button>
            {current && (
              <Button type="submit" name="intent" value="remove" variant="secondary" disabled={pending} onClick={() => setPicked(null)}>
                Remove logo
              </Button>
            )}
          </div>
        </>
      ) : (
        <p className="text-sm text-muted">Only owners and admins of {orgName} can change the logo.</p>
      )}
    </form>
  );
}
