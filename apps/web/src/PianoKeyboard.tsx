import type { Hand } from "@piano-led/protocol";

const LOWEST = 21;
const HIGHEST = 108;
const WHITE_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);

function isBlack(midi: number): boolean {
  return !WHITE_PITCH_CLASSES.has(midi % 12);
}

function whiteIndexBefore(midi: number): number {
  let count = 0;
  for (let note = LOWEST; note < midi; note += 1) if (!isBlack(note)) count += 1;
  return count;
}

export function PianoKeyboard({
  expected,
  played,
}: {
  expected: ReadonlyMap<number, Hand>;
  played: ReadonlySet<number>;
}) {
  const keys = [];
  for (let midi = LOWEST; midi <= HIGHEST; midi += 1) {
    const black = isBlack(midi);
    const expectedHand = expected.get(midi);
    const classNames = ["key", black ? "key--black" : "key--white"];
    if (expectedHand) classNames.push(`key--expected-${expectedHand}`);
    if (played.has(midi)) classNames.push(expectedHand ? "key--correct" : "key--played");

    const style = black
      ? { left: `calc(${whiteIndexBefore(midi)} / 52 * 100% - 0.72%)` }
      : { left: `${(whiteIndexBefore(midi) / 52) * 100}%`, width: `${100 / 52}%` };

    keys.push(<div key={midi} className={classNames.join(" ")} style={style} title={`MIDI ${midi}`} />);
  }

  return <div className="keyboard">{keys}</div>;
}
