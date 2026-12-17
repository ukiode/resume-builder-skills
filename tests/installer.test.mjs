import { describe, it, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const PS_INSTALLER = path.join(REPO_ROOT, "install.ps1");
const SH_INSTALLER = path.join(REPO_ROOT, "install.sh");

const SKILL_SCHEMA_CONTRACTS = [
  { name: "resume-builder-interview", schemas: ["database-schema.md"] },
  { name: "resume-builder-match", schemas: ["match-brief-schema.md"] },
  { name: "resume-builder-build", schemas: ["resume-schema.md", "match-brief-schema.md"] },
];

const tempDirsToClean = [];

afterEach(() => {
  while (tempDirsToClean.length > 0) {
    const dir = tempDirsToClean.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

function makeTempDir(prefix = "resume-install-test-") {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirsToClean.push(dir);
  return dir;
}

function findPowerShell() {
  const candidates = process.platform === "win32" ? ["pwsh", "powershell"] : ["pwsh"];
  for (const bin of candidates) {
    const res = spawnSync(bin, ["-NoProfile", "-Command", "$PSVersionTable.PSVersion.Major"], {
      encoding: "utf8",
      windowsHide: true,
    });
    if (!res.error && res.status === 0) return bin;
  }
  return null;
}

function findPosixShell() {
  const candidates =
    process.platform === "win32"
      ? ["C:\\Program Files\\Git\\bin\\sh.exe", "C:\\Program Files\\Git\\usr\\bin\\sh.exe", "sh"]
      : ["sh"];
  for (const bin of candidates) {
    if (path.isAbsolute(bin) && !fs.existsSync(bin)) continue;
    const res = spawnSync(bin, ["-c", "command -v cp mkdir rm"], {
      encoding: "utf8",
      windowsHide: true,
    });
    if (!res.error && res.status === 0) return bin;
  }
  return null;
}

function isTypstOnPath() {
  const res = spawnSync("typst", ["--version"], { encoding: "utf8", windowsHide: true });
  return !res.error && res.status === 0;
}

function toPosixPath(filePath) {
  if (process.platform !== "win32") return filePath;
  const normalized = path.resolve(filePath).replace(/\\/g, "/");
  const driveMatch = normalized.match(/^([A-Za-z]):\/(.*)$/);
  if (driveMatch) {
    return `/${driveMatch[1].toLowerCase()}/${driveMatch[2]}`;
  }
  return normalized;
}

function assertNoSymlinks(rootDir) {
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);
    const stat = fs.lstatSync(fullPath);
    assert.equal(stat.isSymbolicLink(), false, `Unexpected symlink at ${fullPath}`);
    if (stat.isDirectory()) {
      assertNoSymlinks(fullPath);
    }
  }
}

function resolveSkillSchema(skillDir, schemaName) {
  const candidates = [
    path.resolve(skillDir, "..", "..", "schema", schemaName),
    path.join(skillDir, "schema", schemaName),
    path.join(skillDir, "references", schemaName),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function resolveBuildRenderCli(skillDir) {
  const candidates = [
    path.resolve(skillDir, "..", "..", "scripts", "render-resume.mjs"),
    path.join(skillDir, "scripts", "render-resume.mjs"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

function buildSampleResumeMarkdown() {
  return `---
type: tailored-resume
target_role: Senior Product Analyst
company: Northstar Health
match_brief: match-brief.md
source_entries:
  - 2023-northstar-health-senior-product-analyst
page_target: 1
header:
  name: Jordan Alvarez
  headline: Senior Product Analyst
  location: Portland, OR, USA
  email: jordan.alvarez@example.com
last_updated: 2026-04-12
---

# Jordan Alvarez

## Experience

### Senior Product Analyst | Northstar Health
*Portland, OR | Feb 2023 – Present*

- Designed and maintained a self-serve **dbt** metric layer across 3 product squads.

## Skills

- **Analytics:** SQL, dbt, Python
`;
}

function verifyInstalledRenderCli(renderCliPath, hasTypst) {
  const appDir = makeTempDir("resume-installed-render-");
  const mdPath = path.join(appDir, "resume.md");
  fs.writeFileSync(mdPath, buildSampleResumeMarkdown(), "utf8");

  const res = spawnSync(process.execPath, [renderCliPath, mdPath], {
    encoding: "utf8",
    windowsHide: true,
  });
  const json = JSON.parse(res.stdout);

  if (hasTypst) {
    assert.equal(res.status, 0, `Installed render CLI failed: ${res.stdout} ${res.stderr}`);
    assert.equal(json.ok, true);
    assert.equal(json.status, "fit");
    assert.equal(json.page_count, 1);
    assert.deepEqual(json.warnings, []);
    assert.equal(fs.existsSync(path.join(appDir, "resume.pdf")), true);
    const cleanup = spawnSync(process.execPath, [renderCliPath, "--cleanup", json.preview_dir], {
      encoding: "utf8",
      windowsHide: true,
    });
    assert.equal(cleanup.status, 0);

    // Also verify graceful typst_unavailable fallback from installed location
    const emptyBinDir = makeTempDir("empty-bin-");
    const noTypstRes = spawnSync(process.execPath, [renderCliPath, mdPath], {
      encoding: "utf8",
      env: { ...process.env, PATH: emptyBinDir, Path: emptyBinDir },
      windowsHide: true,
    });
    assert.equal(noTypstRes.status, 0);
    const noTypstJson = JSON.parse(noTypstRes.stdout);
    assert.equal(noTypstJson.ok, false);
    assert.equal(noTypstJson.status, "typst_unavailable");
  } else {
    assert.equal(res.status, 0);
    assert.equal(json.ok, false);
    assert.equal(json.status, "typst_unavailable");
  }
}

function verifyInstalledSkills({ skillsBaseDir, expectedSchemaDirFor, expectedRenderCli, hasTypst }) {
  for (const contract of SKILL_SCHEMA_CONTRACTS) {
    const skillDir = path.join(skillsBaseDir, contract.name);
    assert.equal(fs.existsSync(path.join(skillDir, "SKILL.md")), true, `Missing SKILL.md in ${skillDir}`);
    for (const schemaName of contract.schemas) {
      const resolved = resolveSkillSchema(skillDir, schemaName);
      assert.ok(resolved, `Skill ${contract.name} failed to resolve ${schemaName}`);
      assert.equal(path.resolve(resolved), path.resolve(expectedSchemaDirFor(skillDir), schemaName));
    }
  }

  const buildDir = path.join(skillsBaseDir, "resume-builder-build");
  const renderCli = resolveBuildRenderCli(buildDir);
  assert.ok(renderCli, `Failed to resolve render CLI from ${buildDir}`);
  assert.equal(path.resolve(renderCli), path.resolve(expectedRenderCli(buildDir)));
  verifyInstalledRenderCli(renderCli, hasTypst);
}

function verifyPluginLayout(pluginDir, hasTypst) {
  assert.equal(fs.existsSync(pluginDir), true, `Missing plugin dir: ${pluginDir}`);
  assertNoSymlinks(pluginDir);

  const pluginManifest = JSON.parse(fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"));
  assert.equal(pluginManifest.name, "resume-builder");

  verifyInstalledSkills({
    skillsBaseDir: path.join(pluginDir, "skills"),
    expectedSchemaDirFor: () => path.join(pluginDir, "schema"),
    expectedRenderCli: () => path.join(pluginDir, "scripts", "render-resume.mjs"),
    hasTypst,
  });
}

function verifyFlatSkillsLayout(skillsDir, hasTypst) {
  assert.equal(fs.existsSync(skillsDir), true, `Missing skills dir: ${skillsDir}`);
  assertNoSymlinks(skillsDir);

  for (const forbidden of ["schema", "scripts", "templates"]) {
    assert.equal(
      fs.existsSync(path.join(skillsDir, forbidden)),
      false,
      `Shared directory "${forbidden}" must not sit at flat skills root ${skillsDir}`
    );
  }

  const buildDir = path.join(skillsDir, "resume-builder-build");
  assert.equal(fs.existsSync(path.join(buildDir, "templates", "resume.typ")), true);
  assert.equal(fs.existsSync(path.join(buildDir, "templates", "fonts", "OFL.txt")), true);
  assert.equal(fs.existsSync(path.join(buildDir, "templates", "fonts", "PublicSans-Variable.ttf")), true);

  verifyInstalledSkills({
    skillsBaseDir: skillsDir,
    expectedSchemaDirFor: (skillDir) => path.join(skillDir, "schema"),
    expectedRenderCli: (dir) => path.join(dir, "scripts", "render-resume.mjs"),
    hasTypst,
  });
}

function defineInstallerParitySuite({ label, runner, formatPath, helpFlag, scopeFlag, agentFlag, homeFlag, workspaceFlag, flatFlag, hasTypst }) {
  it("deploys global targets for all five agents into isolated fake home without symlinks or collisions", () => {
    const fakeHome = makeTempDir("installer-home-");

    const unrelatedDir = path.join(fakeHome, ".cursor", "skills", "unrelated-skill");
    fs.mkdirSync(unrelatedDir, { recursive: true });
    fs.writeFileSync(path.join(unrelatedDir, "SKILL.md"), "---\nname: unrelated-skill\n---\n", "utf8");

    const res = runner([agentFlag, "all", scopeFlag, "global", homeFlag, formatPath(fakeHome)]);
    assert.equal(res.status, 0, `${label} failed: ${res.stdout}\n${res.stderr}`);

    verifyPluginLayout(path.join(fakeHome, ".gemini", "config", "plugins", "resume-builder"), hasTypst);
    verifyFlatSkillsLayout(path.join(fakeHome, ".claude", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(fakeHome, ".cursor", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(fakeHome, ".agents", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(fakeHome, ".gemini", "skills"), hasTypst);

    assert.equal(fs.existsSync(path.join(unrelatedDir, "SKILL.md")), true);

    const rerun = runner([agentFlag, "cursor", scopeFlag, "global", homeFlag, formatPath(fakeHome)]);
    assert.equal(rerun.status, 0, `${label} rerun failed: ${rerun.stdout}\n${rerun.stderr}`);
    verifyFlatSkillsLayout(path.join(fakeHome, ".cursor", "skills"), hasTypst);
  });

  it("deploys workspace targets for all five agents and Antigravity flat mode", () => {
    const workspace = makeTempDir("installer-workspace-");

    const res = runner([agentFlag, "all", scopeFlag, "workspace", workspaceFlag, formatPath(workspace)]);
    assert.equal(res.status, 0, `${label} workspace failed: ${res.stdout}\n${res.stderr}`);

    verifyPluginLayout(path.join(workspace, ".agents", "plugins", "resume-builder"), hasTypst);
    verifyFlatSkillsLayout(path.join(workspace, ".claude", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(workspace, ".cursor", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(workspace, ".agents", "skills"), hasTypst);
    verifyFlatSkillsLayout(path.join(workspace, ".gemini", "skills"), hasTypst);

    const agyFlatWorkspace = makeTempDir("installer-agy-flat-");
    const flatRes = runner([
      agentFlag,
      "antigravity",
      scopeFlag,
      "workspace",
      workspaceFlag,
      formatPath(agyFlatWorkspace),
      flatFlag,
    ]);
    assert.equal(flatRes.status, 0, `${label} flat mode failed: ${flatRes.stdout}\n${flatRes.stderr}`);
    verifyFlatSkillsLayout(path.join(agyFlatWorkspace, ".agents", "skills"), hasTypst);
  });

  it("rejects unknown agent or invalid scope cleanly and supports help flag", () => {
    const helpRes = runner([helpFlag]);
    assert.equal(helpRes.status, 0);
    assert.match(helpRes.stdout, /Usage:/);

    const badAgent = runner([agentFlag, "unknown-agent"]);
    assert.notEqual(badAgent.status, 0);
    assert.match(badAgent.stderr, /Unsupported agent/);

    const badScope = runner([agentFlag, "cursor", scopeFlag, "invalid"]);
    assert.notEqual(badScope.status, 0);
    assert.match(badScope.stderr, new RegExp(`Invalid ${scopeFlag}`));
  });
}

describe("Whole-suite cross-OS installers", () => {
  const psBin = findPowerShell();
  const shBin = findPosixShell();
  const hasTypst = isTypstOnPath();

  describe("PowerShell installer (install.ps1)", { skip: !psBin && "PowerShell not available" }, () => {
    defineInstallerParitySuite({
      label: "install.ps1",
      runner: (args) =>
        spawnSync(psBin, ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", PS_INSTALLER, ...args], {
          cwd: REPO_ROOT,
          encoding: "utf8",
          windowsHide: true,
        }),
      formatPath: (p) => p,
      helpFlag: "-Help",
      scopeFlag: "-Scope",
      agentFlag: "-Agent",
      homeFlag: "-HomeDir",
      workspaceFlag: "-Workspace",
      flatFlag: "-Flat",
      hasTypst,
    });
  });

  describe("POSIX shell installer (install.sh)", { skip: !shBin && "POSIX sh not available" }, () => {
    it("uses LF line endings for cross-OS POSIX compatibility", () => {
      const content = fs.readFileSync(SH_INSTALLER, "utf8");
      assert.equal(content.includes("\r"), false, "install.sh must use LF line endings only");
    });

    defineInstallerParitySuite({
      label: "install.sh",
      runner: (args) =>
        spawnSync(shBin, [toPosixPath(SH_INSTALLER), ...args], {
          cwd: REPO_ROOT,
          encoding: "utf8",
          windowsHide: true,
        }),
      formatPath: toPosixPath,
      helpFlag: "--help",
      scopeFlag: "--scope",
      agentFlag: "--agent",
      homeFlag: "--home",
      workspaceFlag: "--workspace",
      flatFlag: "--flat",
      hasTypst,
    });
  });
});
