import { describe, expect, it } from "vitest";
import type { TimelineEvent } from "@piano-led/protocol";
import { guidanceEventIndexAtElapsedMs } from "./useTransport";

const events: TimelineEvent[] = [
  { id: "first", startMs: 500, endMs: 1_000, label: "C", notes: [] },
  { id: "second", startMs: 1_500, endMs: 2_000, label: "G", notes: [] },
];

describe("guidanceEventIndexAtElapsedMs", () => {
  it("previews the first event during opening silence", () => {
    expect(guidanceEventIndexAtElapsedMs(events, 0)).toBe(0);
    expect(guidanceEventIndexAtElapsedMs(events, 499)).toBe(0);
  });

  it("shows the upcoming event during a gap", () => {
    expect(guidanceEventIndexAtElapsedMs(events, 1_250)).toBe(1);
  });

  it("handles empty and completed timelines deterministically", () => {
    expect(guidanceEventIndexAtElapsedMs([], 0)).toBe(-1);
    expect(guidanceEventIndexAtElapsedMs(events, 2_500)).toBe(1);
  });
});
