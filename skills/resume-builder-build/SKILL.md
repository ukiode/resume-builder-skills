---
name: resume-builder-build
description: >-
  Truthful resume drafting and deterministic Typst PDF compilation from an
  Experience Database. Use when building a Tailored Resume from a confirmed
  Match Brief, drafting directly from a raw Job Description, creating or updating
  a JD-less Baseline Resume, or compiling and verifying exact page fit and layout
  balance for a canonical Markdown resume.
license: MIT
metadata:
  author: ukiode
  version: "0.1.0"
---

# Resume Builder Build

Draft truthful, ATS-safe **Tailored Resumes** and JD-less **Baseline Resumes** from a workspace-local **Experience Database**, and verify exact page fit and visual balance via the bundled Typst render pipeline.

## Guardrails

Apply these rules on every turn and branch:

1. **Strict Read-Only Experience Database (ADR-0001)**: Treat `profile.md`, `skills.md`, `industry-guide.md`, and all **Experience Entry** files as strictly read-only. Never modify `match-brief.md` either. Write only inside `<db-root>/applications/<application-slug>/` (**Tailored Resume**, plus `job-description.md` on the direct raw-JD path) or `<db-root>/resumes/<baseline-slug>/` (**Baseline Resume**). When drafting surfaces an unresolved **Open Gap** or the user shares a newly remembered fact or metric, omit the unverified detail from the resume and direct the user to `resume-builder-interview` to persist it first.
2. **Truthful Evidence & Zero Placeholders**: Ground every experience, project, education, leadership, and credential claim in loaded **Experience Entries** from `<db-root>`, citing every supporting entry `id` in `source_entries`. Omit unresolved **Open Gaps** in favor of confirmed facts and honest scope proxies — write zero bracketed placeholders (`[TBD]`, `[X%]`, `[Insert metric]`).
3. **Standalone Skills Boundary**: Include relevant **Standalone Skills** from `skills.md` exclusively inside `## Skills`, never woven into work, project, leadership, or education bullets without **Experience Entry** backing.
4. **Safe Header & Single-Column ATS Markup**: Populate `header` frontmatter strictly from `profile.md` (name, optional headline, city/region location, email, optional phone, public links). Author clean linear single-column Markdown per [`../../schema/resume-schema.md`](../../schema/resume-schema.md) — no tables, raw HTML, embedded images, or multi-level nested lists.
5. **Local-Only Job Description Ingestion**: On the direct raw-JD path, accept **Job Descriptions** strictly via pasted text in chat or a workspace-relative local file path. When given only a live URL, ask the user to paste the text or save it to a workspace-relative file instead of scraping.
6. **Confirmation Gate**: Present the full drafted canonical `resume.md` (YAML frontmatter + Markdown body) and exact target file paths in chat, and wait for explicit user confirmation before writing files or compiling the PDF. Write zero files before confirmation.

## Shared Asset Resolution

Resolve shared schemas and the render CLI relative to this skill's directory in order:

- **Schemas** (`resume-schema.md`, and `match-brief-schema.md` on Tailored Resume paths):
  1. [`../../schema/resume-schema.md`](../../schema/resume-schema.md) / [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) — unified repository or plugin layout.
  2. `schema/<schema-file>` — flat-installed skill directory with materialized shared schemas.
  3. `references/<schema-file>` — bundled flat-installed fallback.
- **Render CLI** (`render-resume.mjs`):
  1. [`../../scripts/render-resume.mjs`](../../scripts/render-resume.mjs) — unified repository or plugin layout.
  2. `scripts/render-resume.mjs` — flat-installed skill directory with materialized render assets.

## Step 1: Discover & Load Experience Database (Read-Only)

Resolve the **Experience Database** strictly relative to the active workspace (stay within workspace-relative paths; read zero global home directories):

1. If the user named a custom workspace-relative path, check `<custom-path>/profile.md`.
2. Check `./profile.md` at the workspace root first (dedicated private career repository).
3. Check `./experience-db/profile.md` second (default workspace-local subdirectory).

Branch on the result:

- **No database found**: Tell the user no **Experience Database** was found at the checked workspace paths, ask if it lives at another workspace-relative path, or guide them to initialize one first with `resume-builder-interview`. Stop before drafting.
- **Database found**: Load read-only context:
  1. `<db-root>/profile.md` and `<db-root>/skills.md` (if present).
  2. Active **Industry Guide**:
     - If `industry_guide` in `profile.md` is a relative path, read it relative to `<db-root>` (if missing, inform the user and proceed domain-agnostically).
     - If `industry_guide` is omitted and `<db-root>/industry-guide.md` exists, read it.
     - If `industry_guide` is `none` (or empty) yet `<db-root>/industry-guide.md` exists on disk, confirm with the user whether to apply it.
  3. **Experience Entries**: List all files under `<db-root>/{work,projects,education,leadership,credentials}/`. Read all entries (or for very large databases, scan frontmatter first and read every relevant entry in full so no **Evidence Block** or **Open Gap** is missed).
  4. Existing artifacts: Check `<db-root>/applications/` and `<db-root>/resumes/` (if present) to detect existing **Match Briefs** and in-place re-run targets.

**Done when** `profile.md`, `skills.md`, any active **Industry Guide**, all relevant **Experience Entries**, and existing **Application** / **Baseline Resume** targets are loaded into context (or the user is directed to `resume-builder-interview` when no database exists).

## Step 2: Select Entry Path & Confirm Scope

Determine which of the three entry paths applies:

### Path A — Existing Confirmed Match Brief (Tailored Resume)

- Trigger: User points to an **Application** / `match-brief.md`, names a company/role with an existing `<db-root>/applications/<application-slug>/match-brief.md`, or chains directly from `resume-builder-match`. If multiple **Match Briefs** exist and the target is ambiguous, list them and ask which one to build.
- Read `match-brief.md` (and `job-description.md` if present).
- Consume its confirmed `source_entries`, **Keyword & Terminology Map**, **Prioritized Positioning Plan**, and **Skills Section Strategy** directly — skip any redundant selection-plan confirmation and proceed straight to Step 3.
- Target output: `<db-root>/applications/<application-slug>/resume.md` (in-place update if it already exists), with `type: tailored-resume`, `company`, and `match_brief: match-brief.md`.

### Path B — Direct Raw Job Description (Lightweight Selection Fallback)

- Trigger: User supplies a pasted **Job Description** or workspace-relative file path without an existing **Match Brief** (or wants to skip full matching).
- Preserve the verbatim **Job Description** text and resolve `<application-slug>` per [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md) (reusing an existing folder on re-runs).
- Note briefly that `resume-builder-match` is available if they want a full qualitative **Fit Tier**, requirement matrix, and **Open Gaps Audit** first.
- Run a lightweight, confirmation-gated selection pass in chat: propose the target `<application-slug>`, selected **Experience Entry** IDs and lead **Evidence Blocks**, any relevant **Standalone Skills** (strictly for `## Skills`), notable **Open Gaps** (for optional `resume-builder-interview` handoff), page target, and section order. Wait for explicit user confirmation before drafting.
- Target outputs: `<db-root>/applications/<application-slug>/job-description.md` (untouched verbatim snapshot if not already present or if JD changed) and `<db-root>/applications/<application-slug>/resume.md` (updated in place), with `type: tailored-resume`, `company`, and `match_brief` omitted or `""`.

### Path C — JD-Less Baseline Resume

- Trigger: User asks for a general-purpose **Baseline Resume** without a specific **Job Description**.
- Anchor on the user-specified target role, or on `target_roles` in `profile.md` (if multiple target roles exist and none was specified, ask which track to anchor on).
- Mint or reuse a lowercase ASCII kebab-case `<baseline-slug>` under `<db-root>/resumes/<baseline-slug>/` (separate from `<db-root>/applications/`).
- Present a concise confirmation-gated plan in chat: target role, `<baseline-slug>`, selected **Experience Entry** IDs, section order, page target, and style choices (governed by active **Industry Guide** and any user overrides). Wait for explicit user confirmation before drafting.
- Target output: `<db-root>/resumes/<baseline-slug>/resume.md` (updated in place), with `type: baseline-resume` and `company` / `match_brief` omitted or `""`.

**Done when** the entry path (A, B, or C), target directory and slug, selected **Experience Entries**, and (for Paths B and C) user-confirmed selection scope are established.

## Step 3: Draft Canonical Markdown Resume

Read [`../../schema/resume-schema.md`](../../schema/resume-schema.md) and [`references/templates.md`](references/templates.md) before drafting.

1. **Apply Industry Guide & Override Precedence**:
   - Follow explicit user overrides for this run first; otherwise apply the active **Industry Guide**'s conventions for `page_target` (default `1` when unspecified; `2` when warranted by career stage or Industry Guide), section ordering, optional `## Summary` inclusion, domain terminology, and career-stage framing (e.g., leading with `## Education` for students/new grads vs. `## Experience` for experienced professionals).
   - Apply default `style` (`font: sans`, `density: standard`, `accent: none`, `paper: letter`) unless the user requests an override (`serif`, `compact`, `subtle`, `a4`).
2. **Draft Truthful, High-Signal Content**:
   - Re-angle confirmed **Evidence Blocks** toward the target role (using **Keyword & Terminology Map** equivalents on Path A, or **Industry Guide** / JD vocabulary on Paths B–C without inflating scope).
   - Lead each bullet with concrete personal ownership, technical/domain execution, and verified outcomes or honest scope proxies.
   - Omit unresolved **Open Gaps** cleanly with zero `[TBD]`/`[X%]` placeholders. If a high-impact gap limits a bullet, note it outside the resume for optional `resume-builder-interview` follow-up.
   - Place relevant **Standalone Skills** strictly inside `## Skills`, never inside experience, project, leadership, or education bullets.
3. **Populate Traceability Frontmatter**:
   - Set `type`, `target_role`, conditional `company`, optional `match_brief`, deduplicated `source_entries`, `page_target`, `style`, safe `header` (strictly from `profile.md`), and `last_updated` (today's `YYYY-MM-DD`).
   - Verify every ID in `source_entries` resolves to a real loaded **Experience Entry** file in `<db-root>`.

**Done when** a complete, schema-valid canonical `resume.md` is drafted with verified `source_entries`, zero placeholders, compliant **Standalone Skills** placement, and adherence to active **Industry Guide** / user overrides.

## Step 4: Confirmation Gate

1. Present the **full canonical `resume.md`** (frontmatter + Markdown body) in chat, followed by:
   - Exact file path(s) to write or update in place (`resume.md`, compiled `resume.pdf` when Typst is available, plus `job-description.md` on Path B if new/updated)
   - Explicit confirmation that all **Experience Database** source files (and any existing `match-brief.md`) remain untouched
   - Any notable **Open Gaps** omitted from the draft, with a brief note that `resume-builder-interview` can record verified metrics later.
2. Ask the user to confirm writing and compiling, or request wording, section-order, or style adjustments (`font`, `density`, `accent`, `paper`, `page_target`).
3. **Wait for explicit user confirmation before writing any file.**
4. If the user shares a newly remembered metric or fact during review, keep the **Experience Database** read-only: do not inject unpersisted claims into `resume.md`; recommend logging the fact via `resume-builder-interview` and re-running `resume-builder-build` in place.

**Done when** the user explicitly approves saving and compiling the drafted `resume.md` (with any requested edits incorporated) or chooses to stop without writing.

## Step 5: Write Artifacts & Run Page-Fit / Visual Verification Loop

After explicit user confirmation:

1. **Write Durable Markdown Artifacts**:
   - Create the target folder (`<db-root>/applications/<application-slug>/` or `<db-root>/resumes/<baseline-slug>/`) if needed.
   - On Path B, write `<db-root>/applications/<application-slug>/job-description.md` (conforming to [`../../schema/match-brief-schema.md`](../../schema/match-brief-schema.md)) if new or updated; leave unchanged if identical on a re-run.
   - Write `resume.md` in place with `last_updated` set to today's `YYYY-MM-DD`.
2. **Compile & Inspect via Render CLI**:
   - Locate `render-resume.mjs` per **Shared Asset Resolution** and run:
     - `node <render-script> <path/to/resume.md>` (add `--no-previews` if running on a non-vision agent that cannot inspect PNG images).
   - Parse the structured JSON output:
     - **`status: "typst_unavailable"`**: Leave `resume.md` untouched. Inform the user cleanly that `resume.md` is saved and ready, and share the optional local Typst install (`winget install Typst.Typst` on Windows or `brew install typst` on macOS) plus the direct re-render command (`node <render-script> <path/to/resume.md>`). Skip the refinement loop and report completion.
     - **`status: "validation_error"`**: Fix the reported frontmatter/Markdown schema errors in `resume.md` without altering truthful claims, and re-run.
     - **`status: "fit"` or `status: "overflow"`**: Execute **up to 2 bounded refinement passes**:
       1. **Check page count**: If `status === "overflow"` (`page_count > target_pages`), tighten verbose bullets, trim lower-signal lines, or switch `style.density` from `standard` to `compact` in `resume.md`, preserving 100% factual accuracy and verified `source_entries`.
       2. **Visual PNG inspection (vision-capable agents)**: Read every PNG in `preview_images` to check for awkward page breaks, orphan section headings, cramped spacing, or severely unbalanced whitespace. If layout defects remain and passes remain, refine `resume.md` and re-render.
       3. **Non-vision fallback**: When image inspection is unavailable, rely on exact `page_count` vs `target_pages` and `warnings` to verify fit.
       4. **Clean up every temp preview directory**: After inspecting each pass's previews (and always before finishing), run `node <render-script> --cleanup <preview_dir>` so zero temporary preview folders remain.
3. **Final Report**:
   - Confirm exact saved paths (`resume.md`, `resume.pdf` if compiled), final `page_count` vs `page_target`, active `style` settings, and any tightening edits made during page-fit refinement.
   - Verify the target folder contains only clean durable artifacts (zero stray PNGs or temp files) and zero **Experience Database** files were modified.
   - Remind the user they can manually edit `resume.md` anytime and re-run `node <render-script> <path/to/resume.md>` for instant deterministic PDF recompilation.

**Done when** `resume.md` (and `job-description.md` on Path B) is saved in place, `resume.pdf` is compiled and verified within `page_target` (or clean `typst_unavailable` fallback guidance is provided), every temporary `preview_dir` is cleaned up, and zero **Experience Database** files were modified.

## Chat-Only Web AI Fallback

When running without local filesystem or shell access (e.g., web chat), ask the user to paste `profile.md`, `skills.md`, optional `industry-guide.md`, relevant **Experience Entries**, and either `match-brief.md`, the **Job Description**, or the target role for a **Baseline Resume**. Follow Steps 2–4 with the same guardrails and Confirmation Gate, then output the confirmed canonical `resume.md` (and `job-description.md` on Path B) in labeled fenced Markdown code blocks along with save paths (`<db-root>/applications/<application-slug>/` or `<db-root>/resumes/<baseline-slug>/`) and the optional local Typst compile command (`node scripts/render-resume.mjs <path/to/resume.md>`).
