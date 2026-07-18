# AGENTS.md

## Mission

Build a piano learning tool that accepts chord charts and MIDI files, creates playable piano arrangements, displays target notes on an LED rail, and listens to the player's MIDI performance.

## Product principles

1. The browser owns music intelligence, editing, timing, scoring, and user experience.
2. The ESP32 owns LEDs, calibration, safety limits, and low-latency device I/O.
3. The internal representation is MIDI-note events with absolute timing. Input formats are adapters.
4. Chord symbols are ambiguous. Always expose the arrangement preset and generated voicing to the user.
5. V1 must work without direct USB-host MIDI on the ESP32. Use browser Web MIDI first.
6. Keep the web app usable without hardware through the virtual keyboard and device simulator behavior.
7. Avoid copying upstream code without checking its license and preserving required notices.

## Upstream rules

- Read `docs/UPSTREAM_RESEARCH.md`, `references/manifest.json`, and `THIRD_PARTY_NOTICES.md` before adapting upstream implementations.
- Piano LED Visualizer and PianoLux are MIT references. Adaptations are allowed with attribution and retained notices.
- PianoBooster is GPL. Use it only as a behavioral/design reference unless the project intentionally changes licensing strategy.
- Never commit cloned upstream repositories; `references/upstream/` is gitignored.

## Technical constraints

- Node 22+, npm workspaces, TypeScript strict mode.
- React/Vite for the PWA.
- Pure music logic belongs in `packages/music-engine` and must have tests.
- Browser/firmware messages belong in `packages/protocol`; update `docs/PROTOCOL.md` with protocol changes.
- Firmware must cap brightness/current and never assume the ESP32 regulator powers the LED strip.
- Do not add a backend until a feature truly requires accounts, cloud storage, or song processing.
- Do not introduce Bun or Clerk.

## Required checks

Before completing a task:

```bash
npm run check
```

For firmware changes, also run:

```bash
cd firmware/esp32-s3
pio run
```

If PlatformIO cannot download dependencies, state that clearly and still review the firmware for compile risks.

## Current priorities

1. Improve smooth chord voicing and user editing.
2. Add manual audio-to-chord-marker synchronization.
3. Complete wait mode and scoring with Web MIDI.
4. Add full calibration UI and persistent per-key offsets.
5. Add ESP32-S3 USB-host MIDI for standalone mode.
