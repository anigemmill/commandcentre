"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandSwitcher } from "@/components/brand-switcher";
import { ReportsProvider } from "@/components/findable-reports";
import { OiMark } from "@/components/oi-mark";
import { cx } from "@/components/ui";
import { org, person, workspaces, type BrandView } from "@/lib/demo/data";

/*
  Online's navigation (claude/cc-mvp src/components/sidebar.tsx), adapted for the team demo: the same
  structure and styling, test data instead of the signed-in organisation, and the Strategy Assistant.
  Desktop: fixed sidebar. Below 1024 px: a top bar with a disclosure menu holding the same links.
*/
const icons = {
  today: <path d="M3 9.5 10 4l7 5.5V16a1 1 0 0 1-1 1h-3.5v-4.5h-5V17H4a1 1 0 0 1-1-1z" />,
  tasks: <><path d="m4 6 1.5 1.5L8 5" /><path d="M11 6.5h6" /><path d="m4 12.5 1.5 1.5L8 11.5" /><path d="M11 13h6" /></>,
  objectives: <><circle cx="10" cy="10" r="7" /><circle cx="10" cy="10" r="3.5" /><circle cx="10" cy="10" r=".75" fill="currentColor" /></>,
  workspaces: <><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="11" y="3" width="6" height="6" rx="1" /><rect x="3" y="11" width="6" height="6" rx="1" /><rect x="11" y="11" width="6" height="6" rx="1" /></>,
  team: <><circle cx="7.5" cy="7" r="2.5" /><path d="M2.5 16c.4-2.8 2.4-4.5 5-4.5s4.6 1.7 5 4.5" /><circle cx="14" cy="7.5" r="2" /><path d="M13.5 11.6c2 .2 3.4 1.7 3.8 4.4" /></>,
  brand: <><path d="M10 3a7 7 0 0 0 0 14c1.1 0 1.5-.8 1.5-1.5 0-.9-.6-1.2-.6-2s.6-1.5 1.6-1.5H14a3 3 0 0 0 3-3C17 5.8 13.9 3 10 3z" /><circle cx="6.5" cy="9.5" r=".9" fill="currentColor" /><circle cx="8.5" cy="6.3" r=".9" fill="currentColor" /><circle cx="12.3" cy="6.3" r=".9" fill="currentColor" /></>,
  season: <><circle cx="10" cy="10" r="3.2" /><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" /></>,
  findable: <><path d="M11.5 3H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V6.5z" /><path d="M11.5 3v3.5H15" /><circle cx="9.5" cy="11.5" r="2" /><path d="m11 13 1.5 1.5" /></>,
  assistant: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" /><path d="M7.5 8.5h5" /></>,
};
function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      {icons[name]}
    </svg>
  );
}

function NavLink({ href, active, children, nested }: { href: string; active: boolean; children: React.ReactNode; nested?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex min-h-10 items-center gap-3 rounded-pill px-4 text-base transition-colors duration-(--oi-duration-fast)",
        nested && "min-h-9 pl-8 text-sm",
        active ? "bg-nav-selected font-medium text-on-nav-selected" : "text-muted hover:bg-bg hover:text-ink",
      )}
    >
      {children}
    </Link>
  );
}

function NavBody({ brand, idPrefix }: { brand: BrandView; idPrefix: string }) {
  const path = usePathname();
  const items = [
    { href: "/", label: "Today", icon: "today" as const, active: path === "/" },
    { href: "/tasks", label: "Tasks", icon: "tasks" as const, active: path.startsWith("/tasks") },
    { href: "/objectives", label: "Objectives", icon: "objectives" as const, active: path.startsWith("/objectives") },
    { href: "/team", label: "Team", icon: "team" as const, active: path.startsWith("/team") },
    { href: "/workspaces", label: "Workspaces", icon: "workspaces" as const, active: path === "/workspaces" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pb-6">
        <p className="label text-muted">[ {org.role} ]</p>
        <p className="mt-1 font-display text-lg font-medium leading-tight tracking-[-0.02em] text-ink">{org.name}</p>
        <BrandSwitcher current={brand} idPrefix={idPrefix} />
      </div>
      <nav aria-label="Main" className="flex flex-col gap-0.5">
        {items.map((i) => (
          <NavLink key={i.href} href={i.href} active={i.active}>
            <Icon name={i.icon} />
            {i.label}
          </NavLink>
        ))}
        <ul aria-label="Workspaces" className="mt-1 flex flex-col gap-0.5">
          {workspaces.map((w) => (
            <li key={w.id}>
              <NavLink nested href={`/w/${w.id}`} active={path.startsWith(`/w/${w.id}`)}>
                <Icon name={w.icon} size={16} />
                <span className="truncate">{w.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-col gap-0.5">
          <NavLink href="/assistant" active={path.startsWith("/assistant")}>
            <Icon name="assistant" />
            Assistant
          </NavLink>
          <NavLink href="/findable" active={path.startsWith("/findable")}>
            <Icon name="findable" />
            Findable reports
          </NavLink>
        </div>
      </nav>
      <div className="mt-auto border-t border-line px-4 pt-4">
        <p className="text-sm font-medium text-ink">{person.name}</p>
        <p className="truncate text-xs text-muted">{person.email}</p>
        <p role="note" className="mt-4 label leading-relaxed text-accent-ink">
          Team demo · test data
        </p>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 px-4">
      <OiMark title={null} idPrefix="nav-oi" className="h-6 w-auto text-mark" />
      <div className="leading-none">
        <p className="label text-[10px] text-muted">Outside In</p>
        <p className="mt-0.5 font-display text-xl font-medium tracking-[-0.03em] text-ink">Online</p>
      </div>
    </div>
  );
}

export function DemoFrame({ brand, children }: { brand: BrandView; children: React.ReactNode }) {
  return (
    <div className="org-theme min-h-screen bg-bg text-ink lg:grid lg:grid-cols-[var(--oi-nav-expanded)_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-(--oi-z-toast) focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <aside className="hidden border-r border-line-strong bg-surface-muted lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-3 py-8">
          <Brand />
          <div className="mt-10 flex-1">
            <NavBody brand={brand} idPrefix="side" />
          </div>
        </div>
      </aside>
      <details className="group border-b border-line-strong bg-surface-muted lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-4">
          <Brand />
          <span className="label text-muted group-open:hidden">Menu</span>
          <span className="hidden label text-muted group-open:inline">Close</span>
        </summary>
        <div className="px-1 pb-6">
          <NavBody brand={brand} idPrefix="menu" />
        </div>
      </details>
      <main id="main" className="min-w-0 px-4 py-10 md:px-10 lg:px-16 lg:py-14">
        <div className="mx-auto max-w-6xl">
          <ReportsProvider>{children}</ReportsProvider>
        </div>
      </main>
    </div>
  );
}
