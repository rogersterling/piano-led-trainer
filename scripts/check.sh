#!/usr/bin/env bash
set -euo pipefail
npm run check
if command -v pio >/dev/null 2>&1; then
  (cd firmware/esp32-s3 && pio run)
else
  echo "PlatformIO is not installed; skipped firmware compile."
fi
