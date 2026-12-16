# Experience Database Templates

Copy-ready Markdown templates for initializing and populating an Experience Database. See [`../../../schema/database-schema.md`](../../../schema/database-schema.md) (resolved per [`../SKILL.md`](../SKILL.md)) for field definitions and sync rules.

Remove HTML guidance comments in populated files (`profile.md`, Experience Entries); keep guidance comments in the blank `industry-guide.md` starter template so the user can fill it in later.

## `profile.md` Template

```markdown
---
type: profile
name: ""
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

Example YAML list formatting for populated fields in `profile.md`:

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
```

## `skills.md` Initial Skill Index Template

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

## Experience Entry Template

Save at `<db-root>/<category>/<id>.md` where `<category>` is one of `work`, `projects`, `education`, `leadership`, or `credentials`.

```markdown
---
id: YYYY-organization-role-slug
category: work # work | projects | education | leadership | credentials
title: ""
organization: ""
location: ""
start_date: "" # YYYY-MM or YYYY
end_date: "" # YYYY-MM, YYYY, present, or ""
skills: []
domains: []
status: complete # complete | needs-followup
last_updated: YYYY-MM-DD
---

# <Title> — <Organization>

## Context

<!-- Brief background: team or organizational setting, mission/purpose, and overall scope. -->

## Contributions & Evidence

### <Contribution / Initiative Title>

- **Problem / Goal:** <!-- What needed to be solved, built, improved, or delivered. -->
- **Personal Action & Ownership:** <!-- What the user personally did, decided, led, or contributed. -->
- **Tools & Skills:** <!-- Specific tools, methods, frameworks, or domain skills used. -->
- **Outcome / Scope Proxy:** <!-- Confirmed measurable results, or honest scope proxies (team size, cadence, volume, audience reach, qualitative impact). -->

## Raw Notes

<!-- Optional extra details, public links, coursework, or notes. Omit this section if unused. -->

## Open Gaps

<!-- Bulleted list of missing metrics, dates, or follow-up questions; write "None." when status is complete. -->
None.
```
