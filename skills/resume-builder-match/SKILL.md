---
name: resume-builder-match
description: >-
  Job-description matching and gap analysis against an Experience Database. Use when
  evaluating a pasted or local-file Job Description, assessing qualitative Fit Tier,
  mapping Must-Have and Nice-to-Have requirements to Experience Entries, auditing
  JD-impact-ranked Open Gaps, or creating and updating a Match Brief inside an
  Application folder.
license: MIT
metadata:
  author: ukiode
  version: "0.1.0"
---

# Resume Builder Match

Evaluate a target **Job Description** against a user's workspace-local **Experience Database** and produce a confirmation-gated **Match Brief** inside a dedicated **Application** folder.

## Guardrails

Apply these rules on every turn and branch:

1. **Strict Read-Only Experience Database (ADR-0001)**: Treat `profile.md`, `skills.md`, `industry-guide.md`, and all Experience Entry files as strictly read-only. Write only inside `<db-root>/applications/<application-slug>/`. When matching uncovers an unresolved **Open Gap** or the user mentions a newly remembered fact or metric, record it in the **Open Gaps Audit** and direct the user to `resume-builder-interview` rather than editing the database or treating unpersisted claims as verified evidence.
2. **Truthful Evidence & Qualitative Fit Tiers**: Ground every `Direct` claim in verified **Experience Entry** `id`s and **Evidence Block** titles from `<db-root>`. Classify **Standalone Skills** from `skills.md` strictly as `Partial / Transferable` (`Standalone Skill — supporting only`), never as `Direct` experience proof. Use qualitative **Fit Tiers** only (`Strong Fit`, `Good Fit with Gaps`, `Stretch`, or `Weak Fit`) — avoid numeric percentages or scores.
3. **Local-Only Job Description Ingestion**: Accept **Job Descriptions** strictly via pasted text in chat or a workspace-relative local file path. When given only a live URL, ask the user to paste the **Job Description** text or save it to a workspace-relative file instead of fetching or scraping the URL.
4. **Confirmation Gate**: Present the full **Match Brief** and target file paths in chat and wait for explicit user confirmation before creating or modifying any file on disk. Write zero files before confirmation.

## Shared Schema Resolution

Whenever a step references `match-brief-schema.md` or `database-schema.md`, resolve each file relative to this skill's directory in order:

1. [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) and [`../../schema/database-schema.md`](../../schema/database-schema.md) — unified repository or plugin layout.
2. `schema/match-brief-schema.md` and `schema/database-schema.md` — flat-installed skill directory with materialized shared schemas.
3. `references/match-brief-schema.md` and `references/database-schema.md` — bundled flat-installed fallback.

## Step 1: Discover & Load Experience Database (Read-Only)

Resolve the **Experience Database** strictly relative to the active workspace (stay within workspace-relative paths; read zero global home directories):

1. If the user named a custom workspace-relative path, check `<custom-path>/profile.md`.
2. Check `./profile.md` at the workspace root first (supports dedicated private career repositories).
3. Check `./experience-db/profile.md` second (the default workspace-local subdirectory).

Branch on the result:

- **No database found**: Tell the user no **Experience Database** was found at the checked workspace paths, ask if it lives at another workspace-relative path, or guide them to initialize one first with `resume-builder-interview`. Stop before matching.
- **Database found**: Load the following read-only context:
  1. `<db-root>/profile.md` and `<db-root>/skills.md` (if present).
  2. Active **Industry Guide**:
     - If `industry_guide` in `profile.md` is a relative path, read that file relative to `<db-root>` (if missing, inform the user and proceed domain-agnostically).
     - If `industry_guide` is omitted and `<db-root>/industry-guide.md` exists, read it.
     - If `industry_guide` is `none` (or empty) yet `<db-root>/industry-guide.md` exists on disk, confirm with the user whether to apply it.
  3. **Experience Entries**: List all entry files under `<db-root>/{work,projects,education,leadership,credentials}/`. Read all entries (or, for very large databases, scan frontmatter first and read every potentially relevant entry in full so no **Evidence Block** or **Open Gap** is missed).
  4. Existing **Applications**: Check `<db-root>/applications/` (if it exists) to detect whether this target opportunity already has an **Application** folder for an in-place re-run.

**Done when** `profile.md`, `skills.md`, any active **Industry Guide**, all relevant **Experience Entries**, and any existing matching **Application** folder are loaded into context (or the user is directed to `resume-builder-interview` when no database exists).

## Step 2: Ingest Job Description & Resolve Application Target

1. **Acquire the Job Description**:
   - Accept pasted **Job Description** text in chat, a workspace-relative local file path, or (on a re-run) an existing `<db-root>/applications/<application-slug>/job-description.md`.
   - If the user provides only a URL, ask them to paste the **Job Description** text or save it to a workspace-relative file (Guardrail 3).
   - Preserve the verbatim **Job Description** text without altering requirements or wording.
2. **Extract Metadata & Requirements**:
   - Identify `company` (use `"Confidential"` if unnamed), `role`, and `source` (`"pasted"` or the workspace-relative file path).
   - Separate the **Job Description** into **Must-Have Requirements** (explicitly required skills, experience, domain scope, or credentials) and **Nice-to-Have Requirements** (preferred, bonus, or "plus" items).
3. **Resolve `<application-slug>`**:
   - Follow **Application Slug & Re-Run Rules** in [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md):
     - **New Application**: `<YYYY>-<MM>-<company-slug>-<role-slug>` (lowercase ASCII kebab-case; disambiguate collisions with `-2`, `-3`, etc.).
     - **Existing Application re-run**: Reuse the existing `<application-slug>` to update in place without creating version-suffixed files.

**Done when** the verbatim **Job Description**, `company`/`role`/`source` metadata, Must-Have vs. Nice-to-Have requirement lists, and target `<application-slug>` (new or existing) are established.

## Step 3: Analyze Fit, Ground Evidence & Audit Open Gaps

Read [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) and [`references/templates.md`](references/templates.md) before drafting the **Match Brief**.

1. **Build the Requirement Matrix**:
   - Evaluate every Must-Have and Nice-to-Have requirement against the loaded **Experience Entries** and `skills.md`:
     - **`Direct`**: Supported by one or more **Proven Skills** and explicit **Experience Entry** `id`s plus named **Evidence Block** titles (`### <Contribution / Initiative Title>`).
     - **`Partial / Transferable`**: Supported by adjacent **Experience Entry** evidence, or by a **Standalone Skill** from `skills.md` (explicitly labeled `Standalone Skill — supporting only` and never elevated to `Direct`).
     - **`Missing / Unverified`**: Absent from the **Experience Database**, or blocked by an unresolved **Open Gap**.
2. **Assign Qualitative Fit Tier**:
   - Apply the **Qualitative Fit Tier Rubric** in [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) to choose `Strong Fit`, `Good Fit with Gaps`, `Stretch`, or `Weak Fit` and write a candid **Fit Summary & Verdict**.
3. **Audit Open Gaps (Ranked by JD Impact)**:
   - Inspect `## Open Gaps` across all cited and candidate **Experience Entries** (plus any JD-critical unverified details).
   - Rank relevant gaps by impact on this **Job Description** (`High`, `Medium`, `Low`), explaining why each matters and giving explicit handoff guidance to `resume-builder-interview` to close them before drafting. Write `None.` if no relevant gaps apply.
4. **Create Keyword & Terminology Map**:
   - Map key **Job Description** phrases to truthful equivalents already grounded in the **Experience Database** (citing Entry IDs), flagging any JD terms that must not be claimed.
5. **Create Prioritized Positioning Plan**:
   - Specify the recommended narrative angle (aligned with **Profile** target roles and active **Industry Guide**), ranked lead **Experience Entry** IDs and **Evidence Blocks**, Skills section strategy (highlighting **Proven Skills** and keeping relevant **Standalone Skills** strictly in the Skills section), and framing guardrails.
6. **Verify Citations**:
   - Confirm every `id` in `source_entries` matches a loaded **Experience Entry** file in `<db-root>` and every item in `standalone_skills_referenced` appears under `## Standalone Skills` in `skills.md`.

**Done when** the complete **Match Brief** is drafted with verified `source_entries`, accurate `standalone_skills_referenced`, qualitative **Fit Tier**, requirement matrix, JD-impact-ranked **Open Gaps Audit**, keyword map, and positioning plan.

## Step 4: Confirmation Gate

1. Present the **full Match Brief** in chat (not a truncated summary), followed by:
   - Target **Application** directory: `<db-root>/applications/<application-slug>/`
   - Exact files to write or update in place (`job-description.md` and `match-brief.md`)
   - Explicit confirmation that all **Experience Database** source files remain untouched (and on re-runs, any existing `resume.md` / `resume.pdf` remain untouched).
2. Ask the user to confirm saving, request framing or positioning adjustments, or pause to close high-impact **Open Gaps** via `resume-builder-interview` first.
3. **Wait for explicit user confirmation before writing any file.**
4. If the user shares a newly remembered metric or fact during review, keep the **Experience Database** read-only: note the new detail under **Open Gaps Audit** with a recommendation to log it via `resume-builder-interview` and re-run `resume-builder-match`.

**Done when** the user explicitly approves saving the **Match Brief** (incorporating any requested framing tweaks) or chooses to stop without saving.

## Step 5: Write Confirmed Application Artifacts

After explicit user confirmation:

1. Create `<db-root>/applications/<application-slug>/` if it does not exist.
2. Write `<db-root>/applications/<application-slug>/job-description.md` conforming to [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) and [`references/templates.md`](references/templates.md). On a re-run where the **Job Description** did not change, keep the existing `job-description.md` intact; if the user provided an updated **Job Description**, update it in place and refresh `captured_at`.
3. Write `<db-root>/applications/<application-slug>/match-brief.md` in place with `last_updated` set to today's `YYYY-MM-DD`.
4. Confirm the saved file paths and offer clear next steps:
   - Run `resume-builder-interview` to close high-impact **Open Gaps** (if any) and re-run `resume-builder-match` in place, or
   - Run `resume-builder-build` to draft a **Tailored Resume** from the confirmed **Match Brief**.

**Done when** `job-description.md` and `match-brief.md` exist at `<db-root>/applications/<application-slug>/` with schema-valid frontmatter and verified citations, zero **Experience Database** files were modified, and any pre-existing `resume.md` / `resume.pdf` remain untouched.

## Chat-Only Web AI Fallback

When running without local filesystem access (e.g., web chat), ask the user to paste `profile.md`, `skills.md`, optional `industry-guide.md`, relevant **Experience Entries**, and the **Job Description**. Follow Steps 2–4 with the same guardrails and Confirmation Gate, then output the confirmed `job-description.md` and `match-brief.md` in labeled fenced Markdown code blocks for the user to save under `<db-root>/applications/<application-slug>/`.
