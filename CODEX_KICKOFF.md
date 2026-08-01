# Next product milestone

Implement **manual song synchronization** without adding a backend.

## User outcome

A user can load a local audio file, enter a chord progression, tap a button at each chord change while the song plays, adjust markers on a timeline, and then practice the generated arrangement synchronized to the audio.

## Requirements

- Keep all processing local in the browser.
- Add an audio transport with play, pause, seek, speed, and loop-region controls.
- Add a marker-capture mode that advances through the parsed chord slots on each tap.
- Show markers on a simple timeline and allow drag adjustment.
- Persist the draft project to IndexedDB or local storage.
- Keep chord generation in `packages/music-engine`.
- Add tests for converting marker times into timeline events.
- Do not attempt automatic chord or audio transcription.
- Update `docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.
- Run `npm run check`.
