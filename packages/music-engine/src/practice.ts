import type { Hand } from "@piano-led/protocol";

export interface ExpectedPracticeNote {
  midi: number;
  hand?: Hand;
}

export type PracticeNoteInput = number | ExpectedPracticeNote;

export interface HandPracticeScore {
  expected: number;
  correct: number;
  missing: number;
  accuracy: number;
}

export interface PracticeEvaluation {
  expected: number[];
  played: number[];
  correct: number[];
  missing: number[];
  extra: number[];
  /** Every expected note is present. Extra notes do not block progression. */
  complete: boolean;
  /** Every expected note is present and no extra notes are held. */
  exact: boolean;
  accuracy: number;
  byHand: Record<Hand, HandPracticeScore>;
}

export interface PracticeAttempt {
  eventId: string;
  result: PracticeEvaluation;
}

export interface PracticeSession {
  attempts: PracticeAttempt[];
  completedEventIds: string[];
  completedEvents: number;
  correct: number;
  missing: number;
  extra: number;
  accuracy: number;
  byHand: Record<Hand, HandPracticeScore>;
}

export type PracticeSessionAction =
  | { type: "record-attempt"; eventId: string; result: PracticeEvaluation }
  | { type: "reset" };

type NormalizedExpectedNote = {
  midi: number;
  hand?: Hand;
};

/**
 * Compares the physical keys expected for an event with the keys currently
 * held by the player. Repeated MIDI values are treated as one physical key.
 */
export function evaluatePracticeNotes(
  expectedNotes: readonly PracticeNoteInput[],
  playedNotes: Iterable<number>,
): PracticeEvaluation {
  const normalizedExpected = normalizeExpected(expectedNotes);
  const expected = normalizedExpected.map((note) => note.midi);
  const played = normalizeMidiValues(playedNotes);
  const expectedSet = new Set(expected);
  const playedSet = new Set(played);
  const correct = expected.filter((midi) => playedSet.has(midi));
  const missing = expected.filter((midi) => !playedSet.has(midi));
  const extra = played.filter((midi) => !expectedSet.has(midi));

  const byHand = {
    left: scoreHand(normalizedExpected, playedSet, "left"),
    right: scoreHand(normalizedExpected, playedSet, "right"),
  };

  return {
    expected,
    played,
    correct,
    missing,
    extra,
    complete: missing.length === 0,
    exact: missing.length === 0 && extra.length === 0,
    accuracy: calculateAccuracy(correct.length, missing.length, extra.length),
    byHand,
  };
}

export function createPracticeSession(): PracticeSession {
  return {
    attempts: [],
    completedEventIds: [],
    completedEvents: 0,
    correct: 0,
    missing: 0,
    extra: 0,
    accuracy: 1,
    byHand: {
      left: emptyHandScore(),
      right: emptyHandScore(),
    },
  };
}

export function practiceSessionReducer(
  session: PracticeSession,
  action: PracticeSessionAction,
): PracticeSession {
  if (action.type === "reset") return createPracticeSession();

  const attempts = [
    ...session.attempts,
    { eventId: action.eventId, result: action.result },
  ];
  const completedEventIds =
    action.result.complete &&
    !session.completedEventIds.includes(action.eventId)
      ? [...session.completedEventIds, action.eventId]
      : [...session.completedEventIds];
  const correct = session.correct + action.result.correct.length;
  const missing = session.missing + action.result.missing.length;
  const extra = session.extra + action.result.extra.length;

  return {
    attempts,
    completedEventIds,
    completedEvents: completedEventIds.length,
    correct,
    missing,
    extra,
    accuracy: calculateAccuracy(correct, missing, extra),
    byHand: {
      left: addHandScores(session.byHand.left, action.result.byHand.left),
      right: addHandScores(session.byHand.right, action.result.byHand.right),
    },
  };
}

function normalizeExpected(
  notes: readonly PracticeNoteInput[],
): NormalizedExpectedNote[] {
  const byMidi = new Map<number, Hand | "conflict" | undefined>();

  for (const note of notes) {
    const midi = typeof note === "number" ? note : note.midi;
    validateMidi(midi);
    const hand = typeof note === "number" ? undefined : note.hand;

    if (!byMidi.has(midi)) {
      byMidi.set(midi, hand);
      continue;
    }

    const currentHand = byMidi.get(midi);
    if (currentHand === "conflict") continue;
    if (currentHand === undefined) byMidi.set(midi, hand);
    else if (hand !== undefined && currentHand !== hand)
      byMidi.set(midi, "conflict");
  }

  return [...byMidi.entries()]
    .sort(([a], [b]) => a - b)
    .map(([midi, hand]) =>
      hand === undefined || hand === "conflict" ? { midi } : { midi, hand },
    );
}

function normalizeMidiValues(notes: Iterable<number>): number[] {
  const values = new Set<number>();
  for (const midi of notes) {
    validateMidi(midi);
    values.add(midi);
  }
  return [...values].sort((a, b) => a - b);
}

function validateMidi(midi: number): void {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127) {
    throw new RangeError(
      `MIDI note must be an integer from 0 to 127. Received: ${midi}`,
    );
  }
}

function scoreHand(
  expected: readonly NormalizedExpectedNote[],
  played: ReadonlySet<number>,
  hand: Hand,
): HandPracticeScore {
  const handNotes = expected.filter((note) => note.hand === hand);
  const correct = handNotes.filter((note) => played.has(note.midi)).length;
  const missing = handNotes.length - correct;
  return {
    expected: handNotes.length,
    correct,
    missing,
    accuracy: calculateAccuracy(correct, missing, 0),
  };
}

function emptyHandScore(): HandPracticeScore {
  return { expected: 0, correct: 0, missing: 0, accuracy: 1 };
}

function addHandScores(
  a: HandPracticeScore,
  b: HandPracticeScore,
): HandPracticeScore {
  const expected = a.expected + b.expected;
  const correct = a.correct + b.correct;
  const missing = a.missing + b.missing;
  return {
    expected,
    correct,
    missing,
    accuracy: calculateAccuracy(correct, missing, 0),
  };
}

function calculateAccuracy(
  correct: number,
  missing: number,
  extra: number,
): number {
  const total = correct + missing + extra;
  return total === 0 ? 1 : correct / total;
}
