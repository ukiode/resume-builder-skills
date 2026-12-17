<#
.SYNOPSIS
  Install the resume-builder-skills v2 suite for Antigravity, Claude Code, Cursor, Codex, or Gemini CLI.

.DESCRIPTION
  Deploys the complete resume-builder suite without relying on Windows symlinks:
  - Antigravity: installs as a unified native plugin bundle (or flat skills with -Flat).
  - Claude Code, Cursor, Codex, Gemini CLI: installs canonical resume-builder-* flat
    skill directories with materialized schema/, scripts/, and templates/ assets.

.PARAMETER Agent
  Target agent(s): antigravity, claude (claude-code), cursor, codex, gemini (gemini-cli), or all.
  Accepts multiple values or comma-separated names.

.PARAMETER Scope
  Installation scope: global (default) or workspace.

.PARAMETER Workspace
  Target workspace root when -Scope workspace is used (defaults to current working directory).

.PARAMETER HomeDir
  Optional override for the user home directory (defaults to $env:HOME, $env:USERPROFILE, or $HOME).

.PARAMETER Flat
  Install materialized flat skill directories even for Antigravity instead of the plugin bundle.

.PARAMETER Help
  Show usage information and exit.
#>
[CmdletBinding()]
param(
  [string[]]$Agent = @(),
  [string]$Scope = "global",
  [string]$Workspace = (Get-Location).Path,
  [string]$HomeDir = "",
  [switch]$Flat,
  [switch]$Help
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$SkillSpecs = @(
  @{
    Name = "resume-builder-interview"
    Schemas = @("database-schema.md")
    IncludeRenderAssets = $false
  },
  @{
    Name = "resume-builder-match"
    Schemas = @("match-brief-schema.md")
    IncludeRenderAssets = $false
  },
  @{
    Name = "resume-builder-build"
    Schemas = @("resume-schema.md", "match-brief-schema.md")
    IncludeRenderAssets = $true
  }
)

function Show-Usage {
  @"
Usage:
  .\install.ps1 -Agent <agent[,agent...]|all> [-Scope <global|workspace>] [-Workspace <path>] [-HomeDir <path>] [-Flat]

Agents:
  antigravity   Antigravity (plugin bundle by default; flat skills with -Flat)
  claude        Claude Code (flat skills; also aliased as claude-code)
  cursor        Cursor (flat skills)
  codex         OpenAI Codex (flat skills)
  gemini        Gemini CLI (flat skills; also aliased as gemini-cli)
  all           All five supported agents

Options:
  -Scope        global (default) or workspace
  -Workspace    Target project directory for -Scope workspace (default: current directory)
  -HomeDir      Override user home directory for -Scope global
  -Flat         Materialize flat skill directories for Antigravity instead of plugin bundle
  -Help         Show this help message
"@ | Write-Output
}

if ($Help) {
  Show-Usage
  exit 0
}

$Scope = $Scope.ToLowerInvariant()
if ($Scope -ne "global" -and $Scope -ne "workspace") {
  [Console]::Error.WriteLine("Error: Invalid -Scope '$Scope'. Expected 'global' or 'workspace'.")
  exit 1
}

if (-not $Agent -or $Agent.Count -eq 0) {
  Show-Usage
  [Console]::Error.WriteLine("Error: Specify at least one -Agent (e.g., -Agent antigravity,claude or -Agent all).")
  exit 1
}

$SuiteRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

function Assert-SuiteAssets {
  param([string]$Root)
  $required = New-Object System.Collections.Generic.List[string]
  foreach ($rel in @(
    "plugin.json",
    ".claude-plugin\plugin.json",
    "LICENSE",
    "README.md",
    "scripts\render-resume.mjs",
    "templates\resume.typ",
    "templates\fonts\OFL.txt",
    "templates\fonts\PublicSans-Variable.ttf",
    "templates\fonts\PublicSans-Italic-Variable.ttf"
  )) {
    $required.Add($rel)
  }
  foreach ($spec in $SkillSpecs) {
    $required.Add("skills\$($spec.Name)\SKILL.md")
    foreach ($schemaFile in $spec.Schemas) {
      $schemaRel = "schema\$schemaFile"
      if (-not $required.Contains($schemaRel)) {
        $required.Add($schemaRel)
      }
    }
  }
  foreach ($rel in $required) {
    $full = Join-Path $Root $rel
    if (-not (Test-Path -LiteralPath $full)) {
      throw "Missing required suite asset: $full"
    }
  }
}

function Resolve-WorkspacePath {
  param([string]$InputPath)
  return $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($InputPath)
}

function Resolve-EffectiveHome {
  param([string]$Override)
  if (-not [string]::IsNullOrWhiteSpace($Override)) { return Resolve-WorkspacePath $Override }
  if (-not [string]::IsNullOrWhiteSpace($env:HOME)) { return [System.IO.Path]::GetFullPath($env:HOME) }
  if (-not [string]::IsNullOrWhiteSpace($env:USERPROFILE)) { return [System.IO.Path]::GetFullPath($env:USERPROFILE) }
  return [System.IO.Path]::GetFullPath($HOME)
}

function Reset-Directory {
  param([string]$Path)
  if (Test-Path -LiteralPath $Path) {
    Remove-Item -LiteralPath $Path -Recurse -Force
  }
  New-Item -ItemType Directory -Force -Path $Path | Out-Null
}

function Copy-DirectoryContents {
  param(
    [string]$SourceDir,
    [string]$DestDir
  )
  New-Item -ItemType Directory -Force -Path $DestDir | Out-Null
  Get-ChildItem -LiteralPath $SourceDir -Force | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $DestDir -Recurse -Force
  }
}

function Normalize-Agents {
  param([string[]]$RawAgents)
  $expanded = New-Object System.Collections.Generic.List[string]
  foreach ($entry in $RawAgents) {
    foreach ($token in ($entry -split ",")) {
      $norm = $token.Trim().ToLowerInvariant()
      if ([string]::IsNullOrWhiteSpace($norm)) { continue }
      switch ($norm) {
        "antigravity" { $expanded.Add("antigravity") }
        "claude"      { $expanded.Add("claude") }
        "claude-code" { $expanded.Add("claude") }
        "cursor"      { $expanded.Add("cursor") }
        "codex"       { $expanded.Add("codex") }
        "gemini"      { $expanded.Add("gemini") }
        "gemini-cli"  { $expanded.Add("gemini") }
        "all" {
          $expanded.Add("antigravity")
          $expanded.Add("claude")
          $expanded.Add("cursor")
          $expanded.Add("codex")
          $expanded.Add("gemini")
        }
        default {
          throw "Unsupported agent '$token'. Expected one of: antigravity, claude, cursor, codex, gemini, all."
        }
      }
    }
  }
  if ($expanded.Count -eq 0) {
    throw "No valid agent specified."
  }
  $seen = @{}
  $unique = New-Object System.Collections.Generic.List[string]
  foreach ($a in $expanded) {
    if (-not $seen.ContainsKey($a)) {
      $seen[$a] = $true
      $unique.Add($a)
    }
  }
  return $unique
}

function Get-InstallTarget {
  param(
    [string]$AgentName,
    [hashtable]$Context,
    [bool]$UseFlat
  )

  if ($AgentName -eq "antigravity" -and -not $UseFlat) {
    $pluginPath = if ($Context.Scope -eq "global") {
      Join-Path $Context.Home ".gemini\config\plugins\resume-builder"
    } else {
      Join-Path $Context.Workspace ".agents\plugins\resume-builder"
    }
    return @{
      Agent = $AgentName
      Layout = "plugin"
      Path = $pluginPath
      LegacySkillsDir = if ($Context.Scope -eq "global") {
        Join-Path $Context.Home ".gemini\config\skills"
      } else {
        Join-Path $Context.Workspace ".agents\skills"
      }
    }
  }

  $skillsRoot = switch ("$AgentName`:$($Context.Scope)") {
    "antigravity:global"    { Join-Path $Context.Home ".gemini\config\skills" }
    "antigravity:workspace" { Join-Path $Context.Workspace ".agents\skills" }
    "claude:global"         { Join-Path $Context.Home ".claude\skills" }
    "claude:workspace"      { Join-Path $Context.Workspace ".claude\skills" }
    "cursor:global"         { Join-Path $Context.Home ".cursor\skills" }
    "cursor:workspace"      { Join-Path $Context.Workspace ".cursor\skills" }
    "codex:global"          { Join-Path $Context.Home ".agents\skills" }
    "codex:workspace"       { Join-Path $Context.Workspace ".agents\skills" }
    "gemini:global"         { Join-Path $Context.Home ".gemini\skills" }
    "gemini:workspace"      { Join-Path $Context.Workspace ".gemini\skills" }
    default { throw "Unhandled target mapping: $AgentName ($($Context.Scope))" }
  }

  return @{
    Agent = $AgentName
    Layout = "flat"
    Path = $skillsRoot
  }
}

function Install-PluginBundle {
  param(
    [string]$SourceRoot,
    [hashtable]$Target
  )
  $pluginDest = $Target.Path
  Reset-Directory -Path $pluginDest

  foreach ($fileName in @("plugin.json", "LICENSE", "README.md")) {
    Copy-Item -LiteralPath (Join-Path $SourceRoot $fileName) -Destination (Join-Path $pluginDest $fileName) -Force
  }
  foreach ($dirName in @(".claude-plugin", "skills", "schema", "templates", "scripts")) {
    Copy-DirectoryContents -SourceDir (Join-Path $SourceRoot $dirName) -DestDir (Join-Path $pluginDest $dirName)
  }

  Write-Output "Installed plugin bundle (resume-builder) -> $pluginDest"

  foreach ($spec in $SkillSpecs) {
    $legacyDir = Join-Path $Target.LegacySkillsDir $spec.Name
    if (Test-Path -LiteralPath $legacyDir) {
      Write-Output "Note: Legacy flat skill folder exists at $legacyDir; remove it if you want only the plugin bundle active."
    }
  }
}

function Install-FlatSkills {
  param(
    [string]$SourceRoot,
    [string]$SkillsRoot
  )
  New-Item -ItemType Directory -Force -Path $SkillsRoot | Out-Null

  foreach ($spec in $SkillSpecs) {
    $skillDest = Join-Path $SkillsRoot $spec.Name
    Reset-Directory -Path $skillDest
    Copy-DirectoryContents -SourceDir (Join-Path $SourceRoot "skills\$($spec.Name)") -DestDir $skillDest

    $schemaDest = Join-Path $skillDest "schema"
    New-Item -ItemType Directory -Force -Path $schemaDest | Out-Null
    foreach ($schemaFile in $spec.Schemas) {
      Copy-Item -LiteralPath (Join-Path $SourceRoot "schema\$schemaFile") -Destination (Join-Path $schemaDest $schemaFile) -Force
    }

    if ($spec.IncludeRenderAssets) {
      Copy-DirectoryContents -SourceDir (Join-Path $SourceRoot "scripts") -DestDir (Join-Path $skillDest "scripts")
      Copy-DirectoryContents -SourceDir (Join-Path $SourceRoot "templates") -DestDir (Join-Path $skillDest "templates")
    }

    Write-Output "Installed skill $($spec.Name) -> $skillDest"
  }
}

try {
  Assert-SuiteAssets -Root $SuiteRoot
  $agents = Normalize-Agents -RawAgents $Agent
  $installContext = @{
    Scope = $Scope
    Home = Resolve-EffectiveHome -Override $HomeDir
    Workspace = Resolve-WorkspacePath $Workspace
  }

  $installedKeys = @{}
  foreach ($agentName in $agents) {
    $target = Get-InstallTarget -AgentName $agentName -Context $installContext -UseFlat ([bool]$Flat)
    $dedupeKey = "$($target.Layout)|$([System.IO.Path]::GetFullPath($target.Path))"
    if ($installedKeys.ContainsKey($dedupeKey)) {
      Write-Output "Skipping duplicate target for $($agentName): $($target.Path)"
      continue
    }
    $installedKeys[$dedupeKey] = $true

    if ($target.Layout -eq "plugin") {
      Install-PluginBundle -SourceRoot $SuiteRoot -Target $target
    } else {
      Install-FlatSkills -SourceRoot $SuiteRoot -SkillsRoot $target.Path
    }
  }
} catch {
  [Console]::Error.WriteLine("Error: $($_.Exception.Message)")
  exit 1
}
