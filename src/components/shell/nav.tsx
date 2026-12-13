"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES } from "@/lib/preview/modules";

export function ModuleNav() {
  const path = usePathname();
  return (
    <nav aria-label="Modules" className="relative flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {MODULES.map((m, i) => {
        const current = m.href === "/" ? path === "/" : path.startsWith(m.href);
        return (
          <Link
            key={m.href}
            href={m.href}
            aria-current={current ? "page" : undefined}
            className={`relative flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap ${
              current ? "bg-[var(--nav-current-bg)] font-semibold text-[var(--nav-current-text)]" : "text-[var(--nav-text)] hover:bg-[var(--nav-hover)]"
            }`}
          >
            <span className="num hidden w-5 text-xs opacity-70 lg:inline">{String(i + 1).padStart(2, "0")}</span>
            {m.name}
            {!m.built && <span className="sr-only"> (not built yet)</span>}
          </Link>
        );
      })}
    </nav>
  );
}
