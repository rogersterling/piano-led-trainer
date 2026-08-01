export type Hand = "left" | "right";

export interface TrainingNote {
  id: string;
  midi: number;
  startMs: number;
  endMs: number;
  hand?: Hand;
  velocity?: number;
  label?: string;
}

export interface TimelineEvent {
  id: string;
  startMs: number;
  endMs: number;
  notes: TrainingNote[];
  label?: string;
}

export interface LedNote {
  midi: number;
  r: number;
  g: number;
  b: number;
}

export interface HelloMessage {
  type: "hello";
  protocolVersion: 1;
  clientName: string;
}

export interface LedFrameMessage {
  type: "frame";
  clear: boolean;
  notes: LedNote[];
}

export interface ClearMessage {
  type: "clear";
}

export interface ConfigMessage {
  type: "config";
  brightness?: number;
  maxMilliamps?: number;
}

export interface CalibrationMessage {
  type: "calibration";
  firstLed: number;
  lastLed: number;
  reverse?: boolean;
}

export type DeviceMessage =
  | HelloMessage
  | LedFrameMessage
  | ClearMessage
  | ConfigMessage
  | CalibrationMessage;

/** Full 88-key piano range, from A0 through C8. */
export const LOWEST_PIANO_MIDI = 21;
export const HIGHEST_PIANO_MIDI = 108;
export const PIANO_WHITE_KEY_COUNT = 52;

/** The planned rail uses 176 pixels cut from 144 pixel/metre strip. */
export const LED_RAIL_PIXEL_COUNT = 176;

export interface LedCalibration {
  firstLed: number;
  lastLed: number;
  reverse: boolean;
}

export const DEFAULT_LED_CALIBRATION: Readonly<LedCalibration> = {
  firstLed: 0,
  lastLed: LED_RAIL_PIXEL_COUNT - 1,
  reverse: false,
};

export const DEFAULT_LED_BRIGHTNESS = 80;
export const DEFAULT_LED_MAX_MILLIAMPS = 3500;

const blackPitchClasses = new Set([1, 3, 6, 8, 10]);

export function isBlackPianoKey(midi: number): boolean {
  return (
    Number.isInteger(midi) && blackPitchClasses.has(((midi % 12) + 12) % 12)
  );
}

/**
 * Returns a key-centre coordinate measured in white-key spacings from A0.
 * White keys have integer coordinates. Black keys sit halfway between their
 * adjacent white keys. A0 is 0 and C8 is 51.
 */
export function pianoKeyCenter(midi: number): number | undefined {
  if (
    !Number.isInteger(midi) ||
    midi < LOWEST_PIANO_MIDI ||
    midi > HIGHEST_PIANO_MIDI
  ) {
    return undefined;
  }

  let whiteKeysBefore = 0;
  for (let note = LOWEST_PIANO_MIDI; note < midi; note += 1) {
    if (!isBlackPianoKey(note)) whiteKeysBefore += 1;
  }

  return isBlackPianoKey(midi) ? whiteKeysBefore - 0.5 : whiteKeysBefore;
}

export function normalizeLedCalibration(
  calibration: Partial<LedCalibration> = DEFAULT_LED_CALIBRATION,
  ledCount = LED_RAIL_PIXEL_COUNT,
): LedCalibration {
  if (!Number.isInteger(ledCount) || ledCount < 2) {
    throw new RangeError("ledCount must be an integer of at least 2");
  }

  const requestedFirst = finiteInteger(calibration.firstLed, 0);
  const firstLed = clamp(requestedFirst, 0, ledCount - 2);
  const requestedLast = finiteInteger(calibration.lastLed, ledCount - 1);
  const lastLed = clamp(requestedLast, firstLed + 1, ledCount - 1);

  return {
    firstLed,
    lastLed,
    reverse: calibration.reverse ?? false,
  };
}

/**
 * Maps a piano MIDI note to the nearest calibrated LED. Notes outside A0-C8
 * return undefined. Calibration endpoints are inclusive and deterministic:
 * A0 maps to firstLed and C8 maps to lastLed, or the opposite when reversed.
 */
export function midiToLedIndex(
  midi: number,
  calibration: Partial<LedCalibration> = DEFAULT_LED_CALIBRATION,
  ledCount = LED_RAIL_PIXEL_COUNT,
): number | undefined {
  const center = pianoKeyCenter(midi);
  if (center === undefined) return undefined;

  const normalizedCalibration = normalizeLedCalibration(calibration, ledCount);
  const whiteKeyIntervals = PIANO_WHITE_KEY_COUNT - 1;
  let progress = center / whiteKeyIntervals;
  if (normalizedCalibration.reverse) progress = 1 - progress;

  const span = normalizedCalibration.lastLed - normalizedCalibration.firstLed;
  return clamp(
    Math.round(normalizedCalibration.firstLed + progress * span),
    normalizedCalibration.firstLed,
    normalizedCalibration.lastLed,
  );
}

export function buildMidiToLedMap(
  calibration: Partial<LedCalibration> = DEFAULT_LED_CALIBRATION,
  ledCount = LED_RAIL_PIXEL_COUNT,
): ReadonlyMap<number, number> {
  const result = new Map<number, number>();
  for (let midi = LOWEST_PIANO_MIDI; midi <= HIGHEST_PIANO_MIDI; midi += 1) {
    const pixel = midiToLedIndex(midi, calibration, ledCount);
    if (pixel !== undefined) result.set(midi, pixel);
  }
  return result;
}

function finiteInteger(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value)
    ? Math.trunc(value)
    : fallback;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
