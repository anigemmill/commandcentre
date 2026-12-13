"use client";
import { setBrand } from "@/app/(app)/brand-actions";
import { brands, type BrandView } from "@/lib/demo/data";

/*
  Brand switcher: one brand or all of them. A plain form, so it works with the keyboard and without
  JavaScript. With JavaScript it switches as soon as a brand is chosen.
*/
export function BrandSwitcher({ current, idPrefix }: { current: BrandView; idPrefix: string }) {
  const id = `${idPrefix}-brand`;
  return (
    <form action={setBrand} className="mt-4">
      <label htmlFor={id} className="label text-muted">Brand</label>
      <div className="mt-1.5 flex gap-2">
        <select
          id={id}
          name="brand"
          defaultValue={current}
          key={current}
          onChange={(e) => e.currentTarget.form?.requestSubmit()}
          className="block min-h-10 w-full min-w-0 rounded-md border border-control bg-surface px-3 text-sm text-ink"
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <noscript>
          <button type="submit" className="min-h-10 rounded-md border border-control px-3 text-sm text-ink">Show</button>
        </noscript>
      </div>
    </form>
  );
}
