"use client";
import Link from "next/link";
import { OiMark } from "@/components/oi-mark";
import { usePathname } from "next/navigation";
import { useEffect, useId } from "react";
import { resetDemo, setBrand } from "@/app/(app)/brand-actions";
import { BrandDot } from "@/components/brand-dot";
import { ReportsProvider, useReports } from "@/components/findable-reports";
import { cx } from "@/components/ui";
import { brands, person, type BrandView } from "@/lib/demo/data";
import { NAV, type NavIcon } from "@/lib/demo/nav";

/*
  The demo's frame, laid out like the earlier Te Puia Group prototype (owner's screenshots, 13 Dec 2026):
  a light sidebar with two groups of pages, brand tabs across the top (Group = all brands), search and
  Create. Below 1024 px the sidebar becomes a disclosure menu at the top of the page.
*/
const icons: Record<NavIcon, React.ReactNode> = {
  overview: <path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1z" />,
  tasks: <path d="m4.5 10.5 3.5 3.5 7.5-8" />,
  strategy: <><circle cx="10" cy="10" r="7" /><path d="m12.8 7.2-1.6 4-4 1.6 1.6-4z" /></>,
  plan: <><circle cx="5" cy="10" r="1.6" /><circle cx="15" cy="10" r="1.6" /><path d="M2 10h1.4M6.6 10h6.8M16.6 10H18M10 6.5v7" /></>,
  campaigns: <><rect x="3.5" y="4.5" width="13" height="12" rx="1.5" /><path d="M3.5 8.5h13M7 3v3M13 3v3" /></>,
  discoverability: <><circle cx="9" cy="9" r="5" /><path d="m13 13 4 4" /></>,
  website: <><rect x="3" y="4" width="14" height="10" rx="1.5" /><path d="M7.5 17h5M10 14v3" /></>,
  intelligence: <><path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5z" /><circle cx="10" cy="10" r="2.2" /></>,
  performance: <path d="M4 16V11M8 16V7M12 16V9.5M16 16V5M3 16.5h14" />,
  agents: <><path d="m10 3 7 3.5-7 3.5-7-3.5z" /><path d="m3 10 7 3.5 7-3.5M3 13.5 10 17l7-3.5" /></>,
  assistant: <path d="M10 3.5 11.4 8.6 16.5 10l-5.1 1.4L10 16.5l-1.4-5.1L3.5 10l5.1-1.4zM15.5 3v3M14 4.5h3" />,
};
function Icon({ name }: { name: NavIcon }) {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {icons[name]}
    </svg>
  );
}

function Logo() {
  // Outside In mark (brand guidelines §02). Unique clip-path ids: the logo renders in the sidebar and the phone menu.
  const id = useId().replace(/:/g, "");
  return (
    <div className="flex items-center gap-3 px-2">
      <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-surface">
        <OiMark idPrefix={`logo-${id}`} className="h-auto w-7 text-mark" />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="font-medium text-ink">Te Puia Group</p>
        <p className="text-sm text-muted">Marketing Command Centre</p>
      </div>
    </div>
  );
}

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

function NavBody({ attention }: { attention: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {NAV.map((g) => (
        <div key={g.group}>
          <p className="px-3 pb-2 text-sm text-muted">{g.group}</p>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((i) => {
              const active = isActive(path, i.href) || (i.href === "/strategy" && path === "/objectives") || (i.href === "/discoverability" && path === "/findable");
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "flex min-h-10 items-center gap-3 rounded-lg px-3 text-base transition-colors duration-(--oi-duration-fast)",
                      active ? "bg-surface font-medium text-accent-ink shadow-[inset_3px_0_0_var(--color-accent-ink),0_1px_3px_var(--color-line)]" : "text-ink hover:bg-surface",
                    )}
                  >
                    <Icon name={i.icon} />
                    <span className="flex-1 truncate">{i.label}</span>
                    {i.href === "/" && attention > 0 && (
                      <span className="rounded-pill bg-danger-soft px-2 text-xs font-medium tabular-nums text-danger">
                        {attention}<span className="sr-only"> overdue</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function DemoCard() {
  const { clear } = useReports();
  return (
    <div className="rounded-lg bg-brand p-4 text-on-brand">
      <p className="font-medium">Team demo</p>
      <p className="mt-1 text-sm text-on-brand-muted">Sample data for Te Puia Group. Tasks you add stay in this browser only.</p>
      <form action={resetDemo} onSubmit={() => clear()}>
        <button type="submit" className="mt-3 min-h-9 rounded-md border border-brand-line px-3 text-sm text-on-brand hover:bg-on-brand/10">
          Reset demo data
        </button>
      </form>
    </div>
  );
}

function ViewingAs() {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-surface p-3">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-sm font-medium text-on-brand">{person.name[0]}</span>
      <div className="min-w-0 leading-tight">
        <p className="text-xs text-muted">Viewing as</p>
        <p className="truncate text-sm text-ink" title={`${person.name}, ${person.role}`}>{person.name}, {person.role}</p>
      </div>
    </div>
  );
}

function SideFooter() {
  return (
    <div className="flex flex-col gap-3">
      <DemoCard />
      <ViewingAs />
    </div>
  );
}

/** Brand tabs: Group shows every brand together. Plain forms, so they work without JavaScript. */
function BrandTabs({ brand }: { brand: BrandView }) {
  const order = ["te-puia", "waimangu", "ahua", "nzmaci"]; // as in the earlier prototype
  const tabs = [{ id: "all" as const, short: "Group" }, ...[...brands].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).map((b) => ({ id: b.id, short: b.short }))];
  return (
    <form action={setBrand} aria-label="Brand" className="min-w-0 overflow-x-auto">
      <div role="group" aria-label="Show brand" className="inline-flex gap-1 rounded-lg bg-surface-muted p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="submit"
            name="brand"
            value={t.id}
            aria-pressed={brand === t.id}
            className={cx(
              "flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm",
              brand === t.id ? "bg-surface font-medium text-ink shadow-[0_1px_3px_var(--color-line)]" : "text-ink hover:bg-surface",
            )}
          >
            <BrandDot brand={t.id} />
            {t.short}
          </button>
        ))}
      </div>
    </form>
  );
}

function SearchBox() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || el?.closest("input, textarea, select, [contenteditable=true]")) return;
      e.preventDefault();
      document.getElementById("site-search")?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form action="/search" role="search" className="relative hidden md:block">
      <label htmlFor="site-search" className="sr-only">Search records</label>
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
        <circle cx="9" cy="9" r="5" /><path d="m13 13 4 4" />
      </svg>
      <input
        id="site-search"
        name="q"
        type="search"
        placeholder="Search records ( / )"
        aria-keyshortcuts="/"
        className="min-h-10 w-56 rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-muted lg:w-64"
      />
    </form>
  );
}

function CreateMenu() {
  const items = [
    { href: "/tasks/new", label: "New task", note: "Kept in this browser for the demo" },
    { href: "/discoverability?tab=reports", label: "Import a Findable report", note: "PDF, kept in this tab" },
    { href: "/assistant", label: "Ask the assistant", note: "Plans, briefs and content ideas" },
  ];
  return (
    <details className="relative">
      <summary className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg bg-action px-4 text-sm font-medium text-on-action hover:bg-action-hover">
        <span aria-hidden="true">+</span> Create
      </summary>
      <ul className="absolute right-0 z-(--oi-z-toast) mt-2 w-72 rounded-lg border border-line bg-surface p-1.5 shadow-2">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="block rounded-md px-3 py-2 hover:bg-surface-muted">
              <span className="block text-sm text-ink">{i.label}</span>
              <span className="block text-xs text-muted">{i.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function DemoFrame({ brand, attention, children }: { brand: BrandView; attention: number; children: React.ReactNode }) {
  return (
    <ReportsProvider>
      <div className="org-theme min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[17rem_1fr]">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-(--oi-z-toast) focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
          Skip to content
        </a>
        <aside className="hidden bg-surface-muted lg:block">
          <div className="sticky top-0 flex h-screen flex-col gap-8 overflow-y-auto px-3 py-5">
            <Logo />
            <div className="flex-1"><NavBody attention={attention} /></div>
            <SideFooter />
          </div>
        </aside>
        <details className="group bg-surface-muted lg:hidden">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between px-2 pr-4">
            <Logo />
            <span className="text-sm text-muted group-open:hidden">Menu</span>
            <span className="hidden text-sm text-muted group-open:inline">Close</span>
          </summary>
          <div className="flex flex-col gap-6 px-3 pb-6">
            <NavBody attention={attention} />
            <SideFooter />
          </div>
        </details>
        <div className="min-w-0">
          <header className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 md:px-8 lg:pt-5">
            <BrandTabs brand={brand} />
            <div className="flex items-center gap-2">
              <SearchBox />
              <CreateMenu />
            </div>
          </header>
          <main id="main" className="px-4 pb-16 pt-6 md:px-8">
            {children}
          </main>
        </div>
      </div>
    </ReportsProvider>
  );
}
