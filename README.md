# Piano LED Trainer Next

A modern, Codex-ready starting point for a piano training system that converts chord charts or MIDI files into guided notes on an LED rail above the keys.

## The architecture

- **Browser/PWA:** chord chart editor, arrangement generation, MIDI-file parsing, Web MIDI input, practice modes, scoring, and device control.
- **ESP32-S3:** deterministic WS2812 LED output, calibration, brightness/current limits, and eventually direct USB/BLE MIDI for standalone mode.
- **Shared packages:** pure TypeScript music engine and a versioned device protocol.

This repository intentionally does **not** vendor upstream open-source code. The `references/` folder contains a researched manifest, licensing notes, exact links, suggested files to inspect, and a script that clones upstream projects into a gitignored directory.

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
