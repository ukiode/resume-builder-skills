---
name: resume-builder-interview
description: >-
  Experience Database setup and guided career interviewer. Use when starting a personal
  experience database, logging work, project, education, leadership, or credential entries
  or standalone skills via guided Q&A, or synchronizing a career skill index for future resumes.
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
4. **Conversational Pacing**: Ask 1–3 focused, adaptive questions per turn, skip anything already answered, and cap follow-up probing at ~2–3 rounds per entry.

## Step 1: Discover Existing Experience Database

Resolve the database strictly relative to the active workspace (stay within workspace-relative paths; never read or default to global home directories):

1. If the user named a custom workspace-relative path, check `<custom-path>/profile.md`.
2. Check `./profile.md` at the workspace root first (supports dedicated private career repositories).
3. Check `./experience-db/profile.md` second (the default workspace-local subdirectory).

Branch on the result:

- **Existing database found**: Read `<db-root>/profile.md` and `<db-root>/skills.md` (if present). Resolve the active **Industry Guide**:
  - If `industry_guide` in `profile.md` is a relative path (e.g., `industry-guide.md` or `../guides/my-guide.md`), read that file relative to `<db-root>`.
  - If `industry_guide` is omitted and `<db-root>/industry-guide.md` exists, read it.
  - If `industry_guide` is `none` (or empty) yet `<db-root>/industry-guide.md` exists on disk, confirm with the user whether to use it.
  Proceed to **Step 3**.
- **No database found**: Proceed to **Step 2**.

**Done when** you either confirm no `profile.md` exists at the checked workspace paths or have loaded the existing `profile.md`, `skills.md`, and active Industry Guide (if any) into context.

## Step 2: First-Run Initialization

Before drafting or writing initial files, read [`references/database-schema.md`](references/database-schema.md) for field definitions and [`references/templates.md`](references/templates.md) for copy-ready templates.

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
3. After confirmation, write the confirmed files following [`references/database-schema.md`](references/database-schema.md) and [`references/templates.md`](references/templates.md):
   - `<db-root>/profile.md`
   - `<db-root>/industry-guide.md` (only when copying or scaffolding)
   - `<db-root>/skills.md`

**Done when** every confirmed initial file is written cleanly to disk in conformance with [`references/database-schema.md`](references/database-schema.md), containing only confirmed, privacy-safe user data.

## Step 3: Choose What to Capture

- Briefly confirm the initialized files (after Step 2) or the loaded database and active Industry Guide (after Step 1).
- Continue directly in the same conversation: ask one focused opening question inviting the user to choose what to record next — a **work** role, **project**, **education**, **leadership/volunteering** experience, **credential** (certification, award, publication, or talk), or **standalone skills** not tied to a single formal entry.
- Branch on the user's choice:
  - **Experience Entry** (`work`, `projects`, `education`, `leadership`, or `credentials`) → proceed to **Step 4**.
  - **Standalone Skills** → proceed to **Step 5**.

**Done when** the user sees the confirmed setup or loaded database state and selects an Experience Entry category or Standalone Skills to capture.

## Step 4: Guided Q&A Experience Capture

Before probing or drafting, read [`references/interview-guide.md`](references/interview-guide.md) for probing lenses, honest scope proxies, and category-specific angles, plus [`references/database-schema.md`](references/database-schema.md) and [`references/templates.md`](references/templates.md) for the Experience Entry schema, slug rules, and Skill Index synchronization rules.

### 4.1 Gather Entry Basics

Confirm the essentials across 1–3 focused questions (skipping anything already stated): category, title, organization, location, dates (`start_date`, `end_date` or `present`), and brief context.

### 4.2 Probe for Rich Evidence

Conduct an adaptive conversation capped at **~2–3 follow-up rounds** (1–3 questions per turn), moving through:

1. **Context & Problem** — setting, goal, and why the work mattered.
2. **Personal Ownership & Actions** — what the user personally decided, built, led, or delivered.
3. **Tools & Skills** — specific tools, methods, frameworks, or domain skills applied.
4. **Measurable Outcomes or Honest Scope Proxies** — confirmed numbers, or concrete scope proxies (team size, cadence, volume, audience reach, qualitative impact) when exact metrics are unknown.

Stop earlier if detail is already rich or the user wants to move on. Record any unanswered questions, unknown dates, or missing metrics under `## Open Gaps` and set `status: needs-followup` (never nudge the user to guess). Draft rich narrative **Contributions & Evidence** blocks rather than compressed one-line resume bullets.

### 4.3 Confirm Draft Summary

Present a concise **Draft Summary** before writing any file:

- Proposed slugged file path (`<db-root>/<category>/<id>.md`) and frontmatter (`id`, `category`, `title`, `organization`, `location`, `start_date`, `end_date`, `skills`, `domains`, `status`).
- Summary of Context, Contributions & Evidence blocks, optional Raw Notes, and Open Gaps.
- Proposed `<db-root>/skills.md` **Proven Skills** sync updates (category grouping, skill name, proficiency/notes, and supporting `<id>`), noting that existing notes and `## Standalone Skills` remain untouched.

Ask the user to confirm or request edits. **Wait for explicit confirmation before writing anything.**

### 4.4 Write Entry & Synchronize Skill Index

After confirmation:

1. Create `<db-root>/<category>/` if it does not yet exist and write `<db-root>/<category>/<id>.md` conforming to [`references/database-schema.md`](references/database-schema.md) and [`references/templates.md`](references/templates.md).
2. Synchronize `<db-root>/skills.md` following the **Synchronization Rules** in [`references/database-schema.md`](references/database-schema.md) (Experience Entries are the single source of truth for proven skills; match case-insensitively, append `<id>`, preserve existing notes and `## Standalone Skills`, and update `last_updated`).
3. Confirm the saved file paths and offer to record another experience or standalone skills, or wrap up.

**Done when** the confirmed Experience Entry is written to `<db-root>/<category>/<id>.md` with schema-valid frontmatter and rich narrative sections, and `<db-root>/skills.md` is synchronized with matching evidence IDs while preserving existing notes and standalone skills.

## Step 5: Standalone Skills Capture

Use this path when the user wants to log skills not tied to a single formal Experience Entry (e.g., self-taught tools, independent study, transferable skills):

1. Ask 1–3 focused questions to gather the skill names, honest proficiency/notes, and brief context (see [`references/interview-guide.md`](references/interview-guide.md)).
2. Present a concise **Draft Summary** of the proposed rows under `## Standalone Skills` in `<db-root>/skills.md` and **wait for explicit user confirmation**.
3. After confirmation, append or update only `## Standalone Skills` and `last_updated` in `<db-root>/skills.md`, leaving `## Proven Skills` untouched.

**Done when** confirmed standalone skills are written under `## Standalone Skills` in `<db-root>/skills.md` with an updated `last_updated` date.

## Chat-Only Web AI Fallback

When running without filesystem access (e.g., web chat), ask the user to paste any existing `profile.md`, `skills.md`, and `industry-guide.md` (or confirm first-run setup), follow Steps 2–5 with the same guardrails and confirmation gate, and output each confirmed Markdown file in a labeled fenced code block for the user to save locally.
