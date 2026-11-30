"use client";
import { useActionState, useMemo, useState } from "react";
import { saveBrandAction, type FormState } from "@/app/actions";
import { Button, buttonClass, controlClass } from "@/components/ui";
import { BRAND_FIELDS, buildTheme, contrastProblems, DEFAULT_BRAND, normaliseHex, type Palette } from "@/design/theme";

/*
  An organisation's brand colours, with a live preview drawn by the same theme engine the app uses.
  The preview sets the generated --cc-* values on its own container, so it shows exactly what members
  will see. Readability adjustments are explained, not hidden.
*/
type Field = (typeof BRAND_FIELDS)[number];
type Colours = Record<Field, string>;

const FIELDS: { name: Field; label: string; hint: string; optional?: boolean }[] = [
  { name: "brand", label: "Feature colour", hint: "Your boldest colour, used for the one feature band per screen (Outside In: maroon)." },
  { name: "highlight", label: "Highlight colour", hint: "Headlines and key figures on the feature band, soft tags (Outside In: pink)." },
  { name: "action", label: "Action colour", hint: "Buttons, the selected menu item, links (Outside In: orange).", optional: true },
  { name: "canvas", label: "Page colour", hint: "The page background (Outside In: off-white).", optional: true },
  { name: "ink", label: "Text colour", hint: "Body text and hairlines (Outside In: brown).", optional: true },
  { name: "soft", label: "Calm colour", hint: "Forms, cards and quiet sections (Outside In: pale blue).", optional: true },
];

function ColourField({ f, value, onChange }: { f: (typeof FIELDS)[number]; value: string; onChange: (v: string) => void }) {
  const valid = normaliseHex(value);
  const fallback = DEFAULT_BRAND[f.name];
  return (
    <div>
      <label htmlFor={`${f.name}-hex`} className="block text-sm font-medium text-ink">
        {f.label} {f.optional && <span className="font-normal text-muted">optional</span>}
      </label>
      <p id={`${f.name}-hint`} className="mt-0.5 text-sm text-muted">{f.hint}</p>
      <div className="mt-2 flex items-center gap-3">
        <input type="color" aria-label={`${f.label} picker`} value={valid ?? fallback} onChange={(e) => onChange(e.target.value)} className="size-11 shrink-0 cursor-pointer border border-control bg-surface p-1" />
        <input
          id={`${f.name}-hex`}
          name={f.name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={`${f.name}-hint`}
          aria-invalid={value !== "" && !valid}
          placeholder={f.optional ? "automatic" : "hex colour"}
          className={`${controlClass} mt-0 max-w-40 font-mono`}
          spellCheck={false}
        />
      </div>
      {value !== "" && !valid && <p className="mt-1 text-sm text-danger">Use a six-digit hex colour</p>}
    </div>
  );
}

export function BrandEditor({ orgId, initial, canEdit, orgName, custom }: { orgId: string; initial: Colours; canEdit: boolean; orgName: string; custom: boolean }) {
  const [c, setC] = useState<Colours>(initial);
  const [state, action, pending] = useActionState(saveBrandAction, undefined);
  const input = Object.fromEntries(BRAND_FIELDS.map((k) => [k, normaliseHex(c[k])])) as Record<Field, string | null>;
  const key = BRAND_FIELDS.map((k) => input[k] ?? "").join("|");
  const theme = useMemo(() => {
    const [brand, highlight, actionC, canvas, ink, soft] = key.split("|").map((v) => v || null);
    return buildTheme({ brand: brand ?? DEFAULT_BRAND.brand, highlight: highlight ?? DEFAULT_BRAND.highlight, action: actionC, canvas, ink, soft }).light;
  }, [key]);
  const adjusted = [
    input.brand && theme["--cc-brand"] !== input.brand && "the feature colour was deepened so text on it stays readable",
    input.highlight && theme["--cc-highlight"] !== input.highlight && "the highlight was adjusted so it reads on the feature colour",
    input.action && theme["--cc-action"] !== input.action && "buttons use a slightly deeper action colour so their text meets the 4.5:1 contrast standard",
    input.ink && theme["--cc-text"] !== input.ink && "the text colour was darkened to stay readable on your page and calm colours",
  ].filter(Boolean) as string[];
  const problems = contrastProblems(theme);
  const invalid = BRAND_FIELDS.some((k) => c[k] !== "" && !normaliseHex(c[k])) || !input.brand || !input.highlight;

  return (
    <div className="grid gap-12 xl:grid-cols-[24rem_1fr]">
      <form action={action} className="flex flex-col gap-7">
        <input type="hidden" name="org_id" value={orgId} />
        <fieldset disabled={!canEdit} className="flex flex-col gap-6 disabled:opacity-70">
          {FIELDS.map((f) => (
            <ColourField key={f.name} f={f} value={c[f.name]} onChange={(v) => setC({ ...c, [f.name]: v })} />
          ))}
        </fieldset>
        {adjusted.length > 0 && <p className="border-l-2 border-accent-ink pl-4 text-sm text-ink">For readability, {adjusted.join("; ")}. The preview shows the result.</p>}
        {problems.length > 0 && <p role="alert" className="text-sm text-danger">These colours can&apos;t be made readable: {problems[0]}</p>}
        <p role="status" aria-live="polite" className={state?.error ? "text-sm text-danger" : "text-sm text-success"}>
          {state?.error ?? (state?.ok ? "Saved. Everyone in the organisation now sees these colours." : "")}
        </p>
        {canEdit ? (
          <div className="flex flex-wrap gap-3">
            <Button disabled={pending || problems.length > 0 || invalid}>Save brand colours</Button>
            {custom && (
              <Button type="submit" name="intent" value="reset" variant="secondary" disabled={pending} onClick={() => setC({ ...DEFAULT_BRAND })}>
                Use Outside In default
              </Button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">Only owners and admins of {orgName} can change these colours.</p>
        )}
      </form>
      <Preview palette={theme} orgName={orgName} />
    </div>
  );
}

function Preview({ palette, orgName }: { palette: Palette; orgName: string }) {
  return (
    <figure aria-label="Preview of these colours" style={palette as React.CSSProperties} className="self-start border border-line-strong bg-bg text-ink">
      <div className="grid min-h-[27rem] grid-cols-[10.5rem_1fr]">
        <div className="flex flex-col gap-1 border-r border-line-strong bg-surface-muted p-4">
          <p className="mb-1 font-display text-lg font-medium tracking-[-0.03em]">Online</p>
          <p className="mb-4 truncate text-xs text-muted">{orgName}</p>
          <span className="rounded-pill bg-nav-selected px-3 py-1.5 text-sm font-medium text-on-nav-selected">Today</span>
          {["Tasks", "Objectives", "Workspaces"].map((x) => (
            <span key={x} className="px-3 py-1.5 text-sm text-muted">{x}</span>
          ))}
        </div>
        <div className="flex flex-col gap-5 p-5">
          <div className="bg-brand p-5">
            <p className="label text-on-brand">[ Monday ]</p>
            <p className="mt-3 font-display text-3xl font-medium tracking-[-0.045em] text-highlight">
              Good morning, <em className="moment">Aroha.</em>
            </p>
            <div className="mt-3 flex gap-8">
              {[["2", "Due today"], ["5", "Open"]].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-3xl font-medium tabular-nums text-highlight">{n}</p>
                  <p className="label text-[10px] text-on-brand">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="label border-b border-line-strong pb-2 text-ink"><span className="mr-2 text-accent-ink">[ 01 ]</span>Focus</p>
            <div className="mt-2 bg-surface-muted p-4">
              <p className="font-medium">Confirm photographer</p>
              <p className="text-sm text-muted">Summer season · <span className="text-danger">2 days overdue</span></p>
              <div className="mt-3 h-1.5 rounded-pill bg-line"><div className="h-full w-2/3 rounded-pill bg-accent-ink" /></div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className={buttonClass("primary", "sm")}>Primary action</span>
            <span className={buttonClass("secondary", "sm")}>Secondary</span>
            <span className="rounded-pill bg-accent-soft px-3 py-1 text-sm text-on-accent-soft">Tag</span>
            <a className="text-sm text-accent-ink underline">A link</a>
          </div>
        </div>
      </div>
    </figure>
  );
}
