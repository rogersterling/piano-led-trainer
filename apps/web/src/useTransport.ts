import { useCallback, useEffect, useRef, useState } from "react";
import type { TimelineEvent } from "@piano-led/protocol";

export type PracticeMode = "follow" | "wait";

type TransportOptions = {
  playbackRate?: number;
  loop?: boolean;
};

type State = {
  playing: boolean;
  elapsedMs: number;
  eventIndex: number;
};

export function guidanceEventIndexAtElapsedMs(
  events: readonly TimelineEvent[],
  elapsedMs: number,
): number {
  if (events.length === 0) return -1;
  const nextEvent = events.findIndex((event) => event.endMs > elapsedMs);
  return nextEvent >= 0 ? nextEvent : events.length - 1;
}

export function useTransport(
  events: TimelineEvent[],
  mode: PracticeMode,
  playedNotes: ReadonlySet<number>,
  options: TransportOptions = {},
) {
  const [state, setState] = useState<State>({
    playing: false,
    elapsedMs: 0,
    eventIndex: 0,
  });
  const startedAt = useRef(0);
  const elapsedAtStart = useRef(0);
  const raf = useRef<number | undefined>(undefined);
  const playbackRate = Math.min(2, Math.max(0.25, options.playbackRate ?? 1));
  const loop = options.loop ?? false;

  const stop = useCallback(() => {
    if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    setState({ playing: false, elapsedMs: 0, eventIndex: 0 });
  }, []);

  const play = useCallback(() => {
    if (events.length === 0) return;
    setState((current) => ({ ...current, playing: true }));
  }, [events.length]);

  const pause = useCallback(() => {
    if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    setState((current) => ({ ...current, playing: false }));
  }, []);

  const restart = useCallback(() => {
    if (events.length === 0) return;
    startedAt.current = performance.now();
    setState({ playing: true, elapsedMs: 0, eventIndex: 0 });
  }, [events.length]);

  useEffect(() => {
    if (!state.playing || mode !== "follow") return;

    elapsedAtStart.current = state.elapsedMs;
    startedAt.current = performance.now();

    const tick = (now: number) => {
      const elapsedMs =
        elapsedAtStart.current + (now - startedAt.current) * playbackRate;
      const index = guidanceEventIndexAtElapsedMs(events, elapsedMs);
      const finished = elapsedMs >= (events.at(-1)?.endMs ?? 0);
      if (finished) {
        if (loop) {
          startedAt.current = now;
          elapsedAtStart.current = 0;
          setState({ playing: true, elapsedMs: 0, eventIndex: 0 });
          raf.current = requestAnimationFrame(tick);
          return;
        }
        stop();
        return;
      }
      setState({ playing: true, elapsedMs, eventIndex: index });
      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    };
  }, [events, loop, mode, playbackRate, state.playing, stop]);

  useEffect(() => {
    if (!state.playing || mode !== "wait") return;
    const event = events[state.eventIndex];
    if (!event) return;
    const required = new Set(event.notes.map((note) => note.midi));
    const matched =
      required.size > 0 && [...required].every((note) => playedNotes.has(note));
    if (!matched) return;

    const next = state.eventIndex + 1;
    if (next >= events.length) {
      if (loop) setState({ playing: true, elapsedMs: 0, eventIndex: 0 });
      else stop();
    } else
      setState({
        playing: true,
        elapsedMs: events[next].startMs,
        eventIndex: next,
      });
  }, [events, loop, mode, playedNotes, state.eventIndex, state.playing, stop]);

  const currentEvent = events[state.eventIndex];
  return { ...state, currentEvent, play, pause, restart, stop };
}
