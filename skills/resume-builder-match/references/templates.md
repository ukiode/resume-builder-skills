# Match Brief & Job Description Snapshot Templates

Copy-ready Markdown templates for **Application** matching artifacts. See [`../../../schema/match-brief-schema.md`](../../../schema/match-brief-schema.md) (resolved per [`../SKILL.md`](../SKILL.md)) for field definitions, Fit Tier rubric, and evidence rules.

Remove HTML guidance comments in populated files before saving.

## `job-description.md` Template

```markdown
---
type: job-description
company: ""
role: ""
source: pasted
captured_at: YYYY-MM-DD
---

# <Role> — <Company>

<!-- Paste the verbatim Job Description text below without altering requirements or wording. -->
```

## `match-brief.md` Template

```markdown
---
type: match-brief
application_slug: YYYY-MM-company-role
company: ""
role: ""
job_description: job-description.md
fit_tier: Good Fit with Gaps
source_entries:
  - YYYY-org-role-id
standalone_skills_referenced: []
last_updated: YYYY-MM-DD
---

# Match Brief: <Role> — <Company>

## Fit Summary & Verdict

- **Fit Tier**: `<Strong Fit | Good Fit with Gaps | Stretch | Weak Fit>`
- **Verdict**: <!-- 2–4 concise sentences giving an honest go/no-go assessment grounded in the Experience Database, highlighting top strengths and primary risks. -->

## Requirement Matrix

### Must-Have Requirements

| Requirement | Coverage | Evidence (Entry IDs & Evidence Blocks) | Notes & Honest Framing |
| ----------- | -------- | -------------------------------------- | ---------------------- |
| <!-- Requirement from JD --> | Direct | `entry-id` — *Evidence Block Title* | <!-- How this evidence directly satisfies the requirement --> |
| <!-- Requirement from JD --> | Partial / Transferable | Standalone Skill — supporting only (`<Skill>`) | <!-- Honest partial coverage note; never claim as Direct proof --> |
| <!-- Requirement from JD --> | Missing / Unverified | None | <!-- Honest gap note --> |

### Nice-to-Have Requirements

| Requirement | Coverage | Evidence (Entry IDs & Evidence Blocks) | Notes & Honest Framing |
| ----------- | -------- | -------------------------------------- | ---------------------- |
| <!-- Preferred item from JD --> | Direct | `entry-id` — *Evidence Block Title* | <!-- Concise grounding note --> |

## Open Gaps Audit (Ranked by JD Impact)

<!-- Replace the table with `None.` when zero relevant Open Gaps affect this Job Description. -->

| Impact | Entry ID | Open Gap | Why It Matters for This JD | Suggested Action |
| ------ | -------- | -------- | -------------------------- | ---------------- |
| High | `entry-id` | <!-- Missing metric or detail from the entry's Open Gaps --> | <!-- How closing this strengthens the application --> | Run `resume-builder-interview` to update `entry-id`, then re-run `resume-builder-match`. |

> **Read-only handoff**: To close any gap above or record newly remembered facts, update your **Experience Database** via `resume-builder-interview` first, then re-run `resume-builder-match` to refresh this brief in place.

## Keyword & Terminology Map

| JD Term | Experience Database Equivalent | Grounded Evidence (Entry IDs) | Alignment Guidance |
| ------- | ------------------------------ | ----------------------------- | ------------------ |
| <!-- Exact term from JD --> | <!-- Truthful phrasing from Experience Database --> | `entry-id` | <!-- How to adopt JD terminology without inventing scope --> |

## Prioritized Positioning Plan

- **Recommended Narrative Angle**: <!-- 1–2 sentences on how to position the candidate for this role, aligned with Profile target roles and active Industry Guide. -->
- **Lead Experience Entries & Evidence Blocks**:
  1. `entry-id` — *Evidence Block Title*: <!-- Why to lead with this and what angle to emphasize -->
  2. `entry-id` — *Evidence Block Title*: <!-- Secondary highlight -->
  - **De-emphasize / Condense**: <!-- Lower-relevance entries or blocks to trim for page budget -->
- **Skills Section Strategy**:
  - **Featured Proven Skills**: <!-- Proven Skills to emphasize prominently -->
  - **Supporting Standalone Skills (Skills Section Only)**: <!-- Relevant Standalone Skills to list strictly in Skills, never inside experience bullets; or `None.` -->
- **Framing Guardrails**:
  - <!-- Specific claims to avoid or honest scope boundaries to maintain during drafting -->
```
