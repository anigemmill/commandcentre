/* The eleven modules from the blueprint (§4). In the preview only Home and the Strategy Assistant are built. */
export const MODULES = [
  { slug: "", name: "Home", href: "/", built: true, about: "" },
  { slug: "business-intelligence", name: "Business Intelligence", built: false, about: "Business profile, audiences, competitors, the intelligence register and the knowledge library." },
  { slug: "strategy", name: "Strategy and Growth", built: false, about: "Annual and quarterly plans, SWOT, objectives and KPIs, progress and learnings." },
  { slug: "marketing", name: "Marketing", built: false, about: "Campaigns, the content calendar, channel plans and the production workflow." },
  { slug: "discoverability", name: "Discoverability", built: false, about: "Findable's AI and search visibility, opportunities and recommendations, read from Findable." },
  { slug: "creative-studio", name: "Creative Studio", built: false, about: "Video requests to Reel Deal, production status, approvals and finished videos." },
  { slug: "projects", name: "Projects and Tasks", built: false, about: "Projects, milestones, tasks, dependencies and workload." },
  { slug: "ai-workforce", name: "AI Workforce", built: false, about: "The agent library, configuration, schedules, autonomy levels and full run history." },
  { slug: "performance", name: "Performance", built: false, about: "Website, search, social, email, ads and campaign reporting, with the source on every metric." },
  { slug: "approvals", name: "Approval Centre", built: false, about: "One inbox for content, campaigns, creative, budgets and AI actions." },
  { slug: "assistant", name: "Strategy Assistant", href: "/assistant", built: true, about: "" },
].map((m) => ({ ...m, href: m.href ?? `/modules/${m.slug}` }));
