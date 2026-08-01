import { describe, expect, it } from "vitest";
import {
  createPracticeSession,
  evaluatePracticeNotes,
  practiceSessionReducer,
} from "./practice";

describe("practice note evaluation", () => {
  it("classifies correct, missing, and extra notes independent of played order", () => {
    const result = evaluatePracticeNotes([60, 64, 67], [69, 67, 60]);

    expect(result).toMatchObject({
      expected: [60, 64, 67],
      played: [60, 67, 69],
      correct: [60, 67],
      missing: [64],
      extra: [69],
      complete: false,
      exact: false,
      accuracy: 0.5,
    });
  });

  it("allows progression after all expected notes are played while reporting extras", () => {
    const result = evaluatePracticeNotes([60, 64], [60, 64, 67]);

    expect(result.complete).toBe(true);
    expect(result.exact).toBe(false);
    expect(result.extra).toEqual([67]);
    expect(result.accuracy).toBeCloseTo(2 / 3);
  });

  it("deduplicates expected and played notes as physical piano keys", () => {
    const result = evaluatePracticeNotes([60, 60, 64], [64, 60, 60, 64]);

    expect(result.expected).toEqual([60, 64]);
    expect(result.played).toEqual([60, 64]);
    expect(result.correct).toEqual([60, 64]);
    expect(result.exact).toBe(true);
    expect(result.accuracy).toBe(1);
  });

  it("scores hands when metadata exists and works without it", () => {
    const result = evaluatePracticeNotes(
      [{ midi: 48, hand: "left" }, { midi: 60, hand: "right" }, 64],
      [48, 64],
    );

    expect(result.byHand.left).toEqual({
      expected: 1,
      correct: 1,
      missing: 0,
      accuracy: 1,
    });
    expect(result.byHand.right).toEqual({
      expected: 1,
      correct: 0,
      missing: 1,
      accuracy: 0,
    });
    expect(result.correct).toEqual([48, 64]);
    expect(result.missing).toEqual([60]);
  });

  it("treats conflicting hand labels on a duplicate pitch as unassigned", () => {
    const result = evaluatePracticeNotes(
      [
        { midi: 60, hand: "left" },
        { midi: 60, hand: "right" },
        { midi: 60, hand: "left" },
      ],
      [60],
    );

    expect(result.correct).toEqual([60]);
    expect(result.byHand.left.expected).toBe(0);
    expect(result.byHand.right.expected).toBe(0);
  });

  it("handles an empty expected event without hanging", () => {
    expect(evaluatePracticeNotes([], [])).toMatchObject({
      complete: true,
      exact: true,
      accuracy: 1,
    });
    expect(evaluatePracticeNotes([], [60])).toMatchObject({
      complete: true,
      exact: false,
      extra: [60],
      accuracy: 0,
    });
  });

  it("rejects values that are not MIDI notes", () => {
    expect(() => evaluatePracticeNotes([128], [])).toThrow(RangeError);
    expect(() => evaluatePracticeNotes([], [60.5])).toThrow(RangeError);
  });
});

describe("practice session scoring", () => {
  it("records attempts, aggregate accuracy, and unique completed events", () => {
    const initial = createPracticeSession();
    const first = evaluatePracticeNotes(
      [
        { midi: 48, hand: "left" },
        { midi: 60, hand: "right" },
      ],
      [48, 62],
    );
    const second = evaluatePracticeNotes(
      [
        { midi: 48, hand: "left" },
        { midi: 60, hand: "right" },
      ],
      [48, 60],
    );

    const afterFirst = practiceSessionReducer(initial, {
      type: "record-attempt",
      eventId: "event-1",
      result: first,
    });
    const afterSecond = practiceSessionReducer(afterFirst, {
      type: "record-attempt",
      eventId: "event-1",
      result: second,
    });

    expect(afterSecond.attempts).toHaveLength(2);
    expect(afterSecond.completedEventIds).toEqual(["event-1"]);
    expect(afterSecond).toMatchObject({
      completedEvents: 1,
      correct: 3,
      missing: 1,
      extra: 1,
      accuracy: 0.6,
    });
    expect(afterSecond.byHand.left).toEqual({
      expected: 2,
      correct: 2,
      missing: 0,
      accuracy: 1,
    });
    expect(afterSecond.byHand.right).toEqual({
      expected: 2,
      correct: 1,
      missing: 1,
      accuracy: 0.5,
    });
  });

  it("resets all session data", () => {
    const recorded = practiceSessionReducer(createPracticeSession(), {
      type: "record-attempt",
      eventId: "event-1",
      result: evaluatePracticeNotes([60], [60]),
    });

    expect(practiceSessionReducer(recorded, { type: "reset" })).toEqual(
      createPracticeSession(),
    );
  });
});
