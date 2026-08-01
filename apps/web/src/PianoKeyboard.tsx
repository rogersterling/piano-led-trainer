import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import type { Hand } from "@piano-led/protocol";

const LOWEST = 21;
const HIGHEST = 108;
const WHITE_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);
const NOTE_NAMES = [
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "A♯",
  "B",
];

function isBlack(midi: number): boolean {
  return !WHITE_PITCH_CLASSES.has(midi % 12);
}

function whiteIndexBefore(midi: number): number {
  let count = 0;
  for (let note = LOWEST; note < midi; note += 1)
    if (!isBlack(note)) count += 1;
  return count;
}

function noteName(midi: number): string {
  return `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

export function PianoKeyboard({
  expected,
  played,
  onNoteOn,
  onNoteOff,
}: {
  expected: ReadonlyMap<number, Hand>;
  played: ReadonlySet<number>;
  onNoteOn?: (midi: number) => void;
  onNoteOff?: (midi: number) => void;
}) {
  function press(midi: number, event: PointerEvent<HTMLButtonElement>): void {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    onNoteOn?.(midi);
  }

  function release(midi: number, event: PointerEvent<HTMLButtonElement>): void {
    event.preventDefault();
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
    onNoteOff?.(midi);
  }

  function keyDown(
    midi: number,
    event: KeyboardEvent<HTMLButtonElement>,
  ): void {
    if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
      event.preventDefault();
      onNoteOn?.(midi);
    }
  }

  function keyUp(midi: number, event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onNoteOff?.(midi);
    }
  }

  const keys = [];
  for (let midi = LOWEST; midi <= HIGHEST; midi += 1) {
    const black = isBlack(midi);
    const expectedHand = expected.get(midi);
    const isPlayed = played.has(midi);
    const classNames = ["key", black ? "key--black" : "key--white"];
    if (expectedHand)
      classNames.push(
        `key--expected-${expectedHand}`,
        isPlayed ? "key--correct" : "key--missing",
      );
    if (isPlayed && !expectedHand) classNames.push("key--extra");

    const style: CSSProperties = black
      ? { left: `calc(${whiteIndexBefore(midi)} / 52 * 100% - 0.72%)` }
      : {
          left: `${(whiteIndexBefore(midi) / 52) * 100}%`,
          width: `${100 / 52}%`,
        };
    const name = noteName(midi);
    const showLabel =
      !black && (midi % 12 === 0 || midi === LOWEST || midi === HIGHEST);

    keys.push(
      <button
        type="button"
        key={midi}
        className={classNames.join(" ")}
        style={style}
        title={`${name} · MIDI ${midi}`}
        aria-label={`${name}${expectedHand ? `, ${expectedHand}-hand target` : ""}`}
        aria-pressed={isPlayed}
        onPointerDown={(event) => press(midi, event)}
        onPointerUp={(event) => release(midi, event)}
        onPointerCancel={(event) => release(midi, event)}
        onKeyDown={(event) => keyDown(midi, event)}
        onKeyUp={(event) => keyUp(midi, event)}
      >
        {showLabel && <span>{name}</span>}
      </button>,
    );
  }

  return (
    <div className="keyboard" aria-label="Playable 88-key piano keyboard">
      {keys}
    </div>
  );
}
