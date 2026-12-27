// S-038's throwaway trial: which keys each step's lookups had. Only keys are taken down here; what answers a key is told
// by filing.mjs, the one place that files a record under its keys. With `rec.on` false nothing is kept.
export const rec = { on: false, keys: new Map(), hosts: new Map(), cur: null, quiet: 0 };
/** Starts a reading: every step's notes empty. */
export function begin() { rec.on = true; rec.keys = new Map(); rec.hosts = new Map(); rec.cur = null; rec.quiet = 0; }
export function end() { rec.on = false; rec.cur = null; return { keys: rec.keys, hosts: rec.hosts }; }
/** A new place in the reader begins to look: what it asks from here on is noted on each step it makes. */
export function open() { if (rec.on) rec.cur = new Set(); }
export function ask(...keys) { if (rec.on && rec.cur && !rec.quiet) for (const k of keys) rec.cur.add(k); }
/** The step just made carries all its place has asked, and goes on taking what the place asks after it. */
export function stamp(id) { if (rec.on && rec.cur) { if (!rec.keys.has(id)) rec.keys.set(id, new Set()); const s = rec.keys.get(id); if (typeof s.live === 'undefined') s.live = []; if (!s.live.includes(rec.cur)) s.live.push(rec.cur); } }
/** A key asked for a step already made. */
export function add(id, ...keys) { if (!rec.on) return; if (!rec.keys.has(id)) rec.keys.set(id, new Set()); for (const k of keys) rec.keys.get(id).add(k); }
/** A step takes on the notes of another it read. */
export function takes(id, other) { if (!rec.on || !other || id === other) return; if (!rec.hosts.has(id)) rec.hosts.set(id, new Set()); rec.hosts.get(id).add(other); }
/** A step read before the one that reads it is made. */
export function reads(other) { if (rec.on && rec.cur && !rec.quiet && other) rec.cur.add(`>${other}`); }
export function hush(f) { rec.quiet += 1; try { return f(); } finally { rec.quiet -= 1; } }
