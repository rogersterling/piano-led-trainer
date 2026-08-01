# Thin-rail V1 bill of materials

Prices were checked on August 1, 2026. They exclude shipping, tax, and the
fabricator's labor. Stock and prices can change.

This is the complete purchase list for the current no-owner-solder build. The
owner already has a multimeter, wire stripper, drivers, and calipers. Those
tools are not included.

## Adafruit cart

| Item | Qty | Unit | Subtotal | Purpose |
| --- | ---: | ---: | ---: | --- |
| [Adafruit 144 LED/m white NeoPixel strip, PID 1507](https://www.adafruit.com/product/1507) | 2 | $59.95 | $119.90 | One full 144-pixel strip plus 32 pixels from the second strip. The fabricator removes the factory sleeves and installs the joined strip in one continuous sleeve. |
| [Adafruit Pixel Shifter, PID 6066](https://www.adafruit.com/product/6066) | 1 | $4.50 | $4.50 | Assembled 3.3 V-to-5 V data driver with screw terminals. |
| [UL-listed 5 V 4 A supply, PID 1466](https://www.adafruit.com/product/1466) | 1 | $14.95 | $14.95 | Enclosed LED power supply. No exposed mains wiring. |
| [USB-A to USB-C data cable, PID 4474](https://www.adafruit.com/product/4474) | 1 | $4.95 | $4.95 | Programs and separately powers the controller. |

Adafruit merchandise subtotal: **$144.30**.

## DigiKey cart

| Item | DigiKey part | Qty | Unit | Subtotal | Purpose |
| --- | --- | ---: | ---: | ---: | --- |
| [Adafruit Metro ESP32-S3, PID 5500](https://www.digikey.com/en/products/detail/adafruit-industries-llc/5500/24639111) | 1528-5500-ND | 1 | $24.95 | $24.95 | Controller with factory headers and native USB. |
| [Adafruit 2.1 mm female barrel adapter, PID 368](https://www.digikey.com/en/products/detail/adafruit-industries-llc/368/5629434) | 1528-1386-ND | 1 | $2.00 | $2.00 | Converts the supply plug to labeled screw terminals. DigiKey has stock; Adafruit does not have enough stock for the cart. |
| [Schurter inline fuse holder 8601.2000](https://www.digikey.com/en/products/detail/schurter-inc/8601-2000/2647188) | 486-3835-ND | 1 | $2.95 | $2.95 | Prewired 5 x 20 mm holder for the positive 5 V lead. |
| [Littelfuse 4 A fuse 0217004.MXP](https://www.digikey.com/en/products/detail/littelfuse-inc/0217004-MXP/777547) | F1724-ND | 2 | $0.57 | $1.14 | One installed and one spare. Never substitute a larger fuse. |
| [Tensility red/black 18 AWG cable 30-00415](https://www.digikey.com/en/products/detail/tensility-international-corp/30-00415/5638231) | 839-30-00415-DS-ND | 4 m | $3.03/m | $12.12 | Fused power wiring and near/far rail injection. |
| [WAGO 221-413 three-port lever connector](https://www.digikey.com/en/products/detail/wago-corporation/221-413/13549610) | 2946-221-413-ND | 2 | $0.76 | $1.52 | +5 V bus plus one spare. |
| [WAGO 221-415 five-port lever connector](https://www.digikey.com/en/products/detail/wago-corporation/221-415/13549457) | 2946-221-415-ND | 1 | $1.17 | $1.17 | Shared ground bus. |
| [Nichicon 4700 uF 10 V capacitor UPS1A472MHD](https://www.digikey.com/en/products/detail/nichicon/UPS1A472MHD/2599912) | 493-15819-ND | 1 | $1.82 | $1.82 | Installed by the fabricator across rail input power. It remains outside the clearance zone. |
| [Stackpole 470 ohm 1/4 W resistor CFM14JA470R](https://www.digikey.com/en/products/detail/stackpole-electronics-inc/CFM14JA470R/9770156) | 738-CFM14JA470RCT-ND | 2 | $0.10 | $0.20 | One in the data lead and one spare. |

DigiKey merchandise subtotal: **$47.87**. The current cart estimates **$57.90**
with ground shipping and tariffs, before sales tax.

## Thin rail materials

| Item | Qty | Unit | Subtotal | Purpose |
| --- | ---: | ---: | ---: | --- |
| [Optim-Tec clear sleeve for a 12 mm LED strip, 14.5 x 4 mm outside](https://www.optim-tec.com/product/clear-flexible-waterproof-silicone-tube-channel-for-8mm10mm12mm-led-strip/) | 2 m / 6.56 ft | $7.82 | $7.82 | One continuous low-profile cover for the joined strip, plus working margin. Choose **12mm** and **6.56ft / 2m**. |
| [3M Envision diffuser film 3735-60](https://www.3m.com/3M/en_US/p/d/b00024897/) | One 50 x 1300 mm offcut | Fabricator offcut or sample | Allow $0-$15 | Matte white 50-micron LED diffuser. Do not buy a full commercial roll for one rail. |
| 22-26 AWG blue/black data wire, polarized two-pin inline connector, labels, thin insulation, strain relief, and external input pod | As needed | Fabricator stock | Allow $15-$30 | Small shop materials used outside the low-clearance rail. |
| Very thin clear mounting film or removable low-profile mounting method | After sample approval | Fabricator stock | Allow $5-$10 | Must keep the complete mounted stack at or below 5.08 mm. |

The preferred rail has no metal backer. A shim-thin backer is optional only if
the measured sample still stays at or below 5.08 mm and every electrical pad is
fully insulated from it.

## Budget

- Cartable hardware and sleeve: **$199.99**
- Expected diffuser offcut and builder shop materials: **$20-$55**
- Expected parts total before shipping, tax, and labor: **$219.99-$254.99**
- Fabrication labor and return shipping: quote separately

The two raw LED strips in the cart are not a finished rail. The fabricator must
make and test the rail described in
[LED_RAIL_FABRICATION_SPEC.md](LED_RAIL_FABRICATION_SPEC.md).

## Do not substitute

- Do not use a standard 10 mm-tall aluminum channel. It is about twice the
  piano's absolute height limit.
- Do not power the strip through the Metro.
- Do not use a small JST-SM connector for the rail's full current.
- Do not omit the 4 A fuse, common ground, level shifter, resistor, capacitor,
  or near/far power injection.
- Do not buy a full diffuser-film roll before the real 6-to-12-inch sample is
  measured and accepted.
