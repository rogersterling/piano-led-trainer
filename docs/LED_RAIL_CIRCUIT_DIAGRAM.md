# LED rail electrical interconnect

## Scope

Low-voltage power and data wiring for the Metro ESP32-S3, Adafruit Pixel
Shifter, and WS2812B LED rail. Rail length and pixel count are mechanical
parameters and do not change this circuit.

## Reference designators

| Ref. | Component | Specification |
| --- | --- | --- |
| `U1` | Metro ESP32-S3 | 3.3 V logic; USB powered |
| `U2` | Adafruit Pixel Shifter | PID 6066; 3.3 V input to 5 V data output |
| `PS1` | LED power supply | Enclosed, regulated 5 VDC, 4 A |
| `J1` | DC barrel adapter | 2.1 mm, center positive |
| `F1` | Inline fuse | 4 A, 5 x 20 mm |
| `TB1` | LED positive bus | WAGO 221-413 |
| `TB2` | Main ground bus | WAGO 221-415 |
| `TB3` | Signal-ground branch | WAGO 221-413 |
| `C1` | Bulk capacitor | 4700 uF, 10 V minimum, polarized |
| `J2` | Rail data connector | Polarized; data and signal ground |
| `J3` | Near-end rail power | 2 conductors, 18 AWG |
| `J4` | Far-end rail power | 2 conductors, 18 AWG |
| `D1` | LED rail | 176 WS2812B-compatible pixels at 144 pixels/m |

## Net names

| Net | Nominal level | Function |
| --- | ---: | --- |
| `+3V3_LOGIC` | 3.3 VDC | Pixel Shifter input-side supply |
| `+5V_LED` | 5 VDC | Fused LED rail supply |
| `GND` | 0 V | Common logic and LED return |
| `LED_DATA_3V3` | 3.3 V logic | ESP32 data output to Pixel Shifter |
| `LED_DATA_5V` | 5 V logic | Pixel Shifter output to rail `DIN` |

## Wiring diagram

### Logic supply and data path

```text
HOST COMPUTER
     |
     | USB power and serial
     v
+---------------------------+
| U1  Metro ESP32-S3        |
|                           |
| 3.3        -> +3V3_LOGIC  |
| A4/GPIO18  -> DATA_3V3    |
| GND        -> GND         |
+---------------------------+

+---------------------------+
| U2  Pixel Shifter         |
|                           |
| V    <- +3V3_LOGIC        |
| DAT  <- DATA_3V3          |
| G    <- GND               |
| D5   -> DATA_5V           |  (through onboard 100 ohm R2)
| CLK, !D5, C5: NC          |
+---------------------------+
             |
             | DATA_5V
             v
       J2-1 -> D1 DIN
```

### LED positive supply

```text
+---------+  +---------+  +-------+  +----------------+
| PS1     |  | J1      |  | F1    |  | TB1            |
| 5V / 4A |->| (+)     |->| 4A    |->| +5V_LED BUS    |
+---------+  +---------+  +-------+  +----------------+
                                            |
                               +------------+------------+
                               |                         |
                               v                         v
                           J3-1 NEAR                 J4-1 FAR
                           D1 +5V                    D1 +5V
```

### Common-ground distribution

```text
J1 (-)
   |
   v
+------------------+
| TB2 MAIN GND BUS |
+------------------+
   |        |        |        |
   v        v        v        v
U1 GND   J3-2     J4-2      TB3
         D1 NEAR  D1 FAR    SIGNAL GND
         GND      GND          |
                         +------+------+
                         |             |
                         v             v
                       U2 G          J2-2
                                     D1 signal GND
```

### Bulk capacitance at the near end

```text
D1 near +5V o----+----> D1 rail +5V
                 |
                +| C1
                 | 4700 uF, 10 V minimum
                -|
                 |
D1 near GND o----+----> D1 rail GND
```

## Pin and terminal assignment

| Ref. | Pin or terminal | Net | Connection | Conductor |
| --- | --- | --- | --- | --- |
| `U1` | USB-C | USB | Host computer | USB data cable |
| `U1` | `3.3` | `+3V3_LOGIC` | `U2.V` | Orange, 22-26 AWG |
| `U1` | `A4 / GPIO18` | `LED_DATA_3V3` | `U2.DAT` | Blue, 22-26 AWG |
| `U1` | `GND` | `GND` | `TB2` | Black, 18-22 AWG |
| `U2` | `V` | `+3V3_LOGIC` | `U1-3.3` | Orange, 22-26 AWG |
| `U2` | `DAT` | `LED_DATA_3V3` | `U1.A4 / GPIO18` | Blue, 22-26 AWG |
| `U2` | `G` | `GND` | `TB3` | Black, 18-22 AWG |
| `U2` | `D5` | `LED_DATA_5V` | `J2.1` | Blue, 22-26 AWG |
| `U2` | `CLK` | NC | No connection | None |
| `U2` | `!D5` | NC | No connection | None |
| `U2` | `C5` | NC | No connection | None |
| `J1` | `+` | Unfused +5 V | `F1.1` | Red, 18 AWG |
| `J1` | `-` | `GND` | `TB2` | Black, 18 AWG |
| `F1` | `1` | Unfused +5 V | `J1.+` | Red, 18 AWG |
| `F1` | `2` | `+5V_LED` | `TB1` | Red, 18 AWG |
| `TB1` | Bus | `+5V_LED` | `F1.2`, `J3.1`, `J4.1` | Red, 18 AWG |
| `TB2` | Bus | `GND` | `J1.-`, `U1.GND`, `J3.2`, `J4.2`, `TB3` | Black, 18-22 AWG |
| `TB3` | Bus | `GND` | `TB2`, `U2.G`, `J2.2` | Black, 18-22 AWG |
| `C1` | `+` | `+5V_LED` | D1 near-end `+5V` | Installed in rail input pod |
| `C1` | `-` | `GND` | D1 near-end `GND` | Installed in rail input pod |
| `J2` | `1` | `LED_DATA_5V` | D1 `DIN` | Blue, 22-26 AWG |
| `J2` | `2` | `GND` | D1 signal ground | Black, 22-26 AWG |
| `J3` | `1` | `+5V_LED` | D1 near-end `+5V` | Red, 18 AWG |
| `J3` | `2` | `GND` | D1 near-end `GND` | Black, 18 AWG |
| `J4` | `1` | `+5V_LED` | D1 far-end `+5V` | Red, 18 AWG |
| `J4` | `2` | `GND` | D1 far-end `GND` | Black, 18 AWG |

## Point-to-point wiring schedule

| Wire | From | To | Net | Gauge | Color |
| --- | --- | --- | --- | --- | --- |
| `W1` | `U1-3.3` | `U2.V` | `+3V3_LOGIC` | 22-26 AWG | Orange |
| `W2` | `U1.A4 / GPIO18` | `U2.DAT` | `LED_DATA_3V3` | 22-26 AWG | Blue |
| `W3` | `U1.GND` | `TB2` | `GND` | 18-22 AWG | Black |
| `W4` | `TB2` | `TB3` | `GND` | 18-22 AWG | Black |
| `W5` | `U2.G` | `TB3` | `GND` | 18-22 AWG | Black |
| `W6` | `U2.D5` | `J2.1` | `LED_DATA_5V` | 22-26 AWG | Blue |
| `W7` | `TB3` | `J2.2` | `GND` | 22-26 AWG | Black |
| `W8` | `J1.+` | `F1.1` | Unfused +5 V | 18 AWG | Red |
| `W9` | `F1.2` | `TB1` | `+5V_LED` | 18 AWG | Red |
| `W10` | `J1.-` | `TB2` | `GND` | 18 AWG | Black |
| `W11` | `TB1` | `J3.1` | `+5V_LED` | 18 AWG | Red |
| `W12` | `TB2` | `J3.2` | `GND` | 18 AWG | Black |
| `W13` | `TB1` | `J4.1` | `+5V_LED` | 18 AWG | Red |
| `W14` | `TB2` | `J4.2` | `GND` | 18 AWG | Black |

## Electrical constraints

- `PS1` shall power only `D1` and related 5 V rail circuitry.
- `U1` shall be powered only through USB in this configuration.
- `+5V_LED` shall not connect to any `U1` power pin.
- `GND` shall be common to `PS1`, `U1`, `U2`, and `D1`.
- `F1` shall be installed in the positive lead immediately downstream of `J1`.
- Do not add an external data resistor. The Pixel Shifter's `D5` output already
  includes onboard 100 ohm series resistor `R2`.
- `C1` shall be installed across the near-end D1 power input with correct polarity.
- Near-end and far-end rail power injection shall use separate 18 AWG pairs.
- The J2 data connector shall not carry LED load current.
- Firmware current limit shall not exceed 3500 mA.
- `TB2` and `TB3` provide one termination position per ground conductor. Do not
  place multiple conductors under one screw-terminal clamp.

## Mechanical design inputs

The measured Kimball keyboard has 52 white keys and 36 black keys. The center
of the lowest white A key is 46.75 inches (1187.45 mm) from the center of the
highest white C key.

`D1` contains 176 pixels at 144 pixels/m. Its physical lit section is
approximately 48.1 inches (1222 mm). During installation, center physical pixel
2 over low A and physical pixel 173 over high C.

See [ASSEMBLY_GUIDE.md](ASSEMBLY_GUIDE.md) for the staged energization and test
procedure.
