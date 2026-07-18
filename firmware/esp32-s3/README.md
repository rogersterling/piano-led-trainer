# ESP32-S3 firmware

This firmware is intentionally narrow in V1:

- Receives versioned JSON messages over WebSocket.
- Maps MIDI note numbers 21–108 to a 176-pixel strip.
- Stores calibration and power settings in NVS.
- Drives WS2812B LEDs with brightness and current caps.

The browser currently reads the piano through Web MIDI and sends target-note frames to the ESP32. This keeps V1 simple and lets the same software work with laptops and Android devices that expose MIDI to the browser.

## Direct USB MIDI milestone

Standalone mode should add a USB MIDI class driver using the ESP-IDF USB Host stack. Do not implement it by copying random Arduino USB-host code. Review:

- Official ESP32-S3 USB Host documentation: https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/usb_host.html
- PianoLux ESP32 patterns: https://github.com/serifpersia/pianolux-esp32
- `docs/UPSTREAM_RESEARCH.md`

The ESP32-S3 shares its internal USB PHY between USB-OTG and USB-Serial-JTAG, which affects board choice, flashing, debugging, and whether an external PHY is needed.
