// S-031's library for s032-rerun.mjs, for the one file that measures the greyed map. Its page is two here. On the first,
// opened on a list with a head, the desk's own reads of main's commits are held back to the end, so it stays greyed
// through every part of the file, and the map measured there, open and folded, is the one drawn from that list, with what
// waits on the owner on it. No plan is drawn from a list, so the greyed plan at Ahead is measured on the second, by a
// check of S-031's own. Check author. Not a test file.
import * as theirs from '../S-031/s031-lib.mjs';

export * from '../S-031/s031-lib.mjs';
export async function world(...a) {
  const w = await theirs.world(...a); w.ready(); w.gh.hold((e) => e.repo === theirs.SD && /\/(commits\?|compare\/)|graphql/.test(e.url)); w.second = await theirs.world(...a); return w;
}
export async function phone(w, o) {
  const p = await theirs.phone(w, o); const q = await theirs.phone(w.second, o);
  return { get errors() { return [...p.errors, ...q.errors]; }, at: async (hash, x = {}) => {
    const listed = await p.at(hash, { ...x, wait: false }); await listed.greyed(30000); await listed.pace(1); await listed.rest(); const planned = await q.at(hash, x); let now = listed;
    const own = {
      ahead: () => { now = planned; return planned.ahead(); }, go: (h) => { now = listed; return listed.go(h); }, ready: async () => {},
      check: async (n) => {
        if (now === planned) return planned.check(n); const grey = async (when) => { if ((await listed.look()).grey !== true) throw new Error(`the setting: the page lost its grey ${when}, with main's commits held back`); };
        // S-031's `wait` makes two dots wait and a third Now's, for want of real ones. Of this list only two are clear of the buttons: one each.
        await listed.x(() => { const m = window.__b.map(); if (!m || m.querySelector('[data-n].now')) return; const l = [...m.querySelectorAll('[data-n].wait')]; if (l.length < 2) return; const g = l.at(-1); g.classList.remove('wait'); g.classList.add('now'); window.__now31 = g.dataset.n; });
        await grey('before a part was measured'); return async () => { await grey('while a part was measured'); await listed.pace(1); };
      },
      stripe: async (d) => { await planned.stripe(d); return listed.stripe(d); },
    };
    return new Proxy({}, { get: (_, k) => { if (k in own) return own[k]; const v = now[k]; return typeof v === 'function' ? v.bind(now) : v; } });
  } };
}
