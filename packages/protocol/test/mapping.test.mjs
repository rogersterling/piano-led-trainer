import assert from "node:assert/strict";
import test from "node:test";

import {
  buildMidiToLedMap,
  midiToLedIndex,
  normalizeLedCalibration,
  pianoKeyCenter,
} from "../src/index.ts";

test("piano geometry anchors the 88-key range and places black keys between white keys", () => {
  assert.equal(pianoKeyCenter(21), 0);
  assert.equal(pianoKeyCenter(22), 0.5);
  assert.equal(pianoKeyCenter(23), 1);
  assert.equal(pianoKeyCenter(108), 51);
  assert.equal(pianoKeyCenter(20), undefined);
  assert.equal(pianoKeyCenter(109), undefined);
});

test("default mapping uses both endpoints of the 176-pixel rail", () => {
  assert.equal(midiToLedIndex(21), 0);
  assert.equal(midiToLedIndex(108), 175);

  const mapping = buildMidiToLedMap();
  assert.equal(mapping.size, 88);
  assert.equal(mapping.get(60), midiToLedIndex(60));
});

test("first, last, and reverse calibration are deterministic", () => {
  const calibration = { firstLed: 4, lastLed: 170, reverse: true };
  assert.equal(midiToLedIndex(21, calibration), 170);
  assert.equal(midiToLedIndex(108, calibration), 4);

  assert.deepEqual(
    normalizeLedCalibration({ firstLed: -8, lastLed: 999 }, 176),
    {
      firstLed: 0,
      lastLed: 175,
      reverse: false,
    },
  );
});
