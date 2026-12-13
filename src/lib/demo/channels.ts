/*
  SAMPLE DATA for the team demo's channel and planning pages: Discoverability, Performance & insights,
  Integrated plan, Campaigns & content, Website & digital and Intelligence.

  Every figure here is invented to show how the pages work. None of it comes from Te Puia's systems,
  Findable, GA4, ad platforms or booking data. The pages say "Sample" wherever these figures appear.
  Every metric still carries its source, period and evidence class (CLAUDE.md), so the layout is the
  one real data will use. Competitors are described, never named.
*/
import { addDays, type BrandId, type BrandView } from "@/lib/demo/data";

export type Evidence = "measured" | "platform_reported" | "estimated" | "ai_interpretation";
export const EVIDENCE_LABEL: Record<Evidence, string> = {
  measured: "Measured",
  platform_reported: "Platform-reported",
  estimated: "Estimate",
  ai_interpretation: "AI interpretation",
};
export const EVIDENCE_HELP: Record<Evidence, string> = {
  measured: "Counted by our own systems, such as the booking system.",
  platform_reported: "What a platform such as Google or Meta says. Not verified by us.",
  estimated: "Worked out from other figures. Treat as a guide.",
  ai_interpretation: "An AI's reading of the evidence. Check before acting.",
};

const inView = (view: BrandView) => (b: { brand: BrandId | "group" }) => view === "all" || b.brand === view || b.brand === "group";

/* ---------- Discoverability ---------- */

export type Finding = {
  id: string; brand: BrandId; kind: "AI search" | "SEO" | "Site"; severity: "High" | "Medium" | "Low";
  title: string; detail: string; source: string; daysAgo: number; evidence: Evidence;
};
const FINDINGS: Finding[] = [
  { id: "f1", brand: "te-puia", kind: "AI search", severity: "High", title: "Not named in AI answers for “best Māori cultural experience in Rotorua”", detail: "Named in 6 of 20 sample prompts. Answers lean on older review sites rather than te-puia pages.", source: "Findable report (sample)", daysAgo: 2, evidence: "platform_reported" },
  { id: "f2", brand: "te-puia", kind: "SEO", severity: "Medium", title: "Evening experience page has no clear opening times", detail: "Search results show last year's times from a third-party listing.", source: "Findable report (sample)", daysAgo: 2, evidence: "platform_reported" },
  { id: "f3", brand: "te-puia", kind: "Site", severity: "Medium", title: "Booking page slow on mobile", detail: "Largest content takes about 4.1 seconds to appear on a mid-range phone.", source: "Lab speed test (sample)", daysAgo: 5, evidence: "measured" },
  { id: "f4", brand: "waimangu", kind: "AI search", severity: "High", title: "AI answers describe Waimangu as “closed for winter”", detail: "Old information repeated by two answer engines. Clear, dated opening hours on the site should fix it.", source: "Findable report (sample)", daysAgo: 3, evidence: "ai_interpretation" },
  { id: "f5", brand: "waimangu", kind: "SEO", severity: "Low", title: "Walk pages share one title", detail: "Four walk pages use the same page title, so search engines can't tell them apart.", source: "Search Console (sample)", daysAgo: 6, evidence: "platform_reported" },
  { id: "f6", brand: "ahua", kind: "AI search", severity: "Medium", title: "Gallery rarely mentioned for “buy Māori art Rotorua”", detail: "Named in 2 of 20 sample prompts. Artist pages lack descriptions an AI can quote.", source: "Findable report (sample)", daysAgo: 4, evidence: "platform_reported" },
  { id: "f7", brand: "ahua", kind: "Site", severity: "High", title: "No enquiry path on artwork pages", detail: "Visitors can't ask about a piece without leaving the page.", source: "Site review (sample)", daysAgo: 8, evidence: "ai_interpretation" },
  { id: "f8", brand: "nzmaci", kind: "AI search", severity: "Medium", title: "Institute confused with the visitor attraction", detail: "AI answers merge the institute's training role with Te Puia's visitor experience.", source: "Findable report (sample)", daysAgo: 4, evidence: "ai_interpretation" },
  { id: "f9", brand: "nzmaci", kind: "SEO", severity: "Low", title: "No page for the carving and weaving schools", detail: "Searches for the schools land on a general page.", source: "Search Console (sample)", daysAgo: 9, evidence: "platform_reported" },
];

export type DiscoverMetric = { brand: BrandId; aiMentions: number; aiPrompts: number; avgPosition: number; clicks28: number; issues: number };
const DISCOVER: DiscoverMetric[] = [
  { brand: "te-puia", aiMentions: 6, aiPrompts: 20, avgPosition: 7.4, clicks28: 18400, issues: 9 },
  { brand: "waimangu", aiMentions: 9, aiPrompts: 20, avgPosition: 5.8, clicks28: 6200, issues: 6 },
  { brand: "ahua", aiMentions: 2, aiPrompts: 20, avgPosition: 14.2, clicks28: 900, issues: 7 },
  { brand: "nzmaci", aiMentions: 4, aiPrompts: 20, avgPosition: 11.6, clicks28: 1300, issues: 5 },
];

export function discoverability(view: BrandView, today: string) {
  const findings = FINDINGS.filter(inView(view)).map((f) => ({ ...f, date: addDays(today, -f.daysAgo) }));
  const metrics = DISCOVER.filter(inView(view));
  return { findings, metrics };
}

/* ---------- Performance & insights ---------- */

export type Kpi = { name: string; target: string; current: string; source: string; period: string; evidence: Evidence; state: "On track" | "At risk" | "Off track" };
export const KPIS: Record<string, Kpi[]> = {
  fill: [
    { name: "Guided-tour bookings (Dec–Feb)", target: "+15% on last summer", current: "+9%", source: "Booking system (sample)", period: "1 Dec to date", evidence: "measured", state: "At risk" },
    { name: "Direct share of bookings", target: "55%", current: "51%", source: "Booking system (sample)", period: "Last 28 days", evidence: "measured", state: "At risk" },
    { name: "Revenue Meta says its ads drove", target: "—", current: "$42,300", source: "Meta Ads (sample)", period: "Last 28 days", evidence: "platform_reported", state: "On track" },
  ],
  reviews: [
    { name: "Named in AI answers (20 prompts)", target: "14 of 20", current: "6 of 20", source: "Findable (sample)", period: "Latest report", evidence: "platform_reported", state: "Off track" },
    { name: "Pages with visitor Q&A", target: "12", current: "7", source: "Site review (sample)", period: "Today", evidence: "measured", state: "At risk" },
  ],
  site: [
    { name: "Launch milestones done", target: "8", current: "5", source: "Command Centre tasks", period: "To date", evidence: "measured", state: "On track" },
    { name: "Mobile booking completion", target: "3.0%", current: "2.2%", source: "GA4 (sample)", period: "Last 28 days", evidence: "platform_reported", state: "At risk" },
  ],
  "institute-pages": [
    { name: "Institute pages approved", target: "6", current: "2", source: "Command Centre tasks", period: "To date", evidence: "measured", state: "At risk" },
  ],
  "waimangu-summer": [
    { name: "Summer bookings", target: "+10% on last summer", current: "+12%", source: "Booking system (sample)", period: "1 Dec to date", evidence: "measured", state: "On track" },
    { name: "Clicks from Google Search", target: "7,000 / 28 days", current: "6,200", source: "Search Console (sample)", period: "Last 28 days", evidence: "platform_reported", state: "On track" },
  ],
  "gallery-enquiries": [
    { name: "Online enquiries", target: "40 / month", current: "17", source: "Enquiry inbox (sample)", period: "November", evidence: "measured", state: "Off track" },
    { name: "Likely value of enquiries", target: "—", current: "about $25,000", source: "Average sale × enquiries (sample)", period: "November", evidence: "estimated", state: "At risk" },
  ],
};

export type ChannelRow = { brand: BrandId; channel: string; spend: number | null; claimed: number | null; verified: number | null; note: string };
const CHANNELS: ChannelRow[] = [
  { brand: "te-puia", channel: "Meta Ads", spend: 6800, claimed: 42300, verified: 18900, note: "Meta counts views and clicks; verified is bookings our system links to the campaign." },
  { brand: "te-puia", channel: "Google Ads", spend: 5200, claimed: 31800, verified: 22600, note: "" },
  { brand: "te-puia", channel: "Organic search", spend: null, claimed: null, verified: 61400, note: "" },
  { brand: "te-puia", channel: "Email", spend: 300, claimed: null, verified: 12800, note: "" },
  { brand: "te-puia", channel: "Trade and wholesalers", spend: null, claimed: null, verified: 88200, note: "" },
  { brand: "waimangu", channel: "Google Ads", spend: 1900, claimed: 11200, verified: 8100, note: "" },
  { brand: "waimangu", channel: "Organic search", spend: null, claimed: null, verified: 24700, note: "" },
  { brand: "ahua", channel: "Meta Ads", spend: 600, claimed: 4100, verified: 900, note: "Most claimed sales can't be matched to an enquiry." },
  { brand: "ahua", channel: "Organic search", spend: null, claimed: null, verified: 3200, note: "" },
  { brand: "nzmaci", channel: "Email", spend: 100, claimed: null, verified: 2400, note: "" },
];
export const channelRows = (view: BrandView) => CHANNELS.filter(inView(view));

export type Recommendation = { id: string; brand: BrandId; title: string; why: string; impact: string; approver: string; cultural: boolean; status: "Waiting for approval" | "Approved" | "Turned down" };
const RECS: Recommendation[] = [
  { id: "r1", brand: "te-puia", title: "Move $1,500 a month from Meta to Google search ads", why: "Google's verified bookings per dollar are about twice Meta's over 28 days.", impact: "About 25 more bookings a month (estimate)", approver: "Growth Manager (Test)", cultural: false, status: "Waiting for approval" },
  { id: "r2", brand: "te-puia", title: "Add a visitor Q&A to the evening experience page", why: "AI answers miss the evening experience; clear answers on our page are the strongest fix.", impact: "Named in more AI answers (estimate)", approver: "Ani", cultural: true, status: "Waiting for approval" },
  { id: "r3", brand: "ahua", title: "Add an enquiry button to every artwork page", why: "Enquiries are well below target and artwork pages have no way to ask.", impact: "Double enquiries in three months (estimate)", approver: "Brand Manager (Test)", cultural: false, status: "Approved" },
  { id: "r4", brand: "waimangu", title: "Publish dated summer opening hours", why: "AI answers repeat that the valley is closed for winter.", impact: "Fewer lost visitors (estimate)", approver: "Ani", cultural: false, status: "Approved" },
];
export const recommendations = (view: BrandView) => RECS.filter(inView(view));

/* ---------- Integrated plan ---------- */

export const THREAD_STEPS = ["Objective", "Audience", "Insight", "Message", "Channels", "Campaigns", "Content", "Owners", "Results", "Learning"] as const;
export type ThreadStep = { text: string; state: "Done" | "In progress" | "Not started" };
export const THREADS: Record<string, ThreadStep[]> = {
  fill: [
    { text: "Grow summer guided-tour bookings by 15% on last summer.", state: "Done" },
    { text: "Domestic families in school holidays; Australian visitors; inbound groups through trade.", state: "Done" },
    { text: "Families book late and on mobile; Australians compare Rotorua attractions in AI answers.", state: "Done" },
    { text: "“Stand beside Pōhutu with the people who have cared for it for generations.” [CULTURAL REVIEW]", state: "In progress" },
    { text: "Lead: search and email. Support: social, trade, website.", state: "Done" },
    { text: "Summer at Te Puia (December to February).", state: "In progress" },
    { text: "Summer video, tour descriptions, email series, social posts.", state: "In progress" },
    { text: "Growth Manager (Test) leads; Comms Co-ordinator (Test) and Ani deliver.", state: "Done" },
    { text: "Bookings +9% so far (sample, measured).", state: "In progress" },
    { text: "Recorded every Friday by Results & Learning.", state: "Not started" },
  ],
  reviews: [
    { text: "Be recommended in AI answers for “things to do in Rotorua”.", state: "Done" },
    { text: "Visitors planning a Rotorua trip with ChatGPT, Gemini or Google AI answers.", state: "Done" },
    { text: "AI answers quote clear, dated, question-and-answer pages.", state: "Done" },
    { text: "Te Puia is Rotorua's living Māori cultural centre and home of Pōhutu.", state: "Done" },
    { text: "Lead: website and discoverability. Support: reviews, PR.", state: "Done" },
    { text: "Answer-ready website pages.", state: "In progress" },
    { text: "Visitor Q&A, plan-your-visit page, updated tour pages.", state: "In progress" },
    { text: "Ani leads; Brand Manager (Test) checks with the cultural advisor.", state: "Done" },
    { text: "Named in 6 of 20 sample prompts (sample, platform-reported).", state: "In progress" },
    { text: "Not started.", state: "Not started" },
  ],
  site: [
    { text: "Relaunch the bookings website.", state: "Done" },
    { text: "Everyone who books online, most of them on a phone.", state: "Done" },
    { text: "Mobile visitors drop out on the slow booking page.", state: "Done" },
    { text: "Booking a visit takes a minute, on any phone.", state: "In progress" },
    { text: "Lead: website. Support: search, AI answers.", state: "Done" },
    { text: "New website launch.", state: "In progress" },
    { text: "Plan-your-visit page, approved photos, new booking flow.", state: "In progress" },
    { text: "Growth Manager (Test) chooses the platform; Ani writes the pages.", state: "Done" },
    { text: "5 of 8 launch milestones done (measured).", state: "In progress" },
    { text: "Not started.", state: "Not started" },
  ],
  "institute-pages": [
    { text: "Give the institute its own pages on the new website.", state: "Done" },
    { text: "Prospective students, schools and supporters of the arts.", state: "Done" },
    { text: "AI answers mix up the institute and the visitor attraction.", state: "Done" },
    { text: "The national school of Māori carving, weaving and more. [CULTURAL REVIEW]", state: "In progress" },
    { text: "Lead: website. Support: search, AI answers, PR.", state: "Done" },
    { text: "Institute pages launch.", state: "Not started" },
    { text: "Six pages, approved photos, school-group information.", state: "In progress" },
    { text: "Ani drafts; Brand Manager (Test) checks with the cultural advisor.", state: "Done" },
    { text: "2 of 6 pages approved (measured).", state: "In progress" },
    { text: "Not started.", state: "Not started" },
  ],
  "waimangu-summer": [
    { text: "Grow Waimangu summer bookings by 10% on last summer.", state: "Done" },
    { text: "Walkers and nature lovers; Australian visitors; tour groups.", state: "Done" },
    { text: "Search for “Rotorua walks” doubles after Christmas.", state: "Done" },
    { text: "The world's youngest geothermal valley, on foot.", state: "Done" },
    { text: "Lead: search and social. Support: AI answers, website, paid, trade.", state: "Done" },
    { text: "Waimangu summer walks.", state: "In progress" },
    { text: "Walk guides, opening hours, drone clips.", state: "In progress" },
    { text: "Comms Co-ordinator (Test) leads content; Growth Manager (Test) trade.", state: "Done" },
    { text: "Bookings +12% so far (sample, measured).", state: "In progress" },
    { text: "Not started.", state: "Not started" },
  ],
  "gallery-enquiries": [
    { text: "Double online enquiries for Āhua Gallery.", state: "Done" },
    { text: "Collectors in New Zealand and overseas.", state: "Done" },
    { text: "Artwork pages have no way to ask about a piece.", state: "Done" },
    { text: "Contemporary Māori art, direct from the artists. [CULTURAL REVIEW]", state: "In progress" },
    { text: "Lead: website and social. Support: email, search.", state: "Done" },
    { text: "New works at Āhua.", state: "Not started" },
    { text: "Artwork photos (with artists' permission), newsletter, enquiry form.", state: "In progress" },
    { text: "Growth Manager (Test) builds the form; Comms Co-ordinator (Test) the content.", state: "Done" },
    { text: "17 enquiries in November (sample, measured).", state: "In progress" },
    { text: "Not started.", state: "Not started" },
  ],
};
export const CHANNEL_NAMES = ["Search", "AI answers", "Website", "Email", "Social", "Paid ads", "Trade", "PR"] as const;
export type Role = "Lead" | "Support" | "";
export const CONTRIBUTION: Record<string, Role[]> = {
  fill: ["Lead", "Support", "Support", "Lead", "Support", "Support", "Support", ""],
  reviews: ["Support", "Lead", "Lead", "", "", "", "", "Support"],
  site: ["Support", "Support", "Lead", "", "", "", "", ""],
  "institute-pages": ["Support", "Support", "Lead", "", "", "", "", "Support"],
  "waimangu-summer": ["Lead", "Support", "Support", "", "Lead", "Support", "Support", ""],
  "gallery-enquiries": ["Support", "Support", "Lead", "Support", "Lead", "", "", ""],
};

/* ---------- Campaigns & content ---------- */

export type Campaign = { id: string; brand: BrandId; name: string; objective: string; start: number; end: number; status: "Planning" | "Live" | "Finished"; channels: string };
const CAMPAIGNS: Campaign[] = [
  { id: "c1", brand: "te-puia", name: "Summer at Te Puia", objective: "fill", start: -12, end: 75, status: "Live", channels: "Search, email, social, trade" },
  { id: "c2", brand: "te-puia", name: "Answer-ready Te Puia", objective: "reviews", start: -20, end: 40, status: "Live", channels: "Website" },
  { id: "c3", brand: "waimangu", name: "Waimangu summer walks", objective: "waimangu-summer", start: 3, end: 70, status: "Planning", channels: "Social, search" },
  { id: "c4", brand: "ahua", name: "New works at Āhua", objective: "gallery-enquiries", start: 10, end: 50, status: "Planning", channels: "Social, email, website" },
  { id: "c5", brand: "nzmaci", name: "Institute school groups 2027", objective: "institute-pages", start: -40, end: -5, status: "Finished", channels: "Email" },
];

export type ContentStatus = "Idea" | "Drafting" | "In review" | "Scheduled" | "Published";
export type ContentItem = { id: string; brand: BrandId; title: string; channel: string; day: number | null; status: ContentStatus; owner: string; campaign: string | null; cultural?: boolean };
const CONTENT: ContentItem[] = [
  { id: "k1", brand: "te-puia", title: "Summer offer email to past visitors", channel: "Email", day: 0, status: "Scheduled", owner: "Growth Manager (Test)", campaign: "c1" },
  { id: "k2", brand: "te-puia", title: "Pōhutu at sunrise reel", channel: "Instagram", day: 2, status: "In review", owner: "Comms Co-ordinator (Test)", campaign: "c1", cultural: true },
  { id: "k3", brand: "te-puia", title: "Plan-your-visit page", channel: "Website", day: 12, status: "Drafting", owner: "Ani", campaign: "c2" },
  { id: "k4", brand: "te-puia", title: "Christmas opening hours post", channel: "Facebook", day: 8, status: "Drafting", owner: "Comms Co-ordinator (Test)", campaign: "c1" },
  { id: "k5", brand: "te-puia", title: "Summer video (Reel Deal brief)", channel: "Video", day: 18, status: "Idea", owner: "Ani", campaign: "c1" },
  { id: "k6", brand: "te-puia", title: "Behind the carving school", channel: "Instagram", day: -3, status: "Published", owner: "Comms Co-ordinator (Test)", campaign: null, cultural: true },
  { id: "k7", brand: "waimangu", title: "Five walks for a summer morning", channel: "Blog", day: 5, status: "Drafting", owner: "Comms Co-ordinator (Test)", campaign: "c3" },
  { id: "k8", brand: "waimangu", title: "Summer hours update", channel: "Website", day: 0, status: "Scheduled", owner: "Ani", campaign: "c3" },
  { id: "k9", brand: "waimangu", title: "Frying Pan Lake drone clip", channel: "TikTok", day: 9, status: "Idea", owner: "Comms Co-ordinator (Test)", campaign: "c3" },
  { id: "k10", brand: "ahua", title: "December newsletter", channel: "Email", day: 6, status: "Drafting", owner: "Comms Co-ordinator (Test)", campaign: "c4" },
  { id: "k11", brand: "ahua", title: "Meet the artist: new works", channel: "Instagram", day: 14, status: "Idea", owner: "Brand Manager (Test)", campaign: "c4", cultural: true },
  { id: "k12", brand: "nzmaci", title: "Graduation story", channel: "LinkedIn", day: -6, status: "Published", owner: "Brand Manager (Test)", campaign: null, cultural: true },
  { id: "k13", brand: "te-puia", title: "Ideas: hāngī cooking short", channel: "Instagram", day: null, status: "Idea", owner: "Comms Co-ordinator (Test)", campaign: null, cultural: true },
  { id: "k14", brand: "waimangu", title: "Ideas: geology explainer carousel", channel: "Instagram", day: null, status: "Idea", owner: "Comms Co-ordinator (Test)", campaign: null },
];

/** New Zealand public holidays that fall in the demo's window (fixed dates only). */
const KEY_DATES: { md: string; name: string }[] = [
  { md: "12-25", name: "Christmas Day" },
  { md: "12-26", name: "Boxing Day" },
  { md: "01-01", name: "New Year's Day" },
  { md: "01-02", name: "Day after New Year's Day" },
  { md: "02-06", name: "Waitangi Day" },
  { md: "04-25", name: "Anzac Day" },
];
export const keyDatesIn = (month: string) => KEY_DATES.filter((k) => k.md.startsWith(month.slice(5, 7))).map((k) => ({ date: `${month}-${k.md.slice(3)}`, name: k.name }));

export function campaigns(view: BrandView, today: string) {
  return CAMPAIGNS.filter(inView(view)).map((c) => ({ ...c, startDate: addDays(today, c.start), endDate: addDays(today, c.end) }));
}
export function content(view: BrandView, today: string) {
  return CONTENT.filter(inView(view)).map((k) => ({ ...k, date: k.day === null ? null : addDays(today, k.day) }));
}
export const campaignName = (id: string | null) => (id ? CAMPAIGNS.find((c) => c.id === id)?.name ?? null : null);

/* ---------- Website & digital ---------- */

export type SiteStats = { brand: BrandId; sessions28: number; change: number; conversion: number; mobileShare: number; speed: number };
const SITES: SiteStats[] = [
  { brand: "te-puia", sessions28: 64200, change: 8, conversion: 2.4, mobileShare: 71, speed: 4.1 },
  { brand: "waimangu", sessions28: 19800, change: 14, conversion: 3.1, mobileShare: 68, speed: 2.6 },
  { brand: "ahua", sessions28: 3400, change: -6, conversion: 0.5, mobileShare: 62, speed: 3.3 },
  { brand: "nzmaci", sessions28: 4100, change: 2, conversion: 0.9, mobileShare: 55, speed: 2.9 },
];
export type KeyPage = { brand: BrandId; page: string; views28: number; status: "Healthy" | "Needs work" | "Broken"; note: string };
const PAGES: KeyPage[] = [
  { brand: "te-puia", page: "Home", views28: 28400, status: "Healthy", note: "" },
  { brand: "te-puia", page: "Book a guided tour", views28: 15200, status: "Needs work", note: "Slow on mobile" },
  { brand: "te-puia", page: "Evening experience", views28: 6100, status: "Needs work", note: "No opening times" },
  { brand: "te-puia", page: "Plan your visit", views28: 0, status: "Broken", note: "Not published yet" },
  { brand: "waimangu", page: "Home", views28: 9800, status: "Healthy", note: "" },
  { brand: "waimangu", page: "Walks", views28: 5300, status: "Needs work", note: "Duplicate page titles" },
  { brand: "ahua", page: "Artworks", views28: 1700, status: "Needs work", note: "No enquiry button" },
  { brand: "nzmaci", page: "About the institute", views28: 1900, status: "Healthy", note: "" },
];
export type TrafficSource = { brand: BrandId; source: string; share: number };
const SOURCES: TrafficSource[] = [
  { brand: "te-puia", source: "Google search", share: 44 }, { brand: "te-puia", source: "Direct", share: 21 }, { brand: "te-puia", source: "Paid ads", share: 17 }, { brand: "te-puia", source: "Social", share: 9 }, { brand: "te-puia", source: "Referral and trade", share: 9 },
  { brand: "waimangu", source: "Google search", share: 52 }, { brand: "waimangu", source: "Direct", share: 22 }, { brand: "waimangu", source: "Paid ads", share: 14 }, { brand: "waimangu", source: "Social", share: 12 },
  { brand: "ahua", source: "Social", share: 41 }, { brand: "ahua", source: "Google search", share: 33 }, { brand: "ahua", source: "Direct", share: 26 },
  { brand: "nzmaci", source: "Google search", share: 48 }, { brand: "nzmaci", source: "Direct", share: 37 }, { brand: "nzmaci", source: "Email", share: 15 },
];
export function website(view: BrandView) {
  return { sites: SITES.filter(inView(view)), pages: PAGES.filter(inView(view)), sources: SOURCES.filter(inView(view)) };
}

/* ---------- Intelligence ---------- */

export type InsightKind = "Market" | "Competitor" | "Visitor" | "Trend";
export type Insight = { id: string; brand: BrandId | "group"; kind: InsightKind; title: string; summary: string; source: string; daysAgo: number; evidence: Evidence; confidence: "High" | "Medium" | "Low" };
const INSIGHTS: Insight[] = [
  { id: "i1", brand: "group", kind: "Market", title: "Australian arrivals to Rotorua up on last summer", summary: "Flight capacity into Rotorua and Auckland from Australia is higher for January. Domestic family travel looks flat.", source: "Public airline schedules (sample)", daysAgo: 1, evidence: "ai_interpretation", confidence: "Medium" },
  { id: "i2", brand: "group", kind: "Trend", title: "More trip planning starts in AI answers", summary: "Visitors increasingly ask AI tools for Rotorua itineraries. Attractions with clear Q&A pages are quoted more.", source: "Industry articles (sample)", daysAgo: 3, evidence: "ai_interpretation", confidence: "Medium" },
  { id: "i3", brand: "te-puia", kind: "Competitor", title: "A nearby geothermal attraction launched a summer family pass", summary: "Priced below Te Puia's family ticket and promoted heavily on Meta.", source: "Public website and ad library (sample)", daysAgo: 2, evidence: "ai_interpretation", confidence: "High" },
  { id: "i4", brand: "te-puia", kind: "Visitor", title: "Guides praised; parking signs criticised", summary: "In 140 recent reviews, guides are the top praise theme and finding the car park the top complaint.", source: "Google reviews (sample)", daysAgo: 1, evidence: "ai_interpretation", confidence: "High" },
  { id: "i5", brand: "waimangu", kind: "Visitor", title: "Visitors want a shuttle timetable online", summary: "Repeated questions about the return shuttle in reviews and messages.", source: "Reviews and Yonder (sample)", daysAgo: 4, evidence: "ai_interpretation", confidence: "Medium" },
  { id: "i6", brand: "waimangu", kind: "Trend", title: "Searches for “Rotorua walks” peak in early January", summary: "Search interest roughly doubles between Christmas and mid-January.", source: "Search trends (sample)", daysAgo: 5, evidence: "platform_reported", confidence: "High" },
  { id: "i7", brand: "ahua", kind: "Market", title: "Collectors buy contemporary Māori art online more often", summary: "Gallery peers report more online enquiries from overseas buyers.", source: "Industry newsletter (sample)", daysAgo: 7, evidence: "ai_interpretation", confidence: "Low" },
  { id: "i8", brand: "nzmaci", kind: "Visitor", title: "Schools ask for curriculum links", summary: "Teachers' enquiries ask how a visit fits the Aotearoa New Zealand histories curriculum.", source: "Enquiry inbox (sample)", daysAgo: 6, evidence: "measured", confidence: "High" },
];
export function insights(view: BrandView, today: string) {
  return INSIGHTS.filter(inView(view)).map((i) => ({ ...i, date: addDays(today, -i.daysAgo) }));
}
