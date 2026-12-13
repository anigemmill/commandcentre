# Command Centre: full product feature audit

Date: 13 December 2026. Audit only: nothing was built or changed to improve results, and no production
system, DNS, hosting, OAuth configuration, database environment or user data was touched.

## 0. Scope, method and what counts as evidence

**Checklist used.** The owner asked for an audit "against the master feature checklist supplied", but
no separate checklist came with the request. This audit uses the agreed master requirements instead:
`docs/blueprint.md` v1.1, Part Two §4–15 (every bullet), plus Parts Three to Six (design, technical,
security, phases and acceptance). If there is a separate checklist, these findings can be mapped onto
it.

**Codebases audited (verified facts).**

| Code | Where | State |
|---|---|---|
| **Online (the real product)** | `anigemmill/commandcentre`, branch `claude/cc-mvp` @ `2b5c00f` (30 Nov) | Real app with a database. **Never deployed**: no Vercel deployment exists for this branch, and `config/database-targets.json` lists no hosted database (`"projects": {}`) |
| **Team demo** | same repo, branch `claude/kind-darwin-4axfgh` @ `c8fd1f9` (13 Dec) | Deployed at commandcentre-iota.vercel.app behind a passcode. **No database**: all data is hard-coded test data in `src/lib/demo/data.ts`. Not merged with `claude/cc-mvp` |
| **Outside In account service** | `anigemmill/outsideinprojects` @ `3a352e5` (23 Nov) | Sign-in, sign-up, MFA and OAuth consent pages; foundations. Organisations, memberships, invitations, entitlements and events not started |

Other branches in the repo (`claude/cc-audit-and-foundations`, `claude/cc-migration-target-guard`) are
already merged into `claude/cc-mvp`.

**Checks run in this audit (Online @ `2b5c00f`, in a throwaway local copy with a throwaway local Postgres 16):**

| Check | Result |
|---|---|
| `check:secrets`, `check:migrations`, `check:tokens`, `check:env:production`, `typecheck`, `lint` | All pass |
| `check:deps` (production `npm audit`, high and above) | 0 vulnerabilities |
| `vitest run` with `TEST_DATABASE_URL` (unit + database: RLS, tenancy isolation, migration guard) | **209 / 209 pass** (12 files) |
| `next build` | Compiles |
| `db:migrate`, `db:seed`, then `scripts/smoke-e2e.cjs` against `next dev` with development sign-in | **21 / 21 steps pass** (listed in §2.7) |

The team demo's checks (190 unit tests, build, browser and axe accessibility checks) were run during
today's demo work and passed. The OAuth sign-in browser test (`test:e2e:oauth`) needs a real
accounts-dev account and was **not** run. CI runs unit and database tests, but **not** the end-to-end
browser tests.

**Status rules applied.** A feature is **Verified complete** only if it works in the real product
(Online) and a test or this audit's end-to-end run shows it. Features that exist only in the demo, on
hard-coded data, are **UI only**, even where the screen looks finished. "Verified" here means verified
**locally**: nothing in Online has run in a hosted environment.

Priorities: **P0** = needed for the MVP (§8). **P1** = first commercial release. **P2** = Phase 2
(AI and connected products). **P3** = later, or deliberately deferred.

Key: **RA** = Online (`claude/cc-mvp`). **DM** = demo. **AS** = account service. "No trace" means no
table, route, component or server code in either codebase (searched by name across `src/`,
`supabase/` and `packages/`).

---

## 1. Executive summary

**Overall readiness: early foundation. Not usable by a customer yet.**

- **What's solid.** Online has a well-engineered core: multi-tenant Postgres with RLS on every table,
  isolation tests, sign-in through the shared Outside In account (OAuth code + PKCE, ES256 verification,
  fail-closed), workspaces, tasks, objectives with progress, a Today dashboard, per-organisation
  theming and logo upload, a migration target guard and a CI pipeline. Every check, all 209 tests and
  a 21-step end-to-end run pass.
- **How much of the blueprint exists.** **16 of roughly 250 checklist items** are verified complete
  in the real product (listed in §3, some grouped), and about **40 are partial**. The rest are not implemented, or blocked
  on another system or decision. Eight of the eleven modules (Business Intelligence, Marketing,
  AI Workforce, Performance, Approvals, Knowledge Hub, Integrations, Billing) have **no
  implementation**.
- **The demo looks further ahead than the product.** The team demo shows brands, a team workload view,
  a working Claude assistant and Findable PDF import. All of it runs on hard-coded test data with no
  database, and none of it exists in Online. The demo assistant is the only real AI feature.
- **The real product has never run hosted.** There is no hosted database, no file storage (logos save
  to local disk) and no error monitoring, and it has never been deployed.
- **The shared identity integration isn't safe to rely on yet.**
  - The account service's own gate (`outsideinprojects/docs/security-review.md`: "no product
    integrates until every row in §1–§4 is Verified") is **not met**. Most rows are still "Designed",
    and the document hasn't been updated since 23 Nov.
  - A real-token run on 28 Nov (25 / 25 checks, recorded in `commandcentre/docs/mvp-auth.md`) proved
    the core token behaviour.
  - Organisations, memberships, invitations, entitlements and membership events **don't exist** in
    the account service. Online can sign a person in, but in a hosted environment that person would
    belong to no organisation. Organisations and memberships are filled only by a local seed script.
- **The two codebases need merging** before further feature work, or effort is duplicated.

**Recommendation (an opinion, for owner decision):**
1. Merge the demo into Online.
2. Finish the account-service gate and organisations (the critical path).
3. Stand up a hosted development environment.
4. Then build the MVP in §8: business profile and onboarding, editable tasks and projects, team
   workload, brands, campaigns and a content calendar, the Strategy Assistant on real data, and the
   Findable PDF bridge.

Defer the AI workforce, approvals, the integrations hub and advanced reporting (§10).

---

## 2. Feature-by-feature audit

Columns: **Status** · **Evidence** · **Works today** · **Missing / to complete** · **Depends on** · **Priority**.
Where a whole group has no trace, one evidence note covers the group, and each item still gets its own row.

### 2.1 Home (blueprint §4.01)

| Feature | Status | Evidence | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|---|
| Business performance snapshot | Not implemented | No metrics tables or data sources | — | Metrics model with evidence classification; at least one data source (GA4) | Integrations, §2.9 | P1 |
| Today's priorities | Verified complete | RA `src/server/data.ts` `homeDashboard` (focus: due, overdue, blocked, urgent); `src/app/orgs/[orgId]/page.tsx`; e2e "Today shows…" | Focus list from real tasks | — | — | P0 |
| Strategic objectives | Verified complete | RA `homeDashboard` goals; e2e "Today shows the new objective" | Objectives with progress from linked tasks | — | — | P0 |
| Upcoming deadlines | Verified complete (code; no dedicated assertion) | RA `homeDashboard` upcoming (next 30 days) | Coming-up list | A test assertion | — | P0 |
| Overdue tasks | Verified complete | RA counts and `?view=overdue`; e2e "task views filter (overdue)" | Overdue count and view | — | — | P0 |
| Active projects | Not implemented | No trace (no projects) | — | Projects (§2.7) | Projects | P1 |
| Campaign activity | Not implemented | No trace | — | Campaigns (§2.4) | Campaigns | P1 |
| Important intelligence | Not implemented | No trace | — | Intelligence register (§2.13) | Intelligence | P2 |
| AI recommendations | Not implemented | No trace | — | Recommendations from agents or assistant, recorded | AI service | P2 |
| Agent activity | Not implemented | No trace | — | AI workforce | Agents | P2 |
| Notifications and approvals | Not implemented | No trace | — | Notifications, approval centre | §2.10 | P2 |
| *(extra)* Team activity feed | Partially implemented | RA `homeDashboard` activity, derived from `tasks.completed_at` | Recent completions | Not an audit log; only covers task completion | Audit log | P1 |
| *(extra)* Team workload on Today | UI only | DM `src/app/(app)/page.tsx` Team section; fixture data | Demo only | Build in Online from memberships and tasks | Memberships from AS | P0 |

### 2.2 Business Intelligence (§4.02)

No trace in either codebase. The only `files` table is for logos.

| Feature | Status | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|
| Business profile | Not implemented | Organisation name only (mirror) | Profile model and editable screen (§2.12) | — | P0 |
| Industry and market information | Not implemented | — | Profile fields; market notes | Profile | P1 |
| Products and services | Not implemented | — | Products and services entity | Profile | P0 |
| Locations | Not implemented | — | Location entity (spec 02) | Profile | P1 |
| Business model | Not implemented | — | Profile fields | Profile | P1 |
| Customer and audience profiles | Not implemented | — | Audience entity | Profile | P1 |
| Competitor intelligence | Not implemented | — | Competitor entity; findings | Intelligence | P2 |
| Customer feedback and sentiment | Not implemented | — | Source integrations (reviews) | Integrations | P3 |
| Market trends | Not implemented | — | Research inputs, agents | AI | P3 |
| Business opportunities | Not implemented | — | Intelligence register | Intelligence | P2 |
| Knowledge and document library | Not implemented | — | Documents, storage (R2), retrieval | Storage | P1 |

### 2.3 Strategy and Growth (§4.03)

| Feature | Status | Evidence | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|---|
| Vision and mission | Not implemented | No trace | — | Strategy entity | — | P1 |
| Positioning | Not implemented | No trace | — | Profile or strategy fields | — | P1 |
| Competitive advantage | Not implemented | No trace | — | Same | — | P1 |
| SWOT analysis | Not implemented | No trace | — | SWOT model, editor | — | P2 |
| Business strategy | Not implemented | No trace (migration 2 notes `strategy_id` "added in M6") | — | Strategy entity linking objectives | — | P1 |
| Marketing strategy | Not implemented | No trace | — | Same | — | P1 |
| Annual growth plan | Not implemented | No trace | — | Plans by period | Strategy | P2 |
| Six-month growth plan | Not implemented | No trace | — | Same | Strategy | P2 |
| Quarterly priorities | Not implemented | No trace | — | Same | Strategy | P2 |
| Monthly marketing plans | Not implemented | No trace | — | Same | Strategy | P2 |
| Objectives and KPIs | Partially implemented | RA migration `20261123000002`; create and status actions; progress derived; e2e | Objectives per workspace, with status, target date and progress from linked tasks | KPIs (no table); objective editing (only status changes); owner assignment UI | — | P0 |
| Strategic progress and learnings | Partially implemented | RA objective progress | Progress | Learnings capture; review cadence | — | P2 |

### 2.4 Marketing (§4.04)

No trace for any item in either codebase. The demo assistant discusses content in conversation only.

| Feature | Status | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|
| Integrated marketing plan | Not implemented | Plan entity | Strategy | P2 |
| Channel strategies | Not implemented | Channel model | Strategy | P2 |
| Campaign management | Not implemented | Campaign entity linking objectives, tasks and content | — | P1 |
| Content calendar | Not implemented | Content items with dates and channels; calendar view | Campaigns | P1 |
| Content bank | Not implemented | Content library | Storage | P2 |
| Social media planning | Not implemented | Content items by channel | Content calendar | P2 |
| Email marketing | Not implemented | Planning only (sending is out of scope) | Content calendar | P3 |
| Paid advertising planning | Not implemented | — | Campaigns | P3 |
| Blog and article planning | Not implemented | Content items | Content calendar | P2 |
| Content production workflows | Not implemented | Status workflow on content items | Content, approvals | P2 |
| Campaign approvals and results | Not implemented | Approvals; metrics | §2.10, §2.9 | P2 |

### 2.5 Discoverability: Findable (§4.05)

Product boundary (CLAUDE.md, spec 07): SEO, AEO and GEO analysis **belongs to Findable**. Command
Centre only receives Findable's outputs.

| Feature | Status | Evidence | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|---|
| SEO; AEO; GEO and AI search visibility; keyword opportunities; search intent; competitor visibility; website optimisation; technical SEO (the analysis itself) | **Not applicable** | Boundary rule | — | Done in Findable | — | — |
| Receiving Findable findings (content opportunities, search performance, recommendations) | Partially implemented (demo) / **Blocked** (real) | DM `src/components/findable-reports.tsx`, `/findable`, assistant attaches PDFs | In the demo, PDFs are imported in the browser tab and sent to Claude to discuss. Never stored | Findable API (spec 07 §4) doesn't exist; Findable is single-tenant and has to move to the shared account. Interim step: carry the PDF bridge into Online, with consent and evidence labels | Findable API; Findable account migration | P1 (PDF bridge P0) |

### 2.6 Creative Studio: Reel Deal (§4.06)

| Feature | Status | Evidence | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|
| AI video creation; creative templates; production pipeline (doing the work) | **Not applicable** | Boundary: video creation belongs to Reel Deal | — | — | — |
| Video production requests | **Blocked** | No trace; no Reel Deal API | Reel Deal request API; brief model in Command Centre | Reel Deal API, shared account | P2 |
| Brand intelligence (sharing brand guidelines) | Not implemented | RA has colours and logo only | Brand guidelines entity, then sharing | Brands, Reel Deal API | P2 |
| Creative asset library (showing outputs) | **Blocked** | No trace | Output links from Reel Deal | Reel Deal API | P2 |
| Campaign creative requirements | Not implemented | No trace | Campaigns | Campaigns | P2 |
| Production approvals | Not implemented | No trace | Approval centre | §2.10 | P2 |
| Content delivery and performance | **Blocked** | No trace | Status and metrics events from Reel Deal | Reel Deal API | P3 |

### 2.7 Projects and Tasks (§4.07, §11)

| Feature | Status | Evidence | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|---|
| Project management | Not implemented | No projects table; workspaces are the only grouping | — | Projects entity: owner, status, dates, linked objectives | — | P0 |
| Task management | Partially implemented | RA `tasks` table; `createTaskAction`, `setTaskStatusAction`, `deleteTaskAction`; task views; e2e create, status, persistence, delete | Create (title, description, priority, due date, "assign to me", objective); change status; delete; filtered views | **Edit after creation** (title, description, due date, priority, owner); assign to someone else; task detail page; comments | — | P0 |
| Milestones | Not implemented | No trace | — | Milestone entity | Projects | P1 |
| Dependencies | Not implemented | No trace | — | Task links ("blocked by") | — | P1 |
| Ownership | Partially implemented | RA `owner_id`; only "assign to me" at creation | Owner shown | Assign or reassign to any member | Memberships | P0 |
| Deadlines | Partially implemented | RA `due_date` at creation; overdue logic | Due dates, overdue, due today | Edit due date | Task editing | P0 |
| Budgets | Not implemented | No trace | — | Budget fields on projects and campaigns | Projects | P2 |
| Workload management | UI only | DM `/team`, Today's Team section (fixture data) | Demo only | Real per-person counts in Online | Memberships from AS | P0 |
| Progress tracking | Partially implemented | RA objective progress derived from tasks | Objective progress | Project progress | Projects | P1 |
| Recurring tasks | Not implemented | No trace | — | Recurrence rules plus a scheduler | Background jobs | P2 |
| Workflow automation | Not implemented | No trace | — | Rules engine | Jobs, approvals | P3 |
| Blocked status with reason (§11 "blocked tasks") | Partially implemented | RA `blocked` status; shown on Today | Status only | "Waiting on" reason and person | — | P1 |
| Task links to projects, intelligence and approval (§11) | Not implemented | — | Linked to objective only | Those entities | — | P1–P2 |

**End-to-end run (Online, 13 Dec, local).**
1. A signed-out visitor is sent to sign-in.
2. Sign-in as owner.
3. Greeting by name.
4. Workspace created.
5. Objective created.
6. Task created and linked to the objective.
7. Status saved, and progress follows (1 of 2).
8. Data persists across a reload.
9. Task deleted.
10. Today shows the objective.
11. SVG logo refused with a clear message.
12. Logo uploaded and shown.
13. Logo served as re-encoded WebP with `nosniff` and a CSP.
14. Signed-out logo request refused (401).
15. Overdue view filters.
16. Sign-out.
17. Another organisation's workspace URL returns 404.
18. Another organisation's logo returns 404.
19. A member sees the workspace but can't create workspaces.
20. A member can't change the logo.
21. A forged HS256 cookie is refused.

### 2.8 AI Workforce (§4.08, §9)

No trace in either codebase: no agent tables, runs, tools, schedules or orchestration. The demo
assistant is a single chat, not an agent.

| Feature | Status | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|
| Agent library (all 23 agent types in §9) | Not implemented | Agent model and templates | AI service layer, permissions model | P2 |
| Agent configurations | Not implemented | Configuration model | Same | P2 |
| Instructions and knowledge sources | Not implemented | Knowledge hub, retrieval | Knowledge hub | P2 |
| Permissions | Not implemented | Agent principal acting through the service layer (CLAUDE.md rule) | Permissions model | P2 |
| Schedules and triggers | Not implemented | Background jobs | Jobs | P2 |
| Agent collaboration | Not implemented | Orchestration | Orchestration | P3 |
| Run history | Not implemented | Agent runs table | — | P2 |
| Outputs and recommendations | Not implemented | Recommendations entity, approvals | §2.10 | P2 |
| Usage and performance monitoring | Not implemented | Usage metering | Metering | P2 |
| Autonomy levels 1–4 | Not implemented | Policy per agent, plus approval gates | Approvals | P2–P3 |

### 2.9 Performance and Insights (§4.09, §12)

No trace for any item: no metrics tables and no data sources. Evidence classification (measured,
platform-reported, estimated, AI interpretation) is a written rule in CLAUDE.md, not implemented in
any data. The demo assistant's prompt tells it to treat Findable reports as "platform-reported";
that's a prompt instruction only.

| Feature | Status | Depends on | Pri |
|---|---|---|---|
| Business performance | Not implemented | Metrics model and sources | P1 |
| Marketing performance | Not implemented | Same | P2 |
| Website analytics | Not implemented | GA4 integration | P1 |
| Search performance | Not implemented (in Command Centre); comes from Findable or Search Console | Findable API / GSC | P2 |
| Social performance | Not implemented | Meta integration | P3 |
| Video performance | **Blocked** | Reel Deal API | P3 |
| Email performance | Not implemented | Email platform integration | P3 |
| Advertising performance | Not implemented | Google Ads, Meta | P3 |
| Campaign reporting | Not implemented | Campaigns, metrics | P2 |
| Lead generation | Not implemented | CRM or booking integration | P3 |
| Conversion tracking | Not implemented | GA4, booking | P2 |
| Revenue reporting | Not implemented | Booking, finance source | P3 |
| Attribution and forecasting | Not implemented | Mature metrics | P3 |
| Evidence classification on every metric | Not implemented | Metrics model | P1 (with the first metric) |
| Report outputs (executive dashboards; monthly, quarterly and annual reviews) | Not implemented | Metrics | P2 |

### 2.10 Approval Centre (§4.10, §14)

No trace: no approvals table and no decision log.

| Feature | Status | Depends on | Pri |
|---|---|---|---|
| Content approvals | Not implemented | Content items | P2 |
| Campaign approvals | Not implemented | Campaigns | P2 |
| Creative approvals | Not implemented | Reel Deal outputs | P2 |
| AI recommendation approvals | Not implemented | Recommendations | P2 |
| Strategic changes | Not implemented | Strategy | P3 |
| External communications | Not implemented | — | P3 |
| Budget approvals | Not implemented | Budgets | P3 |
| Automated action approvals | Not implemented | Agents | P2 |
| Decision record (requester, approver, dates, decision, comments, related record) | Not implemented | Approvals model plus audit log | P2 |

### 2.11 Strategy Assistant (§4.11)

All assistant work exists **only in the demo**. It uses the real Claude API through Vercel, with the
key set as a sensitive environment variable. Its context is the demo's hard-coded test data, and
nothing is saved. **A real reply on the live site hasn't been confirmed** (no runtime log of a
successful call has been checked yet).

| Feature | Status | Evidence | Works today | Missing / to complete | Pri |
|---|---|---|---|---|---|
| Conversational business intelligence | Partially implemented | DM `src/app/api/assistant/route.ts` (streaming, passcode re-check, per-visitor rate limit, PDF documents, server-side fallback); `src/lib/assistant/prompt.ts`; `src/components/assistant/chat.tsx`; unit tests | Chat grounded in test objectives, tasks, brands and team; Findable PDFs | Real organisation data under the signed-in person's permissions; conversations saved; a provider interface (CLAUDE.md: "Claude behind a provider interface"; the demo calls the SDK directly); usage metering; live confirmation | P0 |
| Strategy analysis | Partially implemented | Same (prompting only) | Discussion | Strategy data to analyse | P1 |
| Performance analysis | Not implemented | No metrics | — | Metrics | P2 |
| Intelligence summaries | Partially implemented | DM Findable PDF summary | Summarises attached PDFs | Intelligence register | P1 |
| Opportunity identification | Partially implemented | Prompting only | Suggestions in chat | Recorded opportunities | P2 |
| Recommendations | Partially implemented | Prompting only | Text in chat | Recorded, approvable recommendations | P2 |
| Campaign ideation | Partially implemented | Prompting only | Ideas in chat | Save to campaigns | P1 |
| Specialist agent coordination | Not implemented | — | — | AI workforce | P3 |
| Proposed task and project creation | Not implemented | The prompt forbids actions | — | "Propose, then a person approves" flow through the service layer | P1 |

### 2.12 Business context and onboarding (§5)

| Feature | Status | Evidence | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|
| Business name and description | Partially implemented | RA `organisations.name` (mirror, read-only) | Description; editing (the name is mastered in AS) | AS organisations | P0 |
| Industry and category; website and digital properties; products and services; locations; business model and revenue streams; target audiences; brand positioning and personality; USPs; competitors; growth ambitions; marketing budget | Not implemented (each) | No trace | Business profile model and screens | — | P0 (core fields), P1 (rest) |
| Business objectives | Partially implemented | RA objectives | See §2.3 | — | P0 |
| Team structure | UI only | DM team list with roles (fixture) | Real members from the AS mirror; teams | AS memberships | P0 |
| Onboarding 1: create organisation account | **Blocked** | AS: organisations not started (plan step 4) | AS organisations | AS | P0 |
| Onboarding 2: add business information | Not implemented | — | Profile | — | P0 |
| Onboarding 3: configure brands and workspaces | Partially implemented | RA workspaces (create); DM brands (UI only) | Brand entity in Online; guided step | — | P0 |
| Onboarding 4–5: products and services; audiences and competitors | Not implemented | — | Entities | Profile | P1 |
| Onboarding 6–7: goals; objectives and KPIs | Partially implemented | RA objectives | KPIs, guided step | — | P0 |
| Onboarding 8: invite team members | **Blocked** | AS invitations not started | AS step 4 | AS | P0 |
| Onboarding 9: connect existing platforms | Not implemented | — | Integrations hub | Integrations | P2 |
| Onboarding 10: activate Findable / Reel Deal | **Blocked** | AS product access and entitlements not started | AS step 5 | AS | P1 |
| Onboarding 11: configure AI workforce | Not implemented | — | Agents | AI | P3 |
| Onboarding 12: initial intelligence assessment | Not implemented | — | AI service, profile | AI | P2 |
| Progressive onboarding | Not implemented | — | Onboarding flow with optional steps | — | P0 |

### 2.13 Intelligence and knowledge management (§8, §13)

| Feature | Status | Evidence | Pri |
|---|---|---|---|
| Intelligence record (source, date, evidence classification, confidence, priority, impact, recommendation, owner, objective) | Not implemented | No trace | P2 |
| Workflow: finding → assessment → recommendation → review → task → measurement → learning | Not implemented | No trace | P2 |
| Each intelligence source (connected platforms, Findable, Reel Deal, analytics, feedback, research, documents, observations, meetings, agent research, reports) | Not implemented (Findable: demo PDF bridge only, see §2.5) | No trace | P2 |
| Knowledge hub (strategy docs, brand guidelines, plans, product info, research, reports, meeting notes, approved messaging) | Not implemented | No documents model; storage is local disk only | P1 |

### 2.14 Integrations hub (§13)

| Integration | Status | Pri |
|---|---|---|
| Google Analytics 4 | Not implemented | P1 |
| Search Console | Not implemented (may come via Findable) | P2 |
| Google Business Profile | Not implemented | P2 |
| Google Ads; Meta | Not implemented | P3 |
| Microsoft 365; Google Workspace | Not implemented | P3 |
| Email platforms; CRM; booking systems | Not implemented | P3 |
| Shared integration framework (credentials, scopes, error handling, sync jobs) | Not implemented: no trace, no background jobs | P1 (with GA4) |

### 2.15 Administration (§4)

| Feature | Status | Evidence | Works today | Missing / to complete | Depends on | Pri |
|---|---|---|---|---|---|---|
| Organisation settings | Partially implemented | RA `/orgs/[orgId]/settings/brand` | Theme colours and logo | Organisation details (mastered in AS), time zone, locale | AS | P1 |
| Workspace management | Partially implemented | RA `createWorkspace`; RLS allows admin rename (tested in `tenancy.test.ts`) | Create, list, open | Rename, archive, delete UI | — | P0 |
| Visual theme and logo per organisation | **Verified complete** | RA `src/design/theme.ts` (+ tests), `src/server/logo.ts` (+ tests), e2e logo steps | Colours generated with contrast checks; logo re-encoded to WebP, served safely | Hosted storage (R2) for production | R2 | P1 |
| Brand management (several brands per organisation) | UI only | DM brand switcher, `brands` in `src/lib/demo/data.ts`, cookie `cc_brand` | Demo only | `brands` table with `org_id` and RLS; `brand_id` on records (recorded in `docs/decisions.md`, 13 Dec) | — | P0 |
| User management | **Blocked** | No member list in RA; AS has no memberships | — | AS organisations, memberships, invitations; RA members page | AS steps 4–5 | P0 |
| Roles and permissions | Partially implemented | RA `app.is_member`, `app.is_org_admin`; RLS tests; e2e member restrictions | owner / admin / member enforced in database and service layer | Roles come only from the seed script; no workspace- or brand-level permissions; no management UI | AS memberships | P0 |
| Integrations | Not implemented | No trace | — | §2.14 | — | P1 |
| Subscription and billing | **Blocked** | No trace; billing lives in AS (plan step 10) | — | AS billing; prices (owner) | AS, owner | P1 |
| Usage and credits | Not implemented | No trace | — | Metering | AI | P2 |
| Notifications | Not implemented | No trace | — | In-app and email notifications | Jobs | P1 |
| Audit history | Not implemented | No audit table | — | Append-only audit log for writes | — | P1 |
| Security and privacy settings | Not implemented | No screens | — | Export, deletion, sessions | AS | P1 |

### 2.16 Multi-tenant architecture (§6) and core data model (§7)

| Feature | Status | Evidence | Pri |
|---|---|---|---|
| Single-business organisations | **Verified complete** (local) | RA migrations, RLS, tenancy tests, e2e | — |
| Multi-brand organisations | UI only | DM only | P0 |
| Multiple workspaces | **Verified complete** (local) | RA, e2e | — |
| Multiple locations | Not implemented | — | P1 |
| Agency accounts | Not implemented | `organisations.kind` allows `agency`, but no delegation logic (a column alone doesn't count) | P3 |
| Separate client organisations (one person in several) | **Verified complete** (local) | RA `/orgs` chooser; cross-org 404 in e2e | — |
| Enterprise structures | Not implemented | — | P3 |
| Organisation-level data isolation | **Verified complete** (local) | `src/server/db/tenancy.test.ts`, `foundation.test.ts` (RLS guard), e2e | — |
| Workspace and brand permissions | Not implemented | Every member sees every workspace | P1 |
| Role-based access | Partially implemented | Organisation roles only | P0 |
| Database-level tenant isolation | **Verified complete** (local) | RLS on every table, composite org foreign keys, `asUser` runs as the person, guard view | — |
| Secure API authorisation | Partially implemented | Server actions run as the person under RLS; no product API for Findable or Reel Deal; the demo API is passcode-only | P1 |
| Audit history | Not implemented | — | P1 |
| Permission-aware AI access | Not implemented | Demo AI sees fixture data, no permission model | P1 |
| Core entities present | Partially implemented | **Present:** Organisation, Workspace, User and Role (mirrors), Objective, Task, plus files and theme. **Missing:** Brand, Location, Team, Permission, Business Profile, Strategy, KPI, Audience, Competitor, Campaign, Initiative, Content Item, Project, Milestone, Intelligence Record, Document, Agent, Agent Run, Approval, Integration, Performance Metric, Report, Notification, Subscription, Audit Event | P0–P3 |
| Record lifecycle (create, edit, approve, archive, restore, delete, version history) | Partially implemented | Create (workspace, task, objective); task delete; objective status (paused or dropped works as a soft archive). **No** editing, approval, restore or version history | P0 (editing), P2 (rest) |

### 2.17 Design system and accessibility (§16–25, §34)

| Item | Status | Evidence | Missing / to complete | Pri |
|---|---|---|---|---|
| Premium editorial direction | **Verified complete** | RA and DM screens; `docs/design-system.md`; Outside In brand guidelines | — | — |
| Forest green, ivory, charcoal and eucalyptus palette | **Not applicable (superseded)** | RA commit `2c41eb2`: the Outside In brand guidelines (Terracotta Rose) became the platform default, a recorded decision | Blueprint §34 should be updated to match | — |
| Light and dark modes | Partially implemented | Tokens include dark mode, following the system setting; `.mode-light` exists; demo axe-checked in both | In-app light/dark switch; per-person preference | P1 |
| Default to light | Partially implemented | Light unless the device is set to dark | A choice that overrides the device setting | P1 |
| Distinct product identities on shared foundations | Partially implemented | `packages/foundation/tokens.css` shared; per-organisation theme engine | Findable and Reel Deal not yet on the shared foundation | P2 |
| Reusable components | Partially implemented | RA `src/components/ui/index.tsx` | Blueprint stack names shadcn/ui; not used (custom primitives instead). Fine, but should be recorded as a decision | P3 |
| WCAG 2.2 AA | Partially implemented | Contrast tests (`tokens.test.ts`, `theme.test.ts`); demo axe: 0 violations on 9 pages, light and dark, at 390 px | Axe in RA's CI; keyboard and screen-reader pass; formal audit | P1 |
| Desktop, tablet and mobile | Partially implemented | Responsive shell; demo checked at 390, 1280 and 1440 px | Tablet check; RA checks | P1 |
| Accessible data visualisations | Not implemented | Progress bars only | Charts with the reporting work | P2 |
| Loading, error, empty and success states | Partially implemented | Empty states and form errors exist; **no `error.tsx` or `not-found.tsx`** in RA | Error and not-found pages with a support reference; loading states | P0 |

### 2.18 Technical requirements (§26–27, §35)

| Item | Status | Evidence | Pri |
|---|---|---|---|
| Next.js App Router, TypeScript, Tailwind | **Verified complete** | Both codebases | — |
| Supabase Postgres | Partially implemented | Migrations and tests on local Postgres; **no hosted Command Centre database** | P0 |
| Authentication via the shared account service | Partially implemented / gate **Blocked** | RA OAuth client built and tested locally against accounts-dev; AS gate not met (§6) | P0 |
| Storage (R2 or equivalent) | Not implemented | RA `src/server/storage.ts`: local disk only. Logos would be lost on Vercel | P0 |
| AI (Claude) | Partially implemented | Demo only | P0 |
| Central agent and workflow service | Not implemented | — | P2 |
| Background jobs (scheduled and event-driven) | Not implemented | No cron, queue or worker in either codebase | P1 |
| Hosting (Vercel) | Partially implemented | Demo hosted (Sydney); RA never deployed | P0 |
| Real-time updates | Not implemented | — | P3 |
| Version history | Not implemented | — | P2 |
| Audit logging | Not implemented | — | P1 |
| Backups and recovery | Not implemented | No hosted database | P0 (before real data) |
| Data export and deletion | Not implemented | — | P1 |
| Monitoring and error reporting | Not implemented | `docs/development.md`: "Sentry… added when the app is first deployed" | P0 |
| Usage metering | Not implemented | — | P2 |
| AI infrastructure: central model management, customer usage tracking, limits, cost monitoring, orchestration, retrieval, permission-aware context, execution history, more providers | Not implemented | The demo has a per-visitor limit held in memory (resets per server instance) and an output-token cap only | P1–P2 |
| §35 Tenant isolation tested | **Verified complete** | 209-test run, including the tenancy suite | — |
| §35 Permissions enforced in database and API | **Verified complete** for existing features | RLS plus `asUser`; e2e member restrictions | — |
| §35 AI agents respect permissions | Not implemented | No agents | P2 |
| §35 Concurrent edits handled safely | Not implemented | `updated_at` exists but isn't checked; last write wins | P1 |
| §35 Integrations have error handling | Not applicable yet | No integrations | — |
| §35 Audit records generated | Not implemented | — | P1 |
| §35 Backups tested | Not implemented | — | P0 |
| §35 Automated tests cover critical workflows | Partially implemented | Strong unit and database coverage; the e2e script exists but **isn't in CI** | P0 |
| §35 Security and performance testing | Not implemented | Security review is a design review only; no penetration or load test | P1 |
| CI | **Verified complete** | `.github/workflows/ci.yml`: secrets, deps, migrations, tokens, production env, typecheck, lint, tests with Postgres, build | — |
| Migration target guard | **Verified complete** | Tests refuse Reel Deal's and the account service's databases and unlisted projects | — |

### 2.19 Commercial architecture (§15)

Every item is **Blocked or not implemented**. Subscriptions and entitlements live in the account
service (plan steps 5 and 10: not started), and prices are an open owner decision. There's no trace
in Command Centre: no plans config, no entitlement checks, and no limits for users, workspaces,
brands, storage or AI credits. Priority: P1 (entitlement checks), P3 (add-ons and white label).

---

## 3. Genuinely complete features (verified, real product, local only)

1. Organisation-level data isolation, enforced in the database (RLS on every table, composite foreign keys, guard view, isolation tests)
2. Database-level tenant isolation, with requests run as the signed-in person (`asUser`)
3. Single-business organisations; one person in several organisations, with an organisation chooser
4. Multiple workspaces per organisation (create, list, open)
5. Organisation roles owner / admin / member, enforced in the database and service layer (only as far as the features above go)
6. Today: priorities (focus), objectives with progress, upcoming deadlines, overdue tasks and counts
7. Task views (open, due today, overdue, blocked, done, all)
8. Objective progress derived from linked tasks (never stored)
9. Per-organisation visual theme (colours with contrast checks) and safe logo upload and serving
10. Premium editorial design direction on the Outside In brand
11. Shared token verifier (ES256 only, exact issuer and `client_id`, fail-closed) and the OAuth code + PKCE client. The client is complete as code and tested locally against accounts-dev; it is **not cleared for production** until the gate in §6 is met
12. Engineering foundations: CI, environment checks (dev sign-in refused in production), secret and token guards, migration target guard, dependency audit

## 4. Partially implemented and UI-only features

**Partially implemented (real product):**
- Task management: no editing, no reassigning, no detail page
- Ownership and deadlines: set only at creation
- Objectives and KPIs: no KPIs, no editing
- Strategic progress: no learnings
- Workspace management: no rename, archive or delete UI
- Organisation settings: theme only
- Roles: organisation-level only, filled only by the seed script
- Secure API authorisation: no product APIs
- Core data model: 6 of 32 entities
- Record lifecycle: no editing, versions or restore
- Light/dark mode: no in-app switch
- Accessibility: not audited end to end
- Responsive layout: tablet not checked
- Loading and error states: no error pages
- Automated tests: e2e not in CI
- Hosting: never deployed
- Supabase: local only
- Business name: read-only mirror
- Activity feed: completions only, not an audit log

**Partially implemented (demo only, real AI, test data):**
- Strategy Assistant: conversation, strategy discussion, intelligence summaries from PDFs, opportunity and recommendation suggestions, campaign ideas. Live reply not yet confirmed
- Findable PDF import into the assistant

**UI only (demo, hard-coded data):**
- Multi-brand organisations and the brand switcher
- Team workload (Team page and Today's Team section)
- Team structure
- Blocked status shown without a reason

## 5. Missing features (not implemented)

**Core product (needed soon):**
- Business profile and every profile field
- Products and services; locations; audiences
- Progressive onboarding
- Projects, milestones, dependencies
- Campaigns, content calendar
- Notifications, audit log
- Error and not-found pages
- File storage (R2), monitoring, backups
- Concurrent-edit protection
- Data export and deletion

**Strategy:** vision, mission, positioning, advantage, SWOT, strategies, growth plans by period, KPIs.

**Marketing:** every §4.04 item.

**AI:** AI service layer and provider interface, agents and everything in §9, recommendations
register, usage metering and AI cost controls, permission-aware AI context, proposed task creation.

**Intelligence and knowledge:** intelligence register and workflow, knowledge hub, document library,
retrieval.

**Performance:** every §4.09 item, evidence classification on metrics, reports.

**Approvals:** every §4.10 and §14 item.

**Integrations:** the framework and every listed integration.

**Administration:** usage and credits, notifications, security and privacy settings, workspace and
brand permissions.

**Later structures:** agency delegation, enterprise structures, budgets, recurring tasks, workflow
automation, real-time updates, version history, white label.

## 6. Blockers and dependencies

| # | Blocker | Blocks | Owner of the fix | Verified fact or assumption |
|---|---|---|---|---|
| B1 | **Account-service security gate not met.** `security-review.md` requires every §1–§4 row Verified; most are "Designed". The 28 Nov real-token run (25 / 25, in `commandcentre/docs/mvp-auth.md`) verified several §1 items, but the gate document wasn't updated, and refresh rotation, revocation, `redirect_uri` exact matching and session policy remain open | Relying on shared sign-in in any hosted environment | Account service work, plus owner approval | Fact (documents read) |
| B2 | **No organisations, memberships, invitations or membership events in the account service** (plan steps 3–5 not started) | Hosted multi-user use; user management; invitations; onboarding steps 1 and 8; roles from a real source; revocation when someone leaves | Account service | Fact |
| B3 | **No entitlements or billing** (AS steps 5 and 10) | Subscriptions; activating Findable and Reel Deal; limits | Account service; owner (prices) | Fact |
| B4 | **No hosted Command Centre environment** (database, storage, monitoring) | Any real use; backups; logo uploads in production | Owner approval of costs (standing rule), then setup | Fact. Cost not yet quoted |
| B5 | **Two unmerged codebases** (Online and the demo) | Every new feature (risk of building twice) | This repo | Fact |
| B6 | **Findable API doesn't exist; Findable is single-tenant** | Real Findable integration (the PDF bridge works without it) | Findable repo | Fact (pilot review) |
| B7 | **No Reel Deal request or status API** | Every Reel Deal integration item | Reel Deal repo | Assumption: not re-checked in this audit |
| B8 | **Owner decisions open:** definition of the first paid release; prices and limits; protected `main` branch; session policy (D7); what the MVP AI may do | Scope, billing, release process | Owner | Fact (`docs/decisions.md`, roadmap §5) |
| B9 | accounts-dev's Site URL still the default (`localhost:3000`, which collides with Command Centre in local testing) | Smooth local end-to-end sign-in testing | Owner (Supabase dashboard) | Fact (`docs/mvp-auth.md`); may since have changed |

## 7. Prioritised implementation roadmap (recommendation)

Each step is small and reviewed before the next one. The order follows the existing roadmap's critical
path (R1 → R2 → R3…), adjusted for what the demo has taught us. Nothing below starts without your
approval.

| Step | What | Why now | Depends on | Size |
|---|---|---|---|---|
| 0 | **Merge the demo into Online.** Keep Online's database-backed screens. Bring across the Team page, the brand switcher, the assistant (behind a provider interface) and the Findable PDF bridge, rebuilt on Online's data layer. Retire the hard-coded demo data from the product (keep a separate demo mode if wanted) | One codebase before any new features (B5) | — | M |
| 1 | **Production hardening, local:** error and not-found pages, structured logger, e2e in CI, concurrent-edit check (`updated_at`), audit log table, storage interface for R2 | Cheap, no external dependencies, needed before hosting | — | S–M |
| 2 | **Account service: pass the gate.** Update `security-review.md` with the 28 Nov results; verify the open rows (refresh rotation, revocation, `redirect_uri` exact match, session policy decision) | Unblocks relying on shared sign-in (B1) | Owner: session policy | M (other repo) |
| 3 | **Account service: organisations, memberships, invitations, then signed membership events.** Command Centre consumes them into its mirrors | Real teams can use it (B2) | Step 2 | L (mostly other repo) |
| 4 | **Hosted development environment for Command Centre** (Sydney): database, R2 bucket, Sentry. Costs quoted first and approved | Real-world testing with Te Puia staff (B4) | Owner cost approval | S |
| 5 | **Core work management:** edit and reassign tasks, task detail, "waiting on" for blocked tasks, projects with milestones, workspace rename and archive | Biggest everyday gaps | Step 0 | M |
| 6 | **Brands and business profile:** `brands` table and permissions-ready `brand_id`; business profile (core fields), products and services; progressive onboarding | Te Puia's multi-brand need; context for the AI | Steps 0, 3 for invitations | M |
| 7 | **Strategy Assistant on real data:** permission-aware context from the database, saved conversations, usage metering and cost caps, "propose a task" with human approval | The owner's stated priority; uses steps 5–6 | Steps 0, 5, 6 | M |
| 8 | **Campaigns and content calendar** (planning only) | Core marketing value for tourism teams | Step 5 | M |
| 9 | **Notifications** (in-app, then email digest) and **background jobs** | Due-date reminders; needed for agents later | Step 4 | M |
| 10 | **First paid release:** entitlements from the account service, billing, data export and deletion, backups tested, accessibility audit, security test | Commercial launch | AS steps 5 and 10; owner prices | L |
| Later | GA4 and basic reporting with evidence labels; knowledge hub; Findable API integration; Reel Deal integration; approvals; AI workforce | Phase 2–3 | External APIs | — |

## 8. Recommended MVP scope (recommendation)

**Goal:** Te Puia's sales and marketing team uses Command Centre every day to plan and track work
across their four brands, and to talk it through with the assistant.

**In:**
- Shared Outside In sign-in, after the gate is met
- Organisation with invited members and roles
- Brands and workspaces
- Business profile (core fields) and products and services
- Progressive onboarding
- Objectives (without KPIs at first, or one numeric target)
- Projects and fully editable tasks, with owners, due dates and blocked reasons
- Today and the team workload view
- Campaigns and a content calendar (planning only)
- Strategy Assistant on the organisation's real data, with usage caps, proposing tasks for a person to approve
- Findable PDF bridge
- In-app notifications
- Audit log
- Error monitoring, backups, light/dark mode, WCAG 2.2 AA

**Out of the MVP** (§10): AI workforce, approvals, integrations, performance reporting, knowledge hub
retrieval, billing automation (a manual subscription is acceptable for pilot customers, if
entitlements are entered by staff in the account service).

**Open for your decision:**
- Include the Strategy Assistant in the first paid version? (I'd recommend yes; it's the clearest
  differentiator and already prototyped.)
- Is a manually managed subscription acceptable for pilots?

## 9. Security and production-readiness gaps

Verified facts unless marked.

1. **Identity gate not met** (B1); shared sign-in must not be relied on in a hosted environment yet.
2. **The session cookie holds the raw access token** (httpOnly, SameSite=Lax, path-limited, Secure on https). The security review specifies an **encrypted** session cookie (§2). There's no refresh token, so sessions end after the token's 1-hour lifetime.
3. **No revocation handling:** removing someone from an organisation, or a global sign-out, takes effect only when their token expires (up to 1 hour). The designed revocation list and events don't exist.
4. **Organisations and memberships mirrored only by a seed script:** there's no production path to set them, and no reconciliation.
5. **No audit log** of who changed what.
6. **No error monitoring or structured logging; no error pages.**
7. **No hosted database, so no backups, restore test, encryption-at-rest confirmation or retention policy.**
8. **File storage on local disk:** this won't persist on Vercel; R2 isn't wired.
9. **No data export or deletion,** and no privacy controls (NZ Privacy Act 2020 obligations apply; legal advice recommended, an assumption about need).
10. **No concurrent-edit protection** (last write wins).
11. **Demo-specific:**
    - A shared passcode, with the gate cookie valid for 14 days.
    - An in-memory rate limit that resets per server instance, so cost control is weak.
    - The Claude key is a sensitive Vercel environment variable (good).
    - The demo must never hold real customer data.
12. **End-to-end tests not in CI;** no penetration or load testing; the security review is design-only.
13. **Accepted risk recorded:** accounts-dev still accepts PKCE `plain`. Mitigated by the confidential-client secret.
14. **No branch protection** on a protected `main` branch (open owner decision).

## 10. Features to defer deliberately (recommendation)

| Defer | Reason |
|---|---|
| AI workforce: 23 agents, autonomy levels, collaboration, schedules | Needs the AI service layer, permissions-aware context, metering, approvals and jobs first; high cost and risk. Prove value with one assistant first |
| Approval Centre (full) | Valuable once agents or Reel Deal produce things to approve; start with "a person approves the assistant's proposed task" |
| Performance reporting beyond one GA4 view; attribution and forecasting | Needs integrations and clean metrics with evidence labels |
| Integrations hub beyond GA4 (Ads, Meta, M365, Workspace, CRM, booking, email) | Each one is a project; pick by customer demand |
| Agency and enterprise structures; white label | Phase 4; agency delegation needs account-service work first |
| Real-time updates; version history; workflow automation; recurring tasks | Nice to have; not needed by a small team on day one |
| SWOT, annual and six-month plans, channel strategies | Add after the core strategy entity proves useful |
| Findable and Reel Deal API integrations | Blocked on their APIs and account migrations; the PDF bridge covers the gap for Findable |

---

## Appendix: facts, assumptions and recommendations

- **Facts** (seen in code or documents, or by running checks): everything in §0, §2, §3–§6 and §9, unless marked "assumption".
- **Assumptions:**
  - Reel Deal has no request API (B7; not re-checked).
  - accounts-dev settings may have changed since 28 Nov (B9).
  - Privacy-law needs (§9.9).
- **Recommendations** (opinions for your decision): the executive summary's recommendation, and §7, §8 and §10.
