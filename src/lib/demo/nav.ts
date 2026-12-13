/*
  The demo's navigation, laid out like the earlier Te Puia Group prototype (owner's screenshots,
  13 Dec 2026): two groups, Command centre and Channels & insight. Pages not built yet stay in the
  navigation, marked "coming soon", and open a short page saying what they will hold (owner's choice).
*/
export type NavIcon =
  | "overview" | "tasks" | "strategy" | "plan" | "campaigns"
  | "discoverability" | "website" | "intelligence" | "performance" | "agents" | "assistant";

export type NavItem = {
  href: string;
  label: string;
  icon: NavIcon;
  /** Not built yet: shown in the navigation and opens a "coming soon" page. */
  soon?: { title: string; holds: string[]; meanwhile?: { href: string; label: string } };
};

export const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: "Command centre",
    items: [
      { href: "/", label: "Overview", icon: "overview" },
      { href: "/tasks", label: "Tasks", icon: "tasks" },
      { href: "/strategy", label: "Strategy", icon: "strategy" },
      {
        href: "/plan", label: "Integrated plan", icon: "plan",
        soon: {
          title: "Integrated marketing plan",
          holds: [
            "One thread per objective, from audience and channels to campaigns, content, owners, results and learnings.",
            "A channel matrix: which channels lead and which support each objective.",
            "Channel strategies for social, email, SEO, AI answers and the website.",
          ],
        },
      },
      {
        href: "/campaigns", label: "Campaigns & content", icon: "campaigns",
        soon: {
          title: "Campaigns and content",
          holds: [
            "A month calendar of planned content, with key dates such as school holidays and public holidays.",
            "The content bank, content ideas and production status.",
            "Campaigns, each linked to the objective it serves.",
          ],
        },
      },
    ],
  },
  {
    group: "Channels & insight",
    items: [
      {
        href: "/discoverability", label: "Discoverability", icon: "discoverability",
        soon: {
          title: "Discoverability",
          holds: [
            "Whether each brand is found, understood and recommended in search and AI answers.",
            "Findable reports, AI search visibility, SEO and site findings, and optimisation tasks.",
          ],
          meanwhile: { href: "/findable", label: "Import a Findable report" },
        },
      },
      {
        href: "/website", label: "Website & digital", icon: "website",
        soon: { title: "Website and digital", holds: ["Website health, key pages, analytics and digital channel performance for each brand."] },
      },
      {
        href: "/intelligence", label: "Intelligence", icon: "intelligence",
        soon: { title: "Intelligence", holds: ["Market, competitor and visitor insight, each with its source, date and how sure we are."] },
      },
      {
        href: "/performance", label: "Performance & insights", icon: "performance",
        soon: {
          title: "Performance and insights",
          holds: [
            "Objectives and their KPIs: target, current figure, source and whether each is on track.",
            "Every number labelled Measured, Platform-reported, Estimate or AI interpretation.",
            "Channels, campaigns, results and recommendations.",
          ],
        },
      },
      {
        href: "/agents", label: "Agents", icon: "agents",
        soon: {
          title: "Agents",
          holds: [
            "The seven agents: Chief of Staff, Intelligence and Research, Performance and Revenue, Discoverability and Search, Content and Creative, Visitor and Customer, Results and Learning.",
            "What each one does, its data sources, when it runs, its knowledge, recent outputs and learning history.",
          ],
        },
      },
      { href: "/assistant", label: "Strategy assistant", icon: "assistant" },
    ],
  },
];

export const NAV_ITEMS = NAV.flatMap((g) => g.items);
export const soonPage = (slug: string) => NAV_ITEMS.find((i) => i.soon && i.href === `/${slug}`);
