# Project context

The original goal is a piano training tool where a user provides a song and chord progression and an LED strip above the piano shows which notes to play. The user can program ESP32 and Raspberry Pi hardware.

The recommended product direction is:

1. Use exactly 176 pixels from 144 LED/m WS2812B strip in the documented
   14 x 4 mm thin sleeve above the 88 keys.
2. Use an ESP32-S3 as the inexpensive LED controller.
3. Put chord interpretation, arrangement generation, MIDI-file parsing, timing, editing, and scoring in a browser/PWA.
4. Read the piano through browser Web MIDI in V1.
5. Add direct ESP32-S3 USB-host MIDI later for a standalone appliance.
6. Reuse proven ideas from existing open-source projects without inheriting their entire architecture.

The product opportunity is not merely MIDI-to-LED visualization. Existing projects already do that. The differentiator is generating useful, editable piano parts from chord charts and synchronizing them to songs.
