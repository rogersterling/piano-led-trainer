import type { TrainingNote } from "@piano-led/protocol";

type ActiveVoice = {
  gain: GainNode;
  oscillator: OscillatorNode;
};

export class DemoPiano {
  private context?: AudioContext;
  private output?: GainNode;
  private wave?: PeriodicWave;
  private voices: ActiveVoice[] = [];

  async unlock(): Promise<void> {
    const context = this.getContext();
    if (context.state === "suspended") await context.resume();
  }

  playChord(notes: readonly TrainingNote[], durationMs: number): void {
    const context = this.getContext();
    if (context.state !== "running") return;

    this.stop(0.025);
    const now = context.currentTime + 0.012;
    const durationSeconds = Math.max(0.12, durationMs / 1000);
    const left = notes.filter((note) => note.hand === "left");
    const right = notes.filter((note) => note.hand !== "left");

    if (durationSeconds >= 1.15 && left.length > 0 && right.length > 0) {
      const beat = durationSeconds / 3;
      this.strike(left, now, beat * 0.9, 1, false);
      this.strike(right, now + beat * 0.92, beat * 0.78, 0.78, true);
      this.strike(right, now + beat * 1.92, beat * 0.78, 0.64, true);
      return;
    }

    this.strike(left, now, durationSeconds * 0.78, 0.94, false);
    this.strike(
      right,
      now + Math.min(0.055, durationSeconds * 0.08),
      durationSeconds * 0.72,
      0.75,
      true,
    );
  }

  stop(releaseSeconds = 0.04): void {
    if (!this.context || this.voices.length === 0) return;
    const now = this.context.currentTime;
    for (const voice of this.voices) {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0.0001, now, releaseSeconds / 4);
      try {
        voice.oscillator.stop(now + releaseSeconds);
      } catch {
        // The voice may already have reached its scheduled stop time.
      }
    }
    this.voices = [];
  }

  dispose(): void {
    this.stop();
    void this.context?.close();
    this.context = undefined;
    this.output = undefined;
    this.wave = undefined;
  }

  private strike(
    notes: readonly TrainingNote[],
    startsAt: number,
    durationSeconds: number,
    strength: number,
    roll: boolean,
  ): void {
    const context = this.context!;
    const wave = this.wave ?? createPianoWave(context);
    this.wave = wave;

    notes.forEach((note, index) => {
      const noteStartsAt = startsAt + (roll ? index * 0.014 : 0);
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const velocity = Math.max(0.35, note.velocity ?? 0.72);
      const peak = 0.048 * velocity * strength;
      const releaseAt = noteStartsAt + Math.max(0.07, durationSeconds - 0.045);

      oscillator.frequency.value = midiToFrequency(note.midi);
      oscillator.setPeriodicWave(wave);
      gain.gain.setValueAtTime(0.0001, noteStartsAt);
      gain.gain.exponentialRampToValueAtTime(peak, noteStartsAt + 0.007);
      gain.gain.exponentialRampToValueAtTime(
        peak * 0.38,
        noteStartsAt + Math.min(0.14, durationSeconds * 0.34),
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt);
      oscillator.connect(gain);
      gain.connect(this.output!);
      oscillator.start(noteStartsAt);
      oscillator.stop(noteStartsAt + durationSeconds);
      this.voices.push({ gain, oscillator });
    });
  }

  private getContext(): AudioContext {
    if (this.context) return this.context;

    const context = new AudioContext();
    const output = context.createGain();
    const compressor = context.createDynamicsCompressor();
    output.gain.value = 0.52;
    compressor.threshold.value = -18;
    compressor.knee.value = 12;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.18;
    output.connect(compressor);
    compressor.connect(context.destination);
    this.context = context;
    this.output = output;
    return context;
  }
}

function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

function createPianoWave(context: AudioContext): PeriodicWave {
  return context.createPeriodicWave(
    new Float32Array([0, 0, 0, 0, 0, 0]),
    new Float32Array([0, 1, 0.42, 0.17, 0.08, 0.035]),
    { disableNormalization: false },
  );
}
