import { useEffect, useMemo, useRef, useState } from "react";
import {
  evaluatePracticeNotes,
  generateArrangement,
  type ArrangementPreset,
} from "@piano-led/music-engine";
import type { Hand, TimelineEvent } from "@piano-led/protocol";
import { LedDeviceClient } from "./device";
import { DemoPiano } from "./demo-piano";
import { LedRail } from "./LedRail";
import { parseMidiArrayBuffer, parseMidiFile } from "./midi-file";
import { PianoKeyboard } from "./PianoKeyboard";
import { completeStillCrazyTimeline } from "./still-crazy-lesson";
import { useTransport, type PracticeMode } from "./useTransport";
import { WebMidiInput } from "./web-midi";

const DEFAULT_CHART = [
  // Intro
  "| Amaj7 | Emaj7 | Baug | Am7 | Cmaj7 | D7 | G | G7 |",
  // Verses one and two, including their turnarounds
  "| C | Adim | G | F#m7 | Bsus4 B7 | Em7 D#m7 | Dm7 | G9 |",
  "| Csus4 C | C#dim7 | G | D13 D7 | Em | C#dim7 | G/D | D13 D7 |",
  "| Cm | Cm | Cmaj13 D7 | G | C | G | G | G7 |",
  "| C | Adim | G | F#m7 | Bsus4 B7 | Em7 D#m7 | Dm7 | G9 |",
  "| Csus4 C | C#dim7 | G | D13 D7 | Em | C#dim7 | G/D | D13 D7 |",
  "| G9 | G9 | G9 | G9 | G9 | G9 | G9 | G9 |",
  // Bridge and chromatic interlude
  "| Amaj7 | Amaj7 | Emaj7 | Em | C#sus4 C#7 | C#m7 | F#maj7 | F#maj7 |",
  "| Em7 | B C | B C | G G7 | C | B | C | B |",
  "| C | B | C | B | C | B | Am7 | Am7 |",
  "| G | G7 | C | B | C | B | C | B |",
  // Saxophone section represented as playable harmony
  "| Amaj7 | Asus4 | Amaj7 | Asus4 | Amaj7 | D | Amaj7 | D |",
  "| Am7 | Am7 | Amaj7 | D | Amaj7 | D | Am7 | Am7 |",
  // Final verse modulates from G to A
  "| G6 | G7 | C | F7 | G | F#dim7 | B7 | E D/E |",
  "| A | A7/C# | D | D#dim7 | A | E E#dim7 | F#m | D#dim7 |",
  "| A | A | D | D | A/E E7 | A | A D | A |",
].join("\n");
const DEFAULT_BPM = 112;
const DEFAULT_BEATS_PER_BAR = 3;
const DEFAULT_PRESET: ArrangementPreset = "beginner";
const SETTINGS_KEY = "piano-led-trainer.settings.v3";
const STILL_CRAZY_SPOTIFY_EMBED =
  "https://open.spotify.com/embed/track/3gIBSlXYIN1mru35l4LWPB?utm_source=generator&theme=0";
const STILL_CRAZY_SHEET_MUSIC =
  "https://www.musicnotes.com/sheetmusic/paul-simon/still-crazy-after-all-these-years/MN0107318";
const STILL_CRAZY_LOCAL_MIDI =
  "/local-lessons/still-crazy/still-crazy.mid";
const STILL_CRAZY_LOCAL_AUDIO =
  "/local-lessons/still-crazy/still-crazy.mp3";

type SavedSettings = {
  chart: string;
  bpm: number;
  preset: ArrangementPreset;
  mode: PracticeMode;
  playbackRate: number;
  loop: boolean;
};

const device = new LedDeviceClient();
const midiInput = new WebMidiInput();

function loadSettings(): SavedSettings {
  const fallback: SavedSettings = {
    chart: DEFAULT_CHART,
    bpm: DEFAULT_BPM,
    preset: DEFAULT_PRESET,
    mode: "follow",
    playbackRate: 1,
    loop: false,
  };
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ?? "null",
    ) as Partial<SavedSettings> | null;
    if (!saved) return fallback;
    return {
      chart: typeof saved.chart === "string" ? saved.chart : fallback.chart,
      bpm: typeof saved.bpm === "number" ? saved.bpm : fallback.bpm,
      preset:
        saved.preset === "beginner" ||
        saved.preset === "pop" ||
        saved.preset === "smooth"
          ? saved.preset
          : fallback.preset,
      mode: saved.mode === "wait" ? "wait" : "follow",
      playbackRate:
        typeof saved.playbackRate === "number" ? saved.playbackRate : 1,
      loop: saved.loop === true,
    };
  } catch {
    return fallback;
  }
}

function buildArrangement(settings: SavedSettings): TimelineEvent[] {
  try {
    return generateArrangement(settings.chart, {
      bpm: settings.bpm,
      beatsPerBar: DEFAULT_BEATS_PER_BAR,
      preset: settings.preset,
    });
  } catch {
    return generateArrangement(DEFAULT_CHART, {
      bpm: DEFAULT_BPM,
      beatsPerBar: DEFAULT_BEATS_PER_BAR,
      preset: DEFAULT_PRESET,
    });
  }
}

export function App() {
  const [initialSettings] = useState(loadSettings);
  const [chart, setChart] = useState(initialSettings.chart);
  const [bpm, setBpm] = useState(initialSettings.bpm);
  const [preset, setPreset] = useState<ArrangementPreset>(
    initialSettings.preset,
  );
  const [events, setEvents] = useState<TimelineEvent[]>(() =>
    buildArrangement(initialSettings),
  );
  const [mode, setMode] = useState<PracticeMode>(initialSettings.mode);
  const [playbackRate, setPlaybackRate] = useState(
    initialSettings.playbackRate,
  );
  const [loop, setLoop] = useState(initialSettings.loop);
  const [midiPlayed, setMidiPlayed] = useState<ReadonlySet<number>>(new Set());
  const [screenPlayed, setScreenPlayed] = useState<ReadonlySet<number>>(
    new Set(),
  );
  const [midiNames, setMidiNames] = useState<string[]>([]);
  const [deviceSnapshot, setDeviceSnapshot] = useState(() =>
    device.getSnapshot(),
  );
  const [endpoint, setEndpoint] = useState("ws://piano-led.local:81");
  const [error, setError] = useState("");
  const [loadedFile, setLoadedFile] = useState("");
  const [latchKeys, setLatchKeys] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [exactLessonLoaded, setExactLessonLoaded] = useState(false);
  const [encore, setEncore] = useState(false);
  const demoPiano = useMemo(() => new DemoPiano(), []);
  const exactLessonAudio = useMemo(() => {
    const audio = new Audio(STILL_CRAZY_LOCAL_AUDIO);
    audio.preload = "auto";
    return audio;
  }, []);
  const encoreTaps = useRef(0);
  const lastFrame = useRef("");

  const played = useMemo(
    () => new Set([...midiPlayed, ...screenPlayed]),
    [midiPlayed, screenPlayed],
  );
  const transport = useTransport(events, mode, played, { playbackRate, loop });
  const expected = useMemo(() => {
    const map = new Map<number, Hand>();
    for (const note of transport.currentEvent?.notes ?? [])
      map.set(note.midi, note.hand ?? "right");
    return map;
  }, [transport.currentEvent]);

  const noteState = useMemo(
    () => evaluatePracticeNotes(transport.currentEvent?.notes ?? [], played),
    [played, transport.currentEvent],
  );

  useEffect(() => {
    const unsubscribe = device.subscribeSnapshot(setDeviceSnapshot);
    device.connectSimulator();
    return () => {
      unsubscribe();
      device.disconnect();
    };
  }, []);
  useEffect(() => midiInput.subscribe(setMidiPlayed), []);

  useEffect(
    () => () => {
      demoPiano.dispose();
      exactLessonAudio.pause();
    },
    [demoPiano, exactLessonAudio],
  );

  useEffect(() => {
    let cancelled = false;
    void fetch(STILL_CRAZY_LOCAL_MIDI)
      .then(async (response) => {
        if (!response.ok || cancelled) return;
        const exactEvents = completeStillCrazyTimeline(
          parseMidiArrayBuffer(await response.arrayBuffer(), [
            { trackIndex: 2, hand: "right" },
            { trackIndex: 4, hand: "left" },
          ]),
        );
        if (cancelled || exactEvents.length === 0) return;
        transport.stop();
        setEvents(exactEvents);
        setLoadedFile("Exact 1975 Rhodes transcription");
        setExactLessonLoaded(true);
      })
      .catch(() => {
        // The open-source app keeps its generated guide when this private,
        // locally purchased lesson is not installed.
      });
    return () => {
      cancelled = true;
    };
  }, [transport.stop]);

  useEffect(() => {
    exactLessonAudio.playbackRate = playbackRate;
  }, [exactLessonAudio, playbackRate]);

  useEffect(() => {
    if (exactLessonLoaded && !transport.playing) exactLessonAudio.pause();
  }, [exactLessonAudio, exactLessonLoaded, transport.playing]);

  useEffect(() => {
    if (
      !soundEnabled ||
      exactLessonLoaded ||
      !transport.playing ||
      mode !== "follow" ||
      !transport.currentEvent
    ) {
      demoPiano.stop();
      return;
    }

    const event = transport.currentEvent;
    demoPiano.playChord(
      event.notes,
      (event.endMs - event.startMs) / playbackRate,
    );
  }, [
    demoPiano,
    exactLessonLoaded,
    mode,
    playbackRate,
    soundEnabled,
    transport.currentEvent,
    transport.playing,
  ]);

  useEffect(() => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ chart, bpm, preset, mode, playbackRate, loop }),
    );
  }, [bpm, chart, loop, mode, playbackRate, preset]);

  useEffect(() => {
    const targets = transport.currentEvent?.notes ?? [];
    const notes = targets.map((note) => {
      const correct = played.has(note.midi);
      return {
        midi: note.midi,
        r: correct ? 105 : note.hand === "left" ? 62 : 255,
        g: correct ? 224 : note.hand === "left" ? 199 : 178,
        b: correct ? 154 : note.hand === "left" ? 255 : 51,
      };
    });
    for (const midi of played) {
      if (!expected.has(midi)) notes.push({ midi, r: 255, g: 94, b: 85 });
    }
    notes.sort((a, b) => a.midi - b.midi);
    const signature = JSON.stringify(notes);
    if (signature === lastFrame.current) return;
    lastFrame.current = signature;
    if (notes.length === 0) {
      device.clear();
      return;
    }
    device.frame({
      clear: true,
      notes,
    });
  }, [expected, played, transport.currentEvent]);

  function generate(): void {
    setError("");
    try {
      setEvents(
        generateArrangement(chart, {
          bpm,
          beatsPerBar: DEFAULT_BEATS_PER_BAR,
          preset,
        }),
      );
      setLoadedFile("");
      setScreenPlayed(new Set());
      transport.stop();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not generate arrangement.",
      );
    }
  }

  async function connectMidi(): Promise<void> {
    setError("");
    try {
      setMidiNames(await midiInput.connect());
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not connect MIDI.",
      );
    }
  }

  async function loadMidi(file?: File): Promise<void> {
    if (!file) return;
    setError("");
    try {
      setEvents(await parseMidiFile(file));
      setLoadedFile(file.name);
      setScreenPlayed(new Set());
      transport.stop();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Could not read MIDI file.",
      );
    }
  }

  function noteOn(midi: number): void {
    setScreenPlayed((current) => {
      const next = new Set(current);
      if (latchKeys && next.has(midi)) next.delete(midi);
      else next.add(midi);
      return next;
    });
  }

  function noteOff(midi: number): void {
    if (latchKeys) return;
    setScreenPlayed((current) => {
      const next = new Set(current);
      next.delete(midi);
      return next;
    });
  }

  function tapEncore(): void {
    encoreTaps.current += 1;
    if (encoreTaps.current < 4) return;
    encoreTaps.current = 0;
    setEncore((enabled) => !enabled);
  }

  async function playDemo(): Promise<void> {
    if (soundEnabled && exactLessonLoaded) {
      exactLessonAudio.currentTime = transport.elapsedMs / 1000;
      exactLessonAudio.playbackRate = playbackRate;
      await exactLessonAudio.play();
    } else if (soundEnabled) await demoPiano.unlock();
    transport.play();
  }

  function pauseDemo(): void {
    demoPiano.stop();
    exactLessonAudio.pause();
    transport.pause();
  }

  function clearPlayedNotes(): void {
    setScreenPlayed(new Set());
    midiInput.reset();
  }

  async function restartDemo(): Promise<void> {
    clearPlayedNotes();
    if (soundEnabled && exactLessonLoaded) {
      exactLessonAudio.currentTime = 0;
      exactLessonAudio.playbackRate = playbackRate;
      await exactLessonAudio.play();
    } else if (soundEnabled) await demoPiano.unlock();
    transport.restart();
  }

  function resetDemo(): void {
    clearPlayedNotes();
    demoPiano.stop();
    exactLessonAudio.pause();
    exactLessonAudio.currentTime = 0;
    transport.stop();
  }

  function toggleSound(): void {
    if (soundEnabled) {
      demoPiano.stop();
      exactLessonAudio.pause();
      setSoundEnabled(false);
      return;
    }
    if (exactLessonLoaded) {
      setSoundEnabled(true);
      if (transport.playing) {
        exactLessonAudio.currentTime = transport.elapsedMs / 1000;
        exactLessonAudio.playbackRate = playbackRate;
        void exactLessonAudio.play();
      }
    } else void demoPiano.unlock().then(() => setSoundEnabled(true));
  }

  const current = transport.currentEvent;
  const currentNoteNames = current
    ? [...new Set(current.notes.map((note) => midiNoteName(note.midi)))].join(
        "  ·  ",
      )
    : "";
  const duration = events.at(-1)?.endMs ?? 0;
  const progress =
    duration > 0 ? Math.min(100, (transport.elapsedMs / duration) * 100) : 0;
  const eventNumber = events.length
    ? Math.min(transport.eventIndex + 1, events.length)
    : 0;

  return (
    <main className="shell">
      <header className="masthead">
        <div className="brand-lockup">
          <button
            className="brand-mark"
            onClick={tapEncore}
            title="Four beats earn an encore"
            aria-label="Tap four beats for an encore"
          >
            <span>88</span>
            <small>KEYS</small>
          </button>
          <div>
            <p className="eyebrow">Your piano lesson</p>
            <h1>
              Learn it <em>one step at a time.</em>
            </h1>
          </div>
        </div>
        <div className="connection-board" aria-label="Connection status">
          <Status label="Practice screen" detail="ready" active />
          <Status
            label="Your piano"
            detail={midiNames.length ? midiNames.join(", ") : "optional"}
            active={midiNames.length > 0}
          />
          <Status
            label="Light bar"
            detail={
              deviceSnapshot.transport === "simulator"
                ? "preview ready"
                : deviceSnapshot.connection
            }
            active={deviceSnapshot.connection === "connected"}
          />
        </div>
      </header>

      <section className="song-lesson" aria-labelledby="song-title">
        <div className="song-lesson-copy">
          <p className="eyebrow">Step 1 · Listen</p>
          <h2 id="song-title">Still Crazy After All These Years</h2>
          <p className="song-artist">Paul Simon · 1975</p>
          <p className="song-intro">
            Start by listening once without trying to play. Press the play
            button in the official recording. Then use the keyboard preview
            below to understand how the future lights will guide your hands.
          </p>
          <div className="lesson-steps" aria-label="Lesson steps">
            <span className="lesson-step lesson-step--active">
              <b>1</b> Listen to the song
            </span>
            <span className="lesson-step">
              <b>2</b> Watch the song chords
            </span>
            <span className="lesson-step">
              <b>3</b> Play each colored chord
            </span>
          </div>
        </div>
        <div className="official-player">
          <p>
            <span className="status-light" data-active="true" />
            Official recording
          </p>
          <iframe
            title="Still Crazy After All These Years by Paul Simon"
            src={STILL_CRAZY_SPOTIFY_EMBED}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="eager"
          />
          <div className="song-links">
            <a
              href="https://open.spotify.com/track/3gIBSlXYIN1mru35l4LWPB"
              target="_blank"
              rel="noreferrer"
            >
              Open in Spotify
            </a>
            <a href={STILL_CRAZY_SHEET_MUSIC} target="_blank" rel="noreferrer">
              Licensed piano score
            </a>
          </div>
        </div>
      </section>

      <section className="workbench" aria-labelledby="simulator-title">
        <div className="workbench-head">
          <div>
            <p className="eyebrow simulator-kicker">
              <span /> Step 2 · Understand the lights
            </p>
            <h2 id="simulator-title">
              {exactLessonLoaded
                ? "Still Crazy: exact Rhodes performance"
                : "Still Crazy: beginner light guide"}
            </h2>
            <p>
              {exactLessonLoaded
                ? "The lights now follow Barry Beckett's note-for-note Fender Rhodes performance from the 1975 recording. Blue is the left hand, gold is the right hand, and the included audio render stays synchronized with the notes."
                : "The colored keys are the notes to play. Blue is your left hand, gold is your right hand, and green means you found the note. This is our full-song piano accompaniment in the song's 3/4 feel."}
            </p>
          </div>
          <div className="transport-actions">
            <button
              className="button button--signal"
              onClick={
                transport.playing ? pauseDemo : () => void playDemo()
              }
              disabled={events.length === 0}
            >
              {transport.playing
                ? "Pause demo"
                : transport.elapsedMs > 0
                  ? "Resume demo"
                  : "Play Still Crazy guide"}
            </button>
            <button
              className="button"
              onClick={() => void restartDemo()}
              disabled={events.length === 0}
            >
              Restart
            </button>
            <button className="button" onClick={resetDemo}>
              Reset
            </button>
            <button
              className="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? "Sound on" : "Sound off"}
            </button>
          </div>
        </div>

        <div className="now-strip">
          <div className="event-readout">
            <span className="readout-label">
              {exactLessonLoaded ? "Current Rhodes notes" : "Current song chord"}
            </span>
            <strong>{current?.label ?? "Ready"}</strong>
            <span>
              {currentNoteNames || "Choose a progression below"}
            </span>
          </div>
          <div className="event-count">
            <b>{String(eventNumber).padStart(2, "0")}</b>
            <span>/ {String(events.length).padStart(2, "0")}</span>
          </div>
          <div className="practice-score" aria-label="Current note feedback">
            <span className="score score--correct">
              <b>{noteState.correct.length}</b> correct
            </span>
            <span className="score score--missing">
              <b>{noteState.missing.length}</b> to play
            </span>
            <span className="score score--extra">
              <b>{noteState.extra.length}</b> extra
            </span>
          </div>
        </div>

        <LedRail
          pixels={deviceSnapshot.pixels}
          expected={expected}
          played={played}
          encore={encore}
        />
        <div
          className="progress-track"
          aria-label={`${Math.round(progress)}% complete`}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="rail-scale" aria-hidden="true">
          <span>LOW A</span>
          <span>THE FUTURE LIGHT BAR</span>
          <span>HIGH C</span>
        </div>

        <div className="keyboard-scroll">
          <PianoKeyboard
            expected={expected}
            played={played}
            onNoteOn={noteOn}
            onNoteOff={noteOff}
          />
        </div>

        <div className="legend" aria-label="Simulator legend">
          <span>
            <i className="legend-dot legend-dot--left" />
            Left-hand target
          </span>
          <span>
            <i className="legend-dot legend-dot--right" />
            Right-hand target
          </span>
          <span>
            <i className="legend-dot legend-dot--correct" />
            Correctly played
          </span>
          <span>
            <i className="legend-dot legend-dot--extra" />
            Extra note
          </span>
          <div className="simulator-input-controls">
            <button
              className={latchKeys ? "mini-control selected" : "mini-control"}
              onClick={() => setLatchKeys((current) => !current)}
            >
              {latchKeys ? "Tap-to-latch on" : "Hold keys"}
            </button>
            <button
              className="mini-control"
              onClick={() => setScreenPlayed(new Set())}
              disabled={screenPlayed.size === 0}
            >
              Clear played keys
            </button>
          </div>
          <span className="interaction-hint">
            Click, tap, or use a connected MIDI piano
          </span>
        </div>
        {encore && (
          <div className="encore-note" role="status">
            Encore lights unlocked. Four more beats on the 88 badge turns them
            off.
          </div>
        )}
      </section>

      <details className="lesson-tools">
        <summary>
          <span>
            <b>Build or import another lesson</b>
            <small>Chord charts, MIDI files, speed, and practice modes</small>
          </span>
          <span>Advanced tools</span>
        </summary>
        <section className="tool-grid">
          <article className="module module--arrangement">
            <div className="module-number">01</div>
            <div className="module-heading">
              <p className="eyebrow">Build the part</p>
              <h2>Chord arrangement</h2>
            </div>
            <textarea
              value={chart}
              onChange={(event) => setChart(event.target.value)}
              rows={5}
              aria-label="Chord chart"
            />
            <p className="help">
              This lesson is a full-song 3/4 chord guide. Edit bars such as{" "}
              <code>| Gmaj7 | F#m7 B7 | Em7 |</code>, then regenerate the notes.
            </p>
            <div className="control-row">
              <label>
                Tempo
                <input
                  type="number"
                  min="30"
                  max="240"
                  value={bpm}
                  onChange={(event) => setBpm(Number(event.target.value))}
                />
              </label>
              <label>
                Voicing
                <select
                  value={preset}
                  onChange={(event) =>
                    setPreset(event.target.value as ArrangementPreset)
                  }
                >
                  <option value="beginner">Beginner</option>
                  <option value="smooth">Smooth voice leading</option>
                  <option value="pop">Pop octave + triad</option>
                </select>
              </label>
              <button
                className="button button--signal generate-button"
                onClick={generate}
              >
                Generate
              </button>
            </div>
          </article>

          <article className="module module--practice">
            <div className="module-number">02</div>
            <div className="module-heading">
              <p className="eyebrow">Choose the lesson</p>
              <h2>Practice controls</h2>
            </div>
            <label className="file-drop">
              <input
                type="file"
                accept=".mid,.midi,audio/midi"
                onChange={(event) => void loadMidi(event.target.files?.[0])}
              />
              <span className="file-icon">MID</span>
              <span>
                <b>{loadedFile || "Drop in a MIDI file"}</b>
                <small>Exact melody, rhythm, and hand parts</small>
              </span>
            </label>
            <div className="mode-picker" aria-label="Practice mode">
              <button
                className={mode === "follow" ? "selected" : ""}
                onClick={() => setMode("follow")}
              >
                <b>Follow time</b>
                <small>Rail advances at the song tempo</small>
              </button>
              <button
                className={mode === "wait" ? "selected" : ""}
                onClick={() => setMode("wait")}
              >
                <b>Wait mode</b>
                <small>Correct notes unlock the next event</small>
              </button>
            </div>
            <div className="practice-options">
              <label>
                Speed
                <select
                  value={playbackRate}
                  onChange={(event) =>
                    setPlaybackRate(Number(event.target.value))
                  }
                >
                  <option value="0.5">50%</option>
                  <option value="0.75">75%</option>
                  <option value="1">100%</option>
                  <option value="1.25">125%</option>
                  <option value="1.5">150%</option>
                </select>
              </label>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={loop}
                  onChange={(event) => setLoop(event.target.checked)}
                />
                Loop lesson
              </label>
              <span>
                {Math.round(noteState.accuracy * 100)}% current accuracy
              </span>
            </div>
            <button className="button connect-midi" onClick={connectMidi}>
              {midiNames.length
                ? "Reconnect piano MIDI"
                : "Connect a MIDI piano"}
            </button>
          </article>
        </section>
      </details>

      <details className="hardware-drawer">
        <summary>
          <span>
            <b>Physical rail controls</b>
            <small>Optional while the LED rail is being built</small>
          </span>
          <span className="drawer-status">
            {deviceSnapshot.transport} / {deviceSnapshot.connection}
          </span>
        </summary>
        <div className="hardware-controls">
          <label>
            ESP32 WebSocket endpoint
            <input
              value={endpoint}
              onChange={(event) => setEndpoint(event.target.value)}
            />
          </label>
          <button className="button" onClick={() => device.connect(endpoint)}>
            Connect ESP32
          </button>
          <button className="button" onClick={() => device.connectSimulator()}>
            Use simulator
          </button>
          <label>
            Brightness · {deviceSnapshot.brightness}
            <input
              type="range"
              min="1"
              max="180"
              value={deviceSnapshot.brightness}
              onChange={(event) =>
                device.setBrightness(Number(event.target.value))
              }
            />
          </label>
          <label>
            First pixel
            <input
              type="number"
              min="0"
              max="174"
              value={deviceSnapshot.calibration.firstLed}
              onChange={(event) =>
                device.setCalibration({
                  ...deviceSnapshot.calibration,
                  firstLed: Number(event.target.value),
                })
              }
            />
          </label>
          <label>
            Last pixel
            <input
              type="number"
              min="1"
              max="175"
              value={deviceSnapshot.calibration.lastLed}
              onChange={(event) =>
                device.setCalibration({
                  ...deviceSnapshot.calibration,
                  lastLed: Number(event.target.value),
                })
              }
            />
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={deviceSnapshot.calibration.reverse}
              onChange={(event) =>
                device.setCalibration({
                  ...deviceSnapshot.calibration,
                  reverse: event.target.checked,
                })
              }
            />
            Reverse direction
          </label>
        </div>
      </details>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <footer>
        <span>Browser-first piano training</span>
        <span>A0–C8 / 88 keys / 176 pixels</span>
        <span>Physical rail optional</span>
      </footer>
    </main>
  );
}

function midiNoteName(midi: number): string {
  const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  return `${names[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

function Status({
  label,
  detail,
  active,
}: {
  label: string;
  detail: string;
  active: boolean;
}) {
  return (
    <div className="status">
      <span className="status-light" data-active={active} />
      <span>
        <b>{label}</b>
        <small>{detail}</small>
      </span>
    </div>
  );
}
