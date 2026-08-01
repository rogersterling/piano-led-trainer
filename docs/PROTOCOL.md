# Browser ↔ ESP32 protocol

Transport: WebSocket JSON. Current protocol version: `1`.

For development without hardware, the browser client also accepts a `sim://` endpoint. Simulation uses the same messages and conservative defaults as the planned device: 176 pixels, brightness 80, and a 3,500 mA software cap. The LED strip still requires its own regulated 5 V supply in a real installation; the ESP32 regulator does not power it.

## Hello

```json
{ "type": "hello", "protocolVersion": 1, "clientName": "piano-led-web" }
```

## LED frame

```json
{
  "type": "frame",
  "clear": true,
  "notes": [
    { "midi": 60, "r": 244, "g": 156, "b": 55 },
    { "midi": 48, "r": 151, "g": 102, "b": 255 }
  ]
}
```

## Clear

```json
{ "type": "clear" }
```

## Device config

```json
{ "type": "config", "brightness": 80, "maxMilliamps": 3500 }
```

## Calibration

```json
{ "type": "calibration", "firstLed": 0, "lastLed": 175, "reverse": false }
```

`firstLed` and `lastLed` are inclusive bounds within the 176-pixel rail. With the default direction, A0 (MIDI 21) maps exactly to `firstLed` and C8 (MIDI 108) maps exactly to `lastLed`. With `reverse: true`, those endpoints swap.

## Note-to-pixel mapping

`@piano-led/protocol` is the canonical browser-side mapping implementation:

- `pianoKeyCenter(midi)` converts A0-C8 into physical key-center coordinates measured in white-key spacings from A0.
- White-key centers are integer positions from 0 through 51.
- Black keys sit halfway between adjacent white-key centers.
- `midiToLedIndex(midi, calibration)` scales that coordinate across the inclusive calibrated LED span and rounds to the nearest pixel.
- MIDI notes outside 21-108 return `undefined` and are not rendered.
- `normalizeLedCalibration` clamps calibration bounds to the physical rail and ensures at least a two-pixel span.

This endpoint-based geometry is important: it uses the full measured span from the center of the lowest A to the center of the highest C. Firmware mapping should use the same geometry so browser previews and physical output agree.

## Browser simulator

`LedDeviceClient` preserves its WebSocket API and can also be connected without hardware:

```ts
device.connect("sim://piano-led-rail");
// Equivalent convenience method:
device.connectSimulator();
```

The simulator reaches `connected` immediately and applies the normal `frame`, `clear`, `config`, and `calibration` messages in memory. `subscribeSnapshot` exposes:

- connection state, endpoint, and selected transport;
- all 176 rendered pixel colors;
- the most recent frame and outbound message;
- brightness and maximum-current settings;
- first/last/reverse calibration.

The observable pixel state includes the firmware's current dim one-pixel trail. Frames with `clear: false` accumulate over the existing pixel state. A `clear` message or a frame with `clear: true` resets the rail before further notes are drawn. The observable state is also maintained for WebSocket connections, allowing the UI preview to show what the browser attempted to send while real hardware is attached.

## Status response

The firmware returns a `status` object after connecting and after config changes. The TypeScript package currently defines browser-to-device messages only; add the device response type when the UI begins consuming calibration/status values.
