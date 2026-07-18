# Upstream open-source research

Research date: July 18, 2026.

## 1. Piano LED Visualizer — primary training reference

Repository: https://github.com/onlaj/Piano-LED-Visualizer

License: MIT.

What it proves:

- Raspberry Pi + WS2812 strip over a piano.
- Learning mode with future notes and incorrect-note feedback.
- MIDI-file import and playback.
- MusicXML/XML/ABC learning inputs.
- Synthesia integration.
- Recording, playback, song management, calibration, web UI, and standalone appliance behavior.

Files/areas to inspect after cloning:

- `visualizer.py` — application orchestration and MIDI/LED flow.
- `lib/learnmidi.py` — learning state, timing, hand-specific scoring, and progression.
- `webinterface/` — control UI and socket updates.
- `Docs/features.md` and calibration docs.

Use it for behavior and selected MIT-licensed implementation ideas. Do not inherit the entire Pi image architecture by default.

## 2. PianoLux ESP32 — primary embedded reference

Repository: https://github.com/serifpersia/pianolux-esp32

License: MIT. Archived February 19, 2026. Latest published release listed by GitHub: v1.12, April 7, 2025.

What it proves:

- ESP32-S2/S3 USB-host MIDI.
- BLE MIDI and network MIDI.
- Local web interface, Wi-Fi setup, AP/captive portal, mDNS, OTA.
- 144 LED/m strips with 176 LEDs across 88 keys.
- 1:2 and 1:1 MIDI-to-LED mappings, reverse strip, current settings, visual effects.

Files/areas to inspect after cloning:

- `ESP32_PianoLux/` — main firmware and embedded web assets.
- USB MIDI initialization and callbacks.
- LED indexing and joined-strip offset handling.
- Wi-Fi manager, OTA, mDNS, and NVS settings.

Use it for hardware and connectivity patterns. Treat archived dependencies and custom SDK advice cautiously; prefer current official ESP-IDF APIs where possible.

## 3. PianoBooster — practice behavior reference

Repository: https://github.com/pianobooster/PianoBooster

License: GPL-3.0-or-later.

What it proves:

- Accompaniment can follow the player's tempo and pause when the player stops.
- One-hand practice while the software plays the other hand.
- MIDI-file-based teaching and sight-reading flow.

Use only as a behavior/design reference in this MIT repo. Copying code would introduce GPL obligations.

## 4. ESPianoLED — small ESP32-S3 reference

Repository: https://github.com/martipops/ESPianoLED

What it proves:

- LilyGO T-Display S3 + SimpleSerial + WS2812 can map MIDI to LEDs behind an 88-key piano.

Use it to compare note-position math and compact device UI. Verify its license before adapting code.

## 5. MIDI2Neopixel — maker reference

Repository: https://github.com/stanoba/MIDI2Neopixel

What it proves:

- A simple MIDI-to-Neopixel pipeline is enough for responsive note visualization.
- The concept has several forks, which is evidence of reproducibility.

Use for hardware simplification ideas. Verify license before copying.

## Supporting platform references

- ESP32-S3 USB Host: https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/usb_host.html
- Web MIDI API: https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API
- Tonal music theory library: https://github.com/tonaljs/tonal
- `@tonejs/midi`: https://www.npmjs.com/package/@tonejs/midi

## Decision

Do not fork one upstream project wholesale. Build a modern browser-first trainer and borrow:

- learning interactions from Piano LED Visualizer;
- embedded connectivity and mapping patterns from PianoLux;
- player-following practice concepts from PianoBooster;
- compact mapping ideas from ESPianoLED and MIDI2Neopixel.
