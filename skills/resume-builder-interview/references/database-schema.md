# Experience Database Schema

Static directory layout and file schemas for the plain-text, workspace-local **Experience Database**. For discovery, initialization steps, and privacy guardrails, see [`../SKILL.md`](../SKILL.md); for copy-ready starter files, see [`templates.md`](templates.md).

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
- Store only resume-safe details (see the **Safe Profile & Privacy Boundary** guardrail in [`../SKILL.md`](../SKILL.md)).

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
- Scaffolded starter guides include the four core sections defined in [`templates.md`](templates.md).

## `skills.md` (Skill Index) Schema

Consolidated inventory of skills across the Experience Database.

### YAML Frontmatter

| Field | Required | Type / Format | Notes |
| ----- | -------- | ------------- | ----- |
| `type` | Yes | `"skill-index"` | Literal document type identifier. |
| `last_updated` | Yes | `YYYY-MM-DD` | ISO date of creation or last synchronization. |

### Body Structure

- `## Proven Skills`: Grouped under adaptable `### <Category>` headings (users may rename categories to fit any industry). Each table uses columns `Skill | Proficiency / Notes | Evidence (Experience IDs)`. Experience Entries are the single source of truth for proven skills; initialize tables empty.
- `## Standalone Skills`: Table with columns `Skill | Proficiency / Notes | Context` for user-maintained skills not tied to a single formal Experience Entry. Preserved untouched during future experience syncs.
