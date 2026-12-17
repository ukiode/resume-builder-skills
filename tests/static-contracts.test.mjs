import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");

const IGNORED_DIRS = new Set([".git", "node_modules", "experience-db"]);

function toRepoRelPath(filePath) {
  return path.relative(REPO_ROOT, filePath).replace(/\\/g, "/");
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;

  const lines = match[1].split(/\r?\n/);
  const data = {};
  let currentKey = null;
  let blockMode = false;
  let blockLines = [];

  const flushBlock = () => {
    if (currentKey && blockMode) {
      data[currentKey] = blockLines.join(" ").trim();
      blockMode = false;
      blockLines = [];
      currentKey = null;
    }
  };

  for (const line of lines) {
    if (blockMode) {
      if (/^[ \t]+/.test(line) || line.trim() === "") {
        if (line.trim() !== "") blockLines.push(line.trim());
        continue;
      }
      flushBlock();
    }

    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawVal] = kv;
    const val = rawVal.trim();

    if (val === ">" || val === ">-" || val === "|" || val === "|-") {
      currentKey = key;
      blockMode = true;
      blockLines = [];
    } else if (val !== "") {
      data[key] = val.replace(/^["']|["']$/g, "");
    }
  }
  flushBlock();
  return data;
}

function stripFencedAndInlineCode(markdown) {
  const lines = markdown.split(/\r?\n/);
  const kept = [];
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen) {
        inFence = false;
      }
      continue;
    }
    if (!inFence) {
      kept.push(line.replace(/`[^`]*`/g, ""));
    }
  }
  return kept.join("\n");
}

function extractMarkdownLinks(markdown) {
  const cleaned = stripFencedAndInlineCode(markdown);
  const links = [];
  const regex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(cleaned)) !== null) {
    const rawTarget = match[1].trim();
    const target = rawTarget.split(/\s+/)[0].replace(/^<|>$/g, "");
    if (target) links.push(target);
  }
  return links;
}

describe("Unified repository layout contracts", () => {
  it("stores canonical shared schemas once at schema/ with zero duplicates", () => {
    const requiredSchemas = ["database-schema.md", "match-brief-schema.md", "resume-schema.md"];
    const allFiles = walkFiles(REPO_ROOT);

    for (const schemaName of requiredSchemas) {
      const canonicalPath = path.join(REPO_ROOT, "schema", schemaName);
      assert.equal(
        fs.existsSync(canonicalPath),
        true,
        `Expected canonical schema at schema/${schemaName}`
      );

      const schemaCopies = allFiles
        .filter((f) => path.basename(f) === schemaName)
        .map(toRepoRelPath);

      assert.deepEqual(schemaCopies, [`schema/${schemaName}`]);
    }
  });

  it("includes domain glossary and ADR-0001 through ADR-0004", () => {
    const requiredDocs = [
      "GLOSSARY.md",
      "docs/adr/0001-single-writer-experience-database.md",
      "docs/adr/0002-colocate-v2-artifacts-in-db-root.md",
      "docs/adr/0003-typst-single-source-pdf-pipeline.md",
      "docs/adr/0004-unified-suite-distribution.md",
    ];

    for (const relPath of requiredDocs) {
      const fullPath = path.join(REPO_ROOT, relPath);
      assert.equal(fs.existsSync(fullPath), true, `Missing required doc: ${relPath}`);
      const content = fs.readFileSync(fullPath, "utf8").trim();
      assert.ok(content.length > 0, `Empty required doc: ${relPath}`);
    }
  });

  it("validates agentskills.io frontmatter on every skill SKILL.md", () => {
    const skillsDir = path.join(REPO_ROOT, "skills");
    const skillDirs = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);

    assert.ok(
      skillDirs.length >= 3,
      "Expected resume-builder-interview, resume-builder-match, and resume-builder-build under skills/"
    );
    assert.ok(skillDirs.includes("resume-builder-interview"), "Missing skills/resume-builder-interview");
    assert.ok(skillDirs.includes("resume-builder-match"), "Missing skills/resume-builder-match");
    assert.ok(skillDirs.includes("resume-builder-build"), "Missing skills/resume-builder-build");

    for (const dirName of skillDirs) {
      const skillFile = path.join(skillsDir, dirName, "SKILL.md");
      assert.equal(fs.existsSync(skillFile), true, `Missing SKILL.md in skills/${dirName}`);

      const content = fs.readFileSync(skillFile, "utf8");
      const fm = parseFrontmatter(content);
      assert.ok(fm, `Missing or malformed YAML frontmatter in skills/${dirName}/SKILL.md`);

      assert.equal(
        fm.name,
        dirName,
        `Frontmatter name "${fm.name}" must match directory name "${dirName}"`
      );
      assert.match(
        fm.name,
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        `Skill name "${fm.name}" must be lowercase kebab-case`
      );
      assert.ok(
        fm.name.length <= 64,
        `Skill name "${fm.name}" exceeds 64-character agentskills.io limit`
      );

      assert.equal(
        typeof fm.description,
        "string",
        `Missing frontmatter description in skills/${dirName}/SKILL.md`
      );
      assert.ok(
        fm.description.length > 0 && fm.description.length <= 1024,
        `Skill description in skills/${dirName}/SKILL.md must be 1..1024 chars`
      );
    }
  });

  it("has zero broken relative links across all Markdown files in the unified suite", () => {
    const mdFiles = walkFiles(REPO_ROOT).filter((f) => f.endsWith(".md"));
    const broken = [];

    for (const mdFile of mdFiles) {
      const content = fs.readFileSync(mdFile, "utf8");
      const links = extractMarkdownLinks(content);

      for (const link of links) {
        if (
          link.startsWith("http://") ||
          link.startsWith("https://") ||
          link.startsWith("mailto:") ||
          link.startsWith("#")
        ) {
          continue;
        }

        const [filePart] = link.split("#");
        if (!filePart) continue;

        const resolved = path.resolve(path.dirname(mdFile), filePart);
        if (!fs.existsSync(resolved)) {
          broken.push({
            source: toRepoRelPath(mdFile),
            link,
            resolved: toRepoRelPath(resolved),
          });
        }
      }
    }

    assert.deepEqual(
      broken,
      [],
      `Found broken relative links:\n${JSON.stringify(broken, null, 2)}`
    );
  });

  it("validates Antigravity and Claude Code native plugin manifests and exposed skills", () => {
    const expectedSkills = [
      "resume-builder-interview",
      "resume-builder-match",
      "resume-builder-build",
    ];
    const allowedAntigravityKeys = new Set([
      "name",
      "displayName",
      "version",
      "description",
      "logo",
      "suggestedPrompts",
      "author",
      "homepage",
      "repository",
      "disabled",
    ]);

    // 1. Antigravity plugin.json at suite root
    const agyManifestPath = path.join(REPO_ROOT, "plugin.json");
    assert.equal(fs.existsSync(agyManifestPath), true, "Missing root plugin.json");
    const agyManifest = JSON.parse(fs.readFileSync(agyManifestPath, "utf8"));
    assert.equal(agyManifest.name, "resume-builder");
    assert.match(agyManifest.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
    assert.equal(typeof agyManifest.description, "string");
    assert.ok(agyManifest.description.trim().length > 0);

    for (const key of Object.keys(agyManifest)) {
      assert.ok(
        allowedAntigravityKeys.has(key),
        `Unexpected top-level field "${key}" in plugin.json`
      );
    }

    if (agyManifest.logo) {
      assert.ok(!path.isAbsolute(agyManifest.logo), "plugin.json logo must be relative");
      assert.equal(
        fs.existsSync(path.resolve(REPO_ROOT, agyManifest.logo)),
        true,
        `plugin.json logo path missing: ${agyManifest.logo}`
      );
    }

    for (const skillName of expectedSkills) {
      assert.equal(
        fs.existsSync(path.join(REPO_ROOT, "skills", skillName, "SKILL.md")),
        true,
        `Antigravity plugin layout missing skills/${skillName}/SKILL.md`
      );
    }

    // 2. Claude Code .claude-plugin/plugin.json at suite root
    const claudeManifestPath = path.join(REPO_ROOT, ".claude-plugin", "plugin.json");
    assert.equal(
      fs.existsSync(claudeManifestPath),
      true,
      "Missing .claude-plugin/plugin.json"
    );
    const claudeManifest = JSON.parse(fs.readFileSync(claudeManifestPath, "utf8"));
    assert.equal(claudeManifest.name, "resume-builder");
    assert.match(claudeManifest.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
    assert.equal(typeof claudeManifest.description, "string");
    assert.ok(claudeManifest.description.trim().length > 0);

    const skillsEntries = Array.isArray(claudeManifest.skills)
      ? claudeManifest.skills
      : claudeManifest.skills
        ? [claudeManifest.skills]
        : ["./skills"];

    const discoveredSkills = new Set();
    for (const relSkillRoot of skillsEntries) {
      assert.equal(
        relSkillRoot.startsWith("./"),
        true,
        `Claude plugin skills path must start with "./": ${relSkillRoot}`
      );
      const resolvedRoot = path.resolve(REPO_ROOT, relSkillRoot);
      assert.ok(
        resolvedRoot === REPO_ROOT || resolvedRoot.startsWith(REPO_ROOT + path.sep),
        `Claude plugin skills path escapes suite root: ${relSkillRoot}`
      );
      assert.equal(
        fs.existsSync(resolvedRoot),
        true,
        `Claude plugin skills path does not exist: ${relSkillRoot}`
      );

      for (const entry of fs.readdirSync(resolvedRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        if (fs.existsSync(path.join(resolvedRoot, entry.name, "SKILL.md"))) {
          discoveredSkills.add(entry.name);
        }
      }
    }

    for (const skillName of expectedSkills) {
      assert.ok(
        discoveredSkills.has(skillName),
        `Claude Code plugin manifest does not expose skill "${skillName}"`
      );
    }
  });
});

function parseFrontmatterList(content, fieldName) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;

  const lines = match[1].split(/\r?\n/);
  const items = [];
  let inField = false;

  for (const line of lines) {
    if (!inField) {
      const startMatch = line.match(new RegExp(`^${fieldName}:\\s*(.*)$`));
      if (startMatch) {
        if (startMatch[1].trim() === "[]") return [];
        inField = true;
      }
      continue;
    }

    const itemMatch = line.match(/^\s+-\s+(.+)$/);
    if (itemMatch) {
      items.push(itemMatch[1].trim().replace(/^["']|["']$/g, ""));
    } else if (/^[a-zA-Z0-9_-]+:/.test(line)) {
      break;
    }
  }

  return inField ? items : null;
}

function collectSampleEntryIds(sampleRoot) {
  const categories = ["work", "projects", "education", "leadership", "credentials"];
  const ids = new Set();
  for (const category of categories) {
    const dir = path.join(sampleRoot, category);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith(".md")) {
        ids.add(entry.name.replace(/\.md$/, ""));
      }
    }
  }
  return ids;
}

describe("Jordan Alvarez v2 sample database contracts", () => {
  const sampleRoot = path.join(REPO_ROOT, "examples", "experience-db");

  it("includes at least one complete v2 Application with valid JD, Match Brief, Tailored Resume, and PDF", () => {
    const appsDir = path.join(sampleRoot, "applications");
    assert.equal(fs.existsSync(appsDir), true, "Missing examples/experience-db/applications/");

    const appSlugs = fs
      .readdirSync(appsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    assert.ok(appSlugs.length >= 1, "Expected at least one sample Application directory");

    const validEntryIds = collectSampleEntryIds(sampleRoot);
    assert.ok(validEntryIds.size >= 1, "Expected sample Experience Entry files");

    const allowedFitTiers = new Set(["Strong Fit", "Good Fit with Gaps", "Stretch", "Weak Fit"]);

    for (const slug of appSlugs) {
      assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Application slug must be kebab-case: ${slug}`);
      const appDir = path.join(appsDir, slug);

      for (const reqFile of ["job-description.md", "match-brief.md", "resume.md", "resume.pdf"]) {
        const fullPath = path.join(appDir, reqFile);
        assert.equal(fs.existsSync(fullPath), true, `Missing ${reqFile} in sample application ${slug}`);
        assert.ok(fs.statSync(fullPath).size > 0, `Empty ${reqFile} in sample application ${slug}`);
      }

      const jdFm = parseFrontmatter(fs.readFileSync(path.join(appDir, "job-description.md"), "utf8"));
      assert.equal(jdFm?.type, "job-description", `Expected type: job-description in ${slug}/job-description.md`);

      const mbContent = fs.readFileSync(path.join(appDir, "match-brief.md"), "utf8");
      const mbFm = parseFrontmatter(mbContent);
      assert.equal(mbFm?.type, "match-brief", `Expected type: match-brief in ${slug}/match-brief.md`);
      assert.equal(mbFm?.application_slug, slug, `match-brief application_slug must match ${slug}`);
      assert.ok(allowedFitTiers.has(mbFm?.fit_tier), `Invalid fit_tier in ${slug}/match-brief.md: ${mbFm?.fit_tier}`);

      const mbEntries = parseFrontmatterList(mbContent, "source_entries");
      assert.ok(Array.isArray(mbEntries) && mbEntries.length > 0, `Expected non-empty source_entries in ${slug}/match-brief.md`);
      for (const entryId of mbEntries) {
        assert.ok(validEntryIds.has(entryId), `Unresolved Match Brief source_entries ID: ${entryId}`);
      }

      // Every backticked entry ID citation in Match Brief body (matching YYYY-... slug pattern) must resolve
      const bodyCitations = mbContent.match(/`(\d{4}-[a-z0-9-]+)`/g) || [];
      for (const rawCite of bodyCitations) {
        const citedId = rawCite.slice(1, -1);
        assert.ok(validEntryIds.has(citedId), `Unresolved Match Brief body citation: ${citedId}`);
      }

      const resumeContent = fs.readFileSync(path.join(appDir, "resume.md"), "utf8");
      const resumeFm = parseFrontmatter(resumeContent);
      assert.equal(resumeFm?.type, "tailored-resume", `Expected type: tailored-resume in ${slug}/resume.md`);
      assert.equal(resumeFm?.page_target, "1", `Expected page_target: 1 in ${slug}/resume.md`);

      const resumeEntries = parseFrontmatterList(resumeContent, "source_entries");
      assert.ok(Array.isArray(resumeEntries) && resumeEntries.length > 0, `Expected non-empty source_entries in ${slug}/resume.md`);
      for (const entryId of resumeEntries) {
        assert.ok(validEntryIds.has(entryId), `Unresolved Tailored Resume source_entries ID: ${entryId}`);
      }

      const pdfHeader = fs.readFileSync(path.join(appDir, "resume.pdf")).subarray(0, 5).toString("ascii");
      assert.equal(pdfHeader, "%PDF-", `Invalid PDF header in ${slug}/resume.pdf`);
    }
  });

  it("includes at least one complete Baseline Resume with valid source_entries and PDF", () => {
    const resumesDir = path.join(sampleRoot, "resumes");
    assert.equal(fs.existsSync(resumesDir), true, "Missing examples/experience-db/resumes/");

    const baselineSlugs = fs
      .readdirSync(resumesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    assert.ok(baselineSlugs.length >= 1, "Expected at least one sample Baseline Resume directory");

    const validEntryIds = collectSampleEntryIds(sampleRoot);

    for (const slug of baselineSlugs) {
      assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Baseline slug must be kebab-case: ${slug}`);
      const baseDir = path.join(resumesDir, slug);

      for (const reqFile of ["resume.md", "resume.pdf"]) {
        const fullPath = path.join(baseDir, reqFile);
        assert.equal(fs.existsSync(fullPath), true, `Missing ${reqFile} in sample baseline ${slug}`);
        assert.ok(fs.statSync(fullPath).size > 0, `Empty ${reqFile} in sample baseline ${slug}`);
      }

      const resumeContent = fs.readFileSync(path.join(baseDir, "resume.md"), "utf8");
      const resumeFm = parseFrontmatter(resumeContent);
      assert.equal(resumeFm?.type, "baseline-resume", `Expected type: baseline-resume in ${slug}/resume.md`);

      const resumeEntries = parseFrontmatterList(resumeContent, "source_entries");
      assert.ok(Array.isArray(resumeEntries) && resumeEntries.length > 0, `Expected non-empty source_entries in ${slug}/resume.md`);
      for (const entryId of resumeEntries) {
        assert.ok(validEntryIds.has(entryId), `Unresolved Baseline Resume source_entries ID: ${entryId}`);
      }

      const pdfHeader = fs.readFileSync(path.join(baseDir, "resume.pdf")).subarray(0, 5).toString("ascii");
      assert.equal(pdfHeader, "%PDF-", `Invalid PDF header in ${slug}/resume.pdf`);
    }
  });
});
