# resume-builder-skills

A cross-agent, pure-Markdown [`agentskills.io`](https://agentskills.io) playbook for building and maintaining a structured, truthful personal **Experience Database** — the reusable source of truth for future job matching, tailored resumes, and interview prep.

## Why an Experience Database?

Asking an AI to write a resume from thin, half-remembered bullets produces generic phrasing and invented metrics. This playbook starts from the foundation: instead of compressing your career into premature one-line bullets, you maintain a plain-text, Git-friendly **Experience Database** of rich context, concrete evidence blocks, and verified skills that any AI agent can interview you into today and re-angle for different job descriptions tomorrow.

## Architecture: Public Playbook vs. Private Data

Keep this public playbook repository strictly separate from your personal career data:

| Location | Visibility | What lives here |
| --- | --- | --- |
| **`resume-builder-skills`** (this repo) | Public | Reusable skills (`skills/`), documentation, license, roadmap, and strictly fictional example data (`examples/experience-db/`). **Never commit real personal career history here.** |
| **Your Experience Database** (e.g., a separate local folder or private Git repo) | Private | Your real `profile.md`, optional `industry-guide.md`, `skills.md`, and categorized experience entries (`work/`, `projects/`, `education/`, `leadership/`, `credentials/`). |

### Workspace-Local Layout & Discovery

The skill resolves your Experience Database strictly relative to your active workspace (never hardcoded global paths), checking `./profile.md` first (for a dedicated private career repository) and `./experience-db/profile.md` second (the default workspace-local subdirectory):

```text
<db-root>/
├── profile.md            # Safe contact info, public links, target roles, career goals
├── industry-guide.md     # Optional user-owned guide (or linked via profile.md)
├── skills.md             # Consolidated Skill Index (Proven Skills + Standalone Skills)
├── work/                 # Work experience entries (created lazily on first entry)
├── projects/             # Project entries
├── education/            # Education entries
├── leadership/           # Leadership & volunteering entries
└── credentials/          # Certifications, awards, publications, talks
```

### Built-In Guardrails

Every session enforces four non-negotiable rules:

1. **Safe Profile & Privacy Boundary**: Stores only resume-appropriate details (name, city/region/country, email, optional phone, public links, optional languages/work authorization, target roles). Never asks for or stores government IDs (SSN, passport, national/tax ID, driver's license), birthdate/age, full street address, or salary/compensation history.
2. **Strict Truthfulness**: Records only facts explicitly stated by you or present in your provided files. Missing metrics or dates go under `## Open Gaps` with `status: needs-followup` — never fabricated.
3. **Confirmation Gate**: Presents a concise **Draft Summary** of every proposed file creation or edit and waits for your explicit confirmation before writing anything to disk.
4. **Conversational Pacing**: Asks 1–3 focused questions per turn and caps follow-up probing at ~2–3 rounds per entry or import batch.

## Installation

The canonical **Experience Database** schema lives at [`schema/database-schema.md`](schema/database-schema.md) at the repository root. When installing `resume-builder-interview` manually into a flat skill directory, copy both `skills/resume-builder-interview/` and `schema/database-schema.md` into `<skill-dir>/schema/`.

First, clone this repository locally:

```bash
git clone https://github.com/ukiode/resume-builder-skills.git
cd resume-builder-skills
```

### Skill Directories by Agent

| Agent | Global Path (macOS / Linux) | Global Path (Windows PowerShell) | Workspace / Project Path |
| --- | --- | --- | --- |
| **Antigravity** | `~/.gemini/config/skills/resume-builder-interview` | `$HOME\.gemini\config\skills\resume-builder-interview` | `.agents/skills/resume-builder-interview` |
| **Claude Code** | `~/.claude/skills/resume-builder-interview` | `$HOME\.claude\skills\resume-builder-interview` | `.claude/skills/resume-builder-interview` |
| **Cursor** | `~/.cursor/skills/resume-builder-interview` | `$HOME\.cursor\skills\resume-builder-interview` | `.cursor/skills/resume-builder-interview` |
| **Codex** | `~/.agents/skills/resume-builder-interview` | `$HOME\.agents\skills\resume-builder-interview` | `.agents/skills/resume-builder-interview` |
| **Gemini CLI** | `~/.gemini/skills/resume-builder-interview` | `$HOME\.gemini\skills\resume-builder-interview` | `.gemini/skills/resume-builder-interview` |

> **Tip**: Antigravity, Cursor, Codex, and Gemini CLI also recognize the shared project-local `.agents/skills/` convention if you switch between tools in the same private career workspace.

### macOS & Linux (bash / zsh)

Copy into whichever agent(s) you use:

```bash
# Antigravity (global)
mkdir -p ~/.gemini/config/skills/resume-builder-interview/schema
cp -R skills/resume-builder-interview/* ~/.gemini/config/skills/resume-builder-interview/
cp schema/database-schema.md ~/.gemini/config/skills/resume-builder-interview/schema/

# Claude Code (global)
mkdir -p ~/.claude/skills/resume-builder-interview/schema
cp -R skills/resume-builder-interview/* ~/.claude/skills/resume-builder-interview/
cp schema/database-schema.md ~/.claude/skills/resume-builder-interview/schema/

# Cursor (global)
mkdir -p ~/.cursor/skills/resume-builder-interview/schema
cp -R skills/resume-builder-interview/* ~/.cursor/skills/resume-builder-interview/
cp schema/database-schema.md ~/.cursor/skills/resume-builder-interview/schema/

# Codex (global)
mkdir -p ~/.agents/skills/resume-builder-interview/schema
cp -R skills/resume-builder-interview/* ~/.agents/skills/resume-builder-interview/
cp schema/database-schema.md ~/.agents/skills/resume-builder-interview/schema/

# Gemini CLI (global)
mkdir -p ~/.gemini/skills/resume-builder-interview/schema
cp -R skills/resume-builder-interview/* ~/.gemini/skills/resume-builder-interview/
cp schema/database-schema.md ~/.gemini/skills/resume-builder-interview/schema/
```

### Windows (PowerShell)

Copy into whichever agent(s) you use:

```powershell
# Antigravity (global)
New-Item -ItemType Directory -Force "$HOME\.gemini\config\skills\resume-builder-interview\schema" | Out-Null
Copy-Item -Recurse -Force "skills\resume-builder-interview\*" "$HOME\.gemini\config\skills\resume-builder-interview\"
Copy-Item -Force "schema\database-schema.md" "$HOME\.gemini\config\skills\resume-builder-interview\schema\"

# Claude Code (global)
New-Item -ItemType Directory -Force "$HOME\.claude\skills\resume-builder-interview\schema" | Out-Null
Copy-Item -Recurse -Force "skills\resume-builder-interview\*" "$HOME\.claude\skills\resume-builder-interview\"
Copy-Item -Force "schema\database-schema.md" "$HOME\.claude\skills\resume-builder-interview\schema\"

# Cursor (global)
New-Item -ItemType Directory -Force "$HOME\.cursor\skills\resume-builder-interview\schema" | Out-Null
Copy-Item -Recurse -Force "skills\resume-builder-interview\*" "$HOME\.cursor\skills\resume-builder-interview\"
Copy-Item -Force "schema\database-schema.md" "$HOME\.cursor\skills\resume-builder-interview\schema\"

# Codex (global)
New-Item -ItemType Directory -Force "$HOME\.agents\skills\resume-builder-interview\schema" | Out-Null
Copy-Item -Recurse -Force "skills\resume-builder-interview\*" "$HOME\.agents\skills\resume-builder-interview\"
Copy-Item -Force "schema\database-schema.md" "$HOME\.agents\skills\resume-builder-interview\schema\"

# Gemini CLI (global)
New-Item -ItemType Directory -Force "$HOME\.gemini\skills\resume-builder-interview\schema" | Out-Null
Copy-Item -Recurse -Force "skills\resume-builder-interview\*" "$HOME\.gemini\skills\resume-builder-interview\"
Copy-Item -Force "schema\database-schema.md" "$HOME\.gemini\skills\resume-builder-interview\schema\"
```

### Chat-Only Web AI Fallback (ChatGPT, Claude Web, Gemini Web)

Because `resume-builder-interview` is pure Markdown with no scripts, you can run the exact same workflow in any web chat without filesystem access:

1. Paste [`skills/resume-builder-interview/SKILL.md`](skills/resume-builder-interview/SKILL.md) into a new chat (along with [`schema/database-schema.md`](schema/database-schema.md) and the relevant reference files from [`skills/resume-builder-interview/references/`](skills/resume-builder-interview/references/) as needed).
2. If you already have an Experience Database, paste your current `profile.md`, `skills.md`, `industry-guide.md` (if any), and the target entry file (when updating) or your source resume/notes (when importing).
3. Answer the interview questions and review the **Draft Summary**. Once you confirm, the AI outputs each new or updated Markdown file in a labeled fenced code block for you to save into your private local folder.

## Usage: The Four v1 Modes

Open your **private career workspace** (separate from this repo) in your AI agent. Because `resume-builder-interview` is model-invocable, you can either invoke it explicitly (e.g., `resume-builder-interview` or `$resume-builder-interview`) or describe what you want in plain language.

### 1. First-Run Initialization

When no `profile.md` exists at `./profile.md` or `./experience-db/profile.md`, the skill automatically runs first-time setup:

> *"Help me set up my experience database."*

- Confirms your workspace-local destination (defaults to `./experience-db/`, or `./` for a dedicated private career repo).
- Collects resume-safe profile details and target roles across 1–2 short turns.
- Asks whether you want an optional **Industry Guide**:
  - **Domain-agnostic** (`industry_guide: none`),
  - **Copy or link** an existing user-authored Markdown guide, or
  - **Scaffold** a blank starter template (`industry-guide.md`) covering target roles, valued metrics, terminology, and resume conventions.
- Shows a **Draft Summary**, waits for confirmation, writes `profile.md`, `skills.md`, and optional `industry-guide.md`, and transitions directly into capturing your first experience.

### 2. Guided Q&A Experience Capture (and Standalone Skills)

Add a new entry in any of the five categories (`work`, `projects`, `education`, `leadership`, `credentials`) or log standalone skills not tied to a single formal role:

> *"Interview me about my new Senior Product Analyst role and add it to my experience database."*
> *"Add Docker and Terraform to my standalone skills."*

- Probes across **context → personal ownership & actions → tools/skills → measurable outcomes or honest scope proxies** in 1–3 questions per turn (~2–3 rounds max).
- Drafts rich narrative `Contributions & Evidence` blocks (not compressed one-line bullets) and logs any unknown metrics or dates under `## Open Gaps` with `status: needs-followup`.
- After confirmation, writes `<db-root>/<category>/<id>.md` and automatically synchronizes `skills.md` (`## Proven Skills`) with matching experience IDs while preserving existing notes and `## Standalone Skills`.

### 3. Update & Enrich (with Industry Guide Adaptation)

Keep entries current as roles evolve, close open gaps, or refine your profile and Industry Guide:

> *"Update my Cascade Commerce role — I have the fulfillment metrics now and want to close the open gaps."*
> *"Update my industry guide with new metrics for staff-level roles."*

- Automatically reads your active `industry-guide.md` (if configured) before asking questions so follow-ups reflect your field's valued metrics, terminology, and norms.
- Applies minimal, surgical edits to only the confirmed sections of the target entry, refreshes `last_updated`, flips `status` to `complete` once all `Open Gaps` are resolved, and resyncs `skills.md` — leaving sibling entries untouched.

### 4. Seed / Import from Existing Resume or Notes

Bootstrap your database from an old resume, LinkedIn export, or messy brain-dump notes without retyping everything:

> *"Import my old resume from `./old-resume.md` into my experience database."*

- Extracts draft entries and candidate standalone skills **strictly from facts in your source material** (omitting any prohibited PII and flagging overlaps with existing entries).
- Presents an **Extraction & Gap Audit** calling out vague bullets, missing dates, or unquantified claims.
- Runs bounded follow-up Q&A (~2–3 rounds max, adapting to any active Industry Guide), logs remaining unknowns under `## Open Gaps`, confirms a **Draft Summary**, and writes categorized entries plus synced `skills.md`.

## Fictional Sample Experience Database

Explore [`examples/experience-db/`](examples/experience-db/) for a complete, schema-compliant example belonging to a **100% fictional persona** (*Jordan Alvarez*, zero real personal information):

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

For exact field definitions and templates, see [`schema/database-schema.md`](schema/database-schema.md) and [`skills/resume-builder-interview/references/templates.md`](skills/resume-builder-interview/references/templates.md).

## Roadmap (v2+)

The v1 Experience Database schema (structured YAML frontmatter tags + rich `Contributions & Evidence` narratives) is designed to power downstream skills without migration churn:

| Version | Planned Skill | Purpose |
| --- | --- | --- |
| **v1 (Current)** | [`resume-builder-interview`](skills/resume-builder-interview/SKILL.md) | Initialize, grow, import into, and update a plain-text Experience Database with Skill Index synchronization and optional Industry Guide adaptation. |
| **v2 (Planned)** | `resume-builder-match` | **JD Matching & Tailoring** — Analyze a target job description against your Experience Database (`skills`, `domains`, `category`, dates, and Evidence Blocks) to rank relevant achievements, identify gaps, and plan role-specific positioning. |
| **v2 (Planned)** | `resume-builder-build` | **Resume Creation** — Draft targeted, truthful, ATS-friendly resumes from matched Experience Database evidence tailored to the role and your Industry Guide conventions, without re-interviewing from scratch. |
| **v3+ (Planned)** | `resume-builder-review` | **Resume Review & Critique** — Audit a draft resume against a target job description, industry norms, and your underlying Experience Database to surface unsupported claims, weak impact framing, or missing high-signal keywords. |

## License

Licensed under the [MIT License](LICENSE).
