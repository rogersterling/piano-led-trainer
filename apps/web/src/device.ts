import {
  DEFAULT_LED_BRIGHTNESS,
  DEFAULT_LED_CALIBRATION,
  DEFAULT_LED_MAX_MILLIAMPS,
  LED_RAIL_PIXEL_COUNT,
  midiToLedIndex,
  normalizeLedCalibration,
  type CalibrationMessage,
  type DeviceMessage,
  type LedCalibration,
  type LedFrameMessage,
} from "@piano-led/protocol";

export type DeviceState = "disconnected" | "connecting" | "connected" | "error";
export type DeviceTransport = "none" | "websocket" | "simulator";

export const DEFAULT_SIMULATOR_ENDPOINT = "sim://piano-led-rail";

export interface LedPixelState {
  readonly index: number;
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly midi?: number;
}

export interface LedDeviceSnapshot {
  readonly connection: DeviceState;
  readonly transport: DeviceTransport;
  readonly endpoint?: string;
  readonly brightness: number;
  readonly maxMilliamps: number;
  readonly calibration: Readonly<LedCalibration>;
  readonly lastFrame: Readonly<LedFrameMessage> | null;
  readonly lastMessage: Readonly<DeviceMessage> | null;
  /** All 176 pixels after applying the most recent frames and clear commands. */
  readonly pixels: readonly LedPixelState[];
}

interface MutablePixel {
  r: number;
  g: number;
  b: number;
  midi?: number;
}

export class LedDeviceClient {
  private socket?: WebSocket;
  private connectionVersion = 0;
  private state: DeviceState = "disconnected";
  private transport: DeviceTransport = "none";
  private endpoint?: string;
  private brightness = DEFAULT_LED_BRIGHTNESS;
  private maxMilliamps = DEFAULT_LED_MAX_MILLIAMPS;
  private calibration: LedCalibration = { ...DEFAULT_LED_CALIBRATION };
  private lastFrame: LedFrameMessage | null = null;
  private lastMessage: DeviceMessage | null = null;
  private pixels: MutablePixel[] = createBlankPixels();
  private listeners = new Set<(state: DeviceState) => void>();
  private snapshotListeners = new Set<(snapshot: LedDeviceSnapshot) => void>();

  /** Existing connection-state subscription retained for WebSocket callers. */
  subscribe(listener: (state: DeviceState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  /** Observe the exact frame, configuration, and rendered rail preview. */
  subscribeSnapshot(
    listener: (snapshot: LedDeviceSnapshot) => void,
  ): () => void {
    this.snapshotListeners.add(listener);
    listener(this.getSnapshot());
    return () => this.snapshotListeners.delete(listener);
  }

  getSnapshot(): LedDeviceSnapshot {
    return {
      connection: this.state,
      transport: this.transport,
      ...(this.endpoint ? { endpoint: this.endpoint } : {}),
      brightness: this.brightness,
      maxMilliamps: this.maxMilliamps,
      calibration: { ...this.calibration },
      lastFrame: this.lastFrame ? cloneFrame(this.lastFrame) : null,
      lastMessage: this.lastMessage ? structuredClone(this.lastMessage) : null,
      pixels: this.pixels.map((pixel, index) => ({ index, ...pixel })),
    };
  }

  connect(endpoint: string): void {
    const connectionVersion = ++this.connectionVersion;
    this.socket?.close();
    this.socket = undefined;
    this.endpoint = endpoint;
    this.transport = endpoint.startsWith("sim://") ? "simulator" : "websocket";
    this.setState("connecting");

    if (this.transport === "simulator") {
      this.setState("connected");
      this.send({
        type: "hello",
        protocolVersion: 1,
        clientName: "piano-led-web",
      });
      return;
    }

    try {
      const socket = new WebSocket(endpoint);
      this.socket = socket;
      socket.addEventListener("open", () => {
        if (
          connectionVersion !== this.connectionVersion ||
          socket !== this.socket
        )
          return;
        this.setState("connected");
        this.send({
          type: "hello",
          protocolVersion: 1,
          clientName: "piano-led-web",
        });
      });
      socket.addEventListener("close", () => {
        if (
          connectionVersion !== this.connectionVersion ||
          socket !== this.socket
        )
          return;
        this.socket = undefined;
        this.setState("disconnected");
      });
      socket.addEventListener("error", () => {
        if (
          connectionVersion !== this.connectionVersion ||
          socket !== this.socket
        )
          return;
        this.setState("error");
      });
    } catch {
      if (connectionVersion === this.connectionVersion) this.setState("error");
    }
  }

  connectSimulator(endpoint = DEFAULT_SIMULATOR_ENDPOINT): void {
    this.connect(
      endpoint.startsWith("sim://") ? endpoint : DEFAULT_SIMULATOR_ENDPOINT,
    );
  }

  disconnect(): void {
    this.connectionVersion += 1;
    this.socket?.close();
    this.socket = undefined;
    this.endpoint = undefined;
    this.transport = "none";
    this.setState("disconnected");
  }

  send(message: DeviceMessage): void {
    this.applyObservableMessage(message);

    if (this.transport === "simulator") return;
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }

  frame(message: Omit<LedFrameMessage, "type">): void {
    this.send({ type: "frame", ...message });
  }

  clear(): void {
    this.send({ type: "clear" });
  }

  setBrightness(brightness: number): void {
    this.send({ type: "config", brightness });
  }

  setMaxMilliamps(maxMilliamps: number): void {
    this.send({ type: "config", maxMilliamps });
  }

  setCalibration(calibration: Omit<CalibrationMessage, "type">): void {
    this.send({ type: "calibration", ...calibration });
  }

  private applyObservableMessage(message: DeviceMessage): void {
    this.lastMessage = structuredClone(message);

    switch (message.type) {
      case "frame":
        this.applyFrame(message);
        break;
      case "clear":
        this.pixels = createBlankPixels();
        this.lastFrame = null;
        break;
      case "config":
        if (
          message.brightness !== undefined &&
          Number.isFinite(message.brightness)
        ) {
          this.brightness = clamp(Math.trunc(message.brightness), 1, 180);
        }
        if (
          message.maxMilliamps !== undefined &&
          Number.isFinite(message.maxMilliamps)
        ) {
          this.maxMilliamps = clamp(
            Math.trunc(message.maxMilliamps),
            500,
            10_000,
          );
        }
        break;
      case "calibration":
        this.calibration = normalizeLedCalibration(message);
        if (this.lastFrame) {
          const frame = cloneFrame(this.lastFrame);
          this.pixels = createBlankPixels();
          this.applyFrame(frame);
        }
        break;
      case "hello":
        break;
    }

    this.emitSnapshot();
  }

  private applyFrame(message: LedFrameMessage): void {
    if (message.clear) this.pixels = createBlankPixels();

    for (const note of message.notes) {
      const index = midiToLedIndex(note.midi, this.calibration);
      if (index === undefined) continue;

      const color = {
        r: clampByte(note.r),
        g: clampByte(note.g),
        b: clampByte(note.b),
        midi: note.midi,
      };
      this.pixels[index] = color;

      // Match the firmware's subtle one-pixel trail on the increasing index side.
      if (index + 1 < LED_RAIL_PIXEL_COUNT) {
        const adjacent = this.pixels[index + 1];
        this.pixels[index + 1] = {
          r: clampByte(adjacent.r + scaleTrail(color.r)),
          g: clampByte(adjacent.g + scaleTrail(color.g)),
          b: clampByte(adjacent.b + scaleTrail(color.b)),
          midi: note.midi,
        };
      }
    }

    this.lastFrame = cloneFrame(message);
  }

  private setState(state: DeviceState): void {
    this.state = state;
    this.listeners.forEach((listener) => listener(state));
    this.emitSnapshot();
  }

  private emitSnapshot(): void {
    if (this.snapshotListeners.size === 0) return;
    const snapshot = this.getSnapshot();
    this.snapshotListeners.forEach((listener) => listener(snapshot));
  }
}

function createBlankPixels(): MutablePixel[] {
  return Array.from({ length: LED_RAIL_PIXEL_COUNT }, () => ({
    r: 0,
    g: 0,
    b: 0,
  }));
}

function cloneFrame(frame: LedFrameMessage): LedFrameMessage {
  return { ...frame, notes: frame.notes.map((note) => ({ ...note })) };
}

function scaleTrail(value: number): number {
  return Math.floor((value * 59) / 256);
}

function clampByte(value: number): number {
  return clamp(Math.trunc(Number.isFinite(value) ? value : 0), 0, 255);
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
