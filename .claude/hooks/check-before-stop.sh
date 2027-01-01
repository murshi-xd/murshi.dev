#!/bin/bash
# Claude Code Stop hook: runs the type check and lint before Claude finishes.
# Skips when no code changed since the last pass. Blocks once per turn, so it cannot loop.
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0
input=$(cat)

if [ ! -d node_modules ]; then
  echo '{"systemMessage":"Type check and lint skipped: run npm ci first."}'
  exit 0
fi

# Use the Node version pinned in .nvmrc when nvm is available.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ -s "$NVM_DIR/nvm.sh" ]; then
  . "$NVM_DIR/nvm.sh" --no-use
  nvm use --silent >/dev/null 2>&1
fi

fingerprint=$(
  git ls-files -co --exclude-standard -- '*.ts' '*.tsx' '*.mts' '*.cts' '*.js' '*.jsx' '*.mjs' '*.cjs' \
    package.json package-lock.json tsconfig.json .nvmrc |
    sort -u | while IFS= read -r f; do [ -f "$f" ] && printf '%s %s\n' "$f" "$(git hash-object -- "$f")"; done |
    git hash-object --stdin
)
passed="$(git rev-parse --absolute-git-dir)/claude-checks-passed"
[ "$(cat "$passed" 2>/dev/null)" = "$fingerprint" ] && exit 0

logs=$(mktemp -d) || exit 0
trap 'rm -rf "$logs"' EXIT
npm run --silent typecheck >"$logs/types" 2>&1 & types=$!
npm run --silent lint >"$logs/lint" 2>&1 & lint=$!
wait "$types"; types=$?
wait "$lint"; lint=$?

if [ "$types" -eq 0 ] && [ "$lint" -eq 0 ]; then
  echo "$fingerprint" >"$passed"
  exit 0
fi

if printf '%s' "$input" | grep -Eq '"stop_hook_active" *: *true'; then
  echo '{"systemMessage":"Type check or lint is still failing. Run npm run typecheck and npm run lint to see why."}'
  exit 0
fi

{
  echo "Fix these errors before finishing. If you cannot, tell the user they remain."
  [ "$types" -ne 0 ] && { echo "== npm run typecheck"; head -n 60 "$logs/types"; }
  [ "$lint" -ne 0 ] && { echo "== npm run lint"; head -n 60 "$logs/lint"; }
} >&2
exit 2
