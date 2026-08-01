# V1 no-solder hardware assembly guide

This guide describes the no-user-soldering V1 build for an 88-key piano and
176 addressable LEDs. It assumes no previous electronics experience.

> **Important:** Do not assemble the raw LED strips yourself. The two strips
> must first be turned into the professionally fabricated **176-pixel rail
> harness** specified below. That is the smallest custom subassembly needed to
> keep the build safe, durable, and completely solder-free for the user.

## Safety rules

- The LED rail is powered by its own enclosed, UL-listed 5 V supply. The ESP32
  is powered by USB-C. Never try to power the LED rail through the ESP32.
- External LED ground and ESP32 ground **must** be connected together through
  the ground WAGO. External LED +5 V must **never** connect to the Metro's
  `VHI`, `VIN`, `3.3`, or USB pins.
- Unplug both the 5 V supply and USB cable before moving any wire.
- Never work on mains wiring. The recommended supply is enclosed; its DC barrel
  plug is the only power connection used.
- A 4 A fuse belongs in the positive 5 V lead immediately after the barrel
  adapter. Keep the firmware current cap at or below 3500 mA.
- Do not use a JST-SM connector to carry the full LED-strip current. The rail's
  red and black 18 AWG injection leads carry power; the three-pin connector is
  only for data and its ground reference.
- Stop immediately for reversed polarity, more than 5.25 V, less than 4.5 V at
  the far end under the test load, a hot connector or wire, a burning smell,
  smoke, repeated flicker, or a blown fuse. Unplug both power sources and do not
  replace the fuse until the cause is found.

## Confirm the finished stack before the full build

Measure the piano with a metric ruler or tape:

1. Measure the straight, unobstructed width above the keys.
2. Check the vertical clearance at both ends, the middle, and several points in
   between while moving the piano cover through its full travel. The measured
   envelope is 0.216 inches (5.486 mm); use any smaller reading as the new limit.
3. Require a finished rail height of 0.180 inches (4.57 mm) or less when
   possible, with an absolute maximum of 0.200 inches (5.08 mm). This includes
   the diffuser, backing, adhesive, solder, and mounting hardware.
4. Measure the horizontal centers of the lowest A and highest C keys.
5. Photograph the intended mounting area and record the measurements.

The rail has exactly 176 pixels: one full 144-pixel strip plus 32 pixels from
the second strip. The physical lit section is about 1222 mm (48.1 inches). The
fabricator cuts only at the marked copper line after pixel 176.

## Required professionally fabricated subassembly

Give the following specification, the raw Adafruit strips, and the measured
piano dimensions to a qualified electronics assembly technician. Sam should
receive a finished, continuity-tested harness and should not cut, solder, crimp,
or heat-shrink these parts himself.

**176-pixel rail harness specification**

- 176 WS2812B-compatible pixels at 144 pixels/meter, made from one complete
  144-pixel strip plus the first 32 pixels of the second strip.
- Data-flow arrows point from the low-note end toward the high-note end.
- Strip is 12 mm bare width. The two factory sleeves may be removed for the
  splice, but the finished rail must place the joined strip inside a continuous
  protective sleeve or equivalent low-profile enclosure.
- Cut only on marked copper cut lines. Join the 144th and 145th pixels with a
  flat, strain-relieved professional solder joint. No wire bridge, solder blob,
  or heat-shrink bump may rise above the LED packages.
- Fit a polarized data connector. Use its blue conductor for `DIN` and black
  for ground reference. Cap and insulate any red power conductor in that small
  connector so it cannot carry strip current.
- Install a 470 ohm, 1/4 W series resistor in the blue data lead, as close as
  practical to the rail's `DIN` pad.
- Install a polarized 4700 uF, 10 V or higher electrolytic capacitor across
  near-end +5 V and GND. Observe capacitor polarity; sleeve and
  strain-relieve it in the external input pod, outside the low-clearance rail.
- Provide separate near-end and far-end 18 AWG red/black power-injection
  pigtails. Terminate their user ends as clean, pre-stripped WAGO-ready ends.
- Provide a controller lead with:
  - male header pin to Metro `A4 / GPIO18` (blue),
  - male header pin to Metro `3.3` (orange),
  - male header pin to Metro `GND` (black),
  - pre-stripped ends for Pixel Shifter `DAT` and `V`, and the ground WAGO.
- Provide a short black 18-22 AWG WAGO-to-Pixel-Shifter ground jumper.
- Provide a matching, terminated 8- to 10-pixel test strip for the staged
  low-brightness test. Its blue data lead must have its own insulated 470 ohm
  series resistor.
- Add a clean frosted diffuser. A suitable starting concept is a continuous
  clear silicone sleeve for a 12 mm strip with a 14.5 x 4 mm outside section,
  plus a thin diffuser film or liner. A shim-thin metal backer is allowed only
  if the complete mounted stack remains within the height limit.
- First fabricate a 6-to-12-inch sample using the actual strip, sleeve,
  diffuser, backer, adhesive, splice treatment, and mounting method. Measure it
  with calipers and obtain approval before building the full rail.
- Label every loose end with its destination and electrically test every joint.

The technician should record the completed rail's maximum height at both ends,
the middle, the strip splice, and every mounting point. Nothing may exceed
0.200 inches (5.08 mm). No live pad may touch a conductive backer.

## Parts identification checklist

Lay everything on a light-colored table. Match each item by name and appearance
before opening terminal levers.

- [ ] **Adafruit Metro ESP32-S3, PID 5500** — black Arduino-sized board, one
      USB-C socket, a barrel jack, an on/off switch, and two long factory-fitted
      female header rows. The pin needed for LED data is printed `A4`; it is
      ESP32 GPIO18.
- [ ] **Adafruit Pixel Shifter, PID 6066** — tiny black board about 25.5 x 15 mm
      with two green four-position screw-terminal blocks. Input labels include
      `V`, `G`, and `DAT`; the normal 5 V output is `D5`. Do not use `!D5`.
- [ ] **Professionally fabricated 176-pixel rail harness** — white 12 mm strip,
      arrows all facing the same direction, 176 LEDs, blue `DIN` lead, red/black
      power pigtails at both ends, a covered external capacitor at the input
      end, a clean frosted diffuser, no exposed joints, and a recorded maximum
      mounted height no greater than 0.200 inches (5.08 mm).
- [ ] **Terminated 8- to 10-pixel test strip** — short strip with the same data
      connector and separate red/black power leads as the full rail.
- [ ] **5 V 4 A UL-listed supply, Adafruit PID 1466** — enclosed black desktop
      brick, attached low-voltage cable, center-positive 2.1 mm barrel plug.
- [ ] **Female 2.1 mm barrel-to-screw adapter, Adafruit PID 368** — small black
      barrel socket on one end, green `+` and `-` screw terminals on the other.
- [ ] **Schurter 8601.2000 inline fuse holder** — black cylindrical 5 x 20 mm
      holder with insulated wire leads and a twist-open center.
- [ ] **Littelfuse 0217004.MXP 4 A fuse** — small 5 x 20 mm glass cartridge.
      There are two; install one and keep one as a diagnostic spare.
- [ ] **WAGO 221-413 three-port lever connector** — clear housing with three
      orange levers. One is used for +5 V; the second purchased unit is a spare.
- [ ] **WAGO 221-415 five-port lever connector** — clear housing with five
      orange levers. It is the shared-ground bus.
- [ ] **18 AWG red/black two-conductor cable** — red is always +5 V and black is
      always ground. Never improvise different colors for power.
- [ ] **Ultra-low-profile sleeve and diffuser** — continuous 14.5 x 4 mm sleeve,
      50-micron frosted diffuser film, and an optional shim-thin backer. A
      standard 10 mm-tall LED channel cannot fit the piano.
- [ ] **USB-A to USB-C data cable, Adafruit PID 4474** — used to program and
      power only the Metro.

## Exact wiring map

Wire colors are part of the specification. If a supplied harness uses different
colors, stop and relabel it before applying power.

```mermaid
flowchart LR
    USB["Computer USB-A"] -->|"USB cable; controller power only"| METRO["Metro ESP32-S3 USB-C"]

    METRO -->|"orange: 3.3 pin to V"| SHIFT["Pixel Shifter"]
    METRO -->|"blue: A4 / GPIO18 to DAT"| SHIFT
    METRO -->|"black: GND"| GBUS["WAGO 221-415 ground bus"]
    GBUS -->|"black: to G"| SHIFT
    SHIFT -->|"D5 to blue lead; inline 470 ohm"| DIN["Rail DIN at low-note end"]

    PSU["UL-listed 5 V 4 A supply"] -->|"2.1 mm center-positive barrel plug"| JACK["Barrel adapter"]
    JACK -->|"red: + terminal"| FUSE["Inline holder + 4 A fuse"]
    FUSE -->|"red"| PBUS["WAGO 221-413 +5 V bus"]
    JACK -->|"black: - terminal"| GBUS

    PBUS -->|"red 18 AWG: near +5V"| RAIL["176-pixel WS2812B rail"]
    PBUS -->|"red 18 AWG: far +5V injection"| RAIL
    GBUS -->|"black 18 AWG: near GND"| RAIL
    GBUS -->|"black 18 AWG: far GND injection"| RAIL

    CAP["4700 uF, >=10 V capacitor; professionally installed"] --- RAIL
```

Terminal-by-terminal table:

| From | Wire | To | Purpose |
| --- | --- | --- | --- |
| Metro `3.3` | orange, 22-26 AWG | Pixel Shifter `V` | Shifter logic power |
| Metro `A4 / GPIO18` | blue, 22-26 AWG | Pixel Shifter `DAT` | 3.3 V LED data |
| Metro `GND` | black, 18-22 AWG | one 221-415 port | Shared ground |
| 221-415 ground bus | black, 18-22 AWG | Pixel Shifter `G` | Data reference |
| Pixel Shifter `D5` | blue, 22-26 AWG | 470 ohm resistor, then rail `DIN` | 5 V data |
| Barrel adapter `+` | red, 18 AWG | fuse holder, then 221-413 | Fused +5 V |
| Barrel adapter `-` | black, 18 AWG | 221-415 | Supply ground |
| 221-413 | red, 18 AWG | rail near and far `+5V` | Power injection |
| 221-415 | black, 18 AWG | rail near and far `GND` | Return injection |

Leave Pixel Shifter `CLK`, `!D5`, and `C5` empty. Do not put two wires under one
screw-terminal clamp. The capacitor and resistor are already inside the
professionally fabricated harness; Sam does not install loose components.

## Tools

The owner already has these tools, so they are not in the purchase carts:

- Autoranging digital multimeter with continuity beeper and probes.
- Wire stripper/cutter rated for 18 AWG stranded wire. The selected Klein 11055
  covers 12-20 AWG stranded copper.
- 2.0 mm slotted bit for the Pixel Shifter and barrel adapter. It is in the
  selected 38-piece driver set.
- Digital calipers that read to at least 0.001 inches or 0.01 mm for verifying
  the sample and finished rail height.

Helpful but not electrically required: metric ruler/tape, painter's tape,
fine-tip marker, small labels, safety glasses, and cable ties. A soldering iron
is intentionally excluded.

## Assembly

### 1. Have the custom rail harness made

Do not proceed with two loose one-meter strips. Send the specification above and
the piano measurements to the technician. Ask for the continuity-test results,
the measured pixel count, the verified data direction, and clear photos of the
covered strip joint, capacitor, resistor, diffuser, and both power-injection
ends. Approve the measured 6-to-12-inch mechanical sample before the full rail
is assembled.

### 2. Prepare the workspace

1. Put the Metro switch in `OFF`.
2. Keep the 5 V supply unplugged from the wall and barrel adapter.
3. Keep USB disconnected.
4. Insert one 4 A fuse in the inline holder; close the holder fully.
5. Lift all WAGO levers. Strip only enough 18 AWG insulation to match the strip
   length printed on the WAGO housing (about 11 mm); no copper may remain visible
   after the lever closes.

### 3. Unpowered visual and continuity checks

Set the multimeter black lead in `COM` and red lead in `V/ohm`. Turn the dial to
continuity mode (speaker or sound-wave symbol). Nothing is plugged in.

1. Touch the probes together. The meter should beep; this proves the test mode.
2. Touch one probe to the red near-end rail lead and the other to the black
   near-end lead. A brief chirp while the capacitor charges is acceptable. A
   steady beep or near-zero reading is a short: stop and return the harness.
3. Check red near to red far: steady beep expected.
4. Check black near to black far: steady beep expected.
5. Check the blue data connector to rail `DIN`: the reading passes through the
   470 ohm resistor, so continuity mode may not beep. Resistance mode should
   read approximately 470 ohms.
6. If a conductive backer is used, confirm there is no continuity between it
   and any electrical conductor.

### 4. Flash and test the controller before LED power

The repository targets the selected Metro with PlatformIO board ID
`adafruit_metro_esp32s3`.

The build preserves:

- `LED_DATA_PIN 18` (Metro header `A4`),
- `LED_COUNT 176`,
- `DEFAULT_MAX_MILLIAMPS 3500` or lower,
- native USB CDC support,
- the intended Wi-Fi credentials and mDNS hostname.

1. Leave the 5 V LED supply disconnected.
2. Plug USB-C into the Metro and USB-A into the computer.
3. Put the Metro switch in `ON`. A green power LED should light; an amber charge
   LED may flicker with no battery attached, which is normal for this board.
4. From the project directory, run the maintainer-provided upload command,
   expected to be:

   ```bash
   cd firmware/esp32-s3
   pio run -e adafruit_metro_esp32s3 -t upload
   ```

5. If upload cannot find the board, hold `BOOT`, tap `RESET`, release `BOOT`, and
   retry once. Do not change wiring while USB is connected.
6. Open the 115200-baud serial monitor. Confirm it prints a Wi-Fi address and a
   `ws://piano-led.local:81` ready message. The current firmware waits forever
   on invalid Wi-Fi credentials; no access-point fallback exists.

### 5. Controller-only voltage test

Keep only USB connected. Set the meter to DC volts (`V` with a straight line;
use the 20 V range on a manual-ranging meter).

1. Put the black probe on Metro `GND` and red probe on Metro `3.3`.
   Expected: about 3.2-3.4 V.
2. Connect the preassembled controller lead: Metro `3.3` to Pixel Shifter `V`,
   and Metro `A4 / GPIO18` to Pixel Shifter `DAT`. Tighten with the 2.0 mm
   slotted bit until the wire does not pull out; do not crush the terminal.
3. Connect Metro `GND` to the ground WAGO and a separate black jumper from that
   WAGO to Pixel Shifter `G`.
4. Put the black probe on Pixel Shifter `G` and red probe on `V`.
   Expected: about 3.2-3.4 V.
5. Unplug USB before the next wiring step.

### 6. Build the fused power buses

1. Connect the barrel adapter `+` terminal to one fuse-holder lead with red
   18 AWG wire. Connect the other fuse-holder lead to one port of the three-port
   WAGO. This is the +5 V bus.
2. Connect the barrel adapter `-` terminal to one port of the five-port WAGO.
   This is the ground bus.
3. Recheck that the fuse is on `+`, not `-`, and that red never enters the
   ground WAGO.
4. Plug the 5 V supply into the barrel adapter, then into the wall. Do not
   connect a strip yet.
5. Set the meter to DC volts. Put the black probe in the ground WAGO's open test
   opening and the red probe in the +5 V WAGO's test opening.
   Expected: 4.85-5.15 V. Reverse or unexpected sign means polarity is wrong.
6. Unplug the supply from the wall.

### 7. Low-brightness short-strip test

1. Connect the technician-supplied 8- to 10-pixel test strip, not the full rail.
2. Put its red and black power leads into the +5 V and ground WAGOs.
3. Connect Pixel Shifter `D5` to the test strip's blue `DIN` lead. Confirm the
   470 ohm resistor is in that lead.
4. Reconnect USB and confirm the controller is ready.
5. Plug in the 5 V supply.
6. Send a test pattern limited to the first 8-10 pixels, brightness 8 or lower,
   current cap 250 mA. Confirm red, green, blue, and white appear correctly.
7. Measure at the strip: black probe on strip ground, red on +5 V. Expected:
   4.8-5.15 V during this small test.
8. Unplug the 5 V supply first, then USB. Remove the test strip.

### 8. Full-strip bench test

1. Connect both red 18 AWG injection leads to the +5 V WAGO.
2. Connect both black 18 AWG injection leads to the ground WAGO.
3. Connect the rail's blue `DIN` lead to Pixel Shifter `D5` through the installed
   470 ohm resistor.
4. Tug every wire gently. No bare copper should show outside a terminal.
5. Reconnect USB, wait for controller-ready status, then connect the 5 V supply.
6. Start at brightness 8 and current cap 500 mA. Run red, green, blue, then white.
7. Increase only to the normal firmware cap of 3500 mA. Never bypass the cap.
8. Measure the far end while all 176 pixels show low white: black probe on far
   ground, red on far +5 V. Expected: at least 4.5 V and preferably above 4.7 V.
9. Feel the insulated connectors and wire after five minutes. Slight warmth is
   acceptable; anything hot enough to make you pull away is not.

### 9. Map before permanent mounting

1. Place the completed diffused rail above the keys with removable painter's
   tape only. Do not stack tape beneath the rail inside the clearance zone.
2. Move the piano cover through its full travel by hand. Stop if it touches,
   rubs, or deflects the rail anywhere.
3. Set the first pixel to 2 at low A and the last pixel to 173 at high C. These
   endpoints match the measured 46.75-inch key-center span.
4. Light every key from A0 through C8. Save a per-key offset for any key whose
   nearest pixel does not land near its center. Do not try to force a one-pixel-
   per-key pattern; this rail has about two addressable pixels per piano note.
5. Mark the final rail ends and mounting points only after mapping and cover
   clearance have both been verified twice.
6. Remove the rail from the piano before any final trimming. Keep metal filings
   away from the LEDs and electronics.
7. Reinstall the rail using only the approved low-profile mounting method.
   Measure every mount and the strip splice again, then repeat the mapping and
   piano-cover tests.

## Troubleshooting

### No LEDs light

- Confirm the Metro has USB power and reports ready over serial.
- Measure 4.85-5.15 V at the power WAGO and at the rail input.
- Confirm the 4 A fuse has continuity out of circuit; never bridge it.
- Confirm the data cable enters the strip end marked `DIN`, following the arrow.
- Confirm Metro `A4 / GPIO18` goes to Pixel Shifter `DAT`, and `D5` goes to the
  rail. `!D5` is the wrong output for WS2812B.
- Confirm the shared ground WAGO includes supply, Metro, Pixel Shifter, and rail.

### Wrong colors

- Run separate red, green, and blue frames. If two channels are swapped, confirm
  firmware `LED_COLOR_ORDER` is `GRB` for this strip; do not rewire power.
- If colors vary randomly, recheck the shared ground, 470 ohm resistor, and
  Pixel Shifter connections.

### Shifted or wrong keys

- Do not move the rail immediately. Confirm LED count is 176 and note whether
  the error is a constant offset or grows across the keyboard.
- Constant offset: adjust `firstLed`/calibration offset.
- Error that grows: redo endpoint calibration and confirm the strip has exactly
  176 pixels at 144 pixels/meter.
- Recheck data direction; this Kimball starts at physical pixel 2 unless a new
  calibration measurement deliberately changes it.

### Wi-Fi never connects

- Use 2.4 GHz Wi-Fi; ESP32-S3 does not use a 5 GHz-only network.
- Recheck SSID and password in the prepared firmware build, including case.
- Keep the board away from any conductive rail backing during the test.
- The current firmware has no setup access point and waits until station mode
  connects. Correct credentials and reflash; do not troubleshoot LED power.

### Flicker or voltage drop

- Measure near and far voltage during low-white output. A far reading below
  4.5 V means stop.
- Confirm both near and far 18 AWG injection pairs are connected and tight.
- Confirm no full-current path runs through the JST-SM data connector.
- Reduce brightness/current cap. If flicker persists at 500 mA, inspect data
  ground, the resistor, and the Pixel Shifter before increasing power.
- A fuse trip indicates excess current or a short; never replace the 4 A fuse
  with a larger value.

## Final pre-mount checklist

- [ ] Professionally fabricated harness has exactly 176 pixels.
- [ ] Data arrows run low note to high note.
- [ ] 470 ohm data resistor and 4700 uF/10 V capacitor are installed,
      insulated, and strain-relieved.
- [ ] Separate near and far 18 AWG power injection is present.
- [ ] 4 A fuse is installed on positive, immediately after the adapter.
- [ ] USB powers the Metro; external +5 V does not connect to the Metro.
- [ ] Supply, Metro, Pixel Shifter, and rail share ground.
- [ ] Controller-only, short-strip, and full-strip tests all pass.
- [ ] Far-end voltage is at least 4.5 V under the test load.
- [ ] Normal firmware current cap is no more than 3500 mA.
- [ ] Key mapping is verified before any cut or permanent mount.
- [ ] A short sample using the real diffuser and mounting stack measured no
      more than 0.200 inches (5.08 mm) before full fabrication.

## Final full-system checklist

- [ ] Diffuser is secure, clean, and does not press on LEDs or the strip splice.
- [ ] Maximum mounted height is no more than 0.200 inches (5.08 mm) at every
      measured point, including the splice and mounting points.
- [ ] The piano cover clears the complete rail throughout its full travel.
- [ ] No wire can be pinched by the fallboard or touched by a moving key.
- [ ] All terminals pass a gentle tug test; no bare copper is visible.
- [ ] The rail is electrically isolated from any conductive backer.
- [ ] Every key from A0 through C8 maps to the expected LEDs.
- [ ] Red, green, blue, and white test patterns are correct.
- [ ] Five-minute low-white test produces no hot spot, smell, flicker, or trip.
- [ ] Supply remains accessible for immediate unplugging.
- [ ] Spare 4 A fuse is labeled and stored; no larger fuse is kept with it.

## Source product pages

- [Adafruit Metro ESP32-S3](https://www.adafruit.com/product/5500)
- [Metro ESP32-S3 pinouts](https://learn.adafruit.com/adafruit-metro-esp32-s3/pinouts)
- [Adafruit Pixel Shifter](https://www.adafruit.com/product/6066)
- [Pixel Shifter pinouts](https://learn.adafruit.com/adafruit-pixel-shifter/pinouts)
- [Adafruit 144 LED/m strip](https://www.adafruit.com/product/1507)
- [Adafruit UL-listed 5 V 4 A supply](https://www.adafruit.com/product/1466)
- [WAGO 221-413](https://www.digikey.com/en/products/detail/wago-corporation/221-413/13549610)
- [WAGO 221-415](https://www.digikey.com/en/products/detail/wago-corporation/221-415/13549457)
- [Clear 12 mm-strip silicone sleeve](https://www.optim-tec.com/product/clear-flexible-waterproof-silicone-tube-channel-for-8mm10mm12mm-led-strip/)
- [3M Envision 3735 LED diffuser film](https://www.3m.co.uk/3M/en_GB/p/dc/v101324387/)
