# Canonical Markdown Resume Templates

Copy-ready Markdown templates for **Tailored Resumes** and **Baseline Resumes**. See [`../../../schema/resume-schema.md`](../../../schema/resume-schema.md) (resolved per [`../SKILL.md`](../SKILL.md)) for field rules, Markdown body grammar, style defaults, and render CLI behavior.

Remove HTML guidance comments in populated files before saving.

## Tailored Resume Template (`<db-root>/applications/<application-slug>/resume.md`)

```markdown
---
type: tailored-resume
target_role: ""
company: ""
match_brief: match-brief.md
source_entries:
  - YYYY-org-role-id
page_target: 1
style:
  font: sans
  density: standard
  accent: none
  paper: letter
header:
  name: ""
  headline: ""
  location: ""
  email: ""
  phone: ""
  links:
    - label: LinkedIn
      url: https://linkedin.com/in/example
last_updated: YYYY-MM-DD
---

# <Candidate Name>

## Summary

<!-- Optional 2–3 line role-aligned summary grounded strictly in loaded Experience Entries. Include or omit per active Industry Guide and user preference. -->

## Experience

### <Role Title> | <Organization>
*<Location> | <Start Date> – <End Date>*

- <!-- Truthful, role-angled bullet grounded in a confirmed Evidence Block. Zero [TBD] or [X%] placeholders; never weave Standalone Skills here. -->

## Selected Projects

### <Project Title>
*<Date or Year>*

- <!-- Truthful project bullet grounded in a confirmed Evidence Block. -->

## Skills

- **<Category 1>:** <!-- Proven Skills first; relevant Standalone Skills may appear strictly in this section. -->
- **<Category 2>:** <!-- Additional grouped skills. -->

## Education

### <Degree / Credential> | <Institution>
*<Location> | <Date Range or Year>*
```

> **Direct raw-JD note**: When drafting directly from a raw **Job Description** without a **Match Brief**, omit `match_brief` (or leave `match_brief: ""`) and save the untouched verbatim JD snapshot alongside `resume.md` as `job-description.md` per [`../../../schema/match-brief-schema.md`](../../../schema/match-brief-schema.md).

## Baseline Resume Template (`<db-root>/resumes/<baseline-slug>/resume.md`)

```markdown
---
type: baseline-resume
target_role: ""
source_entries:
  - YYYY-org-role-id
page_target: 1
style:
  font: sans
  density: standard
  accent: none
  paper: letter
header:
  name: ""
  headline: ""
  location: ""
  email: ""
  phone: ""
  links:
    - label: LinkedIn
      url: https://linkedin.com/in/example
last_updated: YYYY-MM-DD
---

# <Candidate Name>

## Summary

<!-- Optional concise career-track summary driven by Profile target_roles and active Industry Guide conventions. -->

## Experience

### <Role Title> | <Organization>
*<Location> | <Start Date> – <End Date>*

- <!-- High-signal bullet grounded in a confirmed Evidence Block. Follow Industry Guide section ordering (e.g., lead with Education for students/new grads when appropriate). -->

## Skills

- **<Category 1>:** <!-- Proven Skills and relevant Standalone Skills (Skills section only). -->

## Education

### <Degree / Credential> | <Institution>
*<Location> | <Date Range or Year>*
```
