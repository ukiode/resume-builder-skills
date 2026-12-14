# Experience Database Schema

Reference specification for the plain-text, workspace-local **Experience Database** created and maintained by `resume-builder-interview`.

## Directory Layout

The database lives inside the user's active workspace — either at `./` (for a dedicated private career repository) or inside `./experience-db/` (default for general workspaces) or a user-chosen workspace-relative path:

```text
<db-root>/
├── profile.md            # Safe personal profile, public links, target roles, career goals
├── industry-guide.md     # Optional user-owned industry guide (or linked via profile.md)
├── skills.md             # Consolidated Skill Index (proven skills + standalone skills)
├── work/                 # Work experience entries (created lazily as entries are added)
├── projects/             # Project entries
├── education/            # Education entries
├── leadership/           # Leadership & volunteering entries
└── credentials/          # Certifications, awards, publications, talks
```

- Create only the root files (`profile.md`, `skills.md`, and optional `industry-guide.md`) during first-run initialization; create category folders when their first entry is saved.
- Keep filenames lowercase kebab-case so they work cleanly across Windows, macOS, and Linux.

## Discovery & Path Resolution

1. Check a user-specified workspace-relative path if explicitly given.
2. Check `./profile.md` at the workspace root first.
3. Check `./experience-db/profile.md` second.
4. Never inspect or write to global home paths.

To resolve the **Industry Guide** for an existing database:

1. Check `industry_guide` in `<db-root>/profile.md` frontmatter:
   - `none` (or empty): no active Industry Guide (unless `<db-root>/industry-guide.md` exists on disk, in which case confirm with the user).
   - Relative path (e.g., `industry-guide.md` or `../guides/my-industry.md`): resolve relative to `<db-root>`.
2. If `industry_guide` is omitted, fall back to `<db-root>/industry-guide.md` if that file exists.

## `profile.md` Schema

Stores safe personal contact details, public presence, optional eligibility context, and career direction.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"profile"` | Literal document type identifier. |
| `name` | Yes | String | Full name as used on resumes. |
| `headline` | No | String | Short positioning line (optional). |
| `location` | Yes | String | City, region/state, and/or country only. |
| `email` | Yes | String | Contact email address. |
| `phone` | No | String | Contact phone number if user chooses to store it. |
| `links` | No | List of `{label, url}` | Public profiles (LinkedIn, portfolio, GitHub, Scholar, etc.). |
| `target_roles` | Yes | List of strings | Roles, titles, or tracks the user is targeting. |
| `languages` | No | List of strings | Spoken languages and optional proficiency (e.g., `English (Native)`). |
| `work_authorization` | No | String | Optional work eligibility note (e.g., `Authorized to work in the US`). |
| `industry_guide` | Yes | String | `none`, `industry-guide.md`, or relative path to a linked Markdown guide. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of the most recent confirmed edit. |

- Omit unprovided optional fields or keep empty collections (`[]`) / empty strings (`""`); never insert placeholder text like `"TBD"` or `"N/A"`.

### Privacy Boundary (Strictly Prohibited Fields)

Never add frontmatter keys or body content containing:

- Government IDs (SSN, passport number, national ID, tax ID, driver's license)
- Birthdate or age
- Full street address (keep city/region/country only)
- Compensation or salary history

### Narrative Body Sections

- `# <Name>`: Document title.
- `## Career Goals & Target Roles`: Concise summary of career direction, target roles/levels, industries of interest, and priorities stated by the user.
- `## Additional Notes` (optional): Other safe profile context the user explicitly wants recorded.

## `industry-guide.md` Schema

Optional user-owned Markdown document that tunes future interviews to a specific field.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes (for scaffolded files) | `"industry-guide"` | Literal document type identifier. |
| `industry` | No | String | Industry or domain name (blank in starter template). |
| `source` | No | String | Original relative path when copied from an existing user file. |
| `last_updated` | Yes (for scaffolded files) | `YYYY-MM-DD` | ISO date of creation or last edit. |

### Handling Existing User-Authored Guides

- **Copy**: Copy the file to `<db-root>/industry-guide.md` and preserve the user's Markdown content verbatim. If it already has YAML frontmatter, keep it intact (adding `type: industry-guide` only if shown in the draft summary); if it has no frontmatter, either preserve as-is or prepend minimal frontmatter with user approval in the draft summary.
- **Link**: Leave the user's original file untouched and record its path relative to `<db-root>` in `profile.md`'s `industry_guide` field.

### Blank Starter Template Sections

When scaffolding a new starter guide (see [`templates.md`](templates.md)), include clear placeholder guidance for:

1. **Target Roles & Levels**
2. **Valued Metrics & Impact Signals**
3. **Domain Terminology & Frameworks**
4. **Resume Conventions & Expectations**
5. **Interview Probing Priorities (Optional)**

## `skills.md` (Skill Index) Schema

Consolidated inventory of skills across the Experience Database.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"skill-index"` | Literal document type identifier. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or last synchronization. |

### Body Structure

- `## Proven Skills`: Grouped under adaptable `### <Category>` headings (users may rename categories to fit any industry). Each table uses columns `Skill | Proficiency / Notes | Evidence (Experience IDs)`. Experience Entries are the single source of truth for proven skills; on initial creation, leave tables empty rather than inventing entries.
- `## Standalone Skills`: Table with columns `Skill | Proficiency / Notes | Context` for user-maintained skills not tied to a single formal Experience Entry. Preserved untouched during future experience syncs.
