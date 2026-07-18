import type { TimelineEvent, TrainingNote } from "@piano-led/protocol";
import { parseChordChart } from "./chart";
import { chooseVoicings, type ArrangementPreset } from "./voicing";

export interface ArrangementOptions {
  bpm: number;
  beatsPerBar: number;
  preset: ArrangementPreset;
}

export function generateArrangement(text: string, options: ArrangementOptions): TimelineEvent[] {
  if (!Number.isFinite(options.bpm) || options.bpm <= 0) throw new Error("Tempo must be greater than zero.");
  if (!Number.isFinite(options.beatsPerBar) || options.beatsPerBar <= 0) throw new Error("Beats per bar must be greater than zero.");

  const slots = parseChordChart(text);
  const voicings = chooseVoicings(slots.map((slot) => slot.symbol), options.preset);
  const barMs = (60_000 / options.bpm) * options.beatsPerBar;

  return slots.map((slot, index) => {
    const slotMs = barMs / slot.slotsInBar;
    const startMs = slot.barIndex * barMs + slot.slotIndex * slotMs;
    const endMs = startMs + slotMs;
    const voicing = voicings[index];
    const notes: TrainingNote[] = [
      ...voicing.left.map((midi, noteIndex) => ({
        id: `arr-${index}-l-${noteIndex}`,
        midi,
        startMs,
        endMs,
        hand: "left" as const,
        label: slot.symbol,
      })),
      ...voicing.right.map((midi, noteIndex) => ({
        id: `arr-${index}-r-${noteIndex}`,
        midi,
        startMs,
        endMs,
        hand: "right" as const,
        label: slot.symbol,
      })),
    ];
    return { id: `arr-${index}`, startMs, endMs, notes, label: slot.symbol };
  });
}
