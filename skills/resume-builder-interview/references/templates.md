# First-Run Initialization Templates

Copy-ready Markdown templates for initializing a new Experience Database. See [`database-schema.md`](database-schema.md) for field semantics and privacy rules.

Replace placeholder values only with facts confirmed by the user. Remove HTML guidance comments inside `profile.md` once populated; keep helpful guidance comments in the blank `industry-guide.md` starter template so the user knows what to fill in.

## `profile.md` Template

```markdown
---
type: profile
name: ""
headline: ""
location: ""
email: ""
phone: ""
links: []
target_roles: []
languages: []
work_authorization: ""
industry_guide: none
last_updated: YYYY-MM-DD
---

# <Full Name>

## Career Goals & Target Roles

<!-- Summarize the user's confirmed target roles, career direction, and priorities. -->

## Additional Notes

<!-- Optional safe profile context (omit this section if unused). -->
```

Example YAML formatting for populated lists in `profile.md`:

```yaml
links:
  - label: LinkedIn
    url: https://linkedin.com/in/example
  - label: Portfolio
    url: https://example.com
target_roles:
  - Product Manager
  - Technical Program Manager
languages:
  - English (Native)
  - French (Professional)
```

## `industry-guide.md` Blank Starter Template

Use this template when the user asks to scaffold a blank starter Industry Guide:

```markdown
---
type: industry-guide
industry: ""
last_updated: YYYY-MM-DD
---

# Industry Guide

<!-- User-owned reference. Edit freely — the interviewer reads this file automatically before asking questions. -->

## Target Roles & Levels

<!-- List the job titles, seniority levels, specializations, or adjacent tracks you are targeting. -->

## Valued Metrics & Impact Signals

<!-- What concrete outcomes or scope proxies matter most in your field? Examples: revenue, retention, turnaround time, quality/safety metrics, cost savings, audience reach, publications, or team scope. -->

## Domain Terminology & Frameworks

<!-- Preferred vocabulary, methodologies, tools, regulatory standards, or acronyms to use accurately (and buzzwords or phrasing to avoid). -->

## Resume Conventions & Expectations

<!-- Typical resume length, section ordering, credential or licensure placement, portfolio/publication links, or regional formatting conventions for your field. -->

## Interview Probing Priorities (Optional)

<!-- Specific angles or details you always want the interviewer to ask about when capturing experiences. -->
```

## `skills.md` Initial Skill Index Template

Use this template when initializing a new Experience Database. Start with empty skill rows — never pre-fill unverified skills:

```markdown
---
type: skill-index
last_updated: YYYY-MM-DD
---

# Skill Index

Consolidated inventory of skills across this Experience Database. Experience entries are the source of truth for proven skills; standalone skills below are user-maintained.

## Proven Skills

<!-- Rename or add category headings to match your industry. Each proven skill links back to supporting Experience Entry IDs. -->

### Core & Domain

| Skill | Proficiency / Notes | Evidence (Experience IDs) |
| ----- | ------------------- | ------------------------- |

### Tools & Methods

| Skill | Proficiency / Notes | Evidence (Experience IDs) |
| ----- | ------------------- | ------------------------- |

### Leadership & Collaboration

| Skill | Proficiency / Notes | Evidence (Experience IDs) |
| ----- | ------------------- | ------------------------- |

## Standalone Skills

<!-- Skills not tied to a single formal Experience Entry (e.g., self-taught tools, independent study, transferable skills). Preserved automatically during sync. -->

| Skill | Proficiency / Notes | Context |
| ----- | ------------------- | ------- |
```
