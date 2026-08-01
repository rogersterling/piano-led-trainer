import { Midi } from "@tonejs/midi";
import type { Hand, TimelineEvent, TrainingNote } from "@piano-led/protocol";

export type MidiTrackSelection = {
  trackIndex: number;
  hand: Hand;
};

export async function parseMidiFile(file: File): Promise<TimelineEvent[]> {
  return parseMidiArrayBuffer(await file.arrayBuffer());
}

export function parseMidiArrayBuffer(
  bytes: ArrayBuffer,
  selection?: readonly MidiTrackSelection[],
): TimelineEvent[] {
  const midi = new Midi(bytes);
  const selectedTracks = selection
    ? selection.map(({ trackIndex, hand }) => ({
        track: midi.tracks[trackIndex],
        trackIndex,
        hand,
      }))
    : midi.tracks.map((track, trackIndex) => ({
        track,
        trackIndex,
        hand: trackIndex === 0 ? ("right" as const) : ("left" as const),
      }));

  const notes: TrainingNote[] = selectedTracks.flatMap(
    ({ track, trackIndex, hand }) =>
      (track?.notes ?? []).map((note) => ({
      id: `midi-${trackIndex}-${note.ticks}-${note.midi}`,
      midi: note.midi,
      startMs: note.time * 1000,
      endMs: (note.time + note.duration) * 1000,
      velocity: note.velocity,
      hand,
      label: note.name,
    })),
  );

  const boundaries = [...new Set(notes.flatMap((note) => [note.startMs, note.endMs]))].sort((a, b) => a - b);
  const events: TimelineEvent[] = [];

  for (let index = 0; index < boundaries.length - 1; index += 1) {
    const startMs = boundaries[index];
    const endMs = boundaries[index + 1];
    const active = notes.filter((note) => note.startMs <= startMs && note.endMs > startMs);
    if (active.length > 0) {
      events.push({
        id: `midi-frame-${index}`,
        startMs,
        endMs,
        notes: active,
        label: "Rhodes",
      });
    }
  }

  return events;
}
