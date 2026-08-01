# Hardware setup

## Current V1 hardware

The exact parts, quantities, prices, and purchase links are in
[BILL_OF_MATERIALS.md](BILL_OF_MATERIALS.md). The rail builder should use
[LED_RAIL_FABRICATION_SPEC.md](LED_RAIL_FABRICATION_SPEC.md) as the acceptance
specification.

The selected system uses an Adafruit Metro ESP32-S3, an assembled Adafruit
Pixel Shifter, two 5 V 144-pixel-per-meter strips, and an enclosed 5 V 4 A
supply. The owner does not solder. A fabricator turns the raw strip and small
parts into the finished 176-pixel rail harness.

The Kimball has 0.216 inches (5.486 mm) of clearance. The finished mounted rail
should be 0.180 inches (4.57 mm) or less and must never exceed 0.200 inches
(5.08 mm). The current thin design uses a 14.5 x 4 mm continuous silicone sleeve
and 0.05 mm diffuser film. A standard 10 mm-tall aluminum channel cannot fit.

## Wiring

- LED 5V goes to the external supply, not through the ESP32 regulator.
- ESP32 ground and LED supply ground must be common.
- ESP32 data pin → level shifter → series resistor → strip DIN.
- Use separate 18 AWG power injection at both ends.

## Positioning

Use 144 LEDs/m and 176 physical pixels. The firmware maps note centers using
piano geometry rather than assuming one LED equals one key. For this Kimball,
start with pixel 2 at low A and pixel 173 at high C. Those endpoints span the
measured 46.75 inches (1,187.45 mm). Then walk all 88 keys and store any needed
per-key offsets.

## Safety

- Confirm the strip is 5V before powering it.
- Set the firmware current cap below the power supply and wiring limits.
- Test at low brightness.
- Use a 4 A inline fuse and keep the firmware current cap at or below 3500 mA.
- Do not connect two 5V supplies together unless their topology explicitly supports it; share ground only when using separate supplies.
