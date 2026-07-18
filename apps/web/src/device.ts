import type { DeviceMessage, LedFrameMessage } from "@piano-led/protocol";

export type DeviceState = "disconnected" | "connecting" | "connected" | "error";

export class LedDeviceClient {
  private socket?: WebSocket;
  private state: DeviceState = "disconnected";
  private listeners = new Set<(state: DeviceState) => void>();

  subscribe(listener: (state: DeviceState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  connect(endpoint: string): void {
    this.socket?.close();
    this.setState("connecting");

    try {
      const socket = new WebSocket(endpoint);
      this.socket = socket;
      socket.addEventListener("open", () => {
        this.setState("connected");
        this.send({ type: "hello", protocolVersion: 1, clientName: "piano-led-web" });
      });
      socket.addEventListener("close", () => this.setState("disconnected"));
      socket.addEventListener("error", () => this.setState("error"));
    } catch {
      this.setState("error");
    }
  }

  send(message: DeviceMessage): void {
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

  private setState(state: DeviceState): void {
    this.state = state;
    this.listeners.forEach((listener) => listener(state));
  }
}
