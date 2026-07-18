#!/usr/bin/env bash
set -euo pipefail

NAME="${1:-piano-led-trainer-next}"
VISIBILITY="${2:---private}"

if ! command -v gh >/dev/null 2>&1; then
  echo "GitHub CLI (gh) is required." >&2
  exit 1
fi

gh repo create "$NAME" "$VISIBILITY" --source=. --remote=origin --push
