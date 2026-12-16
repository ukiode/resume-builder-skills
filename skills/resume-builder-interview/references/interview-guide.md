# Guided Interviewing Reference

Adaptive questioning techniques for capturing rich, truthful **Experience Entries** without turning the session into a tedious form or interrogation. See [`../SKILL.md`](../SKILL.md) for the workflow, guardrails, and shared schema resolution, and [`../../../schema/database-schema.md`](../../../schema/database-schema.md) for output schemas.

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

## Industry Guide Adaptation

Whenever an active **Industry Guide** exists in the database (loaded in Step 1 or configured/updated in this session), apply its guidance automatically across new-entry capture, update/enrichment, and seed/import interviews without asking the user to repeat preferences:

- **Target Roles & Levels**: Angle probing questions toward the ownership, complexity, and seniority signals relevant to the user's target roles and levels.
- **Valued Metrics & Impact Signals**: Prioritize asking for the specific outcome metrics or scope proxies highlighted in the guide (while still accepting unknown metrics calmly and logging them under `## Open Gaps` without estimating).
- **Domain Terminology & Frameworks**: Use the guide's preferred vocabulary, tools, standards, and acronyms accurately in follow-up questions and drafted Evidence Blocks, and respect any phrasing or buzzwords the guide advises avoiding.
- **Resume Conventions & Expectations**: Capture field-relevant details early (e.g., licensure/credential numbers or status, portfolio/publication links, regulatory context, or architecture depth) so entries support downstream resume tailoring without re-interviewing.
- **Custom User-Authored Guides**: If the user linked or copied their own Markdown guide with custom headings, extract its role targets, valued metrics, terminology, and conventions and apply them the same way.

## Category-Specific Probing Angles

Adapt questions to the chosen category:

- **`work`**: Role scope, reporting/team context, 1–3 standout initiatives or recurring responsibilities, cross-functional ownership, and business/operational outcomes.
- **`projects`**: Motivation (personal, academic, open-source, freelance), architecture or approach, what the user built personally, public link (if any), and adoption or learning outcomes.
- **`education`**: Degree/program, institution, dates, relevant coursework, thesis/capstone projects, honors/GPA (only if the user wants it recorded), and practical skills applied.
- **`leadership`**: Organization or community, role, people/budget/event scope, initiatives led, partnerships, and community or organizational outcomes.
- **`credentials`**: Certifications, licenses, awards, publications, or talks — issuing body or venue, date earned (and expiration if applicable), selection/exam rigor or topic focus, public link/DOI if any, and skills validated.

## Seed / Import Extraction & Gap Auditing

When importing an existing resume, LinkedIn export, or messy brain-dump notes (Step 7), extract truthfully first and clarify second:

- **Truthful Categorization**: Map each distinct item to its best-fitting category (`work`, `projects`, `education`, `leadership`, or `credentials`). Assign skills to an entry's `skills` list only when the source text or user confirmation ties them to that experience; route general/unlinked skill lists to `## Standalone Skills` rather than attaching them speculatively to an entry or inventing an Experience Entry.
- **Zero-Extrapolation Drafting**: Draft `## Contributions & Evidence` blocks strictly from facts in the source and confirmed user replies. When a sub-field (`Problem / Goal`, `Personal Action & Ownership`, `Tools & Skills`, or `Outcome / Scope Proxy`) is absent from the source and not clarified by the user, state `Not yet specified (see Open Gaps).` rather than inventing plausible filler. Keep extra uncategorized source context (e.g., links, coursework, raw notes) in `## Raw Notes`.
- **Explicit Gap Audit**: Before asking follow-up questions, surface specific issues found in the source text:
  - **Vague bullets** that obscure personal ownership (e.g., *"Helped with migrations"*, *"Worked on dashboards"*).
  - **Missing context** (unknown problem, team/organizational setting, or tools applied).
  - **Unquantified or unverified claims** (e.g., *"significantly improved performance"*, *"saved lots of time"*).
  - **Missing metadata** (unknown `start_date`, `end_date`, organization, or location).
- **Prioritizing Bounded Follow-Ups**: In multi-entry imports, focus the ~2–3 follow-up rounds (1–3 questions per turn) on the highest-impact gaps (typically recent or target-role-relevant entries, adapted to any active Industry Guide) or ask which entries the user wants to enrich now. Log all unaddressed gaps cleanly under each entry's `## Open Gaps` with `status: needs-followup`.
