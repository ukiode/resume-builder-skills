---
name: resume-builder-interview
description: >-
  Initialize and build a plain-text personal Experience Database through adaptive career interviews.
  Use when starting an experience database, setting up a career profile or industry guide, logging
  or updating work, project, education, leadership, or credential experiences, or importing an
  existing resume or career notes.
license: MIT
metadata:
  author: ukiode
  version: "0.1.0"
---

# Resume Builder Interview

Conduct adaptive, truthful interviews that initialize and grow a user's workspace-local, plain-text **Experience Database**.

## Guardrails

Apply these rules on every turn and branch:

1. **Safe Profile & Privacy Boundary**: Collect only resume-appropriate details (name, city/region/country, email, optional phone, public links, optional languages and work authorization, target roles and career goals). Never solicit or store sensitive identifiers — specifically government IDs (SSN, passport, national ID, driver's license), birthdate or age, full street address, or compensation/salary history. If the user volunteers any of these, omit them from saved files and explain briefly why.
2. **Strict Truthfulness**: Write only facts explicitly stated by the user or present in user-provided source files. Never invent, extrapolate, or inflate dates, titles, skills, metrics, or links.
3. **Confirmation Gate**: Before creating or modifying any file on disk, present a concise **Draft Summary** of proposed file paths and contents and wait for explicit user confirmation. Write zero files before confirmation.
4. **Conversational Pacing**: Ask 1–3 focused, adaptive questions per turn. Skip anything the user already answered.

## Step 1: Discover Existing Experience Database

Resolve the database strictly relative to the active workspace (never read or default to global home directories):

1. If the user named a custom workspace-relative path, check `<custom-path>/profile.md`.
2. Check `./profile.md` at the workspace root first (supports dedicated private career repositories).
3. Check `./experience-db/profile.md` second (the default workspace-local subdirectory).

**Done when** you either locate an existing `profile.md` or confirm none exists.

- **Existing database found**: Read `<db-root>/profile.md`, `<db-root>/skills.md` (if present), and the active **Industry Guide** (resolved from `industry_guide` in `profile.md` when set, or `<db-root>/industry-guide.md` if present). Proceed to **Step 3**.
- **No database found**: Proceed to **Step 2**.

## Step 2: First-Run Initialization

Before drafting or writing initial files, read [`references/database-schema.md`](references/database-schema.md) for field definitions and [`references/templates.md`](references/templates.md) for exact starter templates.

Guide the user through initialization in short conversational turns (1–3 questions per turn):

### 2.1 Confirm Destination Location

- Tell the user no Experience Database was found in this workspace.
- Propose the default workspace-local destination `./experience-db/` (or `./` if they confirm this workspace is already a dedicated private career repository, or another workspace-relative path they prefer).
- Remind them briefly that personal career data belongs in their own local workspace or private repository, separate from any public skills repository.

### 2.2 Collect Safe Profile Details

Gather only resume-safe fields across 1–2 short turns:

- **Identity & safe contact**: Full name (as used on resumes), location (city/region/country only), email, optional phone, and public links (e.g., LinkedIn, portfolio, GitHub, Google Scholar).
- **Direction & optional context**: Target roles and career goals, plus optional spoken languages and work authorization status if relevant to their search.

Leave any declined optional fields blank or omitted rather than inserting placeholders.

### 2.3 Configure Optional Industry Guide

Ask whether the user wants industry-specific guidance so future interviews reflect their field's terminology, valued metrics, and resume norms. Support all three paths:

1. **No industry guide (stay domain-agnostic)**: Set `industry_guide: none` in `profile.md` and do not create `industry-guide.md`.
2. **Use an existing user-authored Markdown file**: Ask for the file path and verify it exists. Ask whether they prefer to:
   - **Copy** it into `<db-root>/industry-guide.md` (recommended for a self-contained database) and set `industry_guide: industry-guide.md`, preserving their prose verbatim (if it lacks YAML frontmatter, note whether minimal `type: industry-guide` frontmatter will be prepended).
   - **Link** to it in place by setting `industry_guide` in `profile.md` to its relative path from `<db-root>` without duplicating the file.
3. **Scaffold a blank starter template**: Create `<db-root>/industry-guide.md` from [`references/templates.md`](references/templates.md) (covering Target Roles & Levels, Valued Metrics & Impact Signals, Domain Terminology & Frameworks, and Resume Conventions & Expectations) and set `industry_guide: industry-guide.md`.

### 2.4 Confirm Draft Summary and Write Initial Files

1. Present a concise **Draft Summary** showing:
   - Destination directory and exact file paths to create (`profile.md`, `skills.md`, and `industry-guide.md` when copied or scaffolded — or the linked guide path if linked)
   - Proposed Profile fields and Career Goals summary (verifying zero prohibited sensitive identifiers)
   - Chosen Industry Guide option
   - Confirmation that `skills.md` starts clean with no fabricated skills
2. Ask the user to confirm or request changes. **Wait for explicit confirmation before writing anything.**
3. After confirmation, write the initial files using [`references/templates.md`](references/templates.md):
   - `<db-root>/profile.md`
   - `<db-root>/industry-guide.md` (only if copied or scaffolded)
   - `<db-root>/skills.md`

**Done when** every confirmed initial file is written with valid YAML frontmatter and contains only confirmed, privacy-safe user data.

## Step 3: Transition to Experience Interviewing

- Briefly confirm the initialized files (or the loaded database and active Industry Guide for returning users).
- Hand off directly into capturing career experiences without asking the user to invoke another skill: ask one focused opening question inviting them to pick what to log first — a **work** role, **project**, **education**, **leadership/volunteering** experience, or **credential** (certification, award, publication, or talk) — or to share an existing resume or notes.

## Chat-Only Web AI Fallback

When running without filesystem access (e.g., web chat), ask the user to paste an existing `profile.md` (and `industry-guide.md` if any) or confirm first-run setup, follow Steps 2–3 with the same guardrails and confirmation gate, and output each confirmed Markdown file in a labeled fenced code block for the user to save locally.
