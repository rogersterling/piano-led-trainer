#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST="$ROOT/upstream"
mkdir -p "$DEST"

clone() {
  local repo="$1"
  local branch="$2"
  local name="$3"
  if [[ -d "$DEST/$name/.git" ]]; then
    echo "Already cloned: $name"
    return
  fi
  git clone --depth 1 --branch "$branch" "$repo" "$DEST/$name"
}

clone https://github.com/onlaj/Piano-LED-Visualizer.git master piano-led-visualizer
clone https://github.com/serifpersia/pianolux-esp32.git main pianolux-esp32
clone https://github.com/pianobooster/PianoBooster.git develop pianobooster
clone https://github.com/martipops/ESPianoLED.git master espiano-led
clone https://github.com/stanoba/MIDI2Neopixel.git master midi2neopixel
clone https://github.com/rydercalmdown/piano_key_illuminator.git main piano-key-illuminator

echo "Cloned into $DEST. These directories are reference-only and gitignored."
