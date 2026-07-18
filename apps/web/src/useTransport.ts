import { useCallback, useEffect, useRef, useState } from "react";
import type { TimelineEvent } from "@piano-led/protocol";

export type PracticeMode = "follow" | "wait";

type State = {
  playing: boolean;
  elapsedMs: number;
  eventIndex: number;
};

export function useTransport(events: TimelineEvent[], mode: PracticeMode, playedNotes: ReadonlySet<number>) {
  const [state, setState] = useState<State>({ playing: false, elapsedMs: 0, eventIndex: 0 });
  const startedAt = useRef(0);
  const raf = useRef<number | undefined>(undefined);

  const stop = useCallback(() => {
    if (raf.current !== undefined) cancelAnimationFrame(raf.current);
    raf.current = undefined;
    setState({ playing: false, elapsedMs: 0, eventIndex: 0 });
  }, []);

  const play = useCallback(() => {
    if (events.length === 0) return;
    startedAt.current = performance.now() - state.elapsedMs;
    setState((current) => ({ ...current, playing: true }));
  }, [events.length, state.elapsedMs]);

  useEffect(() => {
    if (!state.playing || mode !== "follow") return;

    const tick = (now: number) => {
      const elapsedMs = now - startedAt.current;
      const index = events.findIndex((event) => event.startMs <= elapsedMs && event.endMs > elapsedMs);
      const finished = elapsedMs >= (events.at(-1)?.endMs ?? 0);
      if (finished) {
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
  }, [events, mode, state.playing, stop]);

  useEffect(() => {
    if (!state.playing || mode !== "wait") return;
    const event = events[state.eventIndex];
    if (!event) return;
    const required = new Set(event.notes.map((note) => note.midi));
    const matched = required.size > 0 && [...required].every((note) => playedNotes.has(note));
    if (!matched) return;

    const next = state.eventIndex + 1;
    if (next >= events.length) stop();
    else setState({ playing: true, elapsedMs: events[next].startMs, eventIndex: next });
  }, [events, mode, playedNotes, state.eventIndex, state.playing, stop]);

  const currentEvent = events[state.eventIndex];
  return { ...state, currentEvent, play, stop };
}
