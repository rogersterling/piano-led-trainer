# Piano trainer build plan

## Current build snapshot — July 19, 2026

Working now without hardware:

- A polished 88-key browser simulator backed by the same 176-pixel device messages intended for the physical rail
- Click/touch piano input, including tap-to-latch chords, plus real Web MIDI input
- Chord-chart arrangement generation and MIDI-file import
- Follow-time and wait-for-correct-notes modes with speed, loop, pause, restart, and live correct/missing/extra scoring
- A simulated ESP32 connection with brightness, current-limit state, first/last pixel calibration, and rail reversal
- Matching A0-to-C8 key geometry in the browser protocol and ESP32 firmware
- Local persistence for the working chart and core practice settings

The next product work should follow the delivery sequence below, starting with manual audio-to-chord synchronization and editable generated voicings. Session-history scoring, per-key calibration offsets, explicit MIDI-device selection, and production hardware bring-up remain open.

## Product target

Build an 88-key piano trainer that turns a chord chart or MIDI file into an editable practice arrangement, plays it in sync with local audio, listens to the pianist over Web MIDI, and displays target and feedback notes on a calibrated LED rail.

The first useful product remains browser-first: the browser owns music, editing, transport, scoring, and project data; the ESP32-S3 owns LEDs, calibration, current limits, and low-latency device I/O. No backend is required for V1.

## Delivery sequence

### 0. Establish a reproducible baseline

User outcome: anyone can open the repository, install dependencies, run the app, and trust the checks.

- Keep Node 22 and npm workspaces as the supported toolchain.
- Use the public npm registry in the portable lockfile.
- Keep a virtual piano and device-simulator path so development does not require hardware.
- Gate: `npm ci` and `npm run check` pass from a clean checkout.

### 1. Synchronize chord arrangements to local audio

User outcome: load an audio file, enter a chord progression, tap each chord change during playback, adjust the captured markers, loop a section, slow it down, and reopen the saved draft later.

- Add local audio play, pause, seek, speed, and loop controls.
- Capture one timestamp per parsed chord slot and support keyboard/touch operation.
- Show draggable markers on a timeline with clear ordering and validation.
- Convert markers into `TimelineEvent[]` in `packages/music-engine`.
- Persist project metadata locally; keep the audio file local and handle missing-file recovery explicitly.
- Gate: marker conversion tests, reload persistence test, loop/speed smoke test, and rendered browser review.

### 2. Make generated piano parts genuinely editable

User outcome: choose beginner, pop, or smooth voicings, see exactly what each hand will play, and correct any generated chord before practicing.

- Improve voice leading with bounded hand ranges, inversion costs, common-tone preference, and ergonomic span limits.
- Expose slash bass, hand assignment, octave, duration, and per-note edits.
- Add arrangement preview and audition without coupling the engine to React.
- Keep deterministic music logic and fixtures in `packages/music-engine`.
- Gate: representative progression tests, no hand-range violations, and edits survive save/reload.

### 3. Complete the practice loop with Web MIDI

User outcome: connect a MIDI piano, practice in follow-time or wait mode, loop difficult measures, and see correct, missing, and extra notes.

- Add explicit MIDI-device selection and reconnect handling.
- Group target notes into playable windows instead of comparing isolated events.
- Implement wait-for-correct-notes, hand filtering, timing tolerance, and scoring state.
- Keep the same practice behavior available from the virtual keyboard.
- Gate: deterministic scoring tests, device disconnect/reconnect test, and a full song-section practice smoke test.

### 4. Bring up the LED rail safely

User outcome: connect the ESP32-S3 and see the same target/feedback state above the correct physical keys.

- Make the primary V1 assembly require no user soldering: use factory-assembled boards, an enclosed plug-in 5V supply, a preassembled data driver/level shifter, rated pre-crimped wiring, lever/screw connectors, and an inline fuse.
- Avoid exposed-mains power supplies, loose logic ICs, undersized LED connectors, and breadboard wiring as the permanent installation.
- Assemble the external 5V-powered, fused LED circuit with common ground and level-shifted data.
- Add a browser connection/setup flow and a device simulator for protocol work.
- Complete first/last pixel, direction, brightness/current cap, color, and per-key offset calibration.
- Persist device calibration on the ESP32 and project preferences in the browser.
- Provide a beginner assembly guide with exact terminal names, wire colors, multimeter probe placement, staged power-up tests, stop conditions, troubleshooting, and mounting instructions.
- Gate: no-solder BOM review, unpowered wiring inspection, controller-only test, low-brightness short-strip bench test, current-limit test, all-88-key mapping walk, reconnect recovery, and full practice smoke test.

### 5. Harden the browser-first V1

User outcome: install the PWA, reopen projects reliably, import common MIDI files, and practice without losing work.

- Improve MIDI event grouping, project import/export, autosave recovery, and actionable errors.
- Test Chrome/Edge Web MIDI behavior and the supported desktop/tablet layout.
- Add a concise setup guide covering MIDI, Wi-Fi, LED wiring, calibration, and safety.
- Gate: clean-install rehearsal and an end-to-end test from local song import through scored LED practice.

### 6. Add standalone mode only after V1 is proven

User outcome: use the LED trainer without keeping a laptop connected.

- Add ESP32-S3 USB-host MIDI using current official ESP-IDF APIs.
- Add captive-portal provisioning, OTA, and optional BLE MIDI.
- Keep the browser/PWA as the richer editor and remote control.
- Gate: USB-host compatibility test with the actual piano, safe recovery from bad Wi-Fi/firmware state, and no regression to browser-first mode.

## Parallel workstreams

- **Software:** milestones 1–3 can be built and verified without physical hardware.
- **Hardware procurement:** finalize a safe no-user-solder BOM, add required parts and basic hand tools to clearly separated carts, and record exact quantities, connector types, and electrical ratings; purchasing remains an owner action.
- **Upstream audit:** adapt only bounded MIT-licensed ideas with attribution. Use PianoBooster only as a behavioral reference, and do not copy code without a verified compatible license.
- **Hardware bench:** assemble and validate the power/data path separately before mounting anything above the piano.

## Key decisions and risks

- The confirmed Kimball layout uses 176 physical pixels. Start calibration at
  pixel 2 for A0 and pixel 173 for C8, then verify all 88 keys and save per-key
  offsets where needed.
- The Kimball installation has 0.216 inches (5.486 mm) of vertical clearance.
  Use an ultra-low-profile diffused assembly that targets 0.180 inches (4.57
  mm) and never exceeds 0.200 inches (5.08 mm) when fully mounted. Standard
  aluminum LED channels do not fit.
- The LED strip must use its own regulated 5V supply; never power it through the ESP32 regulator.
- The primary build should not expose the builder to mains wiring or require soldering. If a safe custom-firmware-compatible no-solder part cannot be sourced, use a professionally assembled subassembly and document the tradeoff before purchase.
- Local browser persistence can remember project data but not silently regain arbitrary file access after a restart. V1 needs a clear relink flow for local audio.
- Web MIDI support and permission behavior vary by browser, so supported-browser guidance is part of V1.
- Chord symbols do not define a single correct arrangement. Generated notes and presets must always remain visible and editable.
