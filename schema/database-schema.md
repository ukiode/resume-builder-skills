# Experience Database Schema

Static directory layout, file schemas, and Skill Index synchronization rules for the plain-text, workspace-local **Experience Database**. For interviewer workflow steps and guardrails, see [`../skills/resume-builder-interview/SKILL.md`](../skills/resume-builder-interview/SKILL.md); for copy-ready templates, see [`../skills/resume-builder-interview/references/templates.md`](../skills/resume-builder-interview/references/templates.md); for probing techniques, see [`../skills/resume-builder-interview/references/interview-guide.md`](../skills/resume-builder-interview/references/interview-guide.md).

## Directory Layout

The database lives at `<db-root>` inside the active workspace — either `./` (for a dedicated private career repository), `./experience-db/` (default), or a user-chosen workspace-relative path:

```text
<db-root>/
├── profile.md            # Safe personal profile, public links, target roles, career goals
├── industry-guide.md     # Optional user-owned industry guide (or linked via profile.md)
├── skills.md             # Consolidated Skill Index (proven skills + standalone skills)
├── work/                 # Work experience entries (created lazily on first entry)
├── projects/             # Project entries
├── education/            # Education entries
├── leadership/           # Leadership & volunteering entries
└── credentials/          # Certifications, awards, publications, talks
```

- Create only the root files (`profile.md`, `skills.md`, and optional `industry-guide.md`) during first-run initialization; create category folders when their first entry is saved.
- Use lowercase kebab-case filenames for cross-OS portability (Windows, macOS, Linux).

## `profile.md` Schema

Stores safe personal contact details, public links, optional eligibility context, and career direction.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"profile"` | Literal document type identifier. |
| `name` | Yes | String | Full name as used on resumes. |
| `location` | Yes | String | City, region/state, and/or country only. |
| `email` | Yes | String | Contact email address. |
| `phone` | No | String | Contact phone number if the user chooses to store it. |
| `links` | No | List of `{label, url}` | Public profiles (LinkedIn, portfolio, GitHub, Google Scholar, etc.). |
| `target_roles` | Yes | List of strings | Roles, titles, or tracks the user is targeting. |
| `languages` | No | List of strings | Spoken languages and optional proficiency (e.g., `English (Native)`). |
| `work_authorization` | No | String | Optional work eligibility note (e.g., `Authorized to work in the US`). |
| `industry_guide` | Yes | String | `none`, `industry-guide.md`, or relative path from `<db-root>` to a linked Markdown guide. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of the most recent confirmed edit. |

- Omit unprovided optional fields or leave empty collections (`[]`) / empty strings (`""`); record only confirmed values.
- Store only resume-safe details (see the **Safe Profile & Privacy Boundary** guardrail in [`../skills/resume-builder-interview/SKILL.md`](../skills/resume-builder-interview/SKILL.md)).

### Narrative Body Sections

- `# <Name>`: Document title.
- `## Career Goals & Target Roles`: Concise summary of career direction, target roles/levels, industries of interest, and priorities stated by the user.
- `## Additional Notes` (optional): Other safe profile context the user explicitly wants recorded.

## `industry-guide.md` Schema

Optional user-owned Markdown document that tunes future interviews to a specific field.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes (scaffolded files) | `"industry-guide"` | Literal document type identifier. |
| `industry` | No | String | Industry or domain name (blank in starter template). |
| `last_updated` | Yes (scaffolded files) | `YYYY-MM-DD` | ISO date of creation or last edit. |

- Copied user-authored Markdown guides may keep their existing frontmatter or remain frontmatter-less unless the user approves prepending minimal frontmatter in the Draft Summary.
- Scaffolded starter guides include the four core sections defined in [`../skills/resume-builder-interview/references/templates.md`](../skills/resume-builder-interview/references/templates.md).

## `skills.md` (Skill Index) Schema

Consolidated inventory of skills across the Experience Database.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"skill-index"` | Literal document type identifier. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or last synchronization. |

### Body Structure

- `## Proven Skills`: Grouped under adaptable `### <Category>` headings (users may rename or add categories to fit any industry). Each table uses columns `Skill | Proficiency / Notes | Evidence (Experience IDs)`. Experience Entries are the single source of truth for proven skills; initialize tables empty.
- `## Standalone Skills`: Table with columns `Skill | Proficiency / Notes | Context` for user-maintained skills not tied to a single formal Experience Entry (e.g., self-taught tools, independent study, transferable skills).

### Synchronization Rules

Whenever an Experience Entry is created or updated, synchronize `skills.md` in the same confirmed write:

1. **Single Source of Truth**: Every skill in the entry's frontmatter `skills` list must appear in a `## Proven Skills` table with the entry's `id` listed under `Evidence (Experience IDs)` (comma-separated code spans, e.g., `` `2024-acme-product-manager`, `2023-open-budget-tracker` ``).
2. **Case-Insensitive Match & Stale-ID Cleanup**: Match existing proven skills case-insensitively to avoid duplicates. When a skill already exists, append the new entry `id` if not already present and preserve existing `Proficiency / Notes` unless the user confirms an edit. If an updated entry removes a previously listed skill, remove that entry's `id` from its `Evidence (Experience IDs)` (and remove the proven skill row if no evidence IDs remain, unless the user chooses to move it to `## Standalone Skills`).
3. **Category Placement**: Place new proven skills under the best-fitting existing `### <Category>` heading (or create a new `### <Category>` heading if none fits).
4. **Preserve Standalone Skills**: Leave all rows and notes in `## Standalone Skills` untouched during Experience Entry syncs. Only add or modify `## Standalone Skills` rows when the user explicitly logs, updates, or confirms standalone skills (including during a seed/import).
5. **Timestamp**: Update `last_updated` in `skills.md` to today's `YYYY-MM-DD` whenever `skills.md` changes. If an entry's skills require no additions or removals in `skills.md` (e.g., a new entry with `skills: []` or an update that did not change `skills`), leave `skills.md` unchanged.

## Experience Entry Schema

Each experience lives in its own Markdown file at `<db-root>/<category>/<id>.md`, where `<category>` is one of the five supported directories: `work`, `projects`, `education`, `leadership`, or `credentials`. Create the category folder lazily when its first entry is written.

### Slug & ID Naming

- `id` must match the filename stem (without `.md`) using lowercase ASCII kebab-case (`a-z`, `0-9`, hyphens only) for Windows/macOS/Linux portability.
- **Dated entries**: `<YYYY>-<organization-or-context>-<role-or-title>` (e.g., `2024-acme-corp-senior-engineer`, `2022-state-university-bs-biology`, `2023-pmi-pmp-certification`).
- **Undated entries**: `<organization-or-context>-<role-or-title>` (or `<project-slug>` for solo projects) when `start_date` is unknown; add the `<YYYY>-` prefix when a start year is known.
- **Collisions**: If `<id>.md` already exists in that category folder, disambiguate with `-2`, `-3`, or `YYYY-MM`.
- **Stability on Updates**: Keep an existing entry's `id` and filename unchanged during routine updates or enrichments so `skills.md` evidence links and Git history remain clean. If the user explicitly requests renaming an `id`, update every matching reference in `skills.md` in the same confirmed write.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `id` | Yes | String (kebab-case) | Unique identifier matching the filename stem. Referenced by `skills.md`. |
| `category` | Yes | Enum | One of `work`, `projects`, `education`, `leadership`, `credentials`. |
| `title` | Yes | String | Role title, project name, degree/program, leadership position, or credential/award/publication/talk title. |
| `organization` | Yes | String | Employer, institution, issuing body, venue, or `Independent` for solo projects. |
| `location` | Yes | String | City/region/country, `Remote`, `Online`, or `""` when not applicable. |
| `start_date` | Yes | `YYYY-MM` or `YYYY` | Start date (or issue/award/publication date for single-date credentials). Use `""` only if unknown and log in Open Gaps. |
| `end_date` | Yes | `YYYY-MM`, `YYYY`, `present`, or `""` | End date, `present` for ongoing entries, expiration date for expiring credentials, or `""` for single-date events (awards, talks, non-expiring credentials). |
| `skills` | Yes | List of strings | Canonical skills demonstrated in this entry (synced into `skills.md`). Use `[]` if none confirmed. |
| `domains` | Yes | List of strings | Industry, subject, or problem-domain tags (e.g., `healthcare`, `fintech`, `developer-tools`). Use `[]` if none confirmed. |
| `status` | Yes | Enum | `complete` when `## Open Gaps` has no open items; `needs-followup` whenever any unresolved gap remains. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or most recent confirmed edit. |

### Narrative Body Sections

Store rich, truthful narrative evidence so downstream resume-building skills can re-angle the same experience for different roles without re-interviewing. Avoid compressing entries into premature one-line resume bullets.

- `# <Title> — <Organization>` (or `# <Title>` when `organization` is `Independent` or empty).
- `## Context`: Concise background — team or organizational setting, purpose of the role/project/credential, and scope.
- `## Contributions & Evidence`: One or more named `### <Contribution / Initiative Title>` **Evidence Blocks**, each capturing:
  - **Problem / Goal**: What needed to be solved, built, improved, or delivered.
  - **Personal Action & Ownership**: What the user personally did, decided, designed, led, or contributed (distinguishing individual ownership from team effort).
  - **Tools & Skills**: Specific tools, methods, frameworks, or domain skills applied.
  - **Outcome / Scope Proxy**: Confirmed measurable results, or honest scope proxies (team size, cadence, volume, audience reach, qualitative feedback). Record missing metrics in `## Open Gaps` rather than estimating.
- `## Raw Notes` (optional): Extra context, artifact links, course lists, or details that do not fit cleanly into an Evidence Block. Omit when unused.
- `## Open Gaps`: Bulleted list of unresolved questions, missing dates, or unverified metrics to revisit later. Write `None.` when no gaps remain (and set `status: complete`).
