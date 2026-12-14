# Guided Interviewing Reference

Adaptive questioning techniques for capturing rich, truthful **Experience Entries** and **Standalone Skills** without turning the session into a tedious form or interrogation. See [`../SKILL.md`](../SKILL.md) for the workflow and guardrails, and [`database-schema.md`](database-schema.md) for output schemas.

## Core Probing Lenses

Move naturally through four lenses for each entry, skipping anything the user already covered:

1. **Context & Problem**: What was the setting, team, or goal? Why did this work matter?
2. **Personal Ownership & Actions**: What did *you* personally decide, build, coordinate, analyze, or deliver — distinct from what the wider team did?
3. **Tools & Skills**: Which specific tools, methods, frameworks, languages, or domain skills did you apply?
4. **Measurable Outcomes or Honest Scope Proxies**: What changed as a result? When exact numbers are unavailable, pivot to concrete, truthful scope proxies instead of pushing for estimates.

### Honest Scope Proxies (When Exact Metrics Are Unknown)

Offer 2–3 relevant examples when the user cannot recall exact numbers:

- **Scale & Volume**: Number of users, customers, patients, students, cases, documents, or transactions handled.
- **Cadence & Duration**: Weekly/monthly frequency, turnaround expectations, or length of ownership.
- **Team & Stakeholder Scope**: Team size, cross-functional groups coordinated, or seniority of stakeholders.
- **Audience & Reach**: Event attendance, readership, publication venue, or geographic scope.
- **Qualitative Impact**: Process adopted by other teams, leadership recognition, defect/friction eliminated, or repeat invitations.

## Pacing & Follow-Up Cap

- Ask **1–3 focused questions per turn** tailored to what the user just shared.
- Bound follow-up probing to **~2–3 rounds per entry** (stop earlier if the user has already given rich detail or prefers to move on).
- When a detail, date, or metric is unknown after asking once, accept it calmly: record the unanswered question in `## Open Gaps` and set `status: needs-followup`. Never nudge the user to guess or estimate numbers.

## Rich Evidence vs. Premature Resume Bullets

Capture the underlying story inside named **Contributions & Evidence** blocks rather than one-line compressed bullets:

- **Avoid premature bullets**: *"Improved onboarding process and reduced churn by 15%."* (Strips context, personal ownership, and tools.)
- **Capture rich Evidence Blocks**: Record the starting bottleneck, what the user personally redesigned and rolled out, the tools/skills applied, and the exact confirmed result (or scope proxy + Open Gap if the percentage is unverified).

## Category-Specific Probing Angles

Adapt questions to the chosen category:

- **`work`**: Role scope, reporting/team context, 1–3 standout initiatives or recurring responsibilities, cross-functional ownership, and business/operational outcomes.
- **`projects`**: Motivation (personal, academic, open-source, freelance), architecture or approach, what the user built personally, public link (if any), and adoption or learning outcomes.
- **`education`**: Degree/program, institution, dates, relevant coursework, thesis/capstone projects, honors/GPA (only if the user wants it recorded), and practical skills applied.
- **`leadership`**: Organization or community, role, people/budget/event scope, initiatives led, partnerships, and community or organizational outcomes.
- **`credentials`**: Certifications, licenses, awards, publications, or talks — issuing body or venue, date earned (and expiration if applicable), selection/exam rigor or topic focus, public link/DOI if any, and skills validated.

## Standalone Skills Capture

When the user wants to record skills not tied to a single formal Experience Entry (e.g., self-taught tools, independent study, transferable skills):

- Ask for the skill names, honest proficiency/notes (e.g., `Working knowledge`, `Self-taught`), and brief context (how they learned or practiced it).
- Add these only to `## Standalone Skills` in `skills.md` (never fabricate an Experience Entry or place them under `## Proven Skills`).
