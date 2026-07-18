import { describe, expect, it } from "vitest";
import { generateArrangement, parseChord, parseChordChart } from "./index";

describe("chord chart", () => {
  it("divides multiple chords inside one bar", () => {
    const slots = parseChordChart("| C | G Am | F |");
    expect(slots).toHaveLength(4);
    expect(slots[1]).toMatchObject({ symbol: "G", slotsInBar: 2, slotIndex: 0 });
    expect(slots[2]).toMatchObject({ symbol: "Am", slotsInBar: 2, slotIndex: 1 });
  });
});

describe("chord parsing", () => {
  it("preserves slash bass", () => {
    expect(parseChord("G/B").bassName).toBe("B");
  });

  it("supports seventh chords", () => {
    expect(parseChord("Cmaj7").pitchClasses).toHaveLength(4);
  });
});

describe("arrangement generation", () => {
  it("creates timed left and right hand notes", () => {
    const events = generateArrangement("| C | G/B |", { bpm: 120, beatsPerBar: 4, preset: "smooth" });
    expect(events).toHaveLength(2);
    expect(events[0].startMs).toBe(0);
    expect(events[1].startMs).toBe(2000);
    expect(events[1].notes.some((note) => note.hand === "left")).toBe(true);
    expect(events[1].notes.some((note) => note.hand === "right")).toBe(true);
  });
});
