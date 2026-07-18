# Browser ↔ ESP32 protocol

Transport: WebSocket JSON. Current protocol version: `1`.

## Hello

```json
{"type":"hello","protocolVersion":1,"clientName":"piano-led-web"}
```

## LED frame

```json
{
  "type": "frame",
  "clear": true,
  "notes": [
    {"midi":60,"r":244,"g":156,"b":55},
    {"midi":48,"r":151,"g":102,"b":255}
  ]
}
```

## Clear

```json
{"type":"clear"}
```

## Device config

```json
{"type":"config","brightness":80,"maxMilliamps":3500}
```

## Calibration

```json
{"type":"calibration","firstLed":0,"lastLed":175,"reverse":false}
```

## Status response

The firmware returns a `status` object after connecting and after config changes. The TypeScript package currently defines browser-to-device messages only; add the device response type when the UI begins consuming calibration/status values.
