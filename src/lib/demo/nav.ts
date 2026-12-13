/*
  The demo's navigation, laid out like the earlier Te Puia Group prototype (owner's screenshots,
  13 Dec 2026): two groups, Command centre and Channels & insight. Every page is built with sample
  data (owner, 13 Dec 2026).
*/
export type NavIcon =
  | "overview" | "tasks" | "strategy" | "plan" | "campaigns"
  | "discoverability" | "website" | "intelligence" | "performance" | "agents" | "assistant";

export type NavItem = { href: string; label: string; icon: NavIcon };

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Command centre",
    items: [
      { href: "/", label: "Overview", icon: "overview" },
      { href: "/tasks", label: "Tasks", icon: "tasks" },
      { href: "/strategy", label: "Strategy", icon: "strategy" },
      { href: "/plan", label: "Integrated plan", icon: "plan" },
      { href: "/campaigns", label: "Campaigns & content", icon: "campaigns" },
    ],
  },
  {
    group: "Channels & insight",
    items: [
      { href: "/discoverability", label: "Discoverability", icon: "discoverability" },
      { href: "/website", label: "Website & digital", icon: "website" },
      { href: "/intelligence", label: "Intelligence", icon: "intelligence" },
      { href: "/performance", label: "Performance & insights", icon: "performance" },
      { href: "/agents", label: "Agents", icon: "agents" },
      { href: "/assistant", label: "Strategy assistant", icon: "assistant" },
    ],
  },
];

export const NAV_ITEMS = NAV.flatMap((g) => g.items);
