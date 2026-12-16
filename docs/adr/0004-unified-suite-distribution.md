# Unified Whole-Suite Distribution with Shared Repo Root

With v2 expanding the playbook to three coordinated skills (`resume-builder-interview`, `resume-builder-match`, `resume-builder-build`) plus shared schemas and a Typst renderer, the repository moves from isolated single-folder skill copies to one unified downloadable suite. Canonical `schema/`, `templates/`, and `scripts/` live once at the repo root, distributed via native plugin manifests (`plugin.json` for Antigravity, `.claude-plugin/plugin.json` for Claude Code) and cross-OS whole-suite installers (`install.ps1` / `install.sh`) for Antigravity, Claude Code, Cursor, Codex, and Gemini CLI.

## Considered Options

- **100% self-contained per-skill folders (v1 approach)**: Rejected for v2 because duplicating schemas, templates, and renderer scripts across three skills risks silent drift and forces users to install and update skills piecemeal.
- **Plugin-only distribution (Antigravity & Claude Code only)**: Rejected because it would drop first-class installation for Cursor, Codex, and Gemini CLI users.

## Consequences

- Single source of truth in Git for all schemas, templates, and rendering scripts.
- Users install the whole playbook in one step (via plugin install or `install.ps1` / `install.sh`), and the installer bundles shared assets into flat skill directories for non-plugin agents without relying on Windows symlinks.
- Bare manual `cp -R skills/<one-skill>` is no longer the primary install path (replaced by plugin install or the suite installer).
