import { Midi } from "@tonejs/midi";
import type { TimelineEvent, TrainingNote } from "@piano-led/protocol";

export async function parseMidiFile(file: File): Promise<TimelineEvent[]> {
  const bytes = await file.arrayBuffer();
  const midi = new Midi(bytes);
  const notes: TrainingNote[] = midi.tracks.flatMap((track, trackIndex) =>
    track.notes.map((note) => ({
      id: `midi-${trackIndex}-${note.ticks}-${note.midi}`,
      midi: note.midi,
      startMs: note.time * 1000,
      endMs: (note.time + note.duration) * 1000,
      velocity: note.velocity,
      hand: trackIndex === 0 ? "right" : "left",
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
      events.push({ id: `midi-frame-${index}`, startMs, endMs, notes: active, label: "MIDI" });
    }
  }

  return events;
}
