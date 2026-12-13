/*
  SAMPLE DATA for the team preview. An invented business, figures and plans, shown with a
  "Sample data" label wherever they appear and given to the Strategy Assistant as context.
  Replaced by real records once the business profile, strategy and marketing modules are built.
*/
export type Evidence = "measured" | "platform_reported" | "estimated" | "ai_interpretation";

export const EVIDENCE_LABEL: Record<Evidence, string> = {
  measured: "Measured",
  platform_reported: "Platform-reported",
  estimated: "Estimated",
  ai_interpretation: "AI interpretation",
};

export const business = {
  name: "Kaimai Hot Pools",
  location: "Rotorua, New Zealand",
  description:
    "Geothermal hot pools with private pool bookings, a day spa and a small café, 15 minutes from Rotorua central. Busy at weekends and in summer school holidays; quiet midweek in winter.",
  audiences: [
    "Auckland and Waikato couples, 30 to 50, booking short breaks",
    "Families in school holidays",
    "International visitors on North Island itineraries (Australia, US, UK)",
  ],
  channels: ["Instagram", "Facebook", "Email newsletter (6,200 subscribers)", "Website blog", "Google Business Profile"],
  voice: "Warm, unhurried and local. Plain words; no hype. Refers to the landscape and the water.",
  competitors: ["Lakeside Thermal Retreat", "Redwood Spa Rotorua"],
  culturalNote:
    "Any content about te reo Māori, local history or cultural practices is checked with the business's named cultural advisor before it is published.",
};

export const objectives = [
  { title: "Grow winter midweek bookings by 15%", progress: 62, onTrack: true, due: "31 Aug 2027" },
  { title: "Be recommended in AI answers for 'hot pools Rotorua'", progress: 38, onTrack: false, due: "30 Jun 2027" },
  { title: "Lift direct bookings to 55% of all bookings", progress: 71, onTrack: true, due: "31 Mar 2027" },
];

export type Period = "week" | "month" | "quarter";
export const periods: Record<Period, { label: string; overdue: number; approvals: number; due: number; xs: string[]; actual: number[]; target: number; total: string; change: string }> = {
  week: { label: "This week", overdue: 3, approvals: 4, due: 9, xs: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], actual: [2610, 2840, 2790, 3020, 3110, 2950, 3260], target: 3000, total: "20,580", change: "+6.2%" },
  month: { label: "This month", overdue: 7, approvals: 6, due: 22, xs: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"], actual: [18400, 19100, 20250, 21900], target: 20000, total: "79,650", change: "+8.4%" },
  quarter: { label: "This quarter", overdue: 11, approvals: 6, due: 41, xs: ["Sep", "Oct", "Nov"], actual: [71200, 76800, 79650], target: 75000, total: "227,650", change: "+11.9%" },
};

export const recommendations: { id: string; title: string; why: string; agent: string; source: string; evidence: Evidence }[] = [
  { id: "r1", title: "Publish a 'rainy day in Rotorua' guide", why: "AI answers rarely mention you for wet-weather searches; two competitors are cited instead.", agent: "Content Strategy agent", source: "From Findable", evidence: "ai_interpretation" },
  { id: "r2", title: "Request a 30-second winter Reel", why: "Reels reached about three times more people than photo posts over the last 8 weeks.", agent: "Marketing Performance agent", source: "Meta", evidence: "platform_reported" },
  { id: "r3", title: "Move the midweek offer email to Tuesday 7pm", why: "Tuesday sends had the highest booking rate in the last 6 campaigns.", agent: "Email Marketing agent", source: "Email platform", evidence: "measured" },
];

export const contentCalendar: { date: string; channel: string; title: string; status: "Idea" | "Draft" | "In review" | "Scheduled" }[] = [
  { date: "Tue 15 Dec", channel: "Email", title: "Midweek winter escape offer (2 nights, private pool)", status: "Scheduled" },
  { date: "Wed 16 Dec", channel: "Instagram", title: "Steam at sunrise: Reel from the upper pools", status: "In review" },
  { date: "Fri 18 Dec", channel: "Blog", title: "Five things to do in Rotorua when it rains", status: "Draft" },
  { date: "Sat 19 Dec", channel: "Facebook", title: "Summer holiday family sessions now open", status: "Draft" },
  { date: "Mon 21 Dec", channel: "Google Business Profile", title: "Christmas and New Year opening hours", status: "Idea" },
  { date: "Wed 23 Dec", channel: "Instagram", title: "Gift vouchers: last day for email delivery", status: "Idea" },
];

export const recentFindings: { finding: string; source: string; evidence: Evidence }[] = [
  { finding: "Mentioned in 4 of 20 ChatGPT answers about Rotorua hot pools; Lakeside Thermal Retreat in 11.", source: "Findable, 8 Dec", evidence: "measured" },
  { finding: "Midweek bookings in November were up 9% on last year.", source: "Booking system", evidence: "measured" },
  { finding: "Google reviews mention 'quiet' and 'private pool' most often; 'parking' is the top complaint.", source: "Google Business Profile", evidence: "ai_interpretation" },
  { finding: "Email open rate 41% (industry typical about 35 to 40%).", source: "Email platform", evidence: "platform_reported" },
];
