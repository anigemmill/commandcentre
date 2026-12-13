import { ModuleNav } from "@/components/shell/nav";
import { business } from "@/lib/preview/sample";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="bg-[var(--nav-bg)] px-3 py-3 lg:sticky lg:top-0 lg:h-dvh lg:py-5">
        <div className="mb-4 hidden items-center gap-3 px-2 lg:flex">
          <span className="grid size-8 place-items-center rounded-lg bg-[var(--brand-eucalyptus)] font-display text-sm font-bold text-[var(--brand-forest)]">CC</span>
          <span className="font-display font-semibold text-[var(--brand-ivory)]">Command Centre</span>
        </div>
        <div className="mb-4 hidden rounded-lg border border-white/20 px-3 py-2 text-sm text-[var(--nav-text)] lg:block">
          <p className="font-semibold text-[var(--brand-ivory)]">{business.name}</p>
          <p>Sample business · {business.location.split(",")[0]}</p>
        </div>
        <ModuleNav />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:px-8">
          <p className="text-sm">
            <span className="font-semibold">{business.name}</span>
            <span className="text-[var(--color-text-muted)]"> · Workspace</span>
          </p>
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-control)] px-3 py-1 text-xs">
            <span aria-hidden="true" className="size-2 rounded-full bg-[var(--color-warning)]" />
            Team preview · sample data
          </p>
        </header>
        <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
