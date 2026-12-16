import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const CLI_PATH = path.join(REPO_ROOT, "scripts", "render-resume.mjs");

const tempDirsToClean = [];

afterEach(() => {
  while (tempDirsToClean.length > 0) {
    const dir = tempDirsToClean.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

function makeTempWorkspace(prefix = "resume-render-test-") {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirsToClean.push(dir);
  return dir;
}

function runCli(args, envOverrides = {}) {
  const env = { ...process.env, ...envOverrides };
  const res = spawnSync(process.execPath, [CLI_PATH, ...args], {
    encoding: "utf8",
    env,
    windowsHide: true,
  });
  let json = null;
  if (res.stdout && res.stdout.trim().startsWith("{")) {
    json = JSON.parse(res.stdout);
  }
  return {
    status: res.status,
    stdout: res.stdout || "",
    stderr: res.stderr || "",
    json,
  };
}

function isTypstOnPath() {
  const res = spawnSync("typst", ["--version"], { encoding: "utf8", windowsHide: true });
  return !res.error && res.status === 0;
}

function buildValidResumeMarkdown({
  type = "tailored-resume",
  company = "Northstar Health",
  pageTarget = 1,
  styleBlock = "",
  extraBullets = 0,
} = {}) {
  const companyLine = company ? `company: ${company}\n` : "";
  const extraLines = [];
  for (let i = 1; i <= extraBullets; i++) {
    extraLines.push(
      `- Delivered cross-functional analytics milestone #${i} covering SQL pipelines, stakeholder enablement, and quarterly KPI instrumentation across distributed teams with measurable throughput improvements.`
    );
  }

  return `---
type: ${type}
target_role: Senior Product Analyst
${companyLine}match_brief: match-brief.md
source_entries:
  - 2023-northstar-health-senior-product-analyst
  - 2021-cascade-commerce-operations-analyst
  - 2017-pacific-state-university-bs-applied-statistics
page_target: ${pageTarget}
${styleBlock}header:
  name: Jordan Alvarez
  headline: Senior Product Analyst | SQL, dbt, Experimentation
  location: Portland, OR, USA
  email: jordan.alvarez@example.com
  phone: "+1 (555) 014-2830"
  links:
    - label: LinkedIn
      url: https://linkedin.com/in/jordan-alvarez-example
    - label: GitHub
      url: https://github.com/jordan-alvarez-example
last_updated: 2026-04-12
---

# Jordan Alvarez

## Summary

Product analyst specializing in **dbt** semantic layers, A/B experimentation, and C# / SQL tooling ($1.2M scope, \`user_id\` instrumentation, @product-squads).

## Experience

### Senior Product Analyst | Northstar Health
*Portland, OR (Hybrid) | Feb 2023 – Present*

- Designed and maintained a self-serve **dbt** metric layer covering 14 core activation and retention KPIs across 3 product squads.
- Led end-to-end experiment design and readout analysis for onboarding flows, partnering with PMs and engineers on 18+ A/B tests.
${extraLines.join("\n")}

### Operations Analyst | Cascade Commerce
*Portland, OR | Jun 2021 – Jan 2023*

- Automated weekly fulfillment and cohort reporting in SQL and Python, saving 6 hours of manual spreadsheet preparation per week.

## Education

### B.S. in Applied Statistics | Pacific State University
*Portland, OR | 2017*

## Skills

- **Analytics & Data:** SQL, dbt, Python, R, Looker, A/B Testing, Cohort Analysis
- **Platforms & Workflow:** Snowflake, BigQuery, Git, [Portfolio](https://jordanalvarez.example.com)
`;
}

function assertValidSelectablePdf(pdfPath) {
  assert.equal(fs.existsSync(pdfPath), true, `Expected PDF at ${pdfPath}`);
  const buf = fs.readFileSync(pdfPath);
  assert.ok(buf.length > 1000, "Expected non-trivial PDF output");
  assert.equal(buf.subarray(0, 5).toString("latin1"), "%PDF-", "Output must have %PDF- header");
  // Typst embeds TrueType/OpenType fonts with /ToUnicode CMaps for selectable text
  const textLatin1 = buf.toString("latin1");
  assert.match(textLatin1, /\/Font\b/, "PDF must embed fonts for selectable text");
  assert.match(textLatin1, /\/ToUnicode\b/, "PDF must include /ToUnicode maps for text extraction");
}

function assertValidPng(pngPath) {
  assert.equal(fs.existsSync(pngPath), true, `Expected preview PNG at ${pngPath}`);
  const buf = fs.readFileSync(pngPath);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(buf.subarray(0, 8).equals(pngMagic), true, `Invalid PNG header in ${pngPath}`);
}

describe("scripts/render-resume.mjs black-box CLI contracts", () => {
  const hasTypst = isTypstOnPath();

  it(
    "compiles a 1-page canonical resume with status=fit, selectable-text PDF, external previews, and clean --cleanup",
    { skip: !hasTypst && "typst binary not found on PATH" },
    () => {
      const appDir = makeTempWorkspace("resume-fit-");
      const mdPath = path.join(appDir, "resume.md");
      fs.writeFileSync(mdPath, buildValidResumeMarkdown({ pageTarget: 1 }), "utf8");

      const res = runCli([mdPath]);
      assert.equal(res.status, 0, `Expected exit 0, got ${res.status}: ${res.stdout} ${res.stderr}`);
      assert.ok(res.json, "Expected structured JSON stdout");
      assert.equal(res.json.ok, true);
      assert.equal(res.json.status, "fit");
      assert.equal(res.json.typst_available, true);
      assert.equal(res.json.page_count, 1);
      assert.equal(res.json.target_pages, 1);
      assert.deepEqual(res.json.warnings, []);

      // Selectable-text PDF created alongside resume.md
      const expectedPdf = path.join(appDir, "resume.pdf");
      assert.equal(path.resolve(res.json.output_pdf), path.resolve(expectedPdf));
      assertValidSelectablePdf(expectedPdf);

      // Zero stray preview PNGs in the Application folder
      const appFiles = fs.readdirSync(appDir).sort();
      assert.deepEqual(appFiles, ["resume.md", "resume.pdf"]);

      // Preview PNG exists outside the Application folder
      assert.ok(res.json.preview_dir, "Expected preview_dir");
      assert.equal(res.json.preview_images.length, 1);
      assert.ok(
        !path.resolve(res.json.preview_dir).startsWith(path.resolve(appDir)),
        "preview_dir must live outside the Application folder"
      );
      assertValidPng(res.json.preview_images[0]);

      // Clean up temporary preview directory via --cleanup
      const cleanupRes = runCli(["--cleanup", res.json.preview_dir]);
      assert.equal(cleanupRes.status, 0);
      assert.equal(cleanupRes.json.ok, true);
      assert.equal(cleanupRes.json.status, "cleaned");
      assert.equal(cleanupRes.json.removed, true);
      assert.equal(fs.existsSync(res.json.preview_dir), false);
    }
  );

  it(
    "detects multi-page overflow with exact page_count and per-page preview PNGs",
    { skip: !hasTypst && "typst binary not found on PATH" },
    () => {
      const appDir = makeTempWorkspace("resume-overflow-");
      const mdPath = path.join(appDir, "resume.md");
      fs.writeFileSync(
        mdPath,
        buildValidResumeMarkdown({ pageTarget: 1, extraBullets: 30 }),
        "utf8"
      );

      const res = runCli([mdPath]);
      assert.equal(res.status, 0, `Expected exit 0: ${res.stdout}`);
      assert.equal(res.json.ok, true);
      assert.equal(res.json.status, "overflow");
      assert.ok(res.json.page_count >= 2, `Expected page_count >= 2, got ${res.json.page_count}`);
      assert.equal(res.json.target_pages, 1);
      assert.equal(res.json.preview_images.length, res.json.page_count);
      assert.deepEqual(res.json.warnings, []);

      for (const img of res.json.preview_images) {
        assertValidPng(img);
      }

      // Clean up preview dir
      const cleanupRes = runCli(["--cleanup", res.json.preview_dir]);
      assert.equal(cleanupRes.status, 0);
      assert.equal(fs.existsSync(res.json.preview_dir), false);
    }
  );

  it(
    "compiles all style toggles (sans, serif, standard, compact, subtle accent) with zero missing-font warnings",
    { skip: !hasTypst && "typst binary not found on PATH" },
    () => {
      const variants = [
        { name: "default-sans", styleBlock: "" },
        {
          name: "serif-standard",
          styleBlock: "style:\n  font: serif\n  density: standard\n  accent: none\n",
        },
        {
          name: "sans-compact-subtle",
          styleBlock: "style:\n  font: sans\n  density: compact\n  accent: subtle\n  paper: a4\n",
        },
        {
          name: "serif-compact-subtle",
          styleBlock: "style:\n  font: serif\n  density: compact\n  accent: subtle\n",
        },
      ];

      for (const variant of variants) {
        const dir = makeTempWorkspace(`resume-style-${variant.name}-`);
        const mdPath = path.join(dir, "resume.md");
        fs.writeFileSync(
          mdPath,
          buildValidResumeMarkdown({
            type: "baseline-resume",
            company: "",
            pageTarget: 1,
            styleBlock: variant.styleBlock,
          }),
          "utf8"
        );

        const res = runCli([mdPath, "--no-previews"]);
        assert.equal(
          res.status,
          0,
          `Variant ${variant.name} failed: ${res.stdout} ${res.stderr}`
        );
        assert.equal(res.json.ok, true);
        assert.equal(res.json.status, "fit");
        assert.equal(res.json.page_count, 1);
        assert.equal(res.json.preview_dir, null);
        assert.deepEqual(res.json.preview_images, []);
        assert.deepEqual(
          res.json.warnings,
          [],
          `Variant ${variant.name} emitted warnings: ${JSON.stringify(res.json.warnings)}`
        );
        assertValidSelectablePdf(path.join(dir, "resume.pdf"));
      }
    }
  );

  it("degrades gracefully when typst is absent from PATH, leaving resume.md untouched", () => {
    const appDir = makeTempWorkspace("resume-no-typst-");
    const mdPath = path.join(appDir, "resume.md");
    const originalContent = buildValidResumeMarkdown({ pageTarget: 1 });
    fs.writeFileSync(mdPath, originalContent, "utf8");

    const emptyBinDir = makeTempWorkspace("empty-path-");
    const res = runCli([mdPath], { PATH: emptyBinDir, Path: emptyBinDir });

    assert.equal(res.status, 0, `Expected graceful exit 0: ${res.stdout} ${res.stderr}`);
    assert.ok(res.json, "Expected structured JSON response");
    assert.equal(res.json.ok, false);
    assert.equal(res.json.status, "typst_unavailable");
    assert.equal(res.json.typst_available, false);
    assert.equal(res.json.output_pdf, null);
    assert.equal(res.json.page_count, null);
    assert.equal(res.json.target_pages, 1);
    assert.match(res.json.message, /typst/i);

    // Markdown untouched and zero PDF/PNG files created
    assert.equal(fs.readFileSync(mdPath, "utf8"), originalContent);
    assert.deepEqual(fs.readdirSync(appDir), ["resume.md"]);
  });

  it("returns actionable validation errors on malformed frontmatter and leaves no partial PDF artifacts", () => {
    const cases = [
      {
        name: "missing-frontmatter",
        content: "# Jordan Alvarez\n\n## Experience\n\n- Did stuff\n",
        expectedMatch: /frontmatter/i,
      },
      {
        name: "malformed-yaml-quote",
        content: `---
type: tailored-resume
target_role: "Unclosed quote
company: Acme
---

## Summary
Hello
`,
        expectedMatch: /Malformed YAML frontmatter/i,
      },
      {
        name: "missing-required-fields-and-bad-style",
        content: `---
type: tailored-resume
target_role: Senior Product Analyst
source_entries: []
page_target: 3
style:
  font: comic-sans
  density: ultra
header:
  name: Jordan Alvarez
last_updated: not-a-date
---

## Summary
Hello
`,
        expectedMatch: /company|page_target|style\.font|header\.email|last_updated/i,
      },
    ];

    for (const tc of cases) {
      const appDir = makeTempWorkspace(`resume-invalid-${tc.name}-`);
      const mdPath = path.join(appDir, "resume.md");
      fs.writeFileSync(mdPath, tc.content, "utf8");

      const res = runCli([mdPath]);
      assert.equal(res.status, 1, `Case ${tc.name} should exit 1`);
      assert.ok(res.json, `Case ${tc.name} should emit JSON`);
      assert.equal(res.json.ok, false);
      assert.equal(res.json.status, "validation_error");
      assert.ok(Array.isArray(res.json.errors) && res.json.errors.length > 0);
      assert.match(res.json.errors.join("\n"), tc.expectedMatch);

      // Zero partial PDF or stray preview artifacts
      assert.deepEqual(fs.readdirSync(appDir), ["resume.md"]);
    }
  });
});
