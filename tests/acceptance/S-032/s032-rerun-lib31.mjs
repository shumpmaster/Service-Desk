// S-031's library for s032-rerun.mjs, for the one file that measures the greyed map. Its page is two here. On the first,
// opened on a list with a head and kept greyed, the desk's own reads of main's commits are held back, so the map measured
// there, open and folded, is the one drawn from that list, with what waits on the owner on it. No plan is drawn from a list, so the greyed plan
// at Ahead is measured on the second, as S-031 has it. Check author. Not a test file.
import * as theirs from '../S-031/s031-lib.mjs';

export * from '../S-031/s031-lib.mjs';
export async function world(...a) {
  const w = await theirs.world(...a); w.ready(); w.free = w.gh.hold((e) => e.repo === theirs.SD && /\/(commits\?|compare\/)|graphql/.test(e.url)); w.second = await theirs.world(...a); return w;
}
export async function phone(w, o) {
  const p = await theirs.phone(w, o); const q = await theirs.phone(w.second, o);
  return { get errors() { return [...p.errors, ...q.errors]; }, at: async (hash, x = {}) => {
    const listed = await p.at(hash, { ...x, wait: false }); await listed.greyed(30000); await listed.pace(1); await listed.rest(); const planned = await q.at(hash, x); let now = listed;
    const own = {
      ahead: () => { now = planned; return planned.ahead(); }, go: (h) => { now = listed; return listed.go(h); }, ready: async () => {},
      check: async () => { if ((await listed.look()).grey !== true) throw new Error('the setting: the page lost its grey, with main\'s commits held back'); const free = await planned.check(); return async () => { if ((await listed.look()).grey !== true) throw new Error('the setting: the page lost its grey while it was measured'); await free(); w.free(); await listed.pace(20); await listed.listed(60000); }; },
      stripe: async (d) => { await planned.stripe(d); return listed.stripe(d); },
    };
    return new Proxy({}, { get: (_, k) => { if (k in own) return own[k]; const v = now[k]; return typeof v === 'function' ? v.bind(now) : v; } });
  } };
}
