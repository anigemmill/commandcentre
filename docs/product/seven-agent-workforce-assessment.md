# The seven-agent AI workforce: implementation assessment

Date: 13 December 2026. Status: **assessment only, for owner approval.** Nothing here has been built,
deployed or paid for.

Source of truth: the owner's confirmed seven-agent architecture (message of 13 Dec 2026, recorded in
`docs/decisions.md`). The ecosystem diagram itself was not attached in this session. This assessment
works from the written description, which lists every agent, input and responsibility.
[ATTACH THE ECOSYSTEM DIAGRAM so it can be kept in `docs/product/`.]

Related documents:
- `docs/specs/08-ai-orchestration.md`: orchestrator, model gateway, autonomy gate, runs. Its §8 agent
  list is replaced by this assessment.
- `docs/specs/02-data-model.md`: intelligence, AI workforce, governance and integration tables.
- `docs/specs/07-integration-contracts.md`: the Findable and Reel Deal boundaries.
- `docs/product/team-workload-and-briefs-proposal.md`: the approved team, permissions and work plan.
  The agents depend on its phases 0, 1 and 6.

---

## 1. Summary

- **Feasible on the planned stack:** Next.js, Supabase Postgres with RLS, Vercel, and Claude behind the
  provider interface. No new kind of infrastructure is needed beyond a scheduler and a durable job
  queue, and both can live in Postgres.
- **The hard part is data access, not the AI.** The work that decides the timeline:
  - Te Puia's agreement for each source.
  - API approvals from Google Ads and Meta.
  - A way to get verified booking revenue out of the booking system. [BOOKING SYSTEM]
  - Findable's external API, which Findable has not built yet (`07` §4.5).
- **Cost to run is modest:** a rough estimate of US$100–200 a month in AI usage for four brands plus the
  group view (§9). Hosting costs (Supabase, Vercel Pro) come on top and need approval first.
- **Agent 07's learning loop needs history.** Its first useful Friday is about 4–6 weeks after the
  daily briefs start, once recommendations have expected outcomes and settled results to compare.
- **Three rules go into the database, not just the prompts:**
  1. Platform-attributed results are never stored or shown as verified revenue.
  2. Cultural authority is a separate approval. Management approval can't satisfy it.
  3. Agents recommend. People decide.

## 2. How the seven agents map onto the blueprint

Blueprint §9 lists about 23 generic agent roles, and spec 08 §8 picked seven of them for the first
release. **The owner's seven replace that list.** The generic roles that overlap are absorbed as
responsibilities, so no capability the blueprint asked for is lost.

| # | Agent | Absorbs (blueprint §9) | Reads | Writes |
|---|---|---|---|---|
| 01 | Chief of Staff | Chief of Staff, Executive Assistant, Reporting | Outputs of 02–07, objectives, KPIs, approvals | One intelligence brief per brand, one group brief, ranked recommendations |
| 02 | Intelligence and Research | Competitor Intelligence, Business Strategy (research), Growth and Opportunity | Public web, trends, competitor list, shared knowledge | Findings (market, competitor, trend) |
| 03 | Performance and Revenue | Marketing Performance, Business Intelligence, Digital Performance (paid) | Bookings and sales, Meta and Google Ads, GA4 | Findings, commercial risks and opportunities |
| 04 | Discoverability and Search | SEO, AI Search Visibility, Website Optimisation | Search Console, GA4, **Findable outputs** | Findings, discoverability opportunities |
| 05 | Content and Creative | Content Strategy, Social Media, Brand and Creative, Campaign Planning | Meta content results, content calendar, approved messaging | Content ideas, creative recommendations, content plan drafts |
| 06 | Visitor and Customer | Customer Intelligence | Reviews, Yonder, feedback | Themes, early warnings, experience improvements |
| 07 | Results and Learning | Results and Learning | Recommendations, decisions, outcomes, metrics | Learning records, proposed knowledge updates, items to reconsider |

Not in the first release: Project Management, Task and Workflow, Meeting and Action, Email Marketing.
Their jobs are covered by the work features themselves (tasks, projects, briefs, workload), which are
not agents.

**Product boundaries still apply** (CLAUDE.md, non-negotiable):
- **Agent 04 reads Findable's outputs.** Command Centre does not run its own checks on what AI answers
  say. If Findable isn't connected, Agent 04 works from Search Console and GA4 alone and its outputs say
  plainly that AI answer visibility is unavailable.
- **Agent 05 plans and recommends content.** Video is made in Reel Deal. Agent 05 can draft a
  production request, and a person sends it.

## 3. The daily cycle (4am, New Zealand time)

```
04:00  Tick ─▶ cycle row for (org, "daily", date in Pacific/Auckland)   ← idempotent: one per day
         │
         ├─ Collectors (plain code, no AI), one job per source per brand
         │    GA4 · Search Console · bookings · Meta Ads · Google Ads · reviews/Yonder · Findable · web/trends
         │    each records: period, as-of time, row counts, freshness, error. Failures don't block others.
         │
05:00  Specialists 02–06, one run per agent per brand (5 × 4 = 20 runs)
         │    start when their sources are in, or at the deadline with missing sources named
         │    output: structured findings tied to brand, sources, period, evidence class
         │
06:15  Chief of Staff 01: four brand briefs, then the group brief
         │    reads only recorded outputs from this cycle (and 07's latest learnings), ranks them,
         │    creates recommendations with evidence, approver(s) and expected outcome
         │
07:00  Briefs ready. Cycle marked complete, or "complete with gaps" (which sources, which agents)
```

Fridays, after the daily cycle: **Agent 07**, in the seven steps below.

1. Retrieves the week's recommendations and the decisions made on them.
2. Compares expected and actual outcomes, using settled periods only (see the data notes).
3. Classifies each one as worked, didn't work or inconclusive, with the evidence.
4. Records learning records (durable and searchable).
5. Proposes knowledge updates for the agents concerned (§5).
6. Sends a learning summary to Agent 01, which uses it in the next brief.
7. Lists recommendations to reconsider, which go into Agent 01's next brief as their own section.

**Design choices:**
- **A fixed pipeline, not agents deciding who to call.** The overnight cycle is a fixed sequence
  defined in code. The Chief of Staff consolidates recorded outputs and does not call other agents
  during the cycle. This keeps runs repeatable, cheap and easy to audit. The handoffs in spec 08 §4
  remain for the interactive Strategy Assistant.
- **Batch processing for overnight runs.** Specialist runs go through the Claude Message Batches API,
  which costs 50% less and fits non-urgent work.
- **Timezone.** The tick runs hourly and the code decides whether it is 4am in Pacific/Auckland, so
  daylight saving (UTC+13 in summer, UTC+12 in winter) needs no cron edits.
- **Data that arrives late or changes afterwards** is labelled, never smoothed over:
  - GA4 figures settle in about 24–48 hours.
  - Search Console data runs about 2–3 days behind.
  - Ad platforms revise conversions within their attribution windows.
  - Each metric row carries `as_of` and `provisional`. Agents compare like-for-like settled periods, and
    Agent 07 judges outcomes on settled data only.

## 4. Data inputs and the evidence rule

| Input | What it gives | Evidence class | Access needed | Status |
|---|---|---|---|---|
| GA4 | Visits, sources, conversions on site | `platform_reported` | Google OAuth, per-brand property | Feasible. Shared Google connection with Findable still to decide |
| Search Console | Search terms, clicks, impressions, positions | `platform_reported` | Google OAuth, per-brand site | Feasible |
| Bookings and sales | **Verified** revenue and bookings | `measured` | [BOOKING SYSTEM] API, or a daily export with no customer details | **Unknown. Decides Agent 03's value** |
| Meta Ads | Spend, platform-claimed conversions and revenue | `platform_reported` | Meta Business access, Marketing API (`ads_read`) | Needs Te Puia's Business Manager access, possibly app review |
| Google Ads | Spend, platform-claimed conversions | `platform_reported` | Google Ads API developer token (Google's approval takes days to weeks) | Apply early |
| Reviews and Yonder | Ratings, text, themes | text `measured`; themes `ai_interpretation` | Google Business Profile API; Yonder [CONFIRM API OR EXPORT]; TripAdvisor (limited) | Partly unknown |
| Findable | How AI answers describe each brand | per `07` §4.4 mapping | Findable external API and webhooks | **Not built yet (Findable team)** |
| Public web and trends | Market, competitor and trend signals | `ai_interpretation` (with links) | Claude web search tool; Google Trends API [CONFIRM ACCESS] | Feasible, with a cost per search |

**Platform-attributed results vs verified revenue.** Four parts:

1. **Separate records.** Verified revenue comes only from a bookings source, with metric keys such as
   `revenue.verified` and `bookings.verified`. Platform claims use their own keys
   (`ads.meta.claimed_revenue`, `ads.google.claimed_conversions`).
2. **The database enforces it.** A check constraint allows `evidence_class = measured` on revenue only
   when the source is the booking system. The service layer refuses to add the two kinds together.
3. **The comparison is shown side by side, never merged.** Three columns: platform claims, verified
   bookings and revenue, and the gap. Any link between a campaign and bookings is `estimated`, with the
   method stated, for example "booking dates after campaign start, same product".
4. **Agents are checked, not just told.** An output that calls a platform figure "revenue" without the
   "platform-reported" label fails validation and isn't published. A test covers this.

**Personal information** (Privacy Act 2020):
- Booking data comes in as totals by brand, product, channel and day. No customer names or contact
  details.
- Review text is kept, but reviewer names are not used in briefs.

## 5. Brands, knowledge and records

**Brand context everywhere.**
- Every collected row, finding, brief and recommendation carries `brand_id`. `null` means group-wide,
  as already decided.
- A mapping table says which GA4 property, Search Console site, ad account or campaign, booking product
  and review listing belongs to which brand.
- One ad account can serve several brands. A combined ticket needs a split rule.
  [CONFIRM COMBO PRODUCT ALLOCATION]
- The group brief combines the four brand briefs and adds group-only items, such as a budget shift
  between brands.
- The brand switcher in the app maps directly to this: one brand shows that brand's brief, and
  "All brands" shows the group brief.

**Three layers of knowledge.** No document is copied into each agent.

| Layer | What | Who changes it |
|---|---|---|
| Shared organisational knowledge | Documents, brand profiles, approved messaging, offerings, cultural guidance | People. Each document has `brand_id` and an **AI-use setting**: `allowed`, `restricted` (named agents only) or `never` (spec 05 X.1: what must not go into AI tools) |
| Agent knowledge area (one per agent) | Template instructions (versioned in `config/agents/*.json`), organisation additions, and knowledge entries: heuristics, source notes and learnings, each `proposed`, `active` or `retired`, with evidence and version | Agent 07 proposes; a person accepts |
| Run records | Each agent's runs, steps, inputs used, outputs, cost | The system (append-only) |

**Durable, searchable records instead of conversation history:**
- **Cycles and runs:** `agent_cycles`, `agent_jobs`, `agent_runs`, `agent_run_steps`.
- **Agent outputs:** `intelligence_records`, extended with `agent_key`, `cycle_id` and `brand_id`.
- **Briefs and recommendations:** `intelligence_briefs`, `recommendations`.
- **Learning:** `learning_records`.
- **Agent knowledge:** `agent_knowledge_entries`.
- **Search:** Postgres full-text search first. Embeddings (pgvector) later, which needs an embedding
  provider (a new vendor decision).
- **Every row** has org RLS and isolation tests, like every other table.
- **Chief of Staff retrieval** is a plain query: this cycle's outputs from 02–06, plus 07's latest
  active learnings, for this brand.

## 6. Recommendations and approval, with cultural authority

Each recommendation has the fields the owner listed:

| Field | Notes |
|---|---|
| Recommendation | Title and reasoning |
| Supporting evidence | Links to metrics and findings, each showing its evidence class, source and period |
| Business or brand | `brand_id`, or several through a link table |
| Priority and potential impact | Impact is `estimated` and labelled as such |
| Proposed action | Structured, e.g. "create task", "draft brief", "adjust budget" (the last is `spend` risk, never automatic) |
| **Expected outcome** | Metric, baseline, target and date. Required, so Agent 07 can judge the outcome later |
| Relevant approver(s) | One approval row per required authority |
| Approval status | Derived: approved only when **every** required approval is approved |
| Decision and outcome | Who, when, why (approve, reject, defer, change), then the measured outcome linked by Agent 07 |

**Approval authorities** are recorded per brand: brand owner, business owner (group: Sean), and
**cultural authority**. Five rules:
- **Agents can flag cultural review but can't clear it.** An agent marks `cultural_review: required`
  on anything touching Māori culture: te reo, tikanga, taonga, whakairo and raranga practice, pōwhiri,
  haka, images of people, and iwi and hapū history. Any person can add the flag as well.
- **Only the brand's cultural authority can clear it.** Clearing creates a separate `cultural`
  approval. A management approval can never satisfy it, and the database refuses a cultural approval
  decided by someone without that brand's cultural-authority grant.
- **The cultural authority may not be a user.** They can be an outside advisor. A named delegate can
  record their decision, with the advisor's name, the date and how it was given.
- **Nothing flagged is acted on until cleared:** no task, publishing or sharing.
- **Agents never decide** (spec 08 autonomy level 1 to start). Moving an agent above level 1 needs a
  separate owner decision.

## 7. What the Command Centre shows

| Screen | Content |
|---|---|
| **AI workforce** | All seven agents. For each: responsibilities, data sources (connected, waiting, not connected, with freshness), status (last run, next scheduled run), and today's outputs |
| **Agent detail** | Instructions (template and organisation additions, versioned), knowledge area (active and proposed entries), recent outputs, run history with steps and cost, learning history |
| **Intelligence briefs** | Brand brief (follows the brand switcher), group brief for "All brands", ranked items, evidence, gaps noted |
| **Recommendations and approvals** | Queue by approver. Cultural approvals shown as their own requirement |
| **Learning log** | Searchable learning records, recommendations to reconsider, accepted knowledge updates |
| **Cycle health** | Today's cycle: each collector and agent, timings, failures, missing data |

**Statuses are always honest:**
- An agent with no connected sources shows "Not connected", never sample output.
- Mocked parts are labelled in code and in the UI.

## 8. Infrastructure needed

Everything needed to run the 4am collection, coordinate the agents, produce the Chief of Staff briefs
and complete the Friday cycle:

| # | Need | Recommendation | Cost |
|---|---|---|---|
| 1 | Hosted database | Supabase (Sydney), as planned for the pilot | Pro plan about US$25/month [CONFIRM] |
| 2 | Scheduler | Hourly tick from Vercel Cron, or Supabase `pg_cron`; the code decides whether it's 4am in Auckland | Included. Commercial use needs Vercel Pro, not Hobby |
| 3 | Durable job queue | `agent_jobs` table in Postgres (claim with `for update skip locked`, leases, retries, dependencies). The worker runs short steps within function time limits. No new vendor; Vercel Workflow, Inngest or Trigger.dev can be revisited if volume grows | Included |
| 4 | Credential vault | Integration OAuth refresh tokens encrypted (Supabase Vault or envelope encryption). The table stores only `credential_ref` | Included |
| 5 | Connectors | GA4, Search Console, Meta Marketing API, Google Ads API, booking system, reviews (Google Business Profile, Yonder), Findable, web and trends | Free APIs; approvals needed (§4) |
| 6 | Model gateway (M9) | Provider interface, `config/models.json` task classes, usage metering per run, monthly budget with hard stop, batch submission and polling, refusal handling | Usage only (§9) |
| 7 | Agent principal | Scheduled runs act as an **agent principal** that an org admin authorises (`authorised_by`, scope, expiry), intersected with its configuration. **Never the service role.** It is a Command Centre-local principal, not a second login system for people | Design work |
| 8 | Retrieval | Postgres full-text first, pgvector later | Included; embeddings later |
| 9 | Monitoring | Cycle health page, an alert email to the operator when the cycle misses 07:00, error reporting | Error reporting may cost [CONFIRM] |
| 10 | Brief delivery | In-app first; email later | Email provider later [CONFIRM] |

## 9. Rough AI running cost

These are assumptions to check during the pilot, not a quote. Prices are Anthropic list prices at
13 Dec 2026 (USD per million tokens):

| Model | Input | Output |
|---|---|---|
| Sonnet 5.5 | $2 | $10 |
| Opus 5.5 | $4 | $20 |

The Batch API costs 50% less.

| Part | Assumption | Per day |
|---|---|---|
| Specialists (20 runs, Sonnet 5.5, batch) | 40k tokens in and 4k out per run | about $1.20 |
| Chief of Staff (5 briefs, Opus 5.5) | 60k in and 8k out per brief | about $2.00 |
| Web research | about 80 searches a day, at about US$10 per 1,000 [CONFIRM] | about $0.80 |
| Agent 07 (weekly, Opus 5.5) | 200k in and 20k out | about $0.20 (averaged per day) |
| **Total** | | **about $4 a day, roughly US$100–200 a month** |

Hosting comes on top: Supabase Pro and Vercel Pro, as in §8.

A per-organisation monthly budget in config stops scheduled runs at the limit and tells the operator.

## 10. Dependencies and order

**Prerequisites from the approved plan** (`team-workload-and-briefs-proposal.md`):
- **Phase 0:** audit log and version checks (in progress).
- **Phase 1:** brands, team and permissions.
- **Phase 6:** approvals.
- **Phase 7:** hosting the pilot. Needs the accounts security gate, memberships and cost approval.

**Proposed agent track**, which replaces "phase 8: AI on real data" in that plan:

| Step | What | Needs | Cost |
|---|---|---|---|
| **A1. Workforce records and screens** (local) | Seven agent templates in config. Tables: cycles, jobs, runs, knowledge, outputs, briefs, recommendations, approvals including cultural, learning records. AI workforce and agent screens with honest "not running" status. Isolation tests. Tests that platform claims can't become verified revenue and that a manager can't clear a cultural review | Phases 0–1 | None |
| **A2. Pipeline locally** | Job queue, hourly tick, collectors against labelled test fixtures, a fake model provider. Optionally one small real Claude test run, approved first | A1 | None, or a few dollars if approved |
| **A3. Pilot with first real sources** | Hosted. GA4, Search Console and booking export for Te Puia first, then all four brands. Agents 03, 04 and 01 live | Phase 7, Te Puia consent, booking data path | Hosting and usage (§8, §9) |
| **A4. Remaining sources** | Meta and Google Ads (after API approval), reviews and Yonder, web and trends (02), Findable (once its API exists). Agents 02, 05 and 06 live | API approvals, Findable team | Usage |
| **A5. Friday learning live** | Agent 07 on settled data, knowledge updates proposed and accepted | 4–6 weeks of A3 recommendations | Usage |

**Start now, outside the code:**
1. Apply for a Google Ads API developer token.
2. Confirm access to Te Puia's Meta Business Manager.
3. Ask the booking system vendor about an API or a daily export.
4. Ask Yonder about API access.
5. Ask the Findable team for an API timeline.

## 11. Questions for the owner

Each question has a recommendation.

1. **Cultural authority:** who holds it for each brand [NAMES], and are they Command Centre users?
   *Recommendation:*
   - Record a holder for each brand. An outside advisor is fine, with a named delegate recording their
     decisions.
   - Require cultural review for all content and creative recommendations for Te Puia and NZMACI, and
     for anything touching Māori culture at Waimangu and Āhua Gallery.
2. **Approvers:** the brand owner and business owner for each brand [NAMES].
   *Recommendation:* Sean approves the group brief and anything across brands.
3. **Booking system:** which system is it, and can it export daily revenue by brand and product
   without customer details? [BOOKING SYSTEM]
4. **Knowledge updates from Agent 07:** automatic, or accepted by a person?
   *Recommendation:*
   - A person accepts them: the AI Innovation and Digital Content Manager.
   - Cultural learnings also need the cultural authority.
5. **Timing:** *Recommendation:* briefs ready by 07:00 NZ time every day, and the Friday learning
   summary by 08:00.
6. **Delivery:** *Recommendation:* in-app only at first, with an optional email digest later.
7. **Review sources:** Google, TripAdvisor, Yonder, others? Does Te Puia have Yonder API access?
8. **Diagram:** please attach the ecosystem diagram so it can be kept with this assessment.

Nothing in this assessment changes production systems, hosting, authentication or costs. Each costed
step above waits for explicit approval.
