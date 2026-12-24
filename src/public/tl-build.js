// S-025 AC5: a project's page's list built off the main thread. The page (timeline.js readPage) posts J1's read form
// ({ now, projects }) with a job id; this worker runs the event reader (lib/eventreader.js) over it and posts back
// { id, ok, events, sessions, levels, offMain }, or { id, ok: false } where the reader or the answer's copy fails (the page then
// builds the list itself).
import { readTimeline } from './lib/eventreader.js';

self.onmessage = (e) => {
  const { id, input } = e.data || {};
  try {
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
