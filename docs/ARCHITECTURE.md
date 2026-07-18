# Architecture

```text
Chord chart ─┐
             ├─> music-engine ─> TimelineEvent[] ─┐
MIDI file ───┘                                     │
                                                   ├─> practice transport/UI
USB MIDI piano ── Web MIDI ─> played-note state ──┤
                                                   └─> WebSocket frames ─> ESP32-S3 ─> LEDs
```

## Browser/PWA responsibilities

- Parse user inputs.
- Generate chord voicings and voice leading.
- Parse MIDI files.
- Own audio and training timelines.
- Read MIDI input from the user's piano.
- Evaluate correctness and scoring.
- Render the UI and virtual keyboard.
- Send LED frames and calibration commands.

## ESP32-S3 responsibilities

- Maintain Wi-Fi/WebSocket connectivity.
- Convert MIDI note numbers to calibrated LED positions.
- Render LED frames deterministically.
- Enforce brightness and current limits.
- Store calibration in NVS.
- Later: accept direct USB/BLE MIDI and provide standalone mode.

## Data model

All input adapters normalize into `TimelineEvent[]` containing `TrainingNote` objects with MIDI note, start/end milliseconds, hand, velocity, and labels.

## Why not use the Raspberry Pi implementation directly?

Piano LED Visualizer already solves much of the trainer experience, but its Pi/Python appliance architecture is heavier than necessary for the first product. A browser app gives faster UI iteration, easier local file handling, and Web MIDI. The ESP32 remains an inexpensive, focused hardware endpoint.

## Why not put everything on the ESP32?

Chord parsing, arrangement editing, audio synchronization, score visualization, and file management are much easier to build and update in the browser. The ESP32 should become standalone only after the training UX is proven.
