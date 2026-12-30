// S-025 AC5: a project's page's list built off the main thread. The page (timeline.js readPage) posts J1's read form
// ({ now, projects }) with a job id; this worker runs the event reader (lib/eventreader.js) over it and posts back
// { id, ok, events, sessions, levels, offMain }, or { id, ok: false } where the reader or the answer's copy fails (the page then
// builds the list itself). A job { newest } is one turn of a set's newest steps, answered with { id, ok, turn } (lib/newest.js newestTurn).
import { readTimeline } from './lib/eventreader.js';
import { newestTurn } from './lib/newest.js';

const sets = new Map(); // S-038: the ready-made sets whose newest steps are being confirmed here, by project

self.onmessage = (e) => {
  const { id, input } = e.data || {};
  try {
    if (input.newest) { self.postMessage({ id, ok: true, turn: newestTurn(sets, input.newest) }); return; }
    const levels = [];
    const offMain = [];
    const r = readTimeline(input, { levels, offMain });
    self.postMessage({ id, ok: true, events: r.events, sessions: r.sessions, levels, offMain });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};

// its code has come: from now on the page gives it less time for each job (S-027 AC4, timeline.js pageBuilder)
self.postMessage({ ready: true });
