# ADR 0001: Browser-first music engine

Status: accepted.

The browser/PWA owns chord parsing, arrangement generation, MIDI files, timing, scoring, and editing. The ESP32 owns LED rendering and calibration.

This avoids implementing complex music and audio workflows in embedded firmware and lets the product work before standalone USB-host MIDI is complete.
