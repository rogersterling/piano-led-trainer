# Hardware setup

## Recommended V1 bill of materials

- ESP32-S3 development board with a separate native USB/OTG port if standalone USB-host MIDI is planned.
- 2 meters of 5V WS2812B, 144 LEDs/m; cut to roughly 176 LEDs after physical calibration.
- Regulated 5V, 4–6A supply.
- 74AHCT125 or 74HCT level shifter from ESP32 3.3V data to 5V logic.
- 330–470 ohm resistor in series with the LED data line.
- 1,000 µF or larger capacitor across strip 5V and ground near the strip input.
- Slim rail or aluminum channel with diffuser.

## Wiring

- LED 5V goes to the external supply, not through the ESP32 regulator.
- ESP32 ground and LED supply ground must be common.
- ESP32 data pin → level shifter → series resistor → strip DIN.
- Add power injection at the far end if brightness or voltage drop requires it.

## Positioning

Use 144 LEDs/m and approximately two pixels per key. The firmware maps note centers using piano geometry rather than assuming every LED equals one key. Calibration stores first/last pixel and direction. Per-key offsets should be added later for installation imperfections.

## Safety

- Confirm the strip is 5V before powering it.
- Set the firmware current cap below the power supply and wiring limits.
- Test at low brightness.
- Do not connect two 5V supplies together unless their topology explicitly supports it; share ground only when using separate supplies.
