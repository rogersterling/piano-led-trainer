import { Chord, Note } from "tonal";

export type ArrangementPreset = "beginner" | "smooth" | "pop";

export interface ParsedChord {
  symbol: string;
  chordSymbol: string;
  bassName: string;
  pitchClasses: number[];
  noteNames: string[];
}

export interface Voicing {
  left: number[];
  right: number[];
}

export function parseChord(symbol: string): ParsedChord {
  const [chordSymbol, slashBass] = symbol.split("/");
  const chord = Chord.get(chordSymbol);
  if (chord.empty || !chord.tonic || chord.notes.length === 0) throw new Error(`Unsupported chord: ${symbol}`);

  const bassName = slashBass || chord.tonic;
  const pitchClasses = chord.notes.map((name) => Note.chroma(name)).filter((value): value is number => value !== null);
  if (pitchClasses.length === 0) throw new Error(`Could not resolve chord notes: ${symbol}`);

  return { symbol, chordSymbol, bassName, pitchClasses, noteNames: chord.notes };
}

export function chooseVoicings(symbols: string[], preset: ArrangementPreset): Voicing[] {
  const chords = symbols.map(parseChord);
  if (preset === "beginner") return chords.map((chord) => beginnerVoicing(chord, false));
  if (preset === "pop") return chords.map((chord) => beginnerVoicing(chord, true));

  const candidates = chords.map((chord) => candidateVoicings(chord));
  const costs: number[][] = candidates.map((group) => group.map(() => Number.POSITIVE_INFINITY));
  const previous: number[][] = candidates.map((group) => group.map(() => -1));
  candidates[0].forEach((_, index) => (costs[0][index] = 0));

  for (let chordIndex = 1; chordIndex < candidates.length; chordIndex += 1) {
    candidates[chordIndex].forEach((candidate, candidateIndex) => {
      candidates[chordIndex - 1].forEach((prior, priorIndex) => {
        const cost = costs[chordIndex - 1][priorIndex] + movementCost(prior.right, candidate.right);
        if (cost < costs[chordIndex][candidateIndex]) {
          costs[chordIndex][candidateIndex] = cost;
          previous[chordIndex][candidateIndex] = priorIndex;
        }
      });
    });
  }

  let index = costs.at(-1)!.reduce((best, cost, current, array) => (cost < array[best] ? current : best), 0);
  const result = new Array<Voicing>(symbols.length);
  for (let chordIndex = symbols.length - 1; chordIndex >= 0; chordIndex -= 1) {
    result[chordIndex] = candidates[chordIndex][index];
    index = previous[chordIndex][index];
    if (index < 0 && chordIndex > 0) index = 0;
  }
  return result;
}

function beginnerVoicing(chord: ParsedChord, octaveBass: boolean): Voicing {
  const rootPosition = placeAscending(chord.pitchClasses.slice(0, 4), 60, 55, 79);
  const bassPc = Note.chroma(chord.bassName);
  if (bassPc === null) throw new Error(`Unsupported slash bass: ${chord.bassName}`);
  const bass = nearestPitchClass(bassPc, 43, 34, 52);
  return { left: octaveBass && bass - 12 >= 21 ? [bass - 12, bass] : [bass], right: rootPosition };
}

function candidateVoicings(chord: ParsedChord): Voicing[] {
  const bassPc = Note.chroma(chord.bassName);
  if (bassPc === null) throw new Error(`Unsupported slash bass: ${chord.bassName}`);
  const bass = nearestPitchClass(bassPc, 43, 34, 52);
  const pcs = chord.pitchClasses.slice(0, 4);
  const results: Voicing[] = [];

  for (let inversion = 0; inversion < pcs.length; inversion += 1) {
    const rotated = [...pcs.slice(inversion), ...pcs.slice(0, inversion)];
    for (const start of [55, 58, 60, 64]) {
      const right = placeAscending(rotated, start, 52, 81);
      if (right.at(-1)! <= 81 && new Set(right).size === right.length) results.push({ left: [bass], right });
    }
  }

  const unique = new Map(results.map((voicing) => [voicing.right.join(","), voicing]));
  return [...unique.values()];
}

function placeAscending(pitchClasses: number[], target: number, min: number, max: number): number[] {
  const notes: number[] = [];
  let cursor = target;
  for (const pitchClass of pitchClasses) {
    let midi = nearestPitchClass(pitchClass, cursor, min, max);
    while (notes.length > 0 && midi <= notes.at(-1)!) midi += 12;
    while (midi > max && midi - 12 > (notes.at(-1) ?? min - 1)) midi -= 12;
    notes.push(midi);
    cursor = midi + 1;
  }
  return notes;
}

function nearestPitchClass(pitchClass: number, target: number, min: number, max: number): number {
  const candidates: number[] = [];
  for (let midi = min; midi <= max; midi += 1) if (midi % 12 === pitchClass) candidates.push(midi);
  if (candidates.length === 0) throw new Error(`Pitch class ${pitchClass} does not fit the requested range.`);
  return candidates.reduce((best, current) => Math.abs(current - target) < Math.abs(best - target) ? current : best);
}

function movementCost(a: number[], b: number[]): number {
  const length = Math.min(a.length, b.length);
  let cost = Math.abs(a.length - b.length) * 5;
  for (let index = 0; index < length; index += 1) cost += Math.abs(a[index] - b[index]);
  const spread = b.at(-1)! - b[0];
  if (spread > 18) cost += spread - 18;
  return cost;
}
