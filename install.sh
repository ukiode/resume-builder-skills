#!/usr/bin/env sh
# Cross-OS POSIX shell installer for resume-builder-skills v2.
# Deploys the unified suite without symlinks to Antigravity, Claude Code,
# Cursor, Codex, and Gemini CLI (global or workspace scope).

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
SCOPE="global"
WORKSPACE_DIR=$(pwd)
HOME_OVERRIDE=""
FLAT_MODE=0
AGENTS_RAW=""

usage() {
  cat <<'EOF'
Usage:
  ./install.sh --agent <agent[,agent...]|all> [--scope <global|workspace>] [--workspace <path>] [--home <path>] [--flat]

Agents:
  antigravity   Antigravity (plugin bundle by default; flat skills with --flat)
  claude        Claude Code (flat skills; also aliased as claude-code)
  cursor        Cursor (flat skills)
  codex         OpenAI Codex (flat skills)
  gemini        Gemini CLI (flat skills; also aliased as gemini-cli)
  all           All five supported agents

Options:
  --scope       global (default) or workspace
  --workspace   Target project directory for --scope workspace (default: current directory)
  --home        Override user home directory for --scope global
  --flat        Materialize flat skill directories for Antigravity instead of plugin bundle
  -h, --help    Show this help message
EOF
}

err() {
  printf 'Error: %s\n' "$1" >&2
  exit 1
}

append_agent() {
  if [ -n "$AGENTS_RAW" ]; then
    AGENTS_RAW="$AGENTS_RAW,$1"
  else
    AGENTS_RAW="$1"
  fi
}

require_arg_value() {
  [ "$#" -ge 2 ] || err "Missing value for $1."
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --agent=*)
      append_agent "${1#--agent=}"
      shift
      ;;
    --agent)
      require_arg_value "$@"
      append_agent "$2"
      shift 2
      ;;
    --scope=*)
      SCOPE=$(printf '%s' "${1#--scope=}" | tr '[:upper:]' '[:lower:]')
      shift
      ;;
    --scope)
      require_arg_value "$@"
      SCOPE=$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')
      shift 2
      ;;
    --workspace=*)
      WORKSPACE_DIR="${1#--workspace=}"
      shift
      ;;
    --workspace)
      require_arg_value "$@"
      WORKSPACE_DIR="$2"
      shift 2
      ;;
    --home=*)
      HOME_OVERRIDE="${1#--home=}"
      shift
      ;;
    --home)
      require_arg_value "$@"
      HOME_OVERRIDE="$2"
      shift 2
      ;;
    --flat)
      FLAT_MODE=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      err "Unknown option: $1"
      ;;
  esac
done

case "$SCOPE" in
  global|workspace) ;;
  *) err "Invalid --scope '$SCOPE'. Expected 'global' or 'workspace'." ;;
esac

[ -n "$AGENTS_RAW" ] || {
  usage
  err "Specify at least one --agent (e.g., --agent antigravity,claude or --agent all)."
}

# Single source of truth for skill-to-asset mapping: name|comma-schemas|include-render
SKILL_SPECS="
resume-builder-interview|database-schema.md|0
resume-builder-match|match-brief-schema.md|0
resume-builder-build|resume-schema.md,match-brief-schema.md|1
"

assert_suite_assets() {
  for rel in \
    "plugin.json" \
    ".claude-plugin/plugin.json" \
    "LICENSE" \
    "README.md" \
    "scripts/render-resume.mjs" \
    "templates/resume.typ" \
    "templates/fonts/OFL.txt" \
    "templates/fonts/PublicSans-Variable.ttf" \
    "templates/fonts/PublicSans-Italic-Variable.ttf"
  do
    [ -e "$SCRIPT_DIR/$rel" ] || err "Missing required suite asset: $SCRIPT_DIR/$rel"
  done

  for entry in $SKILL_SPECS; do
    skill_name=${entry%%|*}
    rest=${entry#*|}
    schemas=${rest%|*}
    [ -e "$SCRIPT_DIR/skills/$skill_name/SKILL.md" ] || err "Missing required suite asset: $SCRIPT_DIR/skills/$skill_name/SKILL.md"
    old_ifs=$IFS
    IFS=','
    for schema_file in $schemas; do
      [ -e "$SCRIPT_DIR/schema/$schema_file" ] || err "Missing required suite asset: $SCRIPT_DIR/schema/$schema_file"
    done
    IFS=$old_ifs
  done
}

reset_dir() {
  rm -rf -- "$1"
  mkdir -p -- "$1"
}

copy_dir_contents() {
  src="$1"
  dst="$2"
  mkdir -p -- "$dst"
  cp -R -- "$src"/. "$dst"/
}

install_plugin_bundle() {
  plugin_dest="$1"
  reset_dir "$plugin_dest"

  for f in plugin.json LICENSE README.md; do
    cp -- "$SCRIPT_DIR/$f" "$plugin_dest/$f"
  done
  for d in .claude-plugin skills schema templates scripts; do
    copy_dir_contents "$SCRIPT_DIR/$d" "$plugin_dest/$d"
  done

  printf 'Installed plugin bundle (resume-builder) -> %s\n' "$plugin_dest"

  if [ "$SCOPE" = "global" ]; then
    legacy_base="$EFFECTIVE_HOME/.gemini/config/skills"
  else
    legacy_base="$EFFECTIVE_WORKSPACE/.agents/skills"
  fi
  for entry in $SKILL_SPECS; do
    s=${entry%%|*}
    if [ -e "$legacy_base/$s" ]; then
      printf 'Note: Legacy flat skill folder exists at %s; remove it if you want only the plugin bundle active.\n' "$legacy_base/$s"
    fi
  done
}

install_flat_skills() {
  skills_root="$1"
  mkdir -p -- "$skills_root"

  for entry in $SKILL_SPECS; do
    skill_name=${entry%%|*}
    rest=${entry#*|}
    schemas=${rest%|*}
    include_render=${rest##*|}

    skill_dest="$skills_root/$skill_name"
    reset_dir "$skill_dest"
    copy_dir_contents "$SCRIPT_DIR/skills/$skill_name" "$skill_dest"

    mkdir -p -- "$skill_dest/schema"
    old_ifs=$IFS
    IFS=','
    for schema_file in $schemas; do
      cp -- "$SCRIPT_DIR/schema/$schema_file" "$skill_dest/schema/$schema_file"
    done
    IFS=$old_ifs

    if [ "$include_render" = "1" ]; then
      copy_dir_contents "$SCRIPT_DIR/scripts" "$skill_dest/scripts"
      copy_dir_contents "$SCRIPT_DIR/templates" "$skill_dest/templates"
    fi

    printf 'Installed skill %s -> %s\n' "$skill_name" "$skill_dest"
  done
}

normalize_agents() {
  out=""
  old_ifs=$IFS
  IFS=','
  set -- $AGENTS_RAW
  IFS=$old_ifs
  for raw in "$@"; do
    norm=$(printf '%s' "$raw" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
    [ -n "$norm" ] || continue
    case "$norm" in
      antigravity) out="$out antigravity" ;;
      claude|claude-code) out="$out claude" ;;
      cursor) out="$out cursor" ;;
      codex) out="$out codex" ;;
      gemini|gemini-cli) out="$out gemini" ;;
      all) out="$out antigravity claude cursor codex gemini" ;;
      *) err "Unsupported agent '$raw'. Expected one of: antigravity, claude, cursor, codex, gemini, all." ;;
    esac
  done
  [ -n "$out" ] || err "No valid agent specified."
  printf '%s' "$out"
}

resolve_target() {
  agent_name="$1"
  if [ "$agent_name" = "antigravity" ] && [ "$FLAT_MODE" -eq 0 ]; then
    if [ "$SCOPE" = "global" ]; then
      printf 'plugin:%s/.gemini/config/plugins/resume-builder' "$EFFECTIVE_HOME"
    else
      printf 'plugin:%s/.agents/plugins/resume-builder' "$EFFECTIVE_WORKSPACE"
    fi
    return
  fi

  case "$agent_name:$SCOPE" in
    antigravity:global)    printf 'flat:%s/.gemini/config/skills' "$EFFECTIVE_HOME" ;;
    antigravity:workspace) printf 'flat:%s/.agents/skills' "$EFFECTIVE_WORKSPACE" ;;
    claude:global)         printf 'flat:%s/.claude/skills' "$EFFECTIVE_HOME" ;;
    claude:workspace)      printf 'flat:%s/.claude/skills' "$EFFECTIVE_WORKSPACE" ;;
    cursor:global)         printf 'flat:%s/.cursor/skills' "$EFFECTIVE_HOME" ;;
    cursor:workspace)      printf 'flat:%s/.cursor/skills' "$EFFECTIVE_WORKSPACE" ;;
    codex:global)          printf 'flat:%s/.agents/skills' "$EFFECTIVE_HOME" ;;
    codex:workspace)       printf 'flat:%s/.agents/skills' "$EFFECTIVE_WORKSPACE" ;;
    gemini:global)         printf 'flat:%s/.gemini/skills' "$EFFECTIVE_HOME" ;;
    gemini:workspace)      printf 'flat:%s/.gemini/skills' "$EFFECTIVE_WORKSPACE" ;;
    *) err "Unhandled target mapping: $agent_name ($SCOPE)" ;;
  esac
}

assert_suite_assets

if [ -n "$HOME_OVERRIDE" ]; then
  EFFECTIVE_HOME="$HOME_OVERRIDE"
else
  EFFECTIVE_HOME="${HOME:-}"
fi
[ -n "$EFFECTIVE_HOME" ] || err "Could not resolve home directory; pass --home <path>."
EFFECTIVE_HOME=${EFFECTIVE_HOME%/}

if [ "$SCOPE" = "workspace" ]; then
  mkdir -p -- "$WORKSPACE_DIR"
  EFFECTIVE_WORKSPACE=$(CDPATH= cd -- "$WORKSPACE_DIR" && pwd)
else
  EFFECTIVE_WORKSPACE="$WORKSPACE_DIR"
fi

AGENT_LIST=$(normalize_agents)
SEEN_AGENTS="|"
SEEN_TARGETS="|"

for agent_name in $AGENT_LIST; do
  case "$SEEN_AGENTS" in
    *"|$agent_name|"*) continue ;;
  esac
  SEEN_AGENTS="$SEEN_AGENTS$agent_name|"

  target_spec=$(resolve_target "$agent_name")
  layout=${target_spec%%:*}
  target_path=${target_spec#*:}

  case "$SEEN_TARGETS" in
    *"|$target_spec|"*)
      printf 'Skipping duplicate target for %s: %s\n' "$agent_name" "$target_path"
      continue
      ;;
  esac
  SEEN_TARGETS="$SEEN_TARGETS$target_spec|"

  if [ "$layout" = "plugin" ]; then
    install_plugin_bundle "$target_path"
  else
    install_flat_skills "$target_path"
  fi
done
