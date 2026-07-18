import { useEffect, useMemo, useRef, useState } from "react";
import { generateArrangement, type ArrangementPreset } from "@piano-led/music-engine";
import type { Hand, TimelineEvent } from "@piano-led/protocol";
import { LedDeviceClient, type DeviceState } from "./device";
import { parseMidiFile } from "./midi-file";
import { PianoKeyboard } from "./PianoKeyboard";
import { useTransport, type PracticeMode } from "./useTransport";
import { WebMidiInput } from "./web-midi";

const device = new LedDeviceClient();
const midiInput = new WebMidiInput();

export function App() {
  const [chart, setChart] = useState("| C | G/B | Am7 | F |\n| C | G | F | G |");
  const [bpm, setBpm] = useState(92);
  const [preset, setPreset] = useState<ArrangementPreset>("smooth");
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [mode, setMode] = useState<PracticeMode>("follow");
  const [played, setPlayed] = useState<ReadonlySet<number>>(new Set());
  const [midiNames, setMidiNames] = useState<string[]>([]);
  const [deviceState, setDeviceState] = useState<DeviceState>("disconnected");
  const [endpoint, setEndpoint] = useState("ws://piano-led.local:81");
  const [error, setError] = useState("");
  const [loadedFile, setLoadedFile] = useState("");
  const lastFrame = useRef("");

  const transport = useTransport(events, mode, played);
  const expected = useMemo(() => {
    const map = new Map<number, Hand>();
    for (const note of transport.currentEvent?.notes ?? []) map.set(note.midi, note.hand ?? "right");
    return map;
  }, [transport.currentEvent]);

  useEffect(() => device.subscribe(setDeviceState), []);
  useEffect(() => midiInput.subscribe(setPlayed), []);

  useEffect(() => {
    const notes = transport.currentEvent?.notes ?? [];
    const signature = notes.map((note) => note.midi).sort((a, b) => a - b).join(",");
    if (signature === lastFrame.current) return;
    lastFrame.current = signature;
    if (notes.length === 0) {
      device.clear();
      return;
    }
    device.frame({
      clear: true,
      notes: notes.map((note) => ({
        midi: note.midi,
        r: note.hand === "left" ? 151 : 244,
        g: note.hand === "left" ? 102 : 156,
        b: note.hand === "left" ? 255 : 55,
      })),
    });
  }, [transport.currentEvent]);

  function generate(): void {
    setError("");
    try {
      setEvents(generateArrangement(chart, { bpm, beatsPerBar: 4, preset }));
      setLoadedFile("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate arrangement.");
    }
  }

  async function connectMidi(): Promise<void> {
    setError("");
    try {
      setMidiNames(await midiInput.connect());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not connect MIDI.");
    }
  }

  async function loadMidi(file?: File): Promise<void> {
    if (!file) return;
    setError("");
    try {
      setEvents(await parseMidiFile(file));
      setLoadedFile(file.name);
      transport.stop();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not read MIDI file.");
    }
  }

  const current = transport.currentEvent;
  const duration = events.at(-1)?.endMs ?? 0;
  const progress = duration > 0 ? Math.min(100, (transport.elapsedMs / duration) * 100) : 0;

  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Chord-to-piano guidance</p>
          <h1>Piano LED Trainer</h1>
          <p className="lede">Generate a playable arrangement, light the keys, and verify what you play.</p>
        </div>
        <div className="status-stack">
          <Status label={`LED device: ${deviceState}`} active={deviceState === "connected"} />
          <Status label={midiNames.length ? `MIDI: ${midiNames.join(", ")}` : "MIDI not connected"} active={midiNames.length > 0} />
        </div>
      </header>

      <section className="panel device-row">
        <input value={endpoint} onChange={(event) => setEndpoint(event.target.value)} aria-label="ESP32 WebSocket endpoint" />
        <button onClick={() => device.connect(endpoint)}>Connect ESP32</button>
        <button onClick={connectMidi}>Connect piano MIDI</button>
        <label className="brightness">Brightness <input type="range" min="1" max="180" defaultValue="80" onChange={(event) => device.setBrightness(Number(event.target.value))} /></label>
      </section>

      <section className="grid">
        <article className="panel composer">
          <p className="eyebrow">Arrangement</p>
          <h2>Chord chart</h2>
          <textarea value={chart} onChange={(event) => setChart(event.target.value)} rows={6} />
          <p className="help">Use bars such as <code>| C | G/B | Am7 F |</code>. Multiple chords in a bar divide the bar evenly.</p>
          <div className="controls">
            <label>Tempo <input type="number" min="30" max="240" value={bpm} onChange={(event) => setBpm(Number(event.target.value))} /></label>
            <label>Voicing
              <select value={preset} onChange={(event) => setPreset(event.target.value as ArrangementPreset)}>
                <option value="beginner">Beginner</option>
                <option value="smooth">Smooth voice leading</option>
                <option value="pop">Pop octave + triad</option>
              </select>
            </label>
          </div>
          <button className="primary" onClick={generate}>Generate arrangement</button>
        </article>

        <article className="panel import-card">
          <p className="eyebrow">Exact notes</p>
          <h2>MIDI file</h2>
          <p>Use MIDI when you want the complete melody, rhythm, and hand parts rather than generated chord voicings.</p>
          <label className="drop-zone">
            <input type="file" accept=".mid,.midi,audio/midi" onChange={(event) => void loadMidi(event.target.files?.[0])} />
            <span>{loadedFile || "Choose a .mid or .midi file"}</span>
          </label>
          <div className="mode-picker">
            <button className={mode === "follow" ? "selected" : ""} onClick={() => setMode("follow")}>Follow time</button>
            <button className={mode === "wait" ? "selected" : ""} onClick={() => setMode("wait")}>Wait for correct notes</button>
          </div>
        </article>
      </section>

      <section className="panel transport">
        <div>
          <p className="eyebrow">Now playing</p>
          <h2>{current?.label ?? "Ready"}</h2>
          <p>{current?.notes.map((note) => note.label ?? note.midi).join(" · ") || "Generate a progression or load MIDI."}</p>
        </div>
        <div className="transport-actions">
          <button className="primary" onClick={transport.play} disabled={events.length === 0}>Play</button>
          <button onClick={transport.stop}>Stop</button>
        </div>
        <div className="progress"><span style={{ width: `${progress}%` }} /></div>
      </section>

      <section className="keyboard-panel">
        <PianoKeyboard expected={expected} played={played} />
      </section>

      {error && <p className="error" role="alert">{error}</p>}
      <footer>V1 uses browser Web MIDI. Direct ESP32-S3 USB-host MIDI is the standalone-device milestone.</footer>
    </main>
  );
}

function Status({ label, active }: { label: string; active: boolean }) {
  return <div className="status"><span data-active={active} />{label}</div>;
}
