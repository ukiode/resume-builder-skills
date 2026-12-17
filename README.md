# resume-builder-skills

A cross-agent [`agentskills.io`](https://agentskills.io) playbook for building a structured, truthful personal **Experience Database**, matching it against **Job Descriptions**, and generating single-source Markdown + Typst PDF resumes.

## Why an Experience Database?

Asking an AI to write a resume from thin, half-remembered bullets produces generic phrasing and invented metrics. This suite separates your career truth from any single resume:

1. **Interview & Capture ([`resume-builder-interview`](skills/resume-builder-interview/SKILL.md))** — Build and maintain a plain-text, Git-friendly **Experience Database** of rich evidence blocks and verified skills.
2. **Match & Plan ([`resume-builder-match`](skills/resume-builder-match/SKILL.md))** — Evaluate a target **Job Description** against your database to produce a qualitative **Fit Tier**, Requirement Matrix, **Open Gaps** audit, and positioning plan.
3. **Build & Render ([`resume-builder-build`](skills/resume-builder-build/SKILL.md))** — Draft a canonical, ATS-safe **Tailored Resume** or **Baseline Resume** (`resume.md`) with `source_entries` traceability, and optionally compile it into a 1-page or 2-page PDF via Typst.

## Architecture: Public Playbook vs. Private Data

Keep this public playbook repository strictly separate from your personal career data:

| Location | Visibility | What lives here |
| --- | --- | --- |
| **`resume-builder-skills`** (this repo) | Public | Reusable skills (`skills/`), shared schemas (`schema/`), Typst template & renderer (`templates/`, `scripts/`), cross-OS installers (`install.sh`, `install.ps1`), plugin manifests (`plugin.json`, `.claude-plugin/plugin.json`), and strictly fictional sample data (`examples/experience-db/`). **Never commit real personal career history here.** |
| **Your Experience Database** (a separate local folder or private Git repo) | Private | Your real `profile.md`, optional `industry-guide.md`, `skills.md`, categorized experience entries (`work/`, `projects/`, `education/`, `leadership/`, `credentials/`), plus co-located `applications/` and `resumes/` artifacts. |

### Workspace-Local Layout & Discovery

All three skills resolve your **Experience Database** strictly relative to your active workspace (never hardcoded global paths), checking `./profile.md` first (for a dedicated private career repository) and `./experience-db/profile.md` second (the default workspace-local subdirectory):

```text
<db-root>/
├── profile.md                 # Safe contact info, public links, target roles, career goals
├── industry-guide.md          # Optional user-owned guide (or linked via profile.md)
├── skills.md                  # Consolidated Skill Index (Proven Skills + Standalone Skills)
├── work/                      # Work experience entries (created lazily on first entry)
├── projects/                  # Project entries
├── education/                 # Education entries
├── leadership/                # Leadership & volunteering entries
├── credentials/               # Certifications, awards, publications, talks
├── applications/              # Per-opportunity Application folders (v2)
│   └── <application-slug>/
│       ├── job-description.md # Verbatim Job Description snapshot
│       ├── match-brief.md     # Structured Match Brief & positioning plan
│       ├── resume.md          # Canonical Tailored Resume Markdown
│       └── resume.pdf         # Compiled Tailored Resume PDF (when Typst is installed)
└── resumes/                   # Role-track Baseline Resumes (v2)
    └── <baseline-slug>/
        ├── resume.md          # Canonical Baseline Resume Markdown
        └── resume.pdf         # Compiled Baseline Resume PDF (when Typst is installed)
```

### Built-In Guardrails

Every session across the suite enforces four non-negotiable rules:

1. **Safe Profile & Privacy Boundary**: Stores only resume-appropriate details (name, city/region/country, email, optional phone, public links, optional languages/work authorization, target roles). Never asks for or stores government IDs (SSN, passport, national/tax ID, driver's license), birthdate/age, full street address, or salary/compensation history.
2. **Strict Truthfulness**: Records and cites only facts explicitly present in your **Experience Database** or confirmed by you. Missing metrics or dates stay under `## Open Gaps` with `status: needs-followup` — never fabricated, and **Standalone Skills** from `skills.md` are never woven into experience bullets.
3. **Confirmation Gate**: Presents a concise **Draft Summary** (or **Draft Plan**) of every proposed file creation or edit and waits for your explicit confirmation before writing anything to disk.
4. **Single-Writer Boundary**: Only `resume-builder-interview` modifies `profile.md`, `skills.md`, `industry-guide.md`, and category entry files. `resume-builder-match` writes only under `applications/<slug>/`, and `resume-builder-build` writes only `resume.md` / `resume.pdf` inside `applications/<slug>/` or `resumes/<slug>/`.

## Installation

First, clone this repository locally:

```bash
git clone https://github.com/ukiode/resume-builder-skills.git
cd resume-builder-skills
```

### Option A: Native Plugins (Antigravity & Claude Code)

This repository ships native plugin manifests at the suite root so Antigravity and Claude Code can load all three skills, shared schemas, and rendering assets as a single unit:

- **Antigravity**: [`plugin.json`](plugin.json) — install via the cross-OS installer below (`--agent antigravity` / `-Agent antigravity`), which deploys the unified plugin bundle to `~/.gemini/config/plugins/resume-builder/` (or `.gemini/plugins/resume-builder/` for workspace scope).
- **Claude Code**: [`.claude-plugin/plugin.json`](.claude-plugin/plugin.json) — load the cloned repository directly as a local Claude Code plugin directory, or install the flat skills via `--agent claude` / `-Agent claude`.

### Option B: Cross-OS Suite Installers (All 5 Agents)

Use [`install.sh`](install.sh) (macOS / Linux) or [`install.ps1`](install.ps1) (Windows PowerShell) to install the entire suite (`resume-builder-interview`, `resume-builder-match`, `resume-builder-build`, plus materialized `schema/`, `scripts/`, and `templates/` assets) without symlinks.

#### macOS & Linux (`install.sh`)

```bash
# Install for all five supported agents (global scope)
./install.sh --agent all

# Install for a single agent (antigravity, claude, cursor, codex, gemini)
./install.sh --agent cursor

# Install into a specific project workspace instead of global user config
./install.sh --agent claude --scope workspace --workspace /path/to/your-experience-db

# Install Antigravity as flat skill directories instead of a plugin bundle
./install.sh --agent antigravity --flat
```

#### Windows PowerShell (`install.ps1`)

```powershell
# Install for all five supported agents (global scope)
.\install.ps1 -Agent all

# Install for a single agent (antigravity, claude, cursor, codex, gemini)
.\install.ps1 -Agent antigravity

# Install into a specific project workspace instead of global user config
.\install.ps1 -Agent claude -Scope workspace -Workspace C:\path\to\your-experience-db

# Install Antigravity as flat skill directories instead of a plugin bundle
.\install.ps1 -Agent antigravity -Flat
```

#### Install Destinations by Agent

| Agent | Global Path | Workspace / Project Path |
| --- | --- | --- |
| **Antigravity** (plugin default) | `~/.gemini/config/plugins/resume-builder/` | `.gemini/plugins/resume-builder/` |
| **Antigravity** (`--flat` / `-Flat`) | `~/.gemini/config/skills/resume-builder-*` | `.agents/skills/resume-builder-*` |
| **Claude Code** | `~/.claude/skills/resume-builder-*` | `.claude/skills/resume-builder-*` |
| **Cursor** | `~/.cursor/skills/resume-builder-*` | `.cursor/skills/resume-builder-*` |
| **Codex** | `~/.agents/skills/resume-builder-*` | `.agents/skills/resume-builder-*` |
| **Gemini CLI** | `~/.gemini/skills/resume-builder-*` | `.gemini/skills/resume-builder-*` |

### Optional Typst Setup (Local PDF Compilation)

`resume-builder-build` always generates a clean, ATS-safe canonical `resume.md` even without extra tools. To compile `resume.md` deterministically into `resume.pdf` (and run automated 1-page / 2-page fit verification):

1. **Node.js** (v18+ recommended, zero npm dependencies required) to run [`scripts/render-resume.mjs`](scripts/render-resume.mjs).
2. **Typst CLI** (`typst` on your `PATH`):
   - **macOS (Homebrew)**: `brew install typst`
   - **Windows (WinGet)**: `winget install --id Typst.Typst`
   - **Linux**: Install from your distribution package manager, `cargo install --locked typst-cli`, or [Typst releases](https://github.com/typst/typst/releases).

The renderer uses [`templates/resume.typ`](templates/resume.typ) and the bundled SIL OFL `Public Sans` font family in [`templates/fonts/`](templates/fonts/) (or Typst's built-in `Libertinus Serif` when `style.font: serif` is set), so no system font installation is needed.

To compile any canonical `resume.md` manually after editing:

```bash
node scripts/render-resume.mjs path/to/resume.md
```

### Chat-Only Web AI Fallback (ChatGPT, Claude Web, Gemini Web)

All three skills are pure Markdown instructions at their core, so you can run the full v2 workflow in any web chat without filesystem access or Typst:

1. **Interview (`resume-builder-interview`)**: Paste [`skills/resume-builder-interview/SKILL.md`](skills/resume-builder-interview/SKILL.md), [`schema/database-schema.md`](schema/database-schema.md), and any existing `profile.md`, `skills.md`, `industry-guide.md`, or entry files. Confirm the **Draft Summary** and save the AI's fenced Markdown outputs locally.
2. **Match (`resume-builder-match`)**: Paste [`skills/resume-builder-match/SKILL.md`](skills/resume-builder-match/SKILL.md), [`schema/match-brief-schema.md`](schema/match-brief-schema.md), your Experience Database files, and the target **Job Description**. Save the generated `job-description.md` and `match-brief.md` under `<db-root>/applications/<application-slug>/`.
3. **Build (`resume-builder-build`)**: Paste [`skills/resume-builder-build/SKILL.md`](skills/resume-builder-build/SKILL.md), [`schema/resume-schema.md`](schema/resume-schema.md), your `profile.md`, relevant entries, and optional `match-brief.md`. Save the generated `resume.md` locally — and if you have Node.js + Typst installed locally, run `node scripts/render-resume.mjs <path/to/resume.md>` to compile `resume.pdf`.

## Usage: The Three v2 Workflows

Open your **private career workspace** (separate from this repo) in your AI agent.

### 1. `resume-builder-interview` — Build & Maintain Your Experience Database

- **First-run setup**: Creates `profile.md`, `skills.md`, and optional `industry-guide.md` in `./` or `./experience-db/`.
- **Guided Q&A capture & Standalone Skills**: Probes across context, personal ownership, tools/skills, and outcomes/scope proxies (logging missing details under `## Open Gaps`).
- **Update & enrich**: Adapts follow-up questions to your `industry-guide.md`, closes `Open Gaps`, flips `status: complete`, and resyncs `skills.md`.
- **Seed / import**: Extracts draft entries strictly from an existing resume, LinkedIn export, or raw notes with an **Extraction & Gap Audit**.

### 2. `resume-builder-match` — Evaluate Job Descriptions & Plan Positioning

> *"Match this Senior Product Analyst job description against my experience database."*

- Captures the verbatim **Job Description** in `<db-root>/applications/<application-slug>/job-description.md`.
- Evaluates every Must-Have and Nice-to-Have requirement against your **Experience Entries** and **Standalone Skills**, assigning a qualitative **Fit Tier** (`Strong Fit`, `Good Fit with Gaps`, `Stretch`, or `Weak Fit` — never arbitrary numeric percentages).
- Produces `<db-root>/applications/<application-slug>/match-brief.md` with a **Requirement Matrix**, **Open Gaps Audit** (handing off high-impact gaps to `resume-builder-interview`), **Keyword & Terminology Map**, and **Prioritized Positioning Plan**.

### 3. `resume-builder-build` — Draft & Compile Tailored or Baseline Resumes

> *"Build a 1-page tailored resume for my CivicPulse application."*  
> *"Create a baseline resume for Analytics Engineer roles."*

- Drafts `<db-root>/applications/<slug>/resume.md` (Tailored) or `<db-root>/resumes/<slug>/resume.md` (Baseline) using only verified facts and `source_entries` IDs.
- Enforces ATS-safe single-column Markdown (no tables, no raw HTML, no placeholders, no **Standalone Skills** inside experience bullets).
- When `typst` is available, compiles `resume.pdf` via [`scripts/render-resume.mjs`](scripts/render-resume.mjs), checks page fit (`1` or `2` pages), applies compact tuning or concise edits if overflow occurs, and cleans up temporary preview PNGs.

## Fictional Sample Experience Database

Explore [`examples/experience-db/`](examples/experience-db/) for a complete, schema-compliant v2 example belonging to a **100% fictional persona** (*Jordan Alvarez*, zero real personal information):

- **Root documents**:
  - [`profile.md`](examples/experience-db/profile.md) — Safe contact details, public links, target roles, and career goals
  - [`industry-guide.md`](examples/experience-db/industry-guide.md) — Sample user-owned guide for product analytics / analytics engineering
  - [`skills.md`](examples/experience-db/skills.md) — Synchronized Skill Index with `Proven Skills` (linked to entry IDs) and `Standalone Skills`
- **All five experience categories**:
  - **Work**: [`2023-northstar-health-senior-product-analyst.md`](examples/experience-db/work/2023-northstar-health-senior-product-analyst.md) (`complete`), [`2021-cascade-commerce-operations-analyst.md`](examples/experience-db/work/2021-cascade-commerce-operations-analyst.md) (`needs-followup` with `Open Gaps`)
  - **Projects**: [`2024-civic-transit-delay-explorer.md`](examples/experience-db/projects/2024-civic-transit-delay-explorer.md)
  - **Education**: [`2017-pacific-state-university-bs-applied-statistics.md`](examples/experience-db/education/2017-pacific-state-university-bs-applied-statistics.md)
  - **Leadership**: [`2022-portland-data-for-good-chapter-co-lead.md`](examples/experience-db/leadership/2022-portland-data-for-good-chapter-co-lead.md)
  - **Credentials**: [`2024-open-analytics-council-certified-analytics-engineer.md`](examples/experience-db/credentials/2024-open-analytics-council-certified-analytics-engineer.md)
- **Complete v2 Application (`2026-04-civicpulse-senior-product-analyst`)**:
  - [`job-description.md`](examples/experience-db/applications/2026-04-civicpulse-senior-product-analyst/job-description.md) — Fictional Senior Product Analyst JD at CivicPulse
  - [`match-brief.md`](examples/experience-db/applications/2026-04-civicpulse-senior-product-analyst/match-brief.md) — Grounded `Strong Fit` Match Brief with entry citations and Open Gaps audit
  - [`resume.md`](examples/experience-db/applications/2026-04-civicpulse-senior-product-analyst/resume.md) — Canonical Tailored Resume Markdown with `source_entries` traceability
  - [`resume.pdf`](examples/experience-db/applications/2026-04-civicpulse-senior-product-analyst/resume.pdf) — Compiled 1-page Typst PDF
- **Sample Baseline Resume (`senior-product-analyst`)**:
  - [`resume.md`](examples/experience-db/resumes/senior-product-analyst/resume.md) — Canonical Baseline Resume Markdown
  - [`resume.pdf`](examples/experience-db/resumes/senior-product-analyst/resume.pdf) — Compiled 1-page Typst PDF

For exact field definitions and templates, see [`schema/database-schema.md`](schema/database-schema.md), [`schema/match-brief-schema.md`](schema/match-brief-schema.md), and [`schema/resume-schema.md`](schema/resume-schema.md).

## Roadmap (v2 & v3+)

| Version | Skill / Capability | Purpose |
| --- | --- | --- |
| **v1 / v2 (Current)** | [`resume-builder-interview`](skills/resume-builder-interview/SKILL.md) | Initialize, grow, import into, and update a plain-text Experience Database with Skill Index synchronization and optional Industry Guide adaptation. |
| **v2 (Current)** | [`resume-builder-match`](skills/resume-builder-match/SKILL.md) | **JD Matching & Tailoring** — Snapshot target Job Descriptions, evaluate Fit Tiers and Requirement Matrices, audit Open Gaps, and generate a Prioritized Positioning Plan. |
| **v2 (Current)** | [`resume-builder-build`](skills/resume-builder-build/SKILL.md) | **Resume Creation & Typst PDF Pipeline** — Draft canonical Tailored and Baseline Resumes (`resume.md`) with `source_entries` traceability and deterministic single-source Typst PDF rendering (`resume.pdf`). |
| **v3+ (Planned)** | `resume-builder-review` | **Resume Review & Critique** — Audit any draft resume against a target Job Description, Industry Guide, and underlying Experience Database to flag unsupported claims, weak impact framing, or missing high-signal keywords. |
| **v3+ (Planned)** | Cover Letters & Interview Prep | Reuse `match-brief.md` and `Experience Entries` to draft grounded cover letters and behavioral interview prep briefs (STAR/CAR stories) from the same single source of truth. |

## License

Licensed under the [MIT License](LICENSE).
