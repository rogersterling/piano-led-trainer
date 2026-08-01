import { generateArrangement } from "@piano-led/music-engine";
import type { TimelineEvent } from "@piano-led/protocol";

export function completeStillCrazyTimeline(
  events: readonly TimelineEvent[],
): TimelineEvent[] {
  const firstEvent = events[0];
  if (!firstEvent || firstEvent.startMs <= 0) return [...events];

  const opening = generateArrangement("| Amaj7 |", {
    bpm: 112,
    beatsPerBar: 3,
    preset: "beginner",
  })[0];
  if (!opening) return [...events];

  const endMs = firstEvent.startMs;
  return [
    {
      ...opening,
      id: "still-crazy-opening-amaj7",
      startMs: 0,
      endMs,
      notes: opening.notes.map((note) => ({
        ...note,
        id: `still-crazy-opening-${note.hand}-${note.midi}`,
        startMs: 0,
        endMs,
      })),
    },
    ...events,
  ];
}
