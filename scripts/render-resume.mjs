#!/usr/bin/env node
/**
 * Zero-external-dependency Node.js ESM render CLI for resume-builder-skills.
 *
 * Compiles a canonical Markdown resume (`resume.md`) with traceability YAML
 * frontmatter into a deterministic, ATS-safe single-column PDF via Typst,
 * exporting temporary per-page preview PNGs outside the Application / Baseline
 * Resume directory and returning structured JSON fit/overflow status.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SUITE_ROOT = path.resolve(__dirname, "..");
const TEMPLATE_PATH = path.join(SUITE_ROOT, "templates", "resume.typ");
const FONTS_DIR = path.join(SUITE_ROOT, "templates", "fonts");

const VALID_TYPES = new Set(["tailored-resume", "baseline-resume"]);
const VALID_FONTS = new Set(["sans", "serif"]);
const VALID_DENSITIES = new Set(["standard", "compact"]);
const VALID_ACCENTS = new Set(["none", "subtle"]);
const VALID_PAPERS = new Set(["letter", "a4"]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PREVIEW_PREFIX = "resume-builder-preview-";

function printJson(payload) {
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
}

function printHelp() {
  const help = `Usage:
  node scripts/render-resume.mjs <path/to/resume.md> [options]
  node scripts/render-resume.mjs --cleanup <preview-dir>

Options:
  --output <path>       Output PDF path (default: sibling resume.pdf)
  --preview-dir <dir>   Temp directory for per-page PNG previews (must be outside resume folder)
  --no-previews         Skip exporting temporary per-page preview PNGs
  --ppi <number>        Preview PNG resolution in PPI (default: 144)
  --cleanup <dir>       Remove a previously created temporary preview directory
  --help, -h            Show this help message
`;
  process.stdout.write(help);
}

function parseCliArgs(argv) {
  const opts = {
    input: null,
    output: null,
    previewDir: null,
    noPreviews: false,
    ppi: 144,
    cleanup: null,
    help: false,
    errors: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--no-previews") {
      opts.noPreviews = true;
    } else if (arg === "--output") {
      if (i + 1 >= argv.length) {
        opts.errors.push("Missing value for --output.");
      } else {
        opts.output = argv[++i];
      }
    } else if (arg === "--preview-dir") {
      if (i + 1 >= argv.length) {
        opts.errors.push("Missing value for --preview-dir.");
      } else {
        opts.previewDir = argv[++i];
      }
    } else if (arg === "--ppi") {
      if (i + 1 >= argv.length) {
        opts.errors.push("Missing value for --ppi.");
      } else {
        const val = Number(argv[++i]);
        if (!Number.isFinite(val) || val < 36 || val > 600) {
          opts.errors.push("--ppi must be a number between 36 and 600.");
        } else {
          opts.ppi = Math.round(val);
        }
      }
    } else if (arg === "--cleanup") {
      if (i + 1 >= argv.length) {
        opts.errors.push("Missing directory path for --cleanup.");
      } else {
        opts.cleanup = argv[++i];
      }
    } else if (arg.startsWith("-")) {
      opts.errors.push(`Unknown option: ${arg}`);
    } else if (!opts.input) {
      opts.input = arg;
    } else {
      opts.errors.push(`Unexpected positional argument: ${arg}`);
    }
  }

  return opts;
}

function isSubPath(parentDir, candidatePath) {
  const rel = path.relative(path.resolve(parentDir), path.resolve(candidatePath));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function handleCleanup(targetDir) {
  const resolved = path.resolve(targetDir);
  const tmpRoot = path.resolve(os.tmpdir());
  const baseName = path.basename(resolved);
  const safeToRemove =
    (isSubPath(tmpRoot, resolved) && resolved !== tmpRoot) ||
    baseName.startsWith(PREVIEW_PREFIX);

  if (!safeToRemove) {
    printJson({
      ok: false,
      status: "cleanup_refused",
      preview_dir: resolved,
      message:
        "Refusing to remove directory outside OS temp directory (and without 'resume-builder-preview-' prefix).",
    });
    process.exit(1);
  }

  const existed = fs.existsSync(resolved);
  if (existed) {
    fs.rmSync(resolved, { recursive: true, force: true });
  }

  printJson({
    ok: true,
    status: "cleaned",
    preview_dir: resolved,
    removed: existed,
  });
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Zero-dependency YAML subset parser for canonical resume frontmatter
// ---------------------------------------------------------------------------

function stripInlineComment(raw) {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble && ch === "\\") {
      escaped = true;
      continue;
    }
    if (!inDouble && ch === "'") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === "#" && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trimEnd();
    }
  }
  return raw.trimEnd();
}

function parseScalar(raw) {
  const trimmed = stripInlineComment(raw).trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "~") return "";
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "[]") return [];
  if (trimmed === "{}") return {};

  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    const items = [];
    let current = "";
    let inSingle = false;
    let inDouble = false;
    let escaped = false;

    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (escaped) {
        current += ch;
        escaped = false;
        continue;
      }
      if (inDouble && ch === "\\") {
        current += ch;
        escaped = true;
        continue;
      }
      if (!inDouble && ch === "'") {
        inSingle = !inSingle;
        current += ch;
        continue;
      }
      if (!inSingle && ch === '"') {
        inDouble = !inDouble;
        current += ch;
        continue;
      }
      if (!inSingle && !inDouble && ch === ",") {
        items.push(parseScalar(current));
        current = "";
        continue;
      }
      current += ch;
    }
    if (inSingle || inDouble) {
      throw new Error(`Unclosed quote in inline array: ${trimmed}`);
    }
    if (current.trim() !== "") {
      items.push(parseScalar(current));
    }
    return items;
  }

  if (trimmed.startsWith('"')) {
    if (!trimmed.endsWith('"') || trimmed.length < 2) {
      throw new Error(`Unclosed double-quoted string: ${trimmed}`);
    }
    return trimmed
      .slice(1, -1)
      .replace(/\\(["\\ntr])/g, (_, c) => {
        if (c === "n") return "\n";
        if (c === "t") return "\t";
        if (c === "r") return "\r";
        return c;
      });
  }

  if (trimmed.startsWith("'")) {
    if (!trimmed.endsWith("'") || trimmed.length < 2) {
      throw new Error(`Unclosed single-quoted string: ${trimmed}`);
    }
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }

  if (/^-?\d+$/.test(trimmed)) {
    return Number.parseInt(trimmed, 10);
  }
  if (/^-?\d+\.\d+$/.test(trimmed)) {
    return Number.parseFloat(trimmed);
  }

  return trimmed;
}

function splitKeyValue(text, lineNum) {
  const match = text.match(/^([A-Za-z0-9_-]+)\s*:(?:\s+(.*)|\s*)$/);
  if (!match) {
    throw new Error(`Frontmatter line ${lineNum}: expected 'key: value', got '${text}'`);
  }
  return {
    key: match[1],
    rawVal: match[2] ?? "",
  };
}

function parseYamlLines(lines) {
  const tokens = [];
  for (let idx = 0; idx < lines.length; idx++) {
    const rawLine = lines[idx];
    const lineNum = idx + 2; // account for opening '---'
    if (rawLine.trim() === "" || rawLine.trim().startsWith("#")) continue;
    if (/^\t/.test(rawLine)) {
      throw new Error(
        `Frontmatter line ${lineNum}: tabs are not allowed for indentation; use spaces.`
      );
    }
    const indent = rawLine.match(/^ */)[0].length;
    const text = rawLine.slice(indent);
    tokens.push({ indent, text, lineNum });
  }

  let pos = 0;

  function parseBlock(minIndent) {
    if (pos >= tokens.length) return {};
    if (tokens[pos].text.startsWith("- ") || tokens[pos].text === "-") {
      return parseList(tokens[pos].indent);
    }
    return parseMap(minIndent);
  }

  function parseList(listIndent) {
    const arr = [];
    while (pos < tokens.length && tokens[pos].indent === listIndent) {
      const tok = tokens[pos];
      if (!(tok.text.startsWith("- ") || tok.text === "-")) break;
      const rest = tok.text === "-" ? "" : tok.text.slice(2).trim();
      pos++;

      if (rest === "") {
        if (pos < tokens.length && tokens[pos].indent > listIndent) {
          arr.push(parseBlock(tokens[pos].indent));
        } else {
          arr.push("");
        }
        continue;
      }

      // Check if list item is an inline map entry like `- label: LinkedIn`
      const kvMatch = rest.match(/^([A-Za-z0-9_-]+)\s*:(?:\s+(.*)|\s*)$/);
      if (kvMatch && !rest.startsWith('"') && !rest.startsWith("'")) {
        const obj = {};
        const key = kvMatch[1];
        const rawVal = kvMatch[2] ?? "";
        if (rawVal === "") {
          if (pos < tokens.length && tokens[pos].indent > listIndent + 2) {
            obj[key] = parseBlock(tokens[pos].indent);
          } else {
            obj[key] = "";
          }
        } else {
          obj[key] = parseScalar(rawVal);
        }

        // Parse any sibling keys indented under this list item
        while (pos < tokens.length && tokens[pos].indent > listIndent) {
          const subTok = tokens[pos];
          if (subTok.text.startsWith("- ") || subTok.text === "-") break;
          const { key: subKey, rawVal: subRawVal } = splitKeyValue(subTok.text, subTok.lineNum);
          pos++;
          if (subRawVal === "") {
            if (pos < tokens.length && tokens[pos].indent > subTok.indent) {
              obj[subKey] = parseBlock(tokens[pos].indent);
            } else {
              obj[subKey] = "";
            }
          } else {
            obj[subKey] = parseScalar(subRawVal);
          }
        }
        arr.push(obj);
      } else {
        arr.push(parseScalar(rest));
      }
    }
    return arr;
  }

  function parseMap(mapIndent) {
    const obj = {};
    while (pos < tokens.length && tokens[pos].indent >= mapIndent) {
      const tok = tokens[pos];
      if (tok.indent > mapIndent) {
        throw new Error(
          `Frontmatter line ${tok.lineNum}: unexpected indentation (${tok.indent} spaces, expected ${mapIndent}).`
        );
      }
      if (tok.text.startsWith("- ") || tok.text === "-") break;

      const { key, rawVal } = splitKeyValue(tok.text, tok.lineNum);
      pos++;

      if (rawVal === "") {
        if (pos < tokens.length && tokens[pos].indent > mapIndent) {
          obj[key] = parseBlock(tokens[pos].indent);
        } else {
          obj[key] = "";
        }
      } else {
        obj[key] = parseScalar(rawVal);
      }
    }
    return obj;
  }

  return parseMap(0);
}

function extractFrontmatterAndBody(markdown) {
  const normalized = markdown.replace(/^\uFEFF/, "");
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) {
    return {
      frontmatter: null,
      body: normalized,
      error:
        "Missing or unclosed YAML frontmatter. Canonical resume.md must begin with '---' and close frontmatter with '---'.",
    };
  }

  try {
    const fmLines = match[1].split(/\r?\n/);
    const frontmatter = parseYamlLines(fmLines);
    return { frontmatter, body: match[2], error: null };
  } catch (err) {
    return {
      frontmatter: null,
      body: match[2],
      error: `Malformed YAML frontmatter: ${err.message}`,
    };
  }
}

// ---------------------------------------------------------------------------
// Inline Markdown span parser & body parser
// ---------------------------------------------------------------------------

function parseInlineSpans(text) {
  const spans = [];
  const pattern =
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

  let lastIndex = 0;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ t: "text", v: text.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      spans.push({ t: "link", v: match[1], url: match[2] });
    } else if (match[3] !== undefined) {
      spans.push({ t: "bold_italic", v: match[3] });
    } else if (match[4] !== undefined) {
      spans.push({ t: "bold", v: match[4] });
    } else if (match[5] !== undefined) {
      spans.push({ t: "italic", v: match[5] });
    } else if (match[6] !== undefined) {
      spans.push({ t: "code", v: match[6] });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    spans.push({ t: "text", v: text.slice(lastIndex) });
  }
  return spans;
}

function splitEntryHeading(rawHeading) {
  const pipeIdx = rawHeading.indexOf("|");
  if (pipeIdx === -1) {
    return {
      title_spans: parseInlineSpans(rawHeading.trim()),
      org_spans: [],
    };
  }
  const titlePart = rawHeading.slice(0, pipeIdx).trim();
  const orgPart = rawHeading.slice(pipeIdx + 1).trim();
  return {
    title_spans: parseInlineSpans(titlePart),
    org_spans: orgPart ? parseInlineSpans(orgPart) : [],
  };
}

function parseMetaLine(line) {
  const trimmed = line.trim();
  // Match single-asterisk italicized metadata line: *Location | Dates* or *Dates*
  const match = trimmed.match(/^\*([^*]+)\*$/);
  if (!match) return null;
  const inner = match[1].trim();
  const pipeIdx = inner.indexOf("|");
  if (pipeIdx === -1) {
    return { location: "", dates: inner };
  }
  return {
    location: inner.slice(0, pipeIdx).trim(),
    dates: inner.slice(pipeIdx + 1).trim(),
  };
}

function parseResumeBody(body) {
  const lines = body.split(/\r?\n/);
  const sections = [];
  let currentSection = null;
  let currentEntry = null;
  let paraBuffer = [];
  let expectEntryMeta = false;

  const flushParagraph = () => {
    if (paraBuffer.length === 0) return;
    const text = paraBuffer.join(" ").trim();
    paraBuffer = [];
    if (!text) return;
    const spans = parseInlineSpans(text);
    if (currentEntry) {
      currentEntry.paragraphs.push(spans);
    } else if (currentSection) {
      currentSection.paragraphs.push(spans);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (trimmed === "") {
      flushParagraph();
      continue;
    }

    // Ignore optional top-level H1 (# Name) before first section
    if (!currentSection && /^#\s+/.test(trimmed)) {
      continue;
    }

    // Section heading (## Title)
    const h2Match = trimmed.match(/^##\s+(.+)$/);
    if (h2Match) {
      flushParagraph();
      currentEntry = null;
      expectEntryMeta = false;
      currentSection = {
        title: h2Match[1].trim(),
        paragraphs: [],
        bullets: [],
        entries: [],
      };
      sections.push(currentSection);
      continue;
    }

    if (!currentSection) {
      // Ignore stray text before the first ## section
      continue;
    }

    // Entry heading (### Title | Organization)
    const h3Match = trimmed.match(/^###\s+(.+)$/);
    if (h3Match) {
      flushParagraph();
      const { title_spans, org_spans } = splitEntryHeading(h3Match[1]);
      currentEntry = {
        title_spans,
        org_spans,
        location: "",
        dates: "",
        paragraphs: [],
        bullets: [],
      };
      currentSection.entries.push(currentEntry);
      expectEntryMeta = true;
      continue;
    }

    // Optional metadata line immediately after ### heading
    if (expectEntryMeta && currentEntry) {
      const meta = parseMetaLine(trimmed);
      expectEntryMeta = false;
      if (meta) {
        currentEntry.location = meta.location;
        currentEntry.dates = meta.dates;
        continue;
      }
    }

    // Bullet item (- text or * text)
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      flushParagraph();
      expectEntryMeta = false;
      const spans = parseInlineSpans(bulletMatch[1].trim());
      if (currentEntry) {
        currentEntry.bullets.push(spans);
      } else {
        currentSection.bullets.push(spans);
      }
      continue;
    }

    // Regular paragraph text
    expectEntryMeta = false;
    paraBuffer.push(trimmed);
  }

  flushParagraph();
  return sections;
}

// ---------------------------------------------------------------------------
// Schema validation
// ---------------------------------------------------------------------------

function validateResume(frontmatter, sections) {
  const errors = [];

  if (!frontmatter || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
    return { errors: ["Frontmatter must be a YAML key-value mapping."], normalizedStyle: null };
  }

  if (typeof frontmatter.type !== "string" || !VALID_TYPES.has(frontmatter.type)) {
    errors.push(
      `Field 'type' is required and must be one of: ${[...VALID_TYPES].join(", ")}.`
    );
  }

  if (typeof frontmatter.target_role !== "string" || frontmatter.target_role.trim() === "") {
    errors.push("Field 'target_role' is required and must be a non-empty string.");
  }

  if (frontmatter.type === "tailored-resume") {
    if (typeof frontmatter.company !== "string" || frontmatter.company.trim() === "") {
      errors.push(
        "Field 'company' is required for 'tailored-resume' (use 'Confidential' if unnamed)."
      );
    }
  }

  if (!Array.isArray(frontmatter.source_entries)) {
    errors.push("Field 'source_entries' is required and must be a list of Experience Entry IDs.");
  } else {
    for (let i = 0; i < frontmatter.source_entries.length; i++) {
      const id = frontmatter.source_entries[i];
      if (typeof id !== "string" || id.trim() === "") {
        errors.push(`Field 'source_entries[${i}]' must be a non-empty string.`);
      }
    }
  }

  if (
    typeof frontmatter.page_target !== "number" ||
    !Number.isInteger(frontmatter.page_target) ||
    frontmatter.page_target < 1 ||
    frontmatter.page_target > 2
  ) {
    errors.push("Field 'page_target' is required and must be an integer (1 or 2).");
  }

  if (typeof frontmatter.last_updated !== "string" || !DATE_RE.test(frontmatter.last_updated)) {
    errors.push("Field 'last_updated' is required and must use YYYY-MM-DD format.");
  }

  // Validate header object
  const header = frontmatter.header;
  if (!header || typeof header !== "object" || Array.isArray(header)) {
    errors.push("Field 'header' is required and must be an object with 'name' and 'email'.");
  } else {
    if (typeof header.name !== "string" || header.name.trim() === "") {
      errors.push("Field 'header.name' is required and must be a non-empty string.");
    }
    if (typeof header.email !== "string" || header.email.trim() === "") {
      errors.push("Field 'header.email' is required and must be a non-empty string.");
    }
    if (header.links !== undefined && header.links !== "") {
      if (!Array.isArray(header.links)) {
        errors.push("Field 'header.links' must be a list of { label, url } objects.");
      } else {
        header.links.forEach((link, idx) => {
          if (!link || typeof link !== "object" || Array.isArray(link)) {
            errors.push(`Field 'header.links[${idx}]' must be an object with 'label' and 'url'.`);
          } else if (typeof link.url !== "string" || link.url.trim() === "") {
            errors.push(`Field 'header.links[${idx}].url' must be a non-empty string.`);
          }
        });
      }
    }
  }

  // Validate optional style object and apply defaults
  const rawStyle = frontmatter.style;
  const normalizedStyle = {
    font: "sans",
    density: "standard",
    accent: "none",
    paper: "letter",
  };

  if (rawStyle !== undefined && rawStyle !== "") {
    if (typeof rawStyle !== "object" || Array.isArray(rawStyle)) {
      errors.push("Field 'style' must be an object (font, density, accent, paper).");
    } else {
      if (rawStyle.font !== undefined && rawStyle.font !== "") {
        if (typeof rawStyle.font !== "string" || !VALID_FONTS.has(rawStyle.font)) {
          errors.push(`Field 'style.font' must be one of: ${[...VALID_FONTS].join(", ")}.`);
        } else {
          normalizedStyle.font = rawStyle.font;
        }
      }
      if (rawStyle.density !== undefined && rawStyle.density !== "") {
        if (typeof rawStyle.density !== "string" || !VALID_DENSITIES.has(rawStyle.density)) {
          errors.push(
            `Field 'style.density' must be one of: ${[...VALID_DENSITIES].join(", ")}.`
          );
        } else {
          normalizedStyle.density = rawStyle.density;
        }
      }
      if (rawStyle.accent !== undefined && rawStyle.accent !== "") {
        if (typeof rawStyle.accent !== "string" || !VALID_ACCENTS.has(rawStyle.accent)) {
          errors.push(`Field 'style.accent' must be one of: ${[...VALID_ACCENTS].join(", ")}.`);
        } else {
          normalizedStyle.accent = rawStyle.accent;
        }
      }
      if (rawStyle.paper !== undefined && rawStyle.paper !== "") {
        if (typeof rawStyle.paper !== "string" || !VALID_PAPERS.has(rawStyle.paper)) {
          errors.push(`Field 'style.paper' must be one of: ${[...VALID_PAPERS].join(", ")}.`);
        } else {
          normalizedStyle.paper = rawStyle.paper;
        }
      }
    }
  }

  if (sections.length === 0) {
    errors.push("Resume body must contain at least one '## <Section>' heading.");
  }

  return { errors, normalizedStyle };
}

// ---------------------------------------------------------------------------
// Typst execution
// ---------------------------------------------------------------------------

function detectTypst() {
  const res = spawnSync("typst", ["--version"], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (res.error || res.status !== 0) {
    return { available: false, version: null };
  }
  return { available: true, version: (res.stdout || "").trim() };
}

function collectWarnings(stderr) {
  if (!stderr) return [];
  return stderr
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && /^warning:/i.test(line));
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (opts.errors.length > 0) {
    printJson({
      ok: false,
      status: "cli_error",
      errors: opts.errors,
    });
    process.exit(1);
  }

  if (opts.cleanup) {
    handleCleanup(opts.cleanup);
    return;
  }

  if (!opts.input) {
    printJson({
      ok: false,
      status: "cli_error",
      errors: ["Missing required input path to canonical resume.md."],
    });
    process.exit(1);
  }

  const inputPath = path.resolve(opts.input);
  if (!fs.existsSync(inputPath)) {
    printJson({
      ok: false,
      status: "validation_error",
      input_path: inputPath,
      errors: [`Input file not found: ${inputPath}`],
    });
    process.exit(1);
  }

  const inputDir = path.dirname(inputPath);
  const outputPdf = opts.output
    ? path.resolve(opts.output)
    : path.join(inputDir, `${path.basename(inputPath, path.extname(inputPath))}.pdf`);

  // Ensure explicit preview-dir is outside the resume directory
  if (opts.previewDir && isSubPath(inputDir, opts.previewDir)) {
    printJson({
      ok: false,
      status: "validation_error",
      input_path: inputPath,
      errors: [
        `--preview-dir (${path.resolve(opts.previewDir)}) must be outside the resume directory (${inputDir}).`,
      ],
    });
    process.exit(1);
  }

  const rawMarkdown = fs.readFileSync(inputPath, "utf8");
  const { frontmatter, body, error: fmError } = extractFrontmatterAndBody(rawMarkdown);

  if (fmError) {
    printJson({
      ok: false,
      status: "validation_error",
      input_path: inputPath,
      errors: [fmError],
    });
    process.exit(1);
  }

  const sections = parseResumeBody(body);
  const { errors, normalizedStyle } = validateResume(frontmatter, sections);

  if (errors.length > 0) {
    printJson({
      ok: false,
      status: "validation_error",
      input_path: inputPath,
      errors,
    });
    process.exit(1);
  }

  // Graceful fallback when Typst is unavailable on PATH
  const typstInfo = detectTypst();
  if (!typstInfo.available) {
    printJson({
      ok: false,
      status: "typst_unavailable",
      typst_available: false,
      input_path: inputPath,
      output_pdf: null,
      page_count: null,
      target_pages: frontmatter.page_target,
      style: normalizedStyle,
      preview_dir: null,
      preview_images: [],
      message:
        "Typst CLI ('typst') was not found on PATH. Your canonical resume.md is untouched. Install Typst (e.g. 'winget install Typst.Typst' on Windows or 'brew install typst' on macOS) to compile PDF locally.",
    });
    process.exit(0);
  }

  // Verify bundled template and fonts exist
  if (!fs.existsSync(TEMPLATE_PATH)) {
    printJson({
      ok: false,
      status: "template_error",
      input_path: inputPath,
      errors: [`Bundled Typst template not found at ${TEMPLATE_PATH}`],
    });
    process.exit(1);
  }

  const renderData = {
    type: frontmatter.type,
    target_role: frontmatter.target_role,
    company: frontmatter.company || "",
    style: normalizedStyle,
    header: {
      name: frontmatter.header.name,
      headline: frontmatter.header.headline || "",
      location: frontmatter.header.location || "",
      email: frontmatter.header.email,
      phone: frontmatter.header.phone || "",
      links: Array.isArray(frontmatter.header.links) ? frontmatter.header.links : [],
    },
    sections,
  };

  // Stage template + JSON data in an OS temp directory so --root works cleanly across drives
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "resume-builder-stage-"));
  let previewDir = null;
  let createdPreviewDir = false;

  try {
    const stagedTemplate = path.join(stagingDir, "resume.typ");
    const stagedData = path.join(stagingDir, "resume-data.json");
    const stagedPdf = path.join(stagingDir, "output.pdf");

    fs.copyFileSync(TEMPLATE_PATH, stagedTemplate);
    fs.writeFileSync(stagedData, JSON.stringify(renderData, null, 2), "utf8");

    const commonArgs = [
      "--root",
      stagingDir,
      "--ignore-system-fonts",
      "--font-path",
      FONTS_DIR,
    ];

    // 1. Compile PDF into staging directory first (atomic: zero partial artifacts on failure)
    const pdfRes = spawnSync(
      "typst",
      ["compile", ...commonArgs, stagedTemplate, stagedPdf],
      { encoding: "utf8", windowsHide: true }
    );

    if (pdfRes.status !== 0) {
      printJson({
        ok: false,
        status: "compile_error",
        typst_available: true,
        typst_version: typstInfo.version,
        input_path: inputPath,
        errors: [
          `Typst PDF compilation failed (exit ${pdfRes.status}): ${(pdfRes.stderr || "").trim()}`,
        ],
      });
      process.exit(1);
    }

    const warnings = collectWarnings(pdfRes.stderr);

    // 2. Query exact page count from Typst layout engine
    const queryRes = spawnSync(
      "typst",
      ["query", ...commonArgs, stagedTemplate, "<page-count>", "--field", "value", "--one"],
      { encoding: "utf8", windowsHide: true }
    );

    let pageCount = null;
    if (queryRes.status === 0) {
      const parsedCount = Number.parseInt((queryRes.stdout || "").trim(), 10);
      if (Number.isInteger(parsedCount) && parsedCount > 0) {
        pageCount = parsedCount;
      }
    }

    // 3. Export temporary per-page preview PNGs outside the resume directory
    let previewImages = [];
    if (!opts.noPreviews) {
      if (opts.previewDir) {
        previewDir = path.resolve(opts.previewDir);
        fs.mkdirSync(previewDir, { recursive: true });
      } else {
        previewDir = fs.mkdtempSync(path.join(os.tmpdir(), PREVIEW_PREFIX));
        createdPreviewDir = true;
      }

      const previewPattern = path.join(previewDir, "page-{p}.png");
      const pngRes = spawnSync(
        "typst",
        [
          "compile",
          ...commonArgs,
          "--format",
          "png",
          "--ppi",
          String(opts.ppi),
          stagedTemplate,
          previewPattern,
        ],
        { encoding: "utf8", windowsHide: true }
      );

      if (pngRes.status !== 0) {
        if (createdPreviewDir && previewDir && fs.existsSync(previewDir)) {
          fs.rmSync(previewDir, { recursive: true, force: true });
        }
        printJson({
          ok: false,
          status: "preview_error",
          typst_available: true,
          typst_version: typstInfo.version,
          input_path: inputPath,
          errors: [
            `Typst preview PNG export failed (exit ${pngRes.status}): ${(pngRes.stderr || "").trim()}`,
          ],
        });
        process.exit(1);
      }

      warnings.push(...collectWarnings(pngRes.stderr));

      previewImages = fs
        .readdirSync(previewDir)
        .filter((f) => /^page-\d+\.png$/.test(f))
        .sort((a, b) => {
          const na = Number.parseInt(a.match(/\d+/)[0], 10);
          const nb = Number.parseInt(b.match(/\d+/)[0], 10);
          return na - nb;
        })
        .map((f) => path.join(previewDir, f));

      if (pageCount === null && previewImages.length > 0) {
        pageCount = previewImages.length;
      }
    }

    if (pageCount === null) {
      printJson({
        ok: false,
        status: "compile_error",
        typst_available: true,
        typst_version: typstInfo.version,
        input_path: inputPath,
        errors: ["Unable to determine compiled PDF page count from Typst."],
      });
      process.exit(1);
    }

    // 4. Commit compiled PDF to destination (cross-drive safe via copyFileSync)
    fs.mkdirSync(path.dirname(outputPdf), { recursive: true });
    fs.copyFileSync(stagedPdf, outputPdf);

    const uniqueWarnings = [...new Set(warnings)];
    const fitStatus = pageCount <= frontmatter.page_target ? "fit" : "overflow";

    printJson({
      ok: true,
      status: fitStatus,
      typst_available: true,
      typst_version: typstInfo.version,
      input_path: inputPath,
      output_pdf: outputPdf,
      page_count: pageCount,
      target_pages: frontmatter.page_target,
      style: normalizedStyle,
      preview_dir: previewDir,
      preview_images: previewImages,
      warnings: uniqueWarnings,
    });
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

main();
