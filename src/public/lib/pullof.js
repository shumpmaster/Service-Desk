// Which pull request a step belongs to, by its own record alone (S-035, J1): the one place that says so. Pure.
const list = (v) => (Array.isArray(v) ? v : []);
const PULL = /\/pull\/(\d+)$/;
const COMMIT = /\/commit\/([0-9a-f]{40})$/;
const only = (xs) => { const v = new Set(xs.filter(Boolean)); return v.size === 1 ? [...v][0] : null; };
const linked = (e) => only(list(e.links).map((l) => (PULL.exec(l) || [])[1]));

// what is looked up in a list, worked out once for each list: { merges: commit -> its pull request, pulls: number -> its event }
const known = new WeakMap();
function lookup(events) {
  let v = known.get(events);
  if (!v) {
    known.set(events, v = { merges: new Map(), pulls: new Map() });
    for (const e of events) {
      const m = e.kind === 'merge' ? COMMIT.exec(e.source) : e.kind === 'pull request' ? PULL.exec(e.source) : null;
      if (m && e.kind === 'pull request') v.pulls.set(m[1], e);
      else if (m && linked(e)) v.merges.set(m[1], linked(e));
    }
  }
  return v;
}

/**
 * The number of the pull request an event belongs to, or null: it is that pull request; it is a review filed under its
 * number; its record links to that one alone; or its record links to the commit `events` hold as that one's merge. A
 * session's start or handover belongs to none, and nothing is worked out from a title, a time or a neighbour.
 */
export function pullOf(e, events) {
  if (e.kind === 'session start' || e.kind === 'handover') return null;
  if (e.kind === 'pull request') return (PULL.exec(e.source) || [])[1] || null;
  const filed = /\/review\/reviews\/(\d+)\//.exec(e.id);
  if (filed) return filed[1];
  const { merges } = lookup(events);
  return linked(e) || only([e.source, ...list(e.links)].map((l) => merges.get((COMMIT.exec(l) || [])[1])));
}
/** A pull request's own event among `events`, by its number, or undefined. */
export const pullEvent = (pull, events) => lookup(events).pulls.get(pull);
