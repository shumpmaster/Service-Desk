// Home's own asking for each project's ready-made list (S-036 AC7, J3): its first file only, for the strip and the calm line
// of a device whose pages nobody opened. When it is asked for and what is kept of it; the page's own asking is readyset.js's,
// which takes one asked for here, landed or on its way, so it is never asked for twice. No DOM.

import { checkReady } from './ready.js';

export const HOME_DAY_MS = 24 * 3600_000; // a list older than this is asked for once more, and never more often for a project
export const HOME_ASKS_KEY = 'desk-home-asks-v1'; // { project's name: when its list was asked for }
const entryOf = (name) => `${name}#home-v1`;

/**
 * `o`: { ask (readyset.js createReadyReader's), clock, store (small, for when each was asked for), pageStore (for the lists),
 * projects ([{ name, repo }]), visible(), online(), held(name) (the time of the list the device's own read of the page holds, null
 * where it holds none, undefined while that isn't known), usable(value), withdrawn(name, id), changed() }.
 */
export function createHomeLists(o) {
  const { clock } = o;
  const by = new Map(o.projects.map((p) => [p.name, { ...p, list: null, out: null, asked: null, loaded: null, done: false }]));
  let shown = false;
  const lastAsk = (s) => { const v = o.store ? o.store.getJSON(HOME_ASKS_KEY, null) : null; const t = v && typeof v === 'object' ? v[s.name] : null; return Math.max(...[t, s.asked].filter((x) => Number.isFinite(x) && x <= clock.now()), -Infinity); };
  const fresh = (at) => Number.isFinite(at) && clock.now() - at <= HOME_DAY_MS;
  const files = (f) => { try { const r = o.pageStore && f(o.pageStore); if (r && r.catch) r.catch(() => {}); } catch { /* it is held for this opening */ } };
  const load = (s) => (s.loaded ||= (async () => {
    try {
      const v = o.pageStore && await o.pageStore.load(entryOf(s.name));
      if (v && !s.list && v.set && o.usable(v.value)) s.list = { ...v.set, value: v.value };
    } catch { /* none kept */ }
    s.done = true;
    if (s.list) o.changed();
  })());
  const drop = (s) => { s.list = null; files((f) => f.remove && f.remove(entryOf(s.name))); };

  /** Whether a project's list is still to be asked for in this opening; null while what the device holds isn't known. */
  function due(s) {
    const held = o.held(s.name);
    if (!s.done || held === undefined) return null;
    return !fresh(Math.max(held ?? -Infinity, s.list ? Date.parse(s.list.at) : -Infinity)) && !(clock.now() - lastAsk(s) <= HOME_DAY_MS);
  }
  function turn() {
    for (const s of by.values()) {
      if (!s.done) { load(s).then(turn); continue; }
      const held = o.held(s.name);
      // the page's own read is as new: home draws from that
      if (s.list && Number.isFinite(held) && held >= Date.parse(s.list.at)) drop(s);
      if (shown && !s.out && o.visible() && o.online() && due(s)) get(s);
    }
  }
  async function get(s) {
    s.asked = clock.now();
    if (o.store) o.store.setJSON(HOME_ASKS_KEY, { ...Object(o.store.getJSON(HOME_ASKS_KEY, {})), [s.name]: s.asked });
    const out = (s.out = { head: null, page: null, answer: null });
    out.answer = o.ask({ repo: s.repo, part: 'list', signal: null, onBytes: () => { if (out.page) out.page.onBytes(); },
      onHead: (h) => { out.head = h; if (out.page && out.page.onHead) out.page.onHead(h); } }).catch(() => ({ failed: true }));
    const r = await out.answer;
    // the project was opened meanwhile: its page has the list, and draws and keeps it
    if (r.ok && !out.page) {
      const c = await checkReady(r.bytes, r.named).catch(() => ({}));
      if (c.shut) o.ask.plain();
      const id = { version: r.named.version, commit: r.named.commit, run: r.named.run, at: r.named.made_at, ...(r.named.cut ? { cut: true } : {}) };
      if (c.ok && o.usable(c.value) && !o.withdrawn(s.name, id)) {
        s.list = { ...id, value: c.value };
        files((f) => f.save(entryOf(s.name), { set: id, value: c.value }));
      }
    }
    s.out = null;
    o.changed();
  }
  return {
    turn,
    /** Home is on the screen, and what waits on the owner is in; or not. */
    show(is) { shown = is; if (is) turn(); },
    /** Whether one is held: the stop record is read for it as for a page's. */
    holds: () => [...by.values()].some((s) => s.list),
    /** The stop record as just read: a list whose set it withdraws goes. */
    obey() { for (const s of by.values()) if (s.list && o.withdrawn(s.name, s.list)) { drop(s); o.changed(); } },
    /** A project's: { list (as a page's first part: { version, commit, run, at, value }) or null, checking: whether one is on its way or still to be asked for }. */
    of(name) {
      const s = by.get(name);
      return s ? { list: s.list, checking: Boolean(s.out) || (!s.list && due(s) !== false) } : null;
    },
    /** The list held here, for a page just opened that holds none. */
    async kept(name) { const s = by.get(name); if (!s) return null; await load(s); return s.list; },
    /** The answer on its way, for that page's own asking `q`: null where none is, or it isn't the one asked for. */
    join(name, q) {
      const s = by.get(name);
      if (!s || !s.out || s.out.page || q.part !== 'list' || q.commit || q.have || (q.refused && q.refused.length)) return null;
      s.out.page = q;
      if (s.out.head && q.onHead) q.onHead(s.out.head);
      return s.out.answer;
    },
  };
}
