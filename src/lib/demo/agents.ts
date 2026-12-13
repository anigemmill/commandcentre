/*
  The seven agents (owner decision, 13 Dec 2026; docs/product/seven-agent-workforce-assessment.md).

  DEMO ONLY: none of these agents runs. There is no scheduler, no data connection and no AI call
  behind this page. Each agent shows what it will do, what it reads, what it produces and who it
  reports to. Every agent's status is "not running", and the page says so. Suggested owners are test
  people named after roles; the real approvers are an open question for the owner (assessment §11).
*/
export type SourceStatus = "not_connected" | "demo_import";

export type AgentSource = { name: string; evidence: string; status: SourceStatus; note?: string };

export type Agent = {
  id: string;
  number: string;
  name: string;
  purpose: string;
  responsibilities: string[];
  runs: string;
  produces: string;
  /** Person who receives and reviews the agent's work (suggested; to confirm with the owner). */
  owner: string;
  verification: string;
  sources: AgentSource[];
  knowledge: string[];
};

const nc = (name: string, evidence: string, note?: string): AgentSource => ({ name, evidence, status: "not_connected", note });

export const AGENTS: Agent[] = [
  {
    id: "chief-of-staff",
    number: "01",
    name: "Chief of Staff",
    purpose: "Brings the other agents' work together and writes the morning briefs.",
    responsibilities: [
      "Reads the outputs of agents 02–07 against each brand's objectives and KPIs.",
      "Writes one intelligence brief per brand (Te Puia, Waimangu, Āhua Gallery, NZMACI) and one for the Group.",
      "Ranks recommendations and sends each to the right approver. It ranks; it does not decide.",
    ],
    runs: "Daily, after the specialists. Briefs ready by 7am",
    produces: "Brand and Group briefs, ranked recommendations",
    owner: "Ani",
    verification: "Every item in a brief links to its evidence, source and date. Gaps in the data are named, not filled in.",
    sources: [
      { name: "Agents 02–07", evidence: "As each finding is labelled", status: "not_connected", note: "The other agents aren't running yet" },
      nc("Objectives, KPIs and approvals in Command Centre", "Measured"),
    ],
    knowledge: ["Brand profiles and objectives", "How each manager likes their brief", "Which recommendations were approved or turned down, and why"],
  },
  {
    id: "intelligence",
    number: "02",
    name: "Intelligence & Research",
    purpose: "Watches the market, competitors and trends.",
    responsibilities: [
      "Tracks competitors, market news and seasonal trends for each brand.",
      "Spots growth opportunities and threats early.",
      "Keeps sources and dates on everything it finds.",
    ],
    runs: "Daily at 4am NZ time",
    produces: "Market, competitor and trend findings",
    owner: "Growth Manager (Test)",
    verification: "Findings are labelled AI interpretation, with links to the public sources they came from.",
    sources: [nc("Public web and news", "AI interpretation"), nc("Search trends", "AI interpretation"), nc("Competitor list", "Set by the team")],
    knowledge: ["Competitor list per brand", "Reliable and unreliable sources", "Seasonal patterns noticed in past years"],
  },
  {
    id: "performance",
    number: "03",
    name: "Performance & Revenue",
    purpose: "Tracks what marketing is producing in bookings and revenue.",
    responsibilities: [
      "Compares verified bookings and sales with what ad platforms claim.",
      "Flags spend that isn't paying back and channels that are.",
      "Raises commercial risks and opportunities for each brand.",
    ],
    runs: "Daily at 4am NZ time",
    produces: "Performance findings, commercial risks and opportunities",
    owner: "Growth Manager (Test)",
    verification: "Revenue an ad platform claims is never shown as verified revenue. Only the booking system counts as measured.",
    sources: [
      nc("Bookings and sales", "Measured", "[BOOKING SYSTEM] still to confirm"),
      nc("Meta Ads", "Platform-reported"),
      nc("Google Ads", "Platform-reported"),
      nc("GA4", "Platform-reported"),
    ],
    knowledge: ["Booking and revenue definitions", "Normal seasonal ranges per brand", "Past budget changes and what happened"],
  },
  {
    id: "discoverability",
    number: "04",
    name: "Discoverability & Search",
    purpose: "Checks whether each brand is found, understood and recommended in search and AI answers.",
    responsibilities: [
      "Reads Findable's results. Findable does the SEO and AI search analysis; this agent never repeats it.",
      "Watches Search Console and website behaviour for each brand.",
      "Turns findings into website and content opportunities.",
    ],
    runs: "Daily at 4am NZ time",
    produces: "Discoverability findings and opportunities",
    owner: "Ani",
    verification: "Findable's findings keep Findable as their source. Search figures are labelled platform-reported.",
    sources: [
      { name: "Findable", evidence: "As Findable labels it", status: "demo_import", note: "In this demo you can import a Findable PDF report by hand" },
      nc("Search Console", "Platform-reported"),
      nc("GA4", "Platform-reported"),
    ],
    knowledge: ["Key pages and search terms per brand", "Past Findable findings and fixes", "What changed after earlier fixes"],
  },
  {
    id: "content",
    number: "05",
    name: "Content & Creative",
    purpose: "Plans content and creative that serves each brand's objectives.",
    responsibilities: [
      "Suggests content ideas and campaigns from the other agents' findings.",
      "Drafts content plans against the calendar and approved messaging.",
      "Learns which content works on each channel.",
    ],
    runs: "Daily at 4am NZ time",
    produces: "Content ideas, creative recommendations, draft content plans",
    owner: "Comms Co-ordinator (Test)",
    verification: "Anything touching Māori culture, language or taonga needs cultural authority approval. Management approval doesn't replace it.",
    sources: [nc("Meta content results", "Platform-reported"), nc("Content calendar", "Set by the team"), nc("Approved messaging", "Set by the team")],
    knowledge: ["Approved messaging and tone per brand", "Cultural guidance", "Which formats worked on each channel"],
  },
  {
    id: "visitor",
    number: "06",
    name: "Visitor & Customer",
    purpose: "Listens to what visitors say and feel.",
    responsibilities: [
      "Reads reviews and visitor feedback for each brand.",
      "Finds recurring themes and early warnings.",
      "Suggests improvements to the visitor experience.",
    ],
    runs: "Daily at 4am NZ time",
    produces: "Visitor themes, early warnings, experience improvements",
    owner: "Brand Manager (Test)",
    verification: "Review text is measured; the themes drawn from it are labelled AI interpretation. No personal details are stored.",
    sources: [nc("Google reviews", "Measured (text)"), nc("Yonder", "Measured (text)", "API or export to confirm"), nc("TripAdvisor", "Measured (text)")],
    knowledge: ["Themes seen before and how they were handled", "What visitors praise most per brand"],
  },
  {
    id: "results",
    number: "07",
    name: "Results & Learning",
    purpose: "Checks what actually happened, so the agents get better.",
    responsibilities: [
      "Compares each approved recommendation's expected outcome with the actual result.",
      "Writes searchable learning records.",
      "Proposes updates to each agent's knowledge, and flags recommendations to reconsider.",
    ],
    runs: "Weekly, on Fridays",
    produces: "Learning records, proposed knowledge updates",
    owner: "Ani",
    verification: "Knowledge updates are proposals. Whether a person must accept each one is an open question for the owner.",
    sources: [nc("Recommendations, decisions and outcomes in Command Centre", "Measured"), nc("Metrics from agents 03, 04 and 06", "As each is labelled")],
    knowledge: ["All learning records", "Which recommendation types tend to work"],
  },
];

export const agentById = (id: string) => AGENTS.find((a) => a.id === id);

/** The daily and weekly cycle, as agreed (assessment §3). */
export const CYCLE = [
  { time: "4:00am", what: "Collect yesterday's data from every connected source" },
  { time: "4:30am", what: "Agents 02–06 analyse each brand" },
  { time: "6:00am", what: "Chief of Staff writes the brand and Group briefs" },
  { time: "7:00am", what: "Briefs ready for the team" },
  { time: "Friday", what: "Results & Learning reviews the week and updates what the agents know" },
];
