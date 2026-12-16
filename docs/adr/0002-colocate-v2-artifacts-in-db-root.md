# Co-Locate v2 Application and Resume Artifacts Inside `<db-root>`

Generated v2 artifacts — per-opportunity **Application** folders (`<db-root>/applications/<slug>/`) and **Baseline Resumes** (`<db-root>/resumes/<slug>/`) — live inside the same `<db-root>` directory as the user's **Experience Database** rather than in a separate sibling directory at workspace root.

## Considered Options

- **Sibling directories outside `<db-root>` (`./applications/`, `./resumes/`)**: Rejected because it splits private career data across multiple folders when `<db-root>` is `./experience-db/`, breaking single-directory portability and `.gitignore` isolation (`/experience-db/`).
- **Ephemeral / user-chosen path per run**: Rejected because `resume-builder-build` (and future `resume-builder-review`) need a predictable workspace-relative location to discover saved **Match Briefs** and **Job Descriptions**.

## Consequences

- Dedicated private career repositories (`<db-root>` = `./`) and workspace-local subdirectories (`<db-root>` = `./experience-db/`) share one identical layout and privacy boundary.
- `<db-root>` now holds both canonical source records (written only by `resume-builder-interview`) and derived v2 outputs (`applications/`, `resumes/`).
