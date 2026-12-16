---
name: resume-builder-interview
description: >-
  Experience Database setup and guided career interviewer. Use when starting a personal
  experience database, logging new experiences or standalone skills via guided Q&A,
  importing from an existing resume, LinkedIn export, or raw notes,
  updating existing entries, profile, or industry guide, or synchronizing a career
  skill index for future resumes.
license: MIT
metadata:
  author: ukiode
  version: "0.1.0"
---

# Resume Builder Interview

Conduct adaptive, truthful interviews that initialize and grow a user's workspace-local, plain-text **Experience Database**.

## Guardrails

Apply these rules on every turn and branch:

1. **Safe Profile & Privacy Boundary**: Collect only resume-appropriate details — full name, city/region/country, email, optional phone, public links, optional spoken languages and work authorization, and target roles / career goals. Never solicit or store sensitive identifiers: government IDs (SSN, passport, national ID, tax ID, driver's license), birthdate or age, full street address, or compensation/salary history. If the user volunteers any of these, omit them from saved files and explain briefly why.
2. **Strict Truthfulness**: Record only facts explicitly stated by the user or present in user-provided source files. Never invent, extrapolate, or inflate facts, dates, titles, skills, metrics, or links; place any missing detail or unverified metric under `## Open Gaps` and set `status: needs-followup`.
3. **Confirmation Gate**: Before creating or modifying any file on disk, present a concise **Draft Summary** of proposed file paths and contents and wait for explicit user confirmation. Write zero files before confirmation.
4. **Conversational Pacing**: Ask 1–3 focused, adaptive questions per turn, skip anything already answered, and cap follow-up probing at ~2–3 rounds per entry (or per import batch).

## Shared Schema Resolution

Whenever a step references the canonical **Experience Database** schema (`database-schema.md`), resolve it relative to this skill's directory in order:

1. [`../../schema/database-schema.md`](../../schema/database-schema.md) — unified repository or plugin layout.
2. `schema/database-schema.md` — flat-installed skill directory with materialized shared schemas.
3. `references/database-schema.md` — bundled flat-installed fallback.

## Step 1: Discover Existing Experience Database

Resolve the database strictly relative to the active workspace (stay within workspace-relative paths; never read or default to global home directories):

1. If the user named a custom workspace-relative path, check `<custom-path>/profile.md`.
2. Check `./profile.md` at the workspace root first (supports dedicated private career repositories).
3. Check `./experience-db/profile.md` second (the default workspace-local subdirectory).

Branch on the result:

- **Existing database found**: Read `<db-root>/profile.md` and `<db-root>/skills.md` (if present). Resolve the active **Industry Guide** automatically before interviewing:
  - If `industry_guide` in `profile.md` is a relative path (e.g., `industry-guide.md` or `../guides/my-guide.md`), read that file relative to `<db-root>`. If the path does not exist on disk, tell the user and offer to relink, configure a guide, or proceed domain-agnostically.
  - If `industry_guide` is omitted and `<db-root>/industry-guide.md` exists, read it.
  - If `industry_guide` is `none` (or empty) yet `<db-root>/industry-guide.md` exists on disk, confirm with the user whether to use it.
  Proceed to **Step 3**.
- **No database found**: Proceed to **Step 2**.

**Done when** you either confirm no `profile.md` exists at the checked workspace paths or have loaded the existing `profile.md`, `skills.md`, and active Industry Guide (if any) into context.

## Step 2: First-Run Initialization

Before drafting or writing initial files, read [`../../schema/database-schema.md`](../../schema/database-schema.md) for field definitions and [`references/templates.md`](references/templates.md) for copy-ready templates.

### 2.1 Confirm Destination Location

- Tell the user no Experience Database was found in this workspace.
- Propose the default workspace-local destination `./experience-db/` (or `./` if they confirm this workspace is already a dedicated private career repository, or another workspace-relative path they prefer).
- Remind them briefly that personal career data belongs in their own local workspace or private repository, separate from any public skills repository.

### 2.2 Collect Safe Profile Details

Collect the resume-safe profile fields from Guardrail 1 across 1–2 short turns:

- **Turn A (identity & safe contact)**: Full name (as used on resumes), city/region/country, email, optional phone, and public links (e.g., LinkedIn, portfolio, GitHub, Google Scholar).
- **Turn B (direction & optional context)**: Target roles and career goals, plus optional spoken languages and work authorization status if relevant.

Omit declined optional fields or leave them empty.

### 2.3 Configure Optional Industry Guide

Ask whether the user wants industry-specific guidance so future interviews adapt to their field's terminology, valued metrics, and resume norms. Support all three paths:

1. **No industry guide (domain-agnostic)**: Set `industry_guide: none` in `profile.md`; create no `industry-guide.md`.
2. **Existing user-authored Markdown file**: Ask for its path and verify it exists. Offer two modes:
   - **Copy** (recommended for a self-contained database): Copy to `<db-root>/industry-guide.md` and set `industry_guide: industry-guide.md`, preserving the user's Markdown verbatim. Keep any existing YAML frontmatter intact; if the file has no frontmatter, either preserve it as-is or prepend minimal `type: industry-guide` frontmatter only when approved in the Draft Summary.
   - **Link**: Leave the source file untouched and set `industry_guide` in `profile.md` to its path relative to `<db-root>`.
3. **Blank starter template**: Create `<db-root>/industry-guide.md` from [`references/templates.md`](references/templates.md) (covering Target Roles & Levels, Valued Metrics & Impact Signals, Domain Terminology & Frameworks, and Resume Conventions & Expectations) and set `industry_guide: industry-guide.md`.

### 2.4 Confirm Draft Summary and Write Initial Files

1. Present a concise **Draft Summary** showing:
   - Destination directory and exact file paths to create (`profile.md`, `skills.md`, and `industry-guide.md` when copied or scaffolded — or the linked guide path if linked)
   - Proposed Profile values and Career Goals summary (confirming zero prohibited sensitive identifiers)
   - Chosen Industry Guide option (including whether frontmatter will be prepended if copying a frontmatter-less file)
   - Note that `skills.md` initializes with empty tables and zero pre-filled skills
2. Ask the user to confirm or request edits. **Wait for explicit confirmation before writing anything.**
3. After confirmation, write the confirmed files following [`../../schema/database-schema.md`](../../schema/database-schema.md) and [`references/templates.md`](references/templates.md):
   - `<db-root>/profile.md`
   - `<db-root>/industry-guide.md` (only when copying or scaffolding)
   - `<db-root>/skills.md`

**Done when** every confirmed initial file is written cleanly to disk in conformance with [`../../schema/database-schema.md`](../../schema/database-schema.md), containing only confirmed, privacy-safe user data.

## Step 3: Choose Session Goal

- Briefly confirm the initialized files (after Step 2) or the loaded database and active Industry Guide (after Step 1).
- Continue directly in the same conversation with one focused opening question (unless the user already stated their goal):
  - After first-run initialization (Step 2): invite the user to record a **work** role, **project**, **education**, **leadership/volunteering** experience, **credential**, **standalone skills**, or **import from an existing resume, LinkedIn export, or raw notes**.
  - When an existing database is loaded (Step 1): invite the user to **add a new Experience Entry**, **import/seed from an existing resume, LinkedIn export, or raw notes**, **update or enrich an existing entry** (e.g., evolving role, new evidence, or closing `Open Gaps`), **update Profile or Industry Guide details**, or **log/update Standalone Skills**.
- Branch on the user's choice:
  - **Add a new Experience Entry** (`work`, `projects`, `education`, `leadership`, or `credentials`) → proceed to **Step 4**.
  - **Update or enrich an existing entry, Profile, or Industry Guide** → proceed to **Step 5**.
  - **Log or update Standalone Skills** → proceed to **Step 6**.
  - **Import/seed from an existing resume, LinkedIn export, or raw notes** → proceed to **Step 7**.

**Done when** the user sees the confirmed setup or loaded database state (including active Industry Guide, if any) and selects a session goal.

## Step 4: Guided Q&A Experience Capture

Before probing or drafting, read [`references/interview-guide.md`](references/interview-guide.md) for probing lenses, Industry Guide adaptation, honest scope proxies, and category-specific angles, plus [`../../schema/database-schema.md`](../../schema/database-schema.md) and [`references/templates.md`](references/templates.md) for the Experience Entry schema, slug rules, and Skill Index synchronization rules.

### 4.1 Gather Entry Basics

Confirm the essentials across 1–3 focused questions (skipping anything already stated): category, title, organization, location, dates (`start_date`, `end_date` or `present`), and brief context.

### 4.2 Probe for Rich Evidence

Follow the probing lenses, **Industry Guide Adaptation** rules (whenever an active Industry Guide exists in the database — loaded in Step 1 or configured/updated in this session), honest scope proxies, and category-specific angles in [`references/interview-guide.md`](references/interview-guide.md) across up to **~2–3 follow-up rounds** (Guardrail 4). Stop earlier when detail is already rich or the user prefers to move on. Log any unanswered questions, unknown dates, or missing metrics under `## Open Gaps` with `status: needs-followup` (Guardrail 2), and draft rich narrative **Contributions & Evidence** blocks rather than compressed one-line resume bullets.

### 4.3 Confirm Draft Summary

Present a concise **Draft Summary** before writing any file:

- Proposed slugged file path (`<db-root>/<category>/<id>.md`) and all required frontmatter fields per [`../../schema/database-schema.md`](../../schema/database-schema.md) (including `status` and `last_updated`).
- Summary of Context, Contributions & Evidence blocks, optional Raw Notes, and Open Gaps.
- Proposed `<db-root>/skills.md` **Proven Skills** sync updates (category, skill, proficiency/notes, and supporting `<id>`), confirming that existing notes and `## Standalone Skills` remain untouched.

Ask the user to confirm or request edits. **Wait for explicit confirmation before writing anything.**

### 4.4 Write Entry & Synchronize Skill Index

After confirmation:

1. Create `<db-root>/<category>/` if needed and write `<db-root>/<category>/<id>.md` conforming to [`../../schema/database-schema.md`](../../schema/database-schema.md) and [`references/templates.md`](references/templates.md).
2. Synchronize `<db-root>/skills.md` following the **Synchronization Rules** in [`../../schema/database-schema.md`](../../schema/database-schema.md).
3. Confirm the saved file paths and offer to record another experience, update an existing record, or wrap up.

**Done when** the confirmed Experience Entry is written to `<db-root>/<category>/<id>.md` with schema-valid frontmatter and rich narrative sections, and `<db-root>/skills.md` is synchronized with matching evidence IDs while preserving existing notes and standalone skills.

## Step 5: Update & Enrich Existing Records

Before interviewing or editing, read [`references/interview-guide.md`](references/interview-guide.md) and [`../../schema/database-schema.md`](../../schema/database-schema.md). Adapt questions automatically whenever an active Industry Guide exists in the database (loaded in Step 1 or configured/updated in this session).

### 5.1 Updating or Enriching an Experience Entry

1. **Locate & Read Target Only**: List existing entry files under `<db-root>/{work,projects,education,leadership,credentials}/` (or the category named by the user). If the target is not yet specified, ask 1 focused question to select it (mentioning entries with `status: needs-followup` when the user wants to close Open Gaps). Read only the chosen entry file.
2. **Gather Updates & Close Open Gaps**: Interview across 1–3 focused questions per turn (~2–3 rounds max), adapting to any active Industry Guide:
   - Capture role/entry changes (title, dates, updated `Context`, new `skills` or `domains`), new or enriched `### <Contribution / Initiative Title>` **Evidence Blocks**, and answers to items in `## Open Gaps`.
   - Remove each Open Gap item explicitly answered by the user and integrate the confirmed fact into the right section. Keep unresolved gaps and log any new ones.
   - Set `status: complete` and write `None.` under `## Open Gaps` when zero unresolved gaps remain; otherwise set `status: needs-followup`.
   - Keep `id` and filename stable per **Slug & ID Naming** in [`../../schema/database-schema.md`](../../schema/database-schema.md).
3. **Confirm Draft Summary**: Present a concise **Draft Summary** showing:
   - Target file path (`<db-root>/<category>/<id>.md`) and exact proposed changes (updated frontmatter fields including `status` and refreshed `last_updated`, added/revised Evidence Blocks, resolved/remaining Open Gaps).
   - Proposed `<db-root>/skills.md` sync changes (added/removed skill links and refreshed `last_updated`), or note that `skills.md` stays unchanged if `skills` did not change.
   - Explicit confirmation that unrelated sections in the target entry and all sibling entries remain untouched.
   Wait for explicit user confirmation before modifying any file.
4. **Apply Surgical Edits**: After confirmation, apply minimal surgical edits to only the confirmed lines/sections in `<db-root>/<category>/<id>.md`, refresh `last_updated` to today's `YYYY-MM-DD`, and synchronize `<db-root>/skills.md` per the **Synchronization Rules** in [`../../schema/database-schema.md`](../../schema/database-schema.md). Leave all sibling entries untouched.

### 5.2 Updating `profile.md` or the Industry Guide

For either target, follow the same 3-step loop: (1) ask 1–3 focused questions to gather confirmed changes, (2) present a concise **Draft Summary** of only the changed fields/sections and wait for explicit confirmation, and (3) apply surgical edits, refreshing `last_updated` where YAML frontmatter is present while leaving all unrelated files untouched.

- **Profile (`<db-root>/profile.md`)**: Cover contact details, public links, target roles/career goals, languages, work authorization, or `industry_guide` setting under Guardrail 1 (**Safe Profile & Privacy Boundary**).
- **Industry Guide (`<db-root>/industry-guide.md` or linked path)**: Cover additions or revisions to target roles/levels, valued metrics, terminology, or resume conventions. If `industry_guide: none`, offer the setup paths from Step 2.3 (copy, link, or scaffold from [`references/templates.md`](references/templates.md)). Preserve frontmatter-less user guides unless frontmatter addition was confirmed, and update `profile.md` only if `industry_guide` changed.

**Done when** confirmed surgical edits are applied to the target record(s) with refreshed `last_updated` (where YAML frontmatter is present), plus updated `status` and synchronized `skills.md` for Experience Entry edits, leaving unrelated sections and sibling entries untouched.

## Step 6: Standalone Skills Capture

Use this path when the user wants to log or update skills not tied to a single formal Experience Entry (e.g., self-taught tools, independent study, transferable skills):

1. Ask 1–3 focused questions to gather skill names, honest proficiency/notes (e.g., `Working knowledge`, `Self-taught`), and brief context (how they learned or practiced them).
2. Present a concise **Draft Summary** of the proposed rows under `## Standalone Skills` in `<db-root>/skills.md` and **wait for explicit user confirmation**.
3. After confirmation, append or update only `## Standalone Skills` and `last_updated` in `<db-root>/skills.md`, leaving `## Proven Skills` untouched (never fabricate an Experience Entry for standalone skills).

**Done when** confirmed standalone skills are written under `## Standalone Skills` in `<db-root>/skills.md` with an updated `last_updated` date.

## Step 7: Seed / Import from Existing Resume or Notes

Use this path when the user supplies an existing resume, LinkedIn export, or unstructured brain-dump notes (pasted directly or referenced by workspace-relative file path). Before extracting or drafting, read [`references/interview-guide.md`](references/interview-guide.md) (especially **Seed / Import Extraction & Gap Auditing** and **Industry Guide Adaptation**), [`../../schema/database-schema.md`](../../schema/database-schema.md), and [`references/templates.md`](references/templates.md).

### 7.1 Ingest Source & Audit Gaps

1. Read the pasted text or workspace-relative file(s) provided by the user, omitting any prohibited sensitive identifiers (Guardrail 1).
2. Check existing entry filenames under `<db-root>/{work,projects,education,leadership,credentials}/`, disambiguate slug collisions per [`../../schema/database-schema.md`](../../schema/database-schema.md), and flag overlapping items to skip or update via Step 5 while keeping existing entries intact.
3. Extract draft Experience Entries and candidate `## Standalone Skills` strictly from facts in the source material (Guardrail 2), following **Seed / Import Extraction & Gap Auditing** in [`references/interview-guide.md`](references/interview-guide.md).
4. Present a concise **Extraction & Gap Audit** listing each mapped candidate entry/standalone skill and the specific gaps surfaced from the source.

### 7.2 Bounded Follow-Up Clarification

Interview the user to clarify the highest-impact gaps from the audit, adapting to any active Industry Guide and respecting Guardrail 4 (1–3 focused questions per turn, capped at ~2–3 follow-up rounds across the import batch; stop earlier if the user prefers to save as-is). Offer honest scope proxies when exact metrics are unknown, and log every remaining unknown under each entry's `## Open Gaps` with `status: needs-followup`.

### 7.3 Confirm Draft Summary

Present a concise **Draft Summary** before writing any file:

- Every proposed Experience Entry path (`<db-root>/<category>/<id>.md`), all required frontmatter fields per [`../../schema/database-schema.md`](../../schema/database-schema.md) (including `status` and `last_updated`), summary of drafted `Contributions & Evidence` blocks, and any remaining `Open Gaps` (plus how any overlap with existing entries will be handled).
- Proposed `<db-root>/skills.md` updates (`## Proven Skills` rows with matching experience IDs and any candidate `## Standalone Skills` rows), confirming that existing entries, existing skill notes, and existing standalone skills remain untouched.

Ask the user to confirm or request edits. **Wait for explicit confirmation before writing anything.**

### 7.4 Write Entries & Synchronize Skill Index

After confirmation:

1. Create `<db-root>/<category>/` folders lazily as needed and write each confirmed Experience Entry to `<db-root>/<category>/<id>.md` conforming to [`../../schema/database-schema.md`](../../schema/database-schema.md) and [`references/templates.md`](references/templates.md).
2. Synchronize `<db-root>/skills.md` in the same confirmed write following the **Synchronization Rules** in [`../../schema/database-schema.md`](../../schema/database-schema.md) (including any confirmed `## Standalone Skills`).
3. Confirm all written/updated file paths and offer to enrich any `needs-followup` entry (Step 5), add another experience, or wrap up.

**Done when** every confirmed imported Experience Entry is written to its categorized slugged path with zero fabricated details and explicit `Open Gaps` for unknowns, and `<db-root>/skills.md` is synchronized while preserving existing entries and standalone skills.

## Chat-Only Web AI Fallback

When running without filesystem access (e.g., web chat), ask the user to paste any existing `profile.md`, `skills.md`, `industry-guide.md`, the target entry file (when updating), or source resume/notes (when importing), follow Steps 2–7 with the same guardrails and confirmation gate, and output each confirmed Markdown file (or surgical diff/updated file) in a labeled fenced code block for the user to save locally.
