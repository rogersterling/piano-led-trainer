# Very thin LED rail for an upright piano

This is the builder handoff for a finished, tested LED rail. I will handle the
software, controller, power supply, and piano installation. The full purchase
list is in [BILL_OF_MATERIALS.md](BILL_OF_MATERIALS.md).

The piano is an old Kimball upright with 88 keys, from low A to high C. The
white-key center span is 46.75 inches. The rail uses a 176-pixel layout based on
PianoLux:

https://github.com/serifpersia/pianolux-esp32

## The unusual part: it has to be very thin

There is only 0.216 inches (5.486 mm) between the mounting surface and the piano
cover. A diffuser is required so the finished rail looks clean and the LEDs are
protected.

- Preferred finished height: 0.180 inches (4.57 mm) or less.
- Absolute finished height: 0.200 inches (5.08 mm), measured with calipers.
- That number includes the LEDs, diffuser, sleeve, backing, adhesive, solder,
  and mounting hardware.
- A standard aluminum LED channel will not fit.
- Make a 6-to-12-inch sample with the real material stack first. Measure it
  before the full rail is assembled.

Use the bare 12 mm strip inside a continuous clear silicone sleeve that is
14.5 mm wide by 4 mm high, with 50-micron frosted diffuser film. Prefer no metal
backer. A shim-thin backer is allowed only if the full mounted stack stays below
the height limit and every live pad is insulated from it.

## Electrical work

- Join one complete 144-pixel, 5 V strip to the first 32 pixels of a second
  strip, for 176 pixels total.
- Data arrows run from the low-note end toward the high-note end.
- Keep the strip splice flat. No heat-shrink bump or bulky solder may rise above
  the LED packages.
- Add red and black 18 AWG power leads at both ends and a data-and-ground lead
  at the low-note end.
- Put a 470 ohm resistor in the data lead and a 4,700 uF, 10 V or higher
  capacitor across power. The resistor, capacitor, connectors, and strain
  relief must live outside the low-clearance portion of the rail.
- Insulate every joint and run a basic low-brightness test for pixel count,
  color, and data direction.
- Inspect any factory strip join and the 144-to-145 splice. Keep the pixel pitch
  as even as possible at both joins. Report any gap that is more than one normal
  pixel pitch.

The physical 176-pixel section is about 48.1 inches long. This is low-voltage
5 V work. No household-voltage wiring or piano installation is part of the job. An optional
8-to-10-pixel test strip from the leftover material would also be useful.

## Key alignment acceptance test

The LED pitch does not need to match the key pitch one-for-one. The software
maps piano geometry to the nearest physical pixel. Start with physical pixel 2
centered over low A and pixel 173 centered over high C. Those two centers are
46.75 inches apart on a 144-pixel-per-meter strip.

Before final mounting, temporarily place the rail and walk every key from A0 to
C8. Every key must map to its own nearest pixel. Record a per-key offset for any
key that is visibly off-center. The test must also check both factory strip
joins and the fabricated splice so a local spacing error does not create a
wrong-key light.

## Deliverables

- One measured 6-to-12-inch sample made from the real material stack.
- One finished 176-pixel rail with diffuser, near/far power injection, data
  lead, external resistor and capacitor pod, labels, and strain relief.
- One matching 8-to-10-pixel test strip.
- Maximum-height measurements at both ends, the middle, every join, and every
  mounting point.
- Low-brightness red, green, blue, and white test video or photos.
- Continuity results, verified pixel count, and verified data direction.
