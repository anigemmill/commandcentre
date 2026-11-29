"use client";
import { useActionState, useMemo, useState } from "react";
import { saveBrandAction, type FormState } from "@/app/actions";
import { Button, buttonClass, controlClass } from "@/components/ui";
import { buildTheme, contrastProblems, DEFAULT_BRAND, normaliseHex, type Palette } from "@/design/theme";

/*
  Brand colours for an organisation, with a live preview drawn by the same theme engine the app uses.
  The preview sets the generated --cc-* values on its own container, so it shows exactly what members
  will see. Readability adjustments are explained, not hidden.
*/
type Colours = { brand: string; highlight: string; canvas: string };

function ColourField({ label, hint, value, onChange, name, optional }: { label: string; hint: string; value: string; onChange: (v: string) => void; name: string; optional?: boolean }) {
  const valid = normaliseHex(value);
  return (
    <div>
      <label htmlFor={`${name}-hex`} className="block text-sm font-medium text-ink">
        {label} {optional && <span className="font-normal text-muted">optional</span>}
      </label>
      <p id={`${name}-hint`} className="mt-0.5 text-sm text-muted">{hint}</p>
      <div className="mt-2 flex items-center gap-3">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={valid ?? DEFAULT_BRAND.brand}
          onChange={(e) => onChange(e.target.value)}
          className="size-11 shrink-0 cursor-pointer rounded-md border border-control bg-surface p-1"
        />
        <input
          id={`${name}-hex`}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={`${name}-hint`}
          aria-invalid={value !== "" && !valid}
          placeholder={optional ? "Outside In default" : "hex colour"}
          className={`${controlClass} mt-0 max-w-40 font-mono`}
          spellCheck={false}
        />
      </div>
      {value !== "" && !valid && <p className="mt-1 text-sm text-danger">Use a six-digit hex colour</p>}
    </div>
  );
}

export function BrandEditor({ orgId, initial, canEdit, orgName }: { orgId: string; initial: Colours; canEdit: boolean; orgName: string }) {
  const [c, setC] = useState<Colours>(initial);
  const [state, action, pending] = useActionState(saveBrandAction, undefined);
  const input = { brand: normaliseHex(c.brand) ?? DEFAULT_BRAND.brand, highlight: normaliseHex(c.highlight) ?? DEFAULT_BRAND.highlight, canvas: normaliseHex(c.canvas) };
  const { light } = useMemo(() => buildTheme(input), [input.brand, input.highlight, input.canvas]); // eslint-disable-line react-hooks/exhaustive-deps
  const adjusted = [
    light["--cc-brand"] !== input.brand && "your brand colour was deepened so text on it stays readable",
    light["--cc-highlight"] !== input.highlight && "your highlight colour was adjusted so it stands out on the brand colour",
  ].filter(Boolean) as string[];
  const problems = contrastProblems(light);

  return (
    <div className="grid gap-12 lg:grid-cols-[22rem_1fr]">
      <form action={action} className="flex flex-col gap-7">
        <input type="hidden" name="org_id" value={orgId} />
        <fieldset disabled={!canEdit} className="flex flex-col gap-7 disabled:opacity-70">
          <ColourField name="brand" label="Brand colour" hint="Your deepest brand colour: navigation, headline panel, links." value={c.brand} onChange={(v) => setC({ ...c, brand: v })} />
          <ColourField name="highlight" label="Highlight colour" hint="Your brightest colour: main buttons, selected items, key figures." value={c.highlight} onChange={(v) => setC({ ...c, highlight: v })} />
          <ColourField name="canvas" label="Page tint" hint="A very light background tint. Leave empty for the default." value={c.canvas} onChange={(v) => setC({ ...c, canvas: v })} optional />
        </fieldset>
        {adjusted.length > 0 && (
          <p className="border-l-2 border-accent-ink pl-4 text-sm text-ink">For readability, {adjusted.join(" and ")}. The preview shows the result.</p>
        )}
        {problems.length > 0 && <p role="alert" className="text-sm text-danger">These colours can&apos;t be made readable: {problems[0]}</p>}
        <p role="status" aria-live="polite" className={state?.error ? "text-sm text-danger" : "text-sm text-success"}>
          {state?.error ?? (state?.ok ? "Saved. Everyone in the organisation now sees these colours." : "")}
        </p>
        {canEdit ? (
          <div className="flex flex-wrap gap-3">
            <Button disabled={pending || problems.length > 0 || !normaliseHex(c.brand) || !normaliseHex(c.highlight)}>Save brand colours</Button>
            <Button
              type="submit"
              name="intent"
              value="reset"
              variant="secondary"
              disabled={pending}
              onClick={() => setC({ brand: DEFAULT_BRAND.brand, highlight: DEFAULT_BRAND.highlight, canvas: "" })}
            >
              Use Outside In default
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted">Only owners and admins of {orgName} can change these colours.</p>
        )}
      </form>

      <Preview palette={light} orgName={orgName} />
    </div>
  );
}

function Preview({ palette, orgName }: { palette: Palette; orgName: string }) {
  return (
    <figure aria-label="Preview of these colours" style={palette as React.CSSProperties} className="overflow-hidden rounded-xl border border-line bg-bg text-ink">
      <div className="grid min-h-[26rem] grid-cols-[11rem_1fr]">
        <div className="flex flex-col gap-1 bg-brand p-4">
          <p className="font-display text-lg font-semibold tracking-[-0.03em] text-highlight">Online</p>
          <p className="mb-4 truncate text-xs text-on-brand-muted">{orgName}</p>
          <span className="rounded-pill bg-nav-selected px-3 py-1.5 text-sm font-medium text-on-nav-selected">Today</span>
          {["Tasks", "Objectives", "Workspaces"].map((x) => (
            <span key={x} className="px-3 py-1.5 text-sm text-on-brand-muted">{x}</span>
          ))}
        </div>
        <div className="flex flex-col gap-4 p-5">
          <div className="rounded-lg bg-brand p-4">
            <p className="font-display text-2xl font-semibold tracking-[-0.03em] text-on-brand">
              Good morning, <span className="text-highlight">Aroha.</span>
            </p>
            <div className="mt-3 flex gap-6">
              {[["2", "Due today"], ["5", "Open"]].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl tabular-nums text-highlight">{n}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-on-brand-muted">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg bg-surface p-4 shadow-1">
            <p className="font-medium">Confirm photographer</p>
            <p className="text-sm text-muted">Summer season · <span className="text-danger">2 days overdue</span></p>
            <div className="mt-3 h-1.5 rounded-pill bg-line"><div className="h-full w-2/3 rounded-pill bg-accent-ink" /></div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={buttonClass("primary", "sm")}>Primary action</span>
            <span className={buttonClass("secondary", "sm")}>Secondary</span>
            <span className="rounded-pill bg-accent-soft px-3 py-1 text-sm text-on-accent-soft">Highlight</span>
            <a className="text-sm text-accent-ink underline">A link</a>
          </div>
        </div>
      </div>
    </figure>
  );
}
