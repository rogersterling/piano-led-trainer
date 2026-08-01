# Validation status

Validated on August 1, 2026.

## Passed

- `npm run check`
- TypeScript checks for the web app, music engine, and shared protocol
- 21 web, music-engine, and protocol tests
- Production Vite/PWA build
- Adafruit Metro ESP32-S3 PlatformIO firmware build

## Firmware command

```bash
cd firmware/esp32-s3
cp include/config.example.h include/config.h # first run only
pio run
```

The current build emits deprecation warnings from third-party FastLED,
WebSockets, and ArduinoJson code. It still compiles successfully for
`adafruit_metro_esp32s3`.
