export type MidiNoteListener = (activeNotes: ReadonlySet<number>) => void;

export class WebMidiInput {
  private access?: MIDIAccess;
  private active = new Set<number>();
  private listeners = new Set<MidiNoteListener>();

  static supported(): boolean {
    return typeof navigator !== "undefined" && "requestMIDIAccess" in navigator;
  }

  subscribe(listener: MidiNoteListener): () => void {
    this.listeners.add(listener);
    listener(this.active);
    return () => this.listeners.delete(listener);
  }

  async connect(): Promise<string[]> {
    if (!WebMidiInput.supported()) throw new Error("Web MIDI is not available in this browser.");
    this.access = await navigator.requestMIDIAccess({ sysex: false });
    const names: string[] = [];

    for (const input of this.access.inputs.values()) {
      names.push(input.name ?? "MIDI input");
      input.onmidimessage = (event) => this.handle(event);
    }

    this.access.onstatechange = () => void this.connect();
    return names;
  }

  reset(): void {
    this.active.clear();
    this.publish();
  }

  private handle(event: MIDIMessageEvent): void {
    const data = event.data;
    if (!data) return;
    const status = data[0] ?? 0;
    const note = data[1] ?? 0;
    const velocity = data[2] ?? 0;
    const command = status & 0xf0;
    if (command === 0x90 && velocity > 0) this.active.add(note);
    if (command === 0x80 || (command === 0x90 && velocity === 0)) this.active.delete(note);
    this.publish();
  }

  private publish(): void {
    this.listeners.forEach((listener) => listener(new Set(this.active)));
  }
}
