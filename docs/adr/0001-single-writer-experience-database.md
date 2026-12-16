# Single-Writer Experience Database (v2 Skills Are Read-Only)

Downstream skills (`resume-builder-match` and `resume-builder-build`) treat the **Experience Database** (`profile.md`, `skills.md`, `industry-guide.md`, and all Experience Entry files) as strictly read-only. Only `resume-builder-interview` mutates database records and synchronizes `skills.md`.

## Considered Options

- **Inline backfill inside v2 skills**: Rejected because it would duplicate Experience Entry validation, slug stability, and `skills.md` synchronization rules across multiple skills, risking schema drift.
- **Session-only unpersisted overrides**: Rejected because allowing ad-hoc facts in a single resume draft breaks resume-to-database traceability and complicates future auditing (`resume-builder-review`).

## Consequences

- Every claim in a **Tailored Resume** or **Baseline Resume** traces directly back to a persisted record in the **Experience Database**.
- When matching or drafting uncovers a newly remembered metric or an unresolved **Open Gap**, v2 surfaces it explicitly and directs the user to update the database via `resume-builder-interview` first.
