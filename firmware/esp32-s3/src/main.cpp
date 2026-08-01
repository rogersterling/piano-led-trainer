#include <Arduino.h>
#include <ArduinoJson.h>
#include <ESPmDNS.h>
#include <FastLED.h>
#include <Preferences.h>
#include <WebSocketsServer.h>
#include <WiFi.h>

#include "config.h"

namespace {
constexpr uint8_t kLowestMidi = 21;
constexpr uint8_t kHighestMidi = 108;
constexpr uint8_t kWhiteKeys = 52;
constexpr uint16_t kKeyCenterHalfSteps = (kWhiteKeys - 1) * 2;
constexpr size_t kMaxPayload = 8192;

static_assert(LED_COUNT >= 2, "LED_COUNT must provide at least two calibration endpoints");

CRGB leds[LED_COUNT];
WebSocketsServer socket(WEBSOCKET_PORT);
Preferences preferences;
uint16_t firstLed = DEFAULT_FIRST_LED;
uint16_t lastLed = DEFAULT_LAST_LED;
bool reverseStrip = false;
uint8_t brightness = DEFAULT_BRIGHTNESS;
uint16_t maxMilliamps = DEFAULT_MAX_MILLIAMPS;
uint16_t midiToLed[128]{};

bool isBlack(uint8_t midi) {
  switch (midi % 12) {
    case 1: case 3: case 6: case 8: case 10: return true;
    default: return false;
  }
}

uint16_t keyCenterHalfSteps(uint8_t midi) {
  uint8_t whiteBefore = 0;
  for (uint8_t note = kLowestMidi; note < midi; note++) if (!isBlack(note)) whiteBefore++;
  return isBlack(midi) ? whiteBefore * 2 - 1 : whiteBefore * 2;
}

int clampInteger(int value, int minimum, int maximum) {
  if (value < minimum) return minimum;
  if (value > maximum) return maximum;
  return value;
}

void normalizeCalibration(int requestedFirst, int requestedLast) {
  firstLed = static_cast<uint16_t>(clampInteger(requestedFirst, 0, LED_COUNT - 2));
  lastLed = static_cast<uint16_t>(clampInteger(requestedLast, firstLed + 1, LED_COUNT - 1));
}

void rebuildMap() {
  for (auto &pixel : midiToLed) pixel = firstLed;
  const uint32_t span = lastLed - firstLed;
  for (uint8_t midi = kLowestMidi; midi <= kHighestMidi; midi++) {
    uint16_t center = keyCenterHalfSteps(midi);
    if (reverseStrip) center = kKeyCenterHalfSteps - center;

    // Integer half-up rounding matches Math.round() in the browser mapping.
    const uint32_t offset =
        (static_cast<uint32_t>(center) * span + kKeyCenterHalfSteps / 2) /
        kKeyCenterHalfSteps;
    midiToLed[midi] = firstLed + offset;
  }
}

void saveConfig() {
  preferences.begin("piano-led", false);
  preferences.putUShort("first", firstLed);
  preferences.putUShort("last", lastLed);
  preferences.putBool("reverse", reverseStrip);
  preferences.putUChar("brightness", brightness);
  preferences.putUShort("milliamps", maxMilliamps);
  preferences.end();
}

void loadConfig() {
  preferences.begin("piano-led", true);
  firstLed = preferences.getUShort("first", DEFAULT_FIRST_LED);
  lastLed = preferences.getUShort("last", DEFAULT_LAST_LED);
  reverseStrip = preferences.getBool("reverse", false);
  brightness = preferences.getUChar("brightness", DEFAULT_BRIGHTNESS);
  maxMilliamps = preferences.getUShort("milliamps", DEFAULT_MAX_MILLIAMPS);
  preferences.end();
  normalizeCalibration(firstLed, lastLed);
  brightness = constrain(brightness, 1, 180);
  maxMilliamps = constrain(maxMilliamps, 500, 10000);
}

void applyPowerLimits() {
  FastLED.setBrightness(brightness);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, maxMilliamps);
}

void clearStrip() {
  FastLED.clear(true);
}

void sendStatus(uint8_t client) {
  StaticJsonDocument<384> response;
  response["type"] = "status";
  response["protocolVersion"] = 1;
  response["ledCount"] = LED_COUNT;
  response["firstLed"] = firstLed;
  response["lastLed"] = lastLed;
  response["reverse"] = reverseStrip;
  response["brightness"] = brightness;
  response["maxMilliamps"] = maxMilliamps;
  response["ip"] = WiFi.localIP().toString();
  String payload;
  serializeJson(response, payload);
  socket.sendTXT(client, payload);
}

void renderFrame(JsonObjectConst root) {
  if (root["clear"] | true) FastLED.clear(false);
  JsonArrayConst notes = root["notes"].as<JsonArrayConst>();
  for (JsonObjectConst note : notes) {
    const int midi = note["midi"] | -1;
    if (midi < kLowestMidi || midi > kHighestMidi) continue;
    const CRGB color(note["r"] | 0, note["g"] | 0, note["b"] | 0);
    const uint16_t pixel = midiToLed[midi];
    leds[pixel] = color;
    if (pixel + 1 < LED_COUNT) {
      CRGB dim = color;
      dim.nscale8(58);
      leds[pixel + 1] += dim;
    }
  }
  FastLED.show();
}

void handleText(uint8_t client, uint8_t *payload, size_t length) {
  if (length == 0 || length > kMaxPayload) return;
  JsonDocument document;
  if (deserializeJson(document, payload, length)) return;
  const char *type = document["type"] | "";

  if (!strcmp(type, "hello")) { sendStatus(client); return; }
  if (!strcmp(type, "clear")) { clearStrip(); return; }
  if (!strcmp(type, "frame")) { renderFrame(document.as<JsonObjectConst>()); return; }

  if (!strcmp(type, "config")) {
    if (document["brightness"].is<int>()) brightness = constrain(document["brightness"].as<int>(), 1, 180);
    if (document["maxMilliamps"].is<int>()) maxMilliamps = constrain(document["maxMilliamps"].as<int>(), 500, 10000);
    applyPowerLimits();
    saveConfig();
    sendStatus(client);
    return;
  }

  if (!strcmp(type, "calibration")) {
    const int requestedFirst = document["firstLed"] | firstLed;
    const int requestedLast = document["lastLed"] | lastLed;
    normalizeCalibration(requestedFirst, requestedLast);
    reverseStrip = document["reverse"] | reverseStrip;
    rebuildMap();
    saveConfig();
    sendStatus(client);
  }
}

void onSocket(uint8_t client, WStype_t type, uint8_t *payload, size_t length) {
  if (type == WStype_CONNECTED) sendStatus(client);
  if (type == WStype_DISCONNECTED) clearStrip();
  if (type == WStype_TEXT) handleText(client, payload, length);
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) { delay(250); Serial.print('.'); }
  Serial.printf("\nConnected at %s\n", WiFi.localIP().toString().c_str());
}
}  // namespace

void setup() {
  Serial.begin(115200);
  delay(200);
  loadConfig();
  rebuildMap();
  FastLED.addLeds<WS2812B, LED_DATA_PIN, LED_COLOR_ORDER>(leds, LED_COUNT);
  applyPowerLimits();
  clearStrip();
  connectWifi();
  if (MDNS.begin(MDNS_HOSTNAME)) MDNS.addService("ws", "tcp", WEBSOCKET_PORT);
  socket.begin();
  socket.onEvent(onSocket);
  Serial.printf("Ready at ws://%s.local:%d\n", MDNS_HOSTNAME, WEBSOCKET_PORT);
}

void loop() {
  socket.loop();
}
