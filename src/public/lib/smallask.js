// When the desk asks for a project's small file of checks and deploys, and what it keeps of it (S-036 AC5, J4). The form of
// the file is smallfile.js's, the drawing tl-checks.js's. No DOM; the network only by `ask`, the device only by the stores.

import { READY_VERSION, READY_HEADERS as H, sha256Of } from './ready.js';
import { judgeSmall } from './smallfile.js';

const MIN = 60_000;
export const SMALL_GAP_MS = 10 * MIN; // never more often than this for a project
export const SMALL_HOUR_MS = 60 * MIN; // while its page is shown
export const SMALL_MOVED_MS = 10 * MIN; // after main moved, when its checks have ended
export const SMALL_TIMEOUT_MS = 30_000; // a request not answered in full by then is given up, as the desk's others are (scheduler.js CALL_TIMEOUT_MS)
export const SMALL_A_DAY = 150; // on this device, over all its projects
const DAY = 24 * 60 * MIN;
export const SMALL_ASKS_KEY = 'desk-small-asks-v1'; // when each was asked for: [[name, ms], …], a day of them
const entryOf = (name) => `${name}#checks-v1`;

/**
 * The page's reader of the small file: ask({ repo, run }) answers { same }, { value } or { failed }. Its bytes are held
 * against the fingerprint GitHub recorded, then its names and form against what was asked and the answer's own. One that
 * hangs is ended after `timeoutMs`, and failed.
 */
export function createSmallReader({ fetch, timeoutMs = SMALL_TIMEOUT_MS }) {
  return async (asked) => {
    const ctl = new AbortController();
    let timer = null;
    const late = new Promise((resolve) => { timer = setTimeout(() => { ctl.abort(); resolve({ failed: true }); }, timeoutMs); });
    try { return await Promise.race([read(asked, ctl.signal), late]); } finally { clearTimeout(timer); }
  };
  async function read({ repo, run = null }, signal) {
    try {
      const q = new URLSearchParams({ project: repo, version: String(READY_VERSION), part: 'checks', ...(run ? { run } : {}) });
      const res = await fetch(`/api/ready?${q}`, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal });
      if (res.status === 204) return { same: true };
      if (res.status !== 200) return { failed: true };
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (await sha256Of(bytes) !== res.headers.get(H.sha256)) return { failed: true };
      const v = JSON.parse(await new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).text());
      const j = judgeSmall(v, { project: repo, version: READY_VERSION, run: res.headers.get(H.run) });
      return j.ok ? { value: j.value } : { failed: true };
    } catch {
      return { failed: true };
    }
  }
}

/** Whether `a` is a later file than `b`: by its own time, then its run. */
const later = (a, b) => !b || Date.parse(a.made_at) > Date.parse(b.made_at) || (a.made_at === b.made_at && Number(a.run) > Number(b.run));

/**
 * The small files of the desk's projects. `o`: { ask, clock, store (small, for when each was asked for), pageStore (for
 * the files), projects ([{ name, repo }]), ready(name) (its page is shown, and what waits on the owner is in), online(),
 * stopped(repo) (true: the stop record names it; false: it is read and doesn't; null: not known), changed() }.
 */
export function createSmallFiles(o) {
  const { clock } = o;
  const by = new Map(o.projects.map((p) => [p.name, { ...p, value: null, first: null, stopped: false, busy: false, failed: false, due: false, moved: null, head: null, loaded: false, wait: null }]));
  let timer = null;
  const asks = () => { const now = clock.now(); const l = o.store ? o.store.getJSON(SMALL_ASKS_KEY, []) : []; return (Array.isArray(l) ? l : []).filter((x) => Array.isArray(x) && x[1] <= now && x[1] > now - DAY); };
  const lastOf = (name, l = asks()) => l.reduce((t, x) => (x[0] === name && x[1] > (t ?? -Infinity) ? x[1] : t), null);
  const save = (s) => { try { const r = o.pageStore && o.pageStore.save(entryOf(s.name), { value: s.value, first: s.first, stopped: s.stopped }); if (r && r.catch) r.catch(() => {}); } catch { /* it is held for this opening */ } };
  const load = (s) => (s.wait ||= (async () => {
    let v = null;
    try { v = o.pageStore && await o.pageStore.load(entryOf(s.name)); } catch { /* none kept */ }
    if (v && typeof v === 'object') {
      if (!s.value && judgeSmall(v.value, { project: s.repo, version: READY_VERSION }).ok) s.value = v.value;
      if (typeof v.first === 'string') s.first = v.first;
      s.stopped = v.stopped === true;
    }
    s.loaded = true;
    if (s.value) o.changed();
  })());

  /** The stop record as read so far: a project it names loses its file, and asks for none till it is taken off. */
  function obey(s) {
    const is = o.stopped(s.repo);
    if (is === null || is === s.stopped) return;
    s.stopped = is;
    if (is) s.value = null;
    save(s);
    o.changed();
  }
  function turn() {
    if (timer != null) clock.clearTimeout(timer);
    timer = null;
    const now = clock.now();
    let next = Infinity;
    for (const s of by.values()) {
      if (!s.loaded) { load(s).then(turn); continue; }
      obey(s);
      if (s.stopped || s.busy || !o.ready(s.name) || !o.online()) continue;
      const l = asks();
      const last = lastOf(s.name, l);
      const free = last === null ? now : last + SMALL_GAP_MS;
      if (s.due && free > now) s.due = false; // asked for lately: the hour, or the next coming back, asks again
      const at = Math.max(free, s.due ? now : Math.min(last === null ? now : last + SMALL_HOUR_MS, s.moved === null ? Infinity : s.moved + SMALL_MOVED_MS),
        l.length >= SMALL_A_DAY ? l[l.length - SMALL_A_DAY][1] + DAY + 1 : now);
      if (at <= now) get(s); else next = Math.min(next, at);
    }
    if (next < Infinity) timer = clock.setTimeout(turn, Math.max(1, next - now));
  }
  async function get(s) {
    const now = clock.now();
    Object.assign(s, { busy: true, due: false });
    if (s.moved !== null && s.moved + SMALL_MOVED_MS <= now) s.moved = null;
    if (o.store) o.store.setJSON(SMALL_ASKS_KEY, [...asks(), [s.name, now]]);
    const r = await o.ask({ repo: s.repo, run: s.value ? s.value.run : null });
    s.busy = false;
    s.failed = Boolean(r.failed);
    if (r.value && !s.stopped && later(r.value, s.value)) {
      s.value = r.value;
      s.first ||= r.value.made_at;
      save(s);
    }
    if (!r.same) o.changed();
    turn();
  }
  return {
    turn,
    /** Its page is shown, or the owner came back to it. */
    shown(name) { const s = by.get(name); if (s) { s.due = true; turn(); } },
    /** Main's head as just read. */
    head(name, sha) { const s = by.get(name); if (!s || !sha) return; if (s.head && s.head !== sha) s.moved = clock.now(); s.head = sha; },
    /** Whether one is held: the stop record is read for it as for a ready-made list. */
    holds: () => [...by.values()].some((s) => s.value || s.stopped),
    /** { value, first (the time of the first one received), state: 'held', 'cant' (asked for, and none held) or 'waiting' }; null for a project that has none. */
    of(name) {
      const s = by.get(name);
      return s ? { value: s.value, first: s.first, state: s.value ? 'held' : s.stopped || s.failed || (!s.busy && s.loaded && lastOf(name) !== null) ? 'cant' : 'waiting' } : null;
    },
  };
}
