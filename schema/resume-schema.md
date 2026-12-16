# Canonical Markdown Resume Schema

Static directory layout, traceability frontmatter, Markdown body grammar, and single-source rendering contract for **Tailored Resumes** and **Baseline Resumes** stored inside `<db-root>` (per [ADR-0002](../docs/adr/0002-colocate-v2-artifacts-in-db-root.md) and [ADR-0003](../docs/adr/0003-typst-single-source-pdf-pipeline.md)). For the core **Experience Database** schema, see [`database-schema.md`](database-schema.md); for **Application** matching artifacts, see [`match-brief-schema.md`](match-brief-schema.md).

## Single-Source Principle

`resume.md` is the single canonical source of truth for both human editing and PDF compilation. `scripts/render-resume.mjs` compiles `resume.md` deterministically into `resume.pdf` via [`../templates/resume.typ`](../templates/resume.typ) and the bundled SIL OFL sans-serif font family (`Public Sans`, alongside Typst's built-in `Libertinus Serif`). Any manual edit to `resume.md` recompiles to `resume.pdf` with zero LLM call.

## Directory Layout & Slug Rules

Resumes live inside the active **Experience Database** root (`<db-root>`):

```text
<db-root>/
├── applications/
│   └── <application-slug>/
│       ├── job-description.md    # Untouched Job Description snapshot
│       ├── match-brief.md        # Optional Match Brief
│       ├── resume.md             # Canonical Tailored Resume Markdown
│       └── resume.pdf            # Compiled Tailored Resume PDF (when Typst is available)
└── resumes/
    └── <baseline-slug>/
        ├── resume.md             # Canonical Baseline Resume Markdown
        └── resume.pdf            # Compiled Baseline Resume PDF (when Typst is available)
```

- **Tailored Resume**: Stored inside its **Application** folder `<db-root>/applications/<application-slug>/resume.md` (following the `<YYYY>-<MM>-<company-slug>-<role-slug>` convention in [`match-brief-schema.md`](match-brief-schema.md)).
- **Baseline Resume**: Stored inside `<db-root>/resumes/<baseline-slug>/resume.md`, where `<baseline-slug>` is lowercase ASCII kebab-case (`a-z`, `0-9`, hyphens only) identifying the target role or track (e.g., `senior-product-analyst`, `analytics-engineer`).
- **In-place updates**: Re-runs update `resume.md` and `resume.pdf` **in place** and refresh `last_updated`. Never create version-suffixed duplicates (`resume-v2.md`); Git tracks revision history.
- **Temporary preview isolation**: Per-page preview PNGs exported during page-fit verification are written exclusively to an OS temporary directory outside `<db-root>` so **Application** and **Baseline Resume** folders remain clean.
- **Single-writer boundary (ADR-0001)**: Resume drafting and rendering never modify `profile.md`, `skills.md`, `industry-guide.md`, or any **Experience Entry** file.

## YAML Frontmatter

Every canonical `resume.md` begins with YAML frontmatter enclosed in `---` delimiters capturing traceability metadata, page target, style options, and safe header details sourced strictly from `profile.md`.

### Top-Level Fields

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | Enum | `"tailored-resume"` or `"baseline-resume"`. |
| `target_role` | Yes | String | Target role title or career track (e.g., `"Senior Product Analyst"`). |
| `company` | Conditional | String | Required when `type` is `"tailored-resume"` (use `"Confidential"` if unnamed). Omit or leave `""` for `"baseline-resume"`. |
| `match_brief` | No | String | Relative path from the resume directory to the linked **Match Brief** (e.g., `"match-brief.md"`). Omit or leave `""` for direct-JD drafts without a Match Brief or for Baseline Resumes. |
| `source_entries` | Yes | List of strings | Deduplicated **Experience Entry** `id`s cited in this resume. Every ID must resolve to an existing file in `<db-root>/{work,projects,education,leadership,credentials}/<id>.md`. |
| `page_target` | Yes | Integer (`1` or `2`) | Target compiled page count (`1` by default; `2` when warranted by career stage or active **Industry Guide**). |
| `style` | No | Object | Optional rendering style overrides (see `style` table below). |
| `header` | Yes | Object | Resume-safe candidate identity and contact details sourced strictly from `profile.md` (see `header` table below). |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or most recent edit. |

### `style` Object Fields

All `style` fields are optional; defaults apply whenever `style` or any key is omitted:

| Field | Default | Allowed Values | Notes |
| ----- | ------- | -------------- | ----- |
| `font` | `"sans"` | `"sans"`, `"serif"` | `"sans"` uses bundled SIL OFL `Public Sans`; `"serif"` uses Typst's built-in `Libertinus Serif`. |
| `density` | `"standard"` | `"standard"`, `"compact"` | `"compact"` tightens margins, font size, and spacing to recover vertical space without sacrificing readability. |
| `accent` | `"none"` | `"none"`, `"subtle"` | `"none"` uses monochrome charcoal/gray; `"subtle"` applies a print-safe deep navy slate accent to name, section headers, and links. |
| `paper` | `"letter"` | `"letter"`, `"a4"` | Page size (`"letter"` = US Letter 8.5×11 in; `"a4"` = ISO A4 210×297 mm). |

### `header` Object Fields

Sourced strictly from `profile.md` (respecting the **Safe Profile & Privacy Boundary** — never include government IDs, birthdate/age, full street address, or salary):

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `name` | Yes | String | Candidate full name as shown at the top of the resume. |
| `headline` | No | String | Optional concise role/track subtitle displayed beneath the name. |
| `location` | No | String | City, region/state, and/or country only (e.g., `"Portland, OR, USA"`). |
| `email` | Yes | String | Contact email address (rendered as a clickable `mailto:` link in PDF). |
| `phone` | No | String | Optional contact phone number. |
| `links` | No | List of `{label, url}` | Optional public profiles (LinkedIn, GitHub, Portfolio, Google Scholar, etc.), rendered as clickable links in PDF. |

## Markdown Body Grammar

Keep the Markdown body clean, linear, human-readable, and ATS-safe. Section ordering in the compiled PDF matches the exact order of `##` headings in `resume.md`.

### Allowed Structural Elements

1. **Optional Document Title (`# <Name>`)**:
   - A single leading `# <Name>` H1 is allowed for human readability in Markdown viewers and is ignored by the PDF renderer (which renders the structured `header` block from frontmatter).
2. **Sections (`## <Section Title>`)**:
   - Every resume section starts with an H2 heading (e.g., `## Summary`, `## Experience`, `## Projects`, `## Education`, `## Leadership`, `## Credentials`, `## Skills`).
   - At least one `##` section is required.
3. **Structured Entries (`### ...`)**:
   - Used for dated or titled items (work roles, projects, degrees, leadership positions, credentials):
     - `### <Primary Title> | <Organization or Subtitle>` (or `### <Primary Title>` when no organization applies, such as a solo project).
     - Optional metadata line immediately beneath the `###` heading wrapped in single asterisks:
       - `*<Location> | <Date Range>*` (e.g., `*Portland, OR (Hybrid) | Feb 2023 – Present*`)
       - `*<Date Range>*` (e.g., `*2024*` or `*2013 – 2017*`)
   - Followed by optional short context paragraph(s) and/or `- ` bullet points.
4. **Bullet Lists (`- ...`)**:
   - Supported both inside `###` entries and directly under `##` sections (e.g., grouped `## Skills` lines like `- **Analytics & Data:** SQL, dbt, Python, Looker`).
   - Use `- ` (hyphen + space) for bullets. Avoid multi-level nested lists for clean ATS parsing.
5. **Paragraphs**:
   - Supported directly under `##` sections (e.g., `## Summary`) or beneath a `###` entry header.

### Inline Formatting

Supported across paragraphs, bullets, and entry titles:

- `**bold**`
- `*italic*`
- `***bold italic***`
- `` `inline code` ``
- `[label](https://example.com)` (rendered as a clickable PDF hyperlink)

### Truthfulness & ATS Guardrails

- **Single-column ATS-safe markup only**: Do not use Markdown tables, raw HTML tags, embedded images, or multi-column hacks inside `resume.md`.
- **Zero placeholders**: Never leave `[TBD]`, `[X%]`, `[Insert metric]`, or unverified claims inside `resume.md`. Omit unresolved **Open Gaps** in favor of confirmed facts and honest scope proxies.
- **Standalone Skills boundary**: **Standalone Skills** from `skills.md` may appear in `## Skills` when relevant, never woven into work or project bullets without **Experience Entry** backing.

## Complete Canonical Example

```markdown
---
type: tailored-resume
target_role: Senior Product Analyst
company: Northstar Health
match_brief: match-brief.md
source_entries:
  - 2023-northstar-health-senior-product-analyst
  - 2021-cascade-commerce-operations-analyst
  - 2017-pacific-state-university-bs-applied-statistics
page_target: 1
style:
  font: sans
  density: standard
  accent: none
  paper: letter
header:
  name: Jordan Alvarez
  headline: Senior Product Analyst | SQL, dbt, Experimentation
  location: Portland, OR, USA
  email: jordan.alvarez@example.com
  phone: "+1 (555) 014-2830"
  links:
    - label: LinkedIn
      url: https://linkedin.com/in/jordan-alvarez-example
    - label: GitHub
      url: https://github.com/jordan-alvarez-example
last_updated: 2026-04-12
---

# Jordan Alvarez

## Summary

Product analyst specializing in self-serve **dbt** metric layers, A/B experimentation, and cross-functional product decisions across digital health and e-commerce.

## Experience

### Senior Product Analyst | Northstar Health
*Portland, OR (Hybrid) | Feb 2023 – Present*

- Built and documented a self-serve **dbt** semantic metric layer covering 14 core activation and retention KPIs across 3 product squads.
- Partnered with product managers and engineers to design and analyze 18+ onboarding A/B experiments.

### Operations Analyst | Cascade Commerce
*Portland, OR | Jun 2021 – Jan 2023*

- Automated weekly fulfillment and cohort reporting in SQL and Python, eliminating 6 hours of manual spreadsheet preparation per week.

## Education

### B.S. in Applied Statistics | Pacific State University
*Portland, OR | 2017*

## Skills

- **Analytics & Data:** SQL, dbt, Python, R, Looker, A/B Testing, Cohort Analysis
- **Platforms & Workflow:** Snowflake, BigQuery, Git
```

## Render CLI Contract (`scripts/render-resume.mjs`)

Invoke the zero-external-dependency Node.js ESM renderer directly:

```bash
node scripts/render-resume.mjs <path/to/resume.md> [options]
```

Options:
- `--output <path>`: Output PDF path (defaults to sibling `resume.pdf` next to `<path/to/resume.md>`).
- `--preview-dir <dir>`: Explicit directory for temporary per-page preview PNGs (defaults to a fresh folder under `os.tmpdir()`, always outside the resume directory).
- `--no-previews`: Skip exporting temporary per-page preview PNGs.
- `--cleanup <dir>`: Remove a previously generated temporary preview directory and exit cleanly with structured JSON.
- `--ppi <number>`: Preview PNG resolution in pixels per inch (default `144`).

Structured JSON output (stdout):
- **Compiled (`fit` or `overflow`)**:
  ```json
  {
    "ok": true,
    "status": "fit",
    "typst_available": true,
    "typst_version": "typst 0.15.1 (9dfd3a08)",
    "input_path": "/abs/path/to/resume.md",
    "output_pdf": "/abs/path/to/resume.pdf",
    "page_count": 1,
    "target_pages": 1,
    "style": { "font": "sans", "density": "standard", "accent": "none", "paper": "letter" },
    "preview_dir": "/tmp/resume-builder-preview-xxxxxx",
    "preview_images": ["/tmp/resume-builder-preview-xxxxxx/page-1.png"],
    "warnings": []
  }
  ```
- **Typst unavailable (`typst_unavailable`)** — exits `0` with `ok: false`, leaves `resume.md` untouched, and writes no PDF:
  ```json
  {
    "ok": false,
    "status": "typst_unavailable",
    "typst_available": false,
    "input_path": "/abs/path/to/resume.md",
    "output_pdf": null,
    "page_count": null,
    "target_pages": 1,
    "preview_dir": null,
    "preview_images": [],
    "message": "Typst CLI ('typst') was not found on PATH. Your canonical resume.md is untouched. Install Typst (e.g. 'winget install Typst.Typst' or 'brew install typst') to compile PDF locally."
  }
  ```
- **Validation error (`validation_error`)** — exits `1` with actionable `errors[]` and writes zero PDF or partial artifacts.
