# Single-Source Markdown-to-PDF Pipeline via Typst (with Pure-Markdown Fallback)

Unlike v1 (which excluded scripts entirely), v2 uses progressive enhancement for resume rendering: `resume.md` is the single canonical source of truth, compiled into a submission-ready `resume.pdf` (plus temporary per-page PNG previews for automated exact page-fit and visual inspection) via the **Typst** CLI, a bundled ATS-safe single-column `.typ` template (with a bundled SIL OFL sans-serif font loaded via `--font-path` alongside built-in `Libertinus Serif` for identical cross-OS pagination), and a minimal zero-external-dependency **Node.js ESM** wrapper (`scripts/render-resume.mjs`). When `typst` is unavailable (or in chat-only web AI), `resume-builder-build` falls back gracefully to `resume.md` without blocking.

## Considered Options

- **Pure-Markdown skill with zero bundled scripts (manual HTML print-to-PDF)**: Rejected because exact 1-page fit becomes guesswork without deterministic page-count verification and requires a manual browser print step on every revision.
- **HTML/CSS + headless Chromium / Playwright**: Rejected because deterministic page-count checks and preview screenshots require either Playwright (~300 MB browser + package installs) or fragile cross-OS PDF parsing and Chrome flag workarounds.
- **LaTeX (`pdflatex` / `xelatex`)**: Rejected due to multi-gigabyte TeX installations, slow builds, and brittle character escaping.
- **Python wrapper script instead of Node.js**: Rejected because `node` has one uniform binary name across Windows, macOS, and Linux (avoiding the Windows `python3` store-stub vs. macOS/Linux `python3` split) and is already present for most CLI coding-agent users.
- **System OS fonts instead of a bundled OFL font**: Rejected because OS font substitutions shift line wraps and page breaks between Windows, macOS, and Linux.
- **Bundled `.docx` export alongside PDF**: Deferred because Word pagination varies across viewers and fonts, adding a second layout stack without deterministic page-fit guarantees.

## Consequences

- `resume.md` and `resume.pdf` cannot drift out of sync: any manual edit to `resume.md` recompiles deterministically with no LLM call, and temporary preview PNGs live outside the **Application** folder so workspace output stays clean.
- Local PDF rendering requires only `node` and the lightweight `typst` binary (`winget` / `brew`), with zero `npm` or `pip` package installations.
