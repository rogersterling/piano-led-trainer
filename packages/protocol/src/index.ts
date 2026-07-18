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

export type DeviceMessage = HelloMessage | LedFrameMessage | ClearMessage | ConfigMessage | CalibrationMessage;
