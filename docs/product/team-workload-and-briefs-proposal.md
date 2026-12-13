# Team structure, management dashboard, workload and briefs: assessment and proposal

Date: 13 December 2026. Status: **proposal for owner review. Nothing is built until approved.**
Builds on the feature audit (`docs/audits/2026-12-13-feature-audit.md`), the blueprint, spec 02 (data
model), spec 06 (permissions) and the navigation proposal on `claude/cc-mvp`.

**Source of truth.** The real Command Centre ("Online") is the `claude/cc-mvp` branch @ `2b5c00f`. The
team demo is **not** merged into it. Only the pieces named in §11 are carried across, rebuilt on
Online's database and service layer.

Status key used throughout:

| Key | Meaning |
|---|---|
| ✅ **Verified** | Implemented in Online and shown by tests or the end-to-end run (local only; Online has never been hosted) |
| 🟡 **Partial** | Some of it exists in Online |
| ⬜ **Not implemented** | Nothing in Online. "Demo only" notes where the demo has a screen on hard-coded data; that doesn't count |
| 🏗 **Architectural** | Needs a new cross-cutting capability, not just a table and a screen |
| ⏭ **Later phase** | Recommended to come after the first version |

---

## 0. Questions that shape the design (owner decisions)

These don't block the plan, but each one changes details. Recommended answers are in brackets.

1. **Which organisation is this team?** Is it Te Puia's marketing team, with the four brands as its
   businesses, or The Outside In's own team? *(The design works for either. Team structure, brands and
   responsibilities are organisation data entered in the app, never code. Any other customer gets the
   same features.)*
2. **Who can see whose workload?** *(Everyone sees the team's shared work and summary counts, because
   it's a small, collaborative team. Sean sees everything, including detail. A person can mark a task
   "private", which only they, their manager and the task's participants can see. An organisation
   setting switches team-wide visibility to "managers only".)*
3. **Colours.** The 30 Nov decision made the Outside In brand guidelines (Terracotta Rose) the platform
   default. This brief asks for forest green, ivory and sage. *(Use the per-organisation theme engine
   that already exists: set this organisation's theme to forest, ivory and sage, and leave the platform
   default alone. No code change.)*
4. **Who reviews briefs?** *(Sean plus one named triage person, e.g. the Marketing and Comms
   Co-ordinator, given the "brief reviewer" permission.)*
5. **What needs approval by default?** *(Nothing automatically. An approver is set per task, or by a
   rule per brief type, e.g. external communications are approved by the Communications and Brand
   Manager.)*
6. **Effort estimates:** sizes or hours? *(Optional sizes XS–XL, which map to hours behind the scenes.)*
7. **Interim access.** Real people can't use a hosted Command Centre until the account service passes
   its security gate and has organisations and memberships (audit blockers B1, B2). *(Build and test
   everything locally with test people now. Decide on a pilot path once the gate is passed. See §10.)*

---

## 1. Current state: what already supports these requirements

| Area | What exists in Online | Status |
|---|---|---|
| Organisations, people, roles | Mirrors of the account service (`users`, `organisations`, `memberships` with `owner`/`admin`/`member`); one person can belong to several organisations | ✅ (filled by a local seed script; there's no production source yet, blocker B2) |
| Tenant isolation | RLS on every table, `app.is_member`, `app.is_org_admin`, requests run as the person (`asUser`), isolation tests | ✅ |
| Tasks | `tasks`: title, description, priority (low to urgent), status (`todo`, `in_progress`, `blocked`, `in_review`, `done`), due date, `owner_id`, `objective_id`, `completed_at`; create, change status, delete; filtered views | 🟡 No editing after creation; owner is only "assign to me" |
| Objectives | `objectives`: workspace, title, description, status (`active`, `achieved`, `paused`, `dropped`), target date, `owner_id`; progress derived from linked tasks | 🟡 |
| Today dashboard | Focus, counts, objectives with progress, coming up, workspaces, recent completions | ✅ for one person's view of the organisation |
| Workspaces | Create, list, open; tasks and objectives belong to one | ✅ |
| Files | `files` table with org RLS, safe upload pipeline (type sniffing, re-encoding, `nosniff`, CSP), storage interface (local disk) | 🟡 Used for logos only; reusable for attachments |
| Theme | Per-organisation colours with contrast checks; logo | ✅ |
| Shared sign-in | OAuth client and shared verifier, tested locally against accounts-dev | 🟡 Not cleared for hosted use (gate B1) |
| Specs that already plan for this | Spec 02: `projects`, `milestones`, `task_dependencies`, `comments`, `approvals`, `kpis`, `teams`, `cc_access` (role plus brand scope). Spec 06: permission keys, "approver is not a role", brand-scoped memberships, agents acting through the service layer | Designed, not built |
| Demo-only, worth carrying across (§11) | Team workload table and per-person lists; brand switcher; Strategy Assistant chat (Claude, streaming, PDF input); Findable PDF bridge | Hard-coded data. Rebuild on Online |

## 2. Feature gaps, by requirement

| # | Requirement | Status | Notes |
|---|---|---|---|
| 1 | Five-person structure with reporting lines | ⬜ 🏗 | No job titles, responsibilities or `reports_to`. Reporting lines are a new concept that permissions and AI read |
| 1 | Responsibility areas per role | ⬜ | Free-text list per person; used by the AI and in suggestions for who owns a brief |
| 2 | Team workload overview (7 figures per person) | ⬜ (demo only) | Needs collaborators, approvals, projects and `completed_at` per month (exists) |
| 2 | Expandable per-person task list, with filters by brand, project, person, status and priority | ⬜ (demo has a simpler version) | Needs brands and projects |
| 2 | Workload indicators | ⬜ 🏗 | Needs effort, dependencies, "waiting on", a status-change history (audit log) and capacity |
| 3 | Personal workspace ("My work") | 🟡 | Today shows organisation-wide focus, not the person's. Needs briefs, approvals, "waiting on me", my objectives |
| 4 | Owner / collaborators / approver | 🟡 owner only | `task_collaborators`, `approver_id`, `requires_approval` |
| 4 | Edit, priority, due date, status | 🟡 | Status and create-time fields only. Full editing needed |
| 4 | Effort estimate | ⬜ | Optional |
| 4 | Brand association | ⬜ (demo only) | `brands` table and `brand_id` across records |
| 4 | Project association | ⬜ | `projects` |
| 4 | Dependencies | ⬜ | `task_dependencies`, with a no-cycles check |
| 4 | Comments and updates | ⬜ | `comments` |
| 4 | Attachments | 🟡 (files pipeline exists) | Link table, and R2 for hosting |
| 4 | Activity history | ⬜ 🏗 | Append-only audit log for every write |
| 4 | Responsible vs involved | ⬜ | Owner (exactly one, or none flagged as a problem) versus collaborators |
| 5 | Objective: brand, owner, outcome, status, progress, projects, tasks, KPIs | 🟡 | Missing brand, outcome, health (on track / at risk / behind), projects, KPIs, milestone-based progress |
| 5 | Objectives higher on Home | 🟡 | Layout change |
| 5 | Members see relevant objectives; Sean sees all | ⬜ | Relevance = owner, or work linked to it, or the person's brand scope |
| 6 | Internal briefs with 8-stage workflow | ⬜ | New module; turns into a project or tasks once approved |
| 7 | External brief portal | ⬜ 🏗 | New isolated deployment, email sending, spam protection, quarantined uploads |
| 8 | Sean's management dashboard | ⬜ | Built from the same queries as Home, plus an action queue |
| 8 | Approvals, decisions, escalations | ⬜ 🏗 | `approvals` (spec 02), escalation flag |
| 9 | Weekly AI briefing, reviewed by Sean | ⬜ 🏗 ⏭ | Needs an AI service layer, a scheduler, stored drafts and an approval step |
| 9 | AI recommendations as proposals | ⬜ 🏗 ⏭ | `recommendations`, applied only through approval |
| 10 | Permission model (view, create, assign, edit, approve, objectives, briefs, team) | 🟡 org roles only | 🏗 Permission keys plus relationship-based access (§6) |
| 11 | Design direction | ✅ structure; colours a decision (§0.3) | Reuse existing components |

## 3. Homepage proposal

**Principle:** three distinct pages that don't duplicate each other. Each answers one question.

- **Home**: "How is the team doing against what matters?" Everyone, team-wide.
- **My work**: "What do I do next?" Personal.
- **Management**: "What needs my decision or intervention?" General Manager (and anyone given oversight).

Home reuses the existing feature band and section styles. The order follows the brief: objectives,
then team workload, then priorities, near the top.

```
┌ Feature band ───────────────────────────────────────────────────────────────┐
│ [ Monday 15 December ]                                  [ Brand: All ▾ ]     │
│ Good morning, Danielle.                                                      │
│ You: 3 due this week · 1 overdue · 2 waiting on you  →  My work             │
│ (Sean also sees: 4 decisions waiting · 2 briefs to assign  →  Management)   │
└──────────────────────────────────────────────────────────────────────────────┘
[01] OBJECTIVES                                                    All objectives
  ● On track  Grow summer bookings 15%      Te Puia    Danielle  ▓▓▓▓░░  3/5 milestones
  ▲ At risk   Relaunch bookings website     All brands Ani       ▓▓░░░░  due 10 Jan
  (up to 4 shown; ordered at risk first)
[02] TEAM THIS WEEK                                    Filter: brand · project · status
  Person                               Open  Overdue  This wk  In prog  Approval  Done/mo
  ▸ Sean · General Manager               4      0        2        1        3        6
  ▾ Danielle · Growth and Performance    7      2 ▲      3        2        1        9
      ⚠ 3 high-priority tasks due within 4 days
      Task                  Brand     Project        Priority  Due     Status    Owner / with
      Campaign report Q4    Te Puia   Summer push    High      Today   In prog   Danielle · +Pat
      …                                                                         (each row opens the task)
  ▸ Ani · AI Innovation and Digital Content …
  ▸ Pat · Marketing and Comms Co-ordinator
  ▸ Jenha · Communications and Brand Manager
  Current projects show as chips under each person when expanded.
[03] THIS WEEK'S PRIORITIES        (from Sean's approved weekly briefing, else computed)
  1. … 2. … 3. …
───────────────────────── second row (smaller) ─────────────────────────────────
[04] COMING UP (team deadlines and milestones, 14 days)   [05] BRIEFS (new · in review · to assign)
```

- Team rows are collapsed by default. Expansion is a real disclosure button (`aria-expanded`); the
  expanded table is the same component used on the Team page and the Management dashboard.
- Filters sit in the section header and are kept in the URL, so a filtered view can be shared.
- Workload signals (§8.1) appear as one line of plain language under the person, never as a score.
- On phones: objectives as a list, each team row as a card, expansion as a full-width list.

**My work** (personal workspace):

```
[ Today ]          due today and overdue, then urgent/high, then "in progress"
[ Waiting on you ] tasks where you are the approver, briefs assigned to you to start, comments that mention you,
                   tasks blocked waiting on you
[ This week ]      grouped by day
[ Your projects ]  projects you own or collaborate on, with the next milestone
[ Your objectives] objectives you own or contribute to, with how your open tasks connect
[ You're involved ] tasks where you are a collaborator (kept separate from what you own)
```

Personalised by role through what the person owns or is involved in, and by their responsibility
areas (e.g. the AI suggests relevant briefs). The layout is the same for every role, so it stays
predictable.

**Management** (General Manager): see §8 of the brief, laid out in §7.4 below.

## 4. Team structure: how the five-person reporting line is represented

- **Who is in the organisation, and their organisation role, comes from the account service**
  (membership mirror). This stays as decided: no separate identity system.
- **Command Centre holds the work profile** of each member, in a new `team_profiles` table:
  - job title
  - responsibility areas
  - `reports_to`: a member of the same organisation; no cycles; one manager per person
  - optional weekly capacity (focus hours)
  - working days
- For this team:
  - Sean: General Manager, `reports_to` empty.
  - The other four: `reports_to = Sean`.
  - Job titles and responsibility areas: as given in the brief.
- **Reporting lines grant visibility, not permission to act.** Sean sees his reports' work, including
  private tasks. Assigning, editing others' tasks and approving come from permissions (§6).
- **Growth.** A deeper hierarchy works unchanged: managers see their reports and their reports'
  reports. Teams (spec 02 `teams`) can be added later for cross-functional groups.
- **Where it shows:** a Team page (people, roles, reporting line as a simple tree, workload); Home's
  team section; Management; AI context; "suggested owner" for briefs.
- **Public repository note:** `anigemmill/commandcentre` is public, so real staff names and details
  are never committed in seed files or tests. They are entered as organisation data. Test seeds use
  "Test" people in the same five-role shape.

## 5. Database changes

All new tables have `org_id` and RLS, with isolation tests per table (CLAUDE.md rule). Composite
foreign keys keep every reference within the organisation, as the existing tables already do.

### 5.1 New tables

| Table | Key columns | Purpose |
|---|---|---|
| `brands` | `org_id`, `workspace_id`, `name`, `slug`, `archived_at` | The businesses (e.g. Te Puia, NZMACI, Waimangu Volcanic Valley, Āhua Gallery) |
| `team_profiles` | `org_id`, `user_id`, `job_title`, `responsibilities text[]`, `reports_to uuid null`, `capacity_hours numeric null`, `working_days smallint[]` | Work profile and reporting line |
| `cc_access` | `org_id`, `user_id`, `role` (`general_manager`, `manager`, `team_member`, `viewer`), `brand_ids uuid[] null` | Command Centre role and optional brand scope (spec 02) |
| `permission_grants` | `org_id`, `user_id`, `permission` (e.g. `brief.review`), `brand_id null` | Extra permissions for individuals, e.g. brief reviewer |
| `projects` | `org_id`, `workspace_id`, `brand_id null`, `objective_id null`, `brief_id null`, `name`, `owner_id`, `status` (`planned`, `active`, `on_hold`, `done`, `cancelled`), `start_date`, `due_date`, `version` | Major deliverables |
| `milestones` | `project_id`, `org_id`, `title`, `due_date`, `status`, `weight smallint default 1`, `completed_at` | Measurable progress |
| `task_collaborators` | `task_id`, `org_id`, `user_id` | People involved, not responsible |
| `task_dependencies` | `task_id`, `depends_on_task_id`, `org_id` | Blocking links; cycles refused |
| `comments` | `org_id`, `record_type` (`task`, `project`, `objective`, `brief`), `record_id`, `author_id`, `body`, `mentions uuid[]`, `edited_at` | Comments and updates |
| `record_files` | `org_id`, `file_id` → existing `files`, `record_type`, `record_id`, `added_by` | Attachments, reusing the existing files pipeline |
| `audit_events` | `org_id`, `actor_id`, `actor_type` (`user`, `agent`, `external`), `on_behalf_of null`, `action`, `record_type`, `record_id`, `changes jsonb`, `at` | Append-only (no update or delete grants). Activity history, "not progressed" detection, accountability |
| `approvals` | `org_id`, `kind` (`task`, `brief`, `decision`, `recommendation`), `record_type`, `record_id`, `requested_by`, `approver_id`, `status` (`pending`, `approved`, `changes_requested`, `rejected`), `decided_at`, `comment`, `escalated boolean` | One queue for approvals, decisions and escalations (spec 02, simplified to one approver) |
| `kpis` | `objective_id`, `org_id`, `name`, `unit`, `baseline`, `target`, `direction` | Measures for objectives |
| `kpi_readings` | `kpi_id`, `org_id`, `value`, `period_end`, `source`, `evidence` (`measured`, `platform_reported`, `estimated`, `ai_interpretation`), `entered_by` | Values with source and evidence class (CLAUDE.md rule); manual entry allowed but labelled |
| `briefs` | `org_id`, `ref` (e.g. `BR-2026-0042`), `title`, `type`, `brand_id null`, `requested_by null`, `submission_id null`, `background`, `objective`, `deliverables`, `audience`, `deadline`, `priority`, `budget numeric null`, `additional`, `status`, `reviewer_id`, `owner_id`, `project_id null`, `version` | Internal briefs |
| `brief_submissions` | `id`, `org_id`, `form_id`, `ref`, the brief fields, `submitter_name`, `submitter_email`, `email_verified_at`, `status` (`pending_verification`, `verified`, `accepted`, `rejected`, `spam`), `ip_hash`, `created_at` | **Quarantine** for external submissions. Never shown to internal users until accepted into `briefs` |
| `brief_forms` | `org_id`, `slug`, `enabled`, `allowed_types text[]`, `default_brand_id`, `intro_text` | Per-organisation external form settings |
| `weekly_briefings` (later) | `org_id`, `week_start`, `status` (`draft`, `approved`, `shared`), `content jsonb`, `source_snapshot_hash`, `ai_run_id`, `edited_by`, `approved_by`, `shared_at` | Drafts that Sean reviews |
| `ai_runs` (later) | `org_id`, `kind`, `principal`, `model`, `prompt_version`, `tokens_in`, `tokens_out`, `cost_micros`, `status`, `started_at` | Transparency and cost control |
| `recommendations` (later) | `org_id`, `ai_run_id`, `kind`, `record_type`, `record_id`, `rationale`, `proposed_change jsonb`, `status` (`proposed`, `accepted`, `dismissed`), `decided_by` | AI proposals, applied only through approval |

### 5.2 Changes to existing tables

| Table | Change |
|---|---|
| `tasks` | Add `brand_id null`, `project_id null`, `approver_id null`, `requires_approval boolean`, `effort` (`xs`, `s`, `m`, `l`, `xl`, null), `start_date null`, `waiting_on_user_id null`, `waiting_on_note`, `private boolean default false`, `brief_id null`, `last_progress_at`, `version int` (optimistic concurrency). Status values stay the same. `in_review` with an approver shows as "Awaiting approval", so no duplicate status. `blocked` gets the "waiting on" fields |
| `objectives` | Add `brand_id null`, `outcome`, `health` (`on_track`, `at_risk`, `behind`, computed with a manual override plus reason), `progress_basis` (`milestones`, `kpis`, `tasks`), `version` |
| `workspaces` | No change. Recommendation: one workspace per organisation to start ("Te Puia group"), with **brands** as the business dimension. More workspaces later only if a business needs fully separate planning |

`brand_id null` means "all brands / group-wide", which avoids forcing a brand on shared work.

### 5.3 Progress model (objectives)

1. Milestone-weighted, if the objective has projects with milestones.
2. KPI progress from the latest reading towards the target, if KPIs exist. Shown with its evidence
   label.
3. Otherwise, the share of linked tasks done (today's method).

**Health:** expected progress by date versus actual progress, plus overdue milestones. Sean can
override it, with a reason recorded in the audit log. There are no manually typed percentages.

## 6. Permissions

**Three layers.** Each answers a different question.

1. **Role** (`cc_access.role`), per organisation, optionally scoped to brands: what the person may do
   in general.
2. **Relationship** (owner, collaborator or approver of a record; reviewer or owner of a brief;
   manager of the person): what they may do with *this* record.
3. **Grants** (`permission_grants`): extra rights for individuals without inventing new roles (e.g.
   brief reviewer).

Reporting lines feed relationship visibility only. They never grant edit or approval rights on their
own.

**Permission keys** (extending spec 06), with the recommended defaults:

| Permission | General Manager | Team member | Notes |
|---|:-:|:-:|---|
| `work.view` (shared tasks, projects, objectives) | All | All shared; private only if a participant | |
| `work.view_private` | Reports' (via reporting line) | Own | |
| `task.create` | ✓ | ✓ | |
| `task.assign` (set or change the owner) | Anyone | Their own tasks and tasks they create; can't take another person's task away from them | Reassigning someone's task: GM, or the current owner |
| `task.edit` | ✓ | Owner and collaborators (collaborators can't change owner, approver or due date) | |
| `task.approve` | When they are the approver | When they are the approver | Approval belongs to the named approver only |
| `objective.manage` | ✓ | Owner of the objective | Create objectives: GM, or anyone granted it |
| `project.manage` | ✓ | Owner of the project | |
| `brief.submit` | ✓ | ✓ | |
| `brief.review` (triage, ask for info, approve for work, assign) | ✓ | By grant | |
| `team.manage` (titles, reporting lines, Command Centre roles, grants) | ✓ | — | Inviting people and organisation roles stay in the account service (owner/admin) |
| `team.oversee` (Management page, everyone's detail) | ✓ | — | Can be granted to a future deputy |
| `approval.escalate` | ✓ | ✓ | Anyone can escalate to their manager |

**Mapping to the requested roles:**
- *General Manager* and *Team member* are roles.
- *Task owner*, *Collaborator* and *Approver* are relationships.
- *Brief reviewer* is a grant.

Growth: add a `manager` role (team-lead rights over their reports) without redesign.

**Enforcement** (spec 06 §3, unchanged in approach):
- The service layer checks a permission before every action.
- RLS repeats it with `app.has_permission(org, key)` and relationship functions
  (`app.is_task_participant`, `app.manages(user)`). A bug in one layer can't leak data.
- Every write records an `audit_events` row.
- 404 rather than 403 for records you can't see.

**This is the one architectural change in permissions.** Today's RLS checks only `is_member` and
`is_org_admin`. Moving to permission keys plus relationships touches every policy, so it goes first,
with tests.

## 7. Briefing module

### 7.1 Internal briefs

- Anyone with `brief.submit` uses **New brief** (button on Briefs and My work). It's a structured
  form with the brief's fields, attachments via the existing files pipeline, and type-specific hints.
- **Workflow:**

  | Stage | Who moves it | What happens |
  |---|---|---|
  | Submitted | Requester | Reference number; reviewers notified |
  | Under review | Reviewer | Reviewer assesses; can comment |
  | Requires more information | Reviewer | Requester asked (comment plus notification); goes back to Under review when answered |
  | Approved for work | Reviewer | Priority confirmed; may need Sean's approval for budget above a threshold (rule) |
  | Assigned | Reviewer / GM | Owner set; **"Convert to project or tasks"** creates a project (with deliverables as milestones) or tasks, linked back to the brief. Nothing is created before this point |
  | In progress | Derived | When linked work starts |
  | Review | Owner | Deliverables ready; the requester (or approver) reviews |
  | Completed | Owner / reviewer | Closed. Linked work done |

  Also: **Declined** (with reason) and **Withdrawn** (by requester), so briefs don't linger.
- **Pipeline view:** columns or a list grouped by stage, filters by brand, type and reviewer. Sean
  sees the whole pipeline; requesters see their own briefs. Reviewers see all.

### 7.2 External submission portal

**Recommended architecture: a separate, minimal app on its own origin.**

| Option | Isolation | Verdict |
|---|---|---|
| A. A public route inside Command Centre | Weak: the same deployment, secrets, database role and code paths as the internal app | Not recommended |
| **B. Separate small app (own Vercel project) at `brief.theoutsidein.nz`, writing only to a quarantine table through an insert-only database role** | Strong: no Command Centre session, no read access, separate secrets, separate origin (cookies never shared) | **Recommended** |
| C. Third-party form tool (e.g. Typeform) plus import | Data held by a third party; weaker control of uploads | Fallback only |

**How option B works:**
- Each organisation enables a form in Settings and gets a link, e.g. `brief.theoutsidein.nz/te-puia`.
  The slug identifies the form, not the organisation's data.
- The submitter fills in the core brief fields plus their name and email. Uploads go to a separate
  **quarantine** storage bucket (type and size limits, virus scan before release, never served back
  publicly).
- **Spam and abuse:**
  - Cloudflare Turnstile (free).
  - Rate limits per IP and per email.
  - A honeypot field.
  - Size limits.
  - Submissions per form per day capped.
- **Email verification:** the submission is saved as `pending_verification` and a one-time link is
  emailed. Only verified submissions reach reviewers. Unverified ones expire after 48 hours.
- Confirmation email with the reference number (`EX-…`). The submitter can't log in or view anything
  later. Follow-up happens by email from the team.
- **Database:** the portal's role can `INSERT` into `brief_submissions` and nothing else. It holds no
  key that can read Command Centre data.
- **Internal side:** reviewers see "External submissions" in Briefs. Accepting one copies it into
  `briefs` (status Submitted, requester recorded as external) and moves its files out of quarantine.
  Rejecting or marking it as spam keeps a minimal record.
- **Guarantees, as requested:** no account, no access and no visibility for submitters; nothing is
  auto-created; everything goes through internal review.

**Needs** (approval and cost before any of it is created):
- An email provider (e.g. Postmark or Resend, roughly NZ$20–30 a month at low volume; quote to
  confirm).
- A Turnstile key.
- A second storage bucket.
- A new Vercel project and the `brief.theoutsidein.nz` DNS record.

All of this is **after** Command Centre has a hosted environment.

## 8. AI functionality

### 8.1 Workload indicators (no AI needed; deterministic and explainable)

Computed in the service layer from real data. Each one shows its reason in plain language:

| Signal | Rule (default; thresholds per organisation) |
|---|---|
| Overdue piling up | 3+ overdue tasks, or any overdue more than 7 days |
| High-priority overload | More than 3 urgent/high tasks due within 7 days |
| Competing deadlines | 3+ tasks or milestones due within the same 2 working days |
| Over capacity | Effort-weighted work due in the next 10 working days exceeds capacity (only when estimates and capacity exist; labelled as an estimate) |
| No owner | Open tasks without an owner (team-level signal) |
| Not progressing | Open task with no status change, comment or edit for 10+ days (from `audit_events`) |
| Waiting on someone | Blocked with "waiting on" a person, or depends on an unfinished task; shows who |
| Late dependency | Depends on a task that is overdue |

Load is **not** a task count. When estimates exist, it's effort times a priority weight, against
capacity, over the next two weeks. Without estimates, the signals above still work. Signals describe
the work, never a person's performance. Wording is supportive ("Danielle has 3 high-priority tasks
due within 4 days"), and only managers see the team-wide signal list.

### 8.2 Weekly team briefing (later phase)

- **Data it uses:**
  - Tasks with their history.
  - Projects and milestones.
  - Objectives with health and KPI readings (with evidence labels).
  - The brief pipeline.
  - Pending approvals and escalations.
  - Capacity.
  - Last week's approved priorities.
  - Optionally, Findable reports.

  Calendars come later, through integrations.
- **How:**
  1. A scheduled job runs early Monday morning (NZ time), or Sean presses "Prepare this week's briefing".
  2. The server first computes the facts (counts, overdue lists, signals) itself.
  3. Claude then writes the narrative and recommendations as **structured output**. Every claim cites
     the records it's based on, and the server rejects citations that don't exist.
  4. The result is saved as a **draft** for Sean. He edits it, reorders the top three, removes items
     and approves it. Only then is it shared with the team (in-app first, email later).
- **AI recommendations** (reprioritise, at risk, uneven load, losing momentum, conflicts,
  efficiency) are stored as `recommendations` with a rationale and a proposed change. Accepting one
  creates an approval. A change happens only when an authorised person approves it. The AI never
  reassigns work, moves deadlines or decides on its own (CLAUDE.md: agents act through the service
  layer with an explicit principal).
- **Permission-aware context:** the AI acts on behalf of the person asking (Sean for the management
  briefing). A team member's assistant sees only what that member can see.
- **What has to exist first** (architectural):
  - An AI service layer with a provider interface (Claude first).
  - `ai_runs` for cost and transparency, with spending caps.
  - A job scheduler (e.g. Vercel Cron calling a protected endpoint).
  - The audit log (for "not progressing").
  - Hosting.
- The demo's assistant code (prompt structure, streaming chat, request validation) is reused here.

## 9. Navigation

The current Online sidebar has Today, Tasks, Objectives, Workspaces and Brand settings. Proposed
(only built modules appear, as the navigation proposal requires):

```
[Organisation]                         Top bar: [Brand: All ▾] (only if more than one brand) · Assistant · Approvals (n)
Home                    team operating picture (replaces "Today")
My work                 personal workspace
Management              General Manager / team.oversee only
PLAN
  Objectives
  Projects              projects and milestones
DO
  Briefs (n)            pipeline; count = awaiting review, for reviewers
  Tasks                 all tasks, filters
Team                    people, roles, reporting lines, workload detail
─────────
Settings                organisation · brands · people and roles · brief form · theme
```

- "Workspaces" moves into Settings while there's one per organisation. It comes back to the sidebar
  if an organisation uses several.
- The brand switcher becomes a URL or per-person preference in Online. The demo's cookie approach is
  only a demo shortcut.
- The Assistant is a top-bar panel, as the navigation proposal recommends.

## 10. Implementation roadmap

Phases are small and each one is reviewed before the next. Phases 0–6 can be built and tested
**entirely locally** with test people; they don't need hosting, accounts changes or costs.

| Phase | Scope | Depends on | Size | Priority |
|---|---|---|---|---|
| **0. Groundwork** | Work continues on Online (`claude/cc-mvp` line). Error and not-found pages; **audit log** (`audit_events`, written by the service layer); `version` columns and concurrent-edit checks; e2e in CI | — | S–M | Must |
| **1. Team and permissions** 🏗 | `team_profiles` (titles, responsibilities, reports-to), `cc_access`, `permission_grants`, permission keys and relationship functions in the service layer **and** RLS, with isolation and permission tests; `brands` plus the brand switcher; Team page (people, reporting tree) | 0 | M–L | Must |
| **2. Task ownership** | Full task editing; owner, collaborators, approver; effort; dependencies (no cycles); "waiting on"; private tasks; comments with mentions; attachments (files pipeline, local storage until hosted); task detail page with activity history | 1 | M–L | Must |
| **3. Projects and objectives** | Projects and milestones; objective brand, outcome, health; KPIs and readings with evidence labels; progress model (§5.3) | 2 | M | Must |
| **4. Home, My work, workload** | New Home layout; expandable team workload with filters; workload signals; My work; relevant-objectives logic | 2–3 | M | Must |
| **5. Briefs (internal)** | Briefs, workflow, pipeline, convert to project or tasks, reviewer grant | 2–3 | M | Must |
| **6. Management dashboard and approvals** | Approvals queue (tasks, briefs, decisions), escalations, Management page with health, action queue and direct actions (assign, approve, reprioritise) | 4–5 | M | Must |
| **7. Hosted pilot environment** | Hosted database, R2, error monitoring (costs quoted first); real sign-in **only after the accounts gate passes**; real memberships from the account service (or an interim staff-run script, owner decision) | Audit B1, B2, B4 | S here, L in accounts | Must, before real use |
| **8. AI on real data** 🏗 ⏭ | AI service layer, `ai_runs` and caps, assistant on real data (permission-aware), recommendations with approval, weekly briefing (manual button first, then scheduled) | 4–7 | M–L | Should |
| **9. External brief portal** 🏗 ⏭ | Separate app, quarantine table and bucket, Turnstile, email verification and confirmation | 5, 7; email provider | M | Could (later) |
| Later ⏭ | Email notifications and digests, calendar integration, capacity planning views, team groups, GA4-fed KPIs | | | |

**Critical path to the team using it for real:** phases 0 → 1 → 2 → 3/4 → 6, in parallel with the
accounts gate and memberships (audit B1, B2) and hosting approval (B4).

## 11. What to reuse, and what not to duplicate

| Reuse | From | How |
|---|---|---|
| Task statuses, priorities, option labels | Online `src/server/task-options.ts` | Unchanged. "Awaiting approval" is a label on `in_review` |
| Objective progress calculation | Online `homeDashboard` | Extended into the progress model, not replaced |
| Files pipeline and storage interface | Online `src/server/logo.ts`, `storage.ts`, `files` table | Attachments reuse it; documents get type checks without image re-encoding |
| RLS helpers and `asUser` | Online migrations, `src/server/db/client.ts` | Extended with permission and relationship functions |
| UI primitives, Section, PageHeader, task table, sidebar | Online components | The workload table is a variant of the existing task table |
| Team workload layout, expandable person lists | Demo `/team`, Today's Team section | Rebuilt on database queries |
| Brand switcher | Demo | Rebuilt as a URL or preference |
| Assistant chat UI, request validation, prompt structure, PDF input | Demo `src/components/assistant`, `src/lib/assistant` | Moved behind the AI service layer in phase 8 |
| **Not carried over** | Demo hard-coded data module, cookie brand state, passcode gate | Demo-only |

**Next step:** your answers to §0 and approval of the phases (or changes to them). I'll then start
phase 0 on the Online codebase and report back after each phase.
