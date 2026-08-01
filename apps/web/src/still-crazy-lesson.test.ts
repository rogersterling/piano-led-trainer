import { describe, expect, it } from "vitest";
import type { TimelineEvent } from "@piano-led/protocol";
import { completeStillCrazyTimeline } from "./still-crazy-lesson";

const firstTranscribedEvent: TimelineEvent = {
  id: "pickup",
  startMs: 1_262.4,
  endMs: 1_442.7,
  label: "Rhodes",
  notes: [],
};

describe("completeStillCrazyTimeline", () => {
  it("restores the Amaj7 chord missing before the transcribed pickup", () => {
    const completed = completeStillCrazyTimeline([firstTranscribedEvent]);

    expect(completed).toHaveLength(2);
    expect(completed[0]).toMatchObject({
      id: "still-crazy-opening-amaj7",
      label: "Amaj7",
      startMs: 0,
      endMs: 1_262.4,
    });
    expect(completed[0]?.notes.map((note) => note.midi)).toEqual([
      45, 57, 61, 64, 68,
    ]);
  });

  it("does not add a duplicate when the transcription already starts at zero", () => {
    const atZero = { ...firstTranscribedEvent, startMs: 0 };
    expect(completeStillCrazyTimeline([atZero])).toEqual([atZero]);
  });
});
