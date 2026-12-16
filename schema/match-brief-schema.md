# Match Brief & Job Description Snapshot Schema

Static directory layout, file schemas, and evaluation contracts for **Application** matching artifacts stored under `<db-root>/applications/` (per [ADR-0002](../docs/adr/0002-colocate-v2-artifacts-in-db-root.md)). For the core **Experience Database** schema, see [`database-schema.md`](database-schema.md). For matching workflow steps and guardrails, see [`../skills/resume-builder-match/SKILL.md`](../skills/resume-builder-match/SKILL.md); for copy-ready templates, see [`../skills/resume-builder-match/references/templates.md`](../skills/resume-builder-match/references/templates.md).

## Application Directory Layout

Each target opportunity lives in its own **Application** folder inside the active **Experience Database** root (`<db-root>`):

```text
<db-root>/
└── applications/
    └── <application-slug>/
        ├── job-description.md    # Untouched Job Description snapshot (written by resume-builder-match)
        ├── match-brief.md        # Structured Match Brief (written by resume-builder-match)
        ├── resume.md             # Canonical Tailored Resume Markdown (written later by resume-builder-build)
        └── resume.pdf            # Compiled Tailored Resume PDF (written later by resume-builder-build)
```

### Application Slug & Re-Run Rules

- **Slug format**: Lowercase ASCII kebab-case (`a-z`, `0-9`, hyphens only) using `<YYYY>-<MM>-<company-slug>-<role-slug>` (e.g., `2026-04-acme-senior-product-analyst`), where `<YYYY>-<MM>` is the creation year and month.
- **Unnamed employer**: When the **Job Description** omits the employer name, use `confidential` (or a user-confirmed label) as `<company-slug>`.
- **Collisions**: If a different **Application** already exists at `<application-slug>/`, disambiguate with `-2`, `-3`, etc.
- **In-place updates on re-runs**: When re-running `resume-builder-match` for an existing **Application**, update `match-brief.md` (and `job-description.md` only if the user provided an updated **Job Description**) **in place** inside the same `<application-slug>/` directory and refresh `last_updated`. Never create version-suffixed duplicates (e.g., `match-brief-v2.md`); Git tracks revision history. Leave any existing `resume.md` or `resume.pdf` untouched.
- **Single-writer boundary (ADR-0001)**: `resume-builder-match` writes only under `<db-root>/applications/<application-slug>/` and treats all **Experience Database** source files (`profile.md`, `skills.md`, `industry-guide.md`, and category entry files) as strictly read-only.

## `job-description.md` (Job Description Snapshot) Schema

Preserves the user-supplied **Job Description** verbatim alongside the **Match Brief** so downstream drafting and auditing reference the exact text evaluated.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"job-description"` | Literal document type identifier. |
| `company` | Yes | String | Employer name, or `"Confidential"` if unnamed in the source text. |
| `role` | Yes | String | Target role title as stated in the Job Description. |
| `source` | Yes | String | `"pasted"` when pasted in chat, or the workspace-relative path (e.g., `"inbox/acme-jd.txt"`) when ingested from a local file. |
| `captured_at` | Yes | `YYYY-MM-DD` | ISO date when the snapshot was captured (refreshed only if the Job Description text is replaced on a re-run). |

### Body

- `# <Role> — <Company>` (or `# <Role>` when `company` is `"Confidential"`).
- Verbatim **Job Description** text provided by the user, without altering requirements, qualifications, or phrasing.

## `match-brief.md` (Match Brief) Schema

Structured fit assessment, evidence matrix, **Open Gaps** audit, keyword alignment, and positioning plan mapping a **Job Description** against the user's **Experience Database**.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"match-brief"` | Literal document type identifier. |
| `application_slug` | Yes | String (kebab-case) | Matches the parent `<application-slug>` directory name. |
| `company` | Yes | String | Employer name matching `job-description.md`. |
| `role` | Yes | String | Target role title matching `job-description.md`. |
| `job_description` | Yes | String | Relative path from the Application folder to the snapshot (`"job-description.md"`). |
| `fit_tier` | Yes | Enum | Qualitative **Fit Tier**: `"Strong Fit"`, `"Good Fit with Gaps"`, `"Stretch"`, or `"Weak Fit"`. Never a numeric percentage or score. |
| `source_entries` | Yes | List of strings | Deduplicated **Experience Entry** `id`s cited as direct or partial/transferable evidence. Use `[]` if none. Every ID must resolve to an existing entry in `<db-root>/{work,projects,education,leadership,credentials}/<id>.md`. |
| `standalone_skills_referenced` | Yes | List of strings | **Standalone Skills** from `skills.md` cited strictly as supporting/partial coverage. Use `[]` if none. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or most recent confirmed re-run. |

### Qualitative Fit Tier Rubric

Use qualitative tiers exclusively (never arbitrary percentages):

| Fit Tier | Criteria |
| -------- | -------- |
| `Strong Fit` | Covers nearly all Must-Have requirements with direct **Experience Entry** evidence and meets key Nice-to-Have signals; remaining gaps are minor. |
| `Good Fit with Gaps` | Covers most core Must-Have requirements with direct evidence, with 1–2 notable Must-Have gaps or partial/transferable areas that can be framed honestly or closed before applying. |
| `Stretch` | Covers some core Must-Have requirements (often via adjacent/transferable evidence or **Standalone Skills**) while missing multiple primary Must-Haves or required seniority/domain scope. |
| `Weak Fit` | Missing most Must-Have requirements or core role fundamentals; applying would require misrepresenting experience. |

### Evidence Classification Rules

Every row in the Requirement Matrix uses one of three coverage labels:

- **`Direct`**: Backed by one or more **Proven Skills** and explicit **Experience Entry** `id`s plus named **Evidence Block** titles (`### <Contribution / Initiative Title>`).
- **`Partial / Transferable`**: Backed by adjacent **Experience Entry** evidence or by a **Standalone Skill** from `skills.md`. Any **Standalone Skill** citation must be labeled explicitly as `Standalone Skill — supporting only` and never promoted to `Direct`.
- **`Missing / Unverified`**: Absent from the **Experience Database**, or currently blocked by an unresolved **Open Gap**.

### Narrative Body Sections

Include all sections below in order:

1. `# Match Brief: <Role> — <Company>`: Document title.
2. `## Fit Summary & Verdict`:
   - States the qualitative **Fit Tier**, a candid 2–4 sentence go/no-go assessment grounded in the **Experience Database**, top strengths, and primary risks.
3. `## Requirement Matrix`:
   - Split into `### Must-Have Requirements` and `### Nice-to-Have Requirements`.
   - Each subsection contains a table with columns:
     `Requirement | Coverage | Evidence (Entry IDs & Evidence Blocks) | Notes & Honest Framing`
   - Cite entry IDs as inline code spans (e.g., `` `2023-northstar-health-senior-product-analyst` — *Self-Serve Metric Layer* ``).
4. `## Open Gaps Audit (Ranked by JD Impact)`:
   - Surfaces relevant **Open Gaps** from cited or candidate **Experience Entries** (plus any JD-critical missing details) ranked by impact on this **Job Description** (`High`, `Medium`, `Low`).
   - Table columns:
     `Impact | Entry ID | Open Gap | Why It Matters for This JD | Suggested Action`
   - Include a brief handoff note directing the user to run `resume-builder-interview` to close high-impact gaps or log newly remembered facts before drafting.
   - Write `None.` when zero relevant **Open Gaps** affect this **Job Description**.
5. `## Keyword & Terminology Map`:
   - Aligns truthful phrasing from the **Experience Database** to the **Job Description**'s vocabulary without inventing skills, tools, or seniority.
   - Table columns:
     `JD Term | Experience Database Equivalent | Grounded Evidence (Entry IDs) | Alignment Guidance`
6. `## Prioritized Positioning Plan`:
   - Actionable blueprint consumed by `resume-builder-build`:
     - **Recommended Narrative Angle**: 1–2 sentences on how to position the candidate for this role (respecting **Profile** target roles and active **Industry Guide**).
     - **Lead Experience Entries & Evidence Blocks**: Ranked list of **Experience Entry** `id`s and **Evidence Block** titles to emphasize, plus lower-priority entries/blocks to condense or omit for page budget.
     - **Skills Section Strategy**: Which **Proven Skills** to feature prominently and which relevant **Standalone Skills** (if any) belong strictly in the Skills section (never inside experience bullets).
     - **Framing Guardrails**: Specific claims to avoid and honest caveats to preserve during drafting.
