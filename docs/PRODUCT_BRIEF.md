# Product brief

## Problem

Chord charts tell a pianist the harmony but not exactly what to play. MIDI trainers can show exact notes, but they require a prepared arrangement. Existing LED projects mostly visualize live MIDI or play prepared MIDI files.

## Product promise

Give the tool either:

1. a chord chart plus tempo/timing, or
2. a MIDI file,

and it shows the notes over the physical piano keys. When a MIDI keyboard is connected, the trainer can wait for correct notes, identify mistakes, loop sections, and score practice.

## Core differentiation

The chord arrangement engine:

- beginner, pop, and smooth voice-leading presets;
- slash-bass handling;
- controlled hand ranges;
- user-visible and editable generated notes;
- later: rhythm patterns, shells, jazz voicings, melody integration, and adaptive difficulty.

## V1 scope

- Chord chart parser.
- Generated two-hand voicings.
- MIDI file import.
- Virtual 88-key display.
- Browser Web MIDI input.
- Follow-time and basic wait-for-correct-notes modes.
- ESP32 LED control over WebSocket.
- Calibration and safe brightness/current limits.

## Explicit non-goals for V1

- Automatic transcription from commercial audio.
- Copyrighted song catalog.
- Accounts, subscriptions, or cloud sync.
- Perfect fingering recommendations.
- Direct USB-host MIDI on ESP32.
