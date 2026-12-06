#!/bin/bash
# SessionStart hook (see .claude/settings.json). Prints a short status that Claude reads at the start of the
# session, and installs the Remotion project dependencies when its package files changed.
#   - cloud session (CLAUDE_CODE_REMOTE=true): the state of the cloud environment (docs/cloud-environment.md);
#   - on the owner's computer: what the machine has and lacks for the model (docs/local-environment.md).
# It never stops a session: every path ends with exit 0.

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

sums() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }

if [ "${CLAUDE_CODE_REMOTE:-}" = "true" ]; then
  echo "== quran-themes-demo: environment status =="
  if [ -f /opt/venvs/READY ]; then
    sed 's/^/  /' /opt/venvs/READY
  else
    echo "  /opt/venvs/READY missing: the environment setup script was not run."
    echo "  Ask the owner to paste infra/claude-cloud-setup.sh into the environment's Setup script"
    echo "  (docs/cloud-environment.md), or run it now with: bash infra/claude-cloud-setup.sh"
  fi
else
  echo "== quran-themes-demo: on the owner's computer (docs/local-environment.md) =="
  missing=""
  for tool in git gh uv node npm ffmpeg ffprobe; do
    command -v "$tool" >/dev/null 2>&1 || missing="$missing $tool"
  done
  if [ -n "$missing" ]; then
    echo "  MISSING:$missing  (docs/local-environment.md, « Installer »)"
  else
    echo "  git, gh, uv, node $(node --version 2>/dev/null), npm, ffmpeg, ffprobe: found"
  fi
  if command -v node >/dev/null 2>&1; then
    node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 18) ? 0 : 1)' \
      || echo "  node $(node --version) is older than 22.18 (video/package.json): the stills and renders will not run"
  fi
  if command -v gh >/dev/null 2>&1; then
    gh auth token >/dev/null 2>&1 || echo "  gh is not signed in: run « gh auth login » (workflows, voice takes and releases go through it)"
  fi
  [ -n "${PIXABAY_API_KEY:-}" ] || echo "  PIXABAY_API_KEY is not set: tools/trial/clip.py cannot search or prepare a filmed clip"
  branch=$(git branch --show-current 2>/dev/null)
  echo "  branch: ${branch:-detached} — $(git status -sb 2>/dev/null | head -1 | sed 's/^## //')"
  [ "$branch" = "main" ] && echo "  on main: work on a branch (work/<subject>), never on main"
  echo "  another session may have pushed since: git pull before working; the scheduled tasks and the workflows stay in the cloud"
fi

# Remotion project: install dependencies when package files changed since the last install.
if [ -f video/package.json ] && command -v npm >/dev/null 2>&1; then
  hashes=video/node_modules/.install.sha256
  log="${TMPDIR:-/tmp}/npm-install.log"
  if ! sums --check --status "$hashes" 2>/dev/null; then
    rm -f "$hashes"
    echo "  installing video/ dependencies..."
    if (cd video && { [ -f package-lock.json ] && npm ci --no-audit --no-fund || npm install --no-audit --no-fund; }) >"$log" 2>&1; then
      sums video/package.json video/package-lock.json 2>/dev/null > "$hashes" || rm -f "$hashes"
      echo "  video/ dependencies: ok"
      # npm ci empties node_modules/, Remotion's own browser with it (.remotion/): on the owner's computer, put it
      # back now rather than at the first still (2026-12-06). A cloud session has its own (REMOTION_BROWSER_EXECUTABLE).
      if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
        if (cd video && npx remotion browser ensure) >>"$log" 2>&1; then
          echo "  Remotion's browser: ok"
        else
          echo "  Remotion's browser: FAILED (see $log); it is fetched again at the first still or render"
        fi
      fi
    else
      echo "  video/ dependencies: FAILED (see $log)"
    fi
  fi
fi
exit 0
