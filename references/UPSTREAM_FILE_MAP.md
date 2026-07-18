# Upstream file map

## Piano LED Visualizer

After cloning, begin with:

- `README.md` and `Docs/features.md`
- `visualizer.py`
- `lib/learnmidi.py`
- `lib/` MIDI event and LED processing modules
- `webinterface/`
- calibration and cover-detection documentation

Questions to answer:

- How are future notes and wrong notes represented?
- How are left/right hand parts inferred or selected?
- How does learning mode advance, pause, score, and recover?
- How are LED offsets persisted?

## PianoLux ESP32

After cloning, begin with:

- `README.md`
- `ESP32_PianoLux/`
- USB MIDI host setup and callbacks
- FastLED note mapping and strip-offset logic
- embedded web assets and config persistence
- OTA, mDNS, AP/captive-portal code

Questions to answer:

- Which ESP32-S3 board variants worked reliably as USB hosts?
- What USB library/core modifications were historically required, and are they obsolete under current ESP-IDF?
- How are 72/m and 144/m mappings calculated?
- How are current limits enforced?

## PianoBooster

Inspect only for behavior unless licensing strategy changes:

- playback-following state machine
- one-hand accompaniment
- tempo adaptation
- mistake handling and user feedback

## Smaller references

Use ESPianoLED, MIDI2Neopixel, and Piano Key Illuminator to compare minimal note mapping and physical wiring. Verify license before copying any source.
