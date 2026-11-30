"use client";
import { useActionState, useRef, useState } from "react";
import { logoAction } from "@/app/actions";
import { Button } from "@/components/ui";

/* Upload or remove the organisation's logo. Checks happen on the server (src/server/logo.ts). */
export function LogoForm({ orgId, current, canEdit, enabled, orgName, hardToSee }: { orgId: string; current: string | null; canEdit: boolean; enabled: boolean; orgName: string; hardToSee: boolean }) {
  const [state, action, pending] = useActionState(logoAction, undefined);
  const [picked, setPicked] = useState<string | null>(null);
  const ref = useRef<HTMLFormElement>(null);
  const shown = picked ?? current;

  return (
    <form ref={ref} action={action} className="flex flex-col gap-5">
      <input type="hidden" name="org_id" value={orgId} />
      <div className="grid gap-4 sm:grid-cols-2">
        {(["bg-surface-muted", "bg-brand"] as const).map((bg) => (
          <div key={bg} className={`flex h-28 items-center justify-center border border-line ${bg}`}>
            {shown ? (
              // eslint-disable-next-line @next/next/no-img-element -- preview of the person's own file
              <img src={shown} alt={`${orgName} logo on ${bg === "bg-brand" ? "the feature colour" : "the menu colour"}`} className="max-h-16 max-w-[80%] object-contain" />
            ) : (
              <span className={`text-sm ${bg === "bg-brand" ? "text-on-brand-muted" : "text-muted"}`}>No logo yet</span>
            )}
          </div>
        ))}
      </div>
      <p className="text-sm text-muted">Your logo is shown exactly as uploaded. A transparent PNG sits straight on the page; nothing is added behind it.</p>
      {hardToSee && !picked && (
        <p role="note" className="border-l-2 border-warning pl-4 text-sm text-ink">
          This logo is very close to your menu&apos;s calm colour, so it may be hard to see there. A darker version of the logo (or a calm colour with more contrast) will read better.
        </p>
      )}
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
