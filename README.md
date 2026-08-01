# Piano LED Trainer

An open-source piano trainer that turns chord charts and MIDI files into guided
notes on an LED rail above the keys. The browser app also includes a full
simulator, so the learning flow works before the hardware exists.

## Build the thin LED rail

This Kimball installation has only 0.216 inches (5.486 mm) of vertical
clearance. The current design uses a 4 mm silicone sleeve and thin diffuser
film. It does not use a standard aluminum channel.

- [Full bill of materials](docs/BILL_OF_MATERIALS.md)
- [Builder fabrication specification](docs/LED_RAIL_FABRICATION_SPEC.md)
- [No-owner-solder assembly guide](docs/ASSEMBLY_GUIDE.md)
- [Piano measurements](docs/PIANO_MEASUREMENTS.md)

## The architecture

- **Browser/PWA:** chord chart editor, arrangement generation, MIDI-file parsing, Web MIDI input, practice modes, scoring, and device control.
- **ESP32-S3:** deterministic WS2812 LED output, calibration, brightness/current limits, and eventually direct USB/BLE MIDI for standalone mode.
- **Shared packages:** pure TypeScript music engine and a versioned device protocol.

This repository does **not** vendor upstream open-source code. The `references/`
folder contains a researched manifest, licensing notes, and a script that clones
references into a gitignored directory.

## Why this setup

Existing projects prove most of the hardware and learning interactions:

- Piano LED Visualizer is the best reference for learning mode, MIDI playback, incorrect-note feedback, recording, and Raspberry Pi appliance behavior.
- PianoLux ESP32 is the best reference for ESP32-S3 USB/BLE/network MIDI, 144 LED/m mapping, captive-portal setup, and embedded web control.
- PianoBooster is the best behavioral reference for accompaniment that follows the player and hand-separated practice.

The missing product layer is the one this repo starts: **turning a chord chart into useful piano voicings, minimizing hand movement, synchronizing it to a song, and guiding/scoring the player.**

## Run the web app

```bash
npm install
npm run dev
```

Then open the Vite URL shown in the terminal. Chrome or Edge is recommended for Web MIDI.

The app opens with a generated demo already loaded. Click **Run light demo** to watch the exact 176-pixel output, or tap keys on the virtual 88-key piano. Tap-to-latch mode lets you build a chord one note at a time without a MIDI keyboard. The physical-rail drawer can switch between the simulator and an ESP32, adjust brightness, and test first/last pixel and direction calibration.

The browser currently includes follow-time and wait-for-correct-notes practice, speed and loop controls, correct/missing/extra feedback, local preference persistence, chord-chart generation, MIDI-file import, and Web MIDI input. No LED hardware is required for these flows.

## Run checks

```bash
npm run check
```

## Firmware

The ESP32 firmware is under `firmware/esp32-s3` and uses PlatformIO.

```bash
cd firmware/esp32-s3
cp include/config.example.h include/config.h
# Edit Wi-Fi and pin values.
pio run
pio run --target upload
```

V1 routes piano MIDI through the browser because that is faster and more portable. Direct USB-host MIDI on the ESP32-S3 is explicitly planned and documented as the standalone-device milestone.

## Song files and copyright

The repository includes original demo data and import tools. It does not include
commercial recordings, paid sheet music, or paid MIDI files. You can load files
you are licensed to use from `apps/web/public/local-lessons/`; that directory is
gitignored and stays on your own computer.

## Start with Codex

Read these in order:

1. `AGENTS.md`
2. `CODEX_KICKOFF.md`
3. `docs/PRODUCT_BRIEF.md`
4. `docs/ARCHITECTURE.md`
5. `docs/UPSTREAM_RESEARCH.md`
6. `docs/ROADMAP.md`

## Repository layout

```text
apps/web/                 React/Vite PWA and browser training UI
packages/music-engine/    Chord parsing, voicing, voice-leading, timeline generation
packages/protocol/        Shared browser ↔ ESP32 message types
firmware/esp32-s3/        PlatformIO firmware for LED control
references/               Upstream manifest, file map, clone script, licensing guidance
docs/                     Product, architecture, hardware, protocol, and roadmap context
```
