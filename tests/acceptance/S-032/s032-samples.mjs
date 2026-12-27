// S-032's sample projects: S-027's sample Service-Desk with a long later history on it, so that its list passes 200 KB
// as sent, packed (S-037 AC1; 150 KB gzipped until then), and gets a head, and what waits on the owner lies far behind the newest 300 steps. Check author, from specs/S-032.md
// (frozen 2026-12-24), before any work exists. The same words come out every time. Not a test file.
import { append, card, commitTo, git, head, status, serviceDesk, smallProject, planDoc, spec, portfolio, HOUR, NOW, SD, ML, PO, PF } from '../S-027/s027-projects.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { forMaker, frozen, ofMain, put } from '../S-027/s027-pulls.mjs';
import { rowsOf } from './s032-file.mjs';
import { maker, pullsFor } from '../S-030/s030-samples.mjs';

export const LONE = 'P-050'; // its stop card waits, far from the others and far behind the newest 300
// Words that can't be packed small, the same each time.
export function words(seed) { let x = 2654435761 * (seed + 1) >>> 0; return (n) => { let s = ''; while (s.length < n) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; s += x.toString(36); } return s.slice(0, n); }; }
// The files of one step that waits on the owner: a stop card and the status file that waits on it.
export const waiting = (id, ms = 'M1') => ({ [`queue/${id}-stop-1.md`]: card(id, 'stop', 1, `Sample stop of ${id}: what happens next?`, ms), [`status/${id}.toml`]: status({ state: 'waiting-owner', stage: 4, gate: 'stop', card: 1 }) });
const memo = (t, ms) => `# ${t}\n\nMilestone: ${ms}\n\nA sample memo.\n`;
// A long history on a sample: `n` commits from `from` to `to`, every one its own step; every fifth files a memo, so a
// record under a milestone (`ms` in turn) with its commit rolled into nothing; every fiftieth a spec, whose commit is
// folded into its row. `wide`: characters of each title that don't pack.
export function lengthen(s, { n = 1400, wide = 170, from = NOW - 190 * HOUR, to = NOW - 6 * HOUR, ms = ['M1', 'M2', 'M3'], lone = 150, tag = 'long', id = LONE, specs = true } = {}) {
  const w = words(n + wide); const step = (to - from) / n; const c = [];
  for (let i = 0; i < n; i += 1) {
    const files = {}; const t = `${tag} step ${i + 1} ${w(wide)}`; const m = ms[i % ms.length];
    if (i === lone) Object.assign(files, waiting(id, 'M2'));
    else if (specs && i % 50 === 7) files[`specs/S-${200 + s.shas.length + i}.md`] = spec(`S-${200 + s.shas.length + i}`, `${tag} spec ${i + 1}`).replace('milestones: M1', `milestones: ${m}`);
    else if (i % 5 === 0) files[`research/Q-${1000 + i}-${tag}-memo.md`] = memo(`${tag} memo ${i + 1} ${w(60)}`, m);
    c.push({ at: from + i * step, who: ['builder', 'orchestrator', 'researcher'][i % 3], message: t, files, session: `${tag}-session-${i / 60 | 0}` });
  }
  s.shas.push(...append(s.dir, c)); return s;
}
export const longDesk = (o = {}) => { const s = lengthen(serviceDesk(o.sd), o); for (let i = 0; i < (o.more || 0); i += 1) spread(s, i); return s; };
// More that wait, each a stop card filed far from the others: the sample's history goes on after each.
const spread = (s, i) => lengthen(s, { n: 24, wide: 1500, from: NOW - 5 * HOUR + i * 12 * 60000, to: NOW - 5 * HOUR + (i + 1) * 12 * 60000, lone: 12, id: `P-0${60 + i}`, tag: `more${i}` });
// Many steps at one time, where the newest 300 end.
export const sameTimes = () => { const s = lengthen(serviceDesk(), { n: 1100, to: NOW - 60 * HOUR }); lengthen(s, { n: 60, from: NOW - 59 * HOUR, to: NOW - 59 * HOUR, lone: -1, tag: 'same' }); return lengthen(s, { n: 250, from: NOW - 50 * HOUR, lone: -1, tag: 'late' }); };
// A pull request of 2,000 commits, merged last of all.
export async function bigMerge(n = 2000) {
  const s = lengthen(serviceDesk(), { n: 1000 }); const gh = makeGitHub({ [SD]: s, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }, { now: () => NOW }); const w = words(5); const branch = 'work/large'; const [first] = s.shas.slice(-1); const c = Array.from({ length: n }, (_, i) => ({ branch, from: first, at: NOW - 5 * HOUR + i * 1000, message: `Part ${i + 1} ${w(8)}`, files: { [`src/part-${i % 50}.txt`]: `${i}
` } })); const shas = append(s.dir, c);
  const m = maker(s, gh); const h = (NOW - 4 * HOUR - m.at(0)) / HOUR; const p = m.pull({ number: 800, title: 'The large sample branch', branch, tip: shas.at(-1), from: h, to: h + 1, how: 'merged' }); m.done(); return { sample: { sample: s, pulls: pullsFor(gh, SD), gh }, merge: p.merge };
}
export { append, commitTo, git, head, smallProject, planDoc, SD };
// The real Service-Desk as it was at S-027's freeze, two days before this one's, with its pull requests, for the maker.
export function real(clones) {
  const s = frozen(clones, SD); const gh = makeGitHub({ [SD]: s, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }, { now: () => NOW }); put(gh, SD, ofMain(s.dir)); return { sample: s, pulls: forMaker(gh, SD, s.dir, s.head) };
}
// A list grown five times as long (AC2), and all else the head holds with it: the whole list laid end to end five times,
// each copy earlier than the last, its steps, milestones, sprints, plans and sessions under names of their own. Ten old
// steps far apart wait on the owner.
export function fiveTimes(list, waits = 10) {
  const o = structuredClone(list); const v = o.built.value; const t = (e) => Date.parse(e.occurred_at) || Date.parse(e.recorded_at); const all = v.events.map(t).filter(Boolean); const span = Math.max(...all) - Math.min(...all) + 6e4; const top = Math.max(...v.events.map((e) => Number(String(e.number).split('.')[0]) || 0));
  const old = (x, k) => (Date.parse(x) ? new Date(Date.parse(x) - k * span).toISOString().replace('.000Z', 'Z') : x); const num = (n, k) => { if (!/^\d/.test(n)) return n; const p = String(n).split('.'); if (p.length === 1) p[0] = String(Number(p[0]) + k * (top + 1)); else p[1] = String(Number(p[1]) + k * 100); return p.join('.'); }; const id = (x, k) => (x && k ? `${x}~${k}` : x);
  const mine = v.events; const code = (c, k) => (c && k ? `${c}y${k}` : c); v.events = []; const levels = v.levels; v.levels = []; const sessions = v.sessions; v.sessions = []; const plans = v.plans; v.plans = {};
  for (let k = 0; k < 5; k += 1) {
    for (const e of mine) v.events.push({ ...e, id: id(e.id, k), number: num(e.number, k), occurred_at: old(e.occurred_at, k), recorded_at: old(e.recorded_at, k), rolls_into: id(e.rolls_into, k), waits_on_owner: k ? false : e.waits_on_owner, milestones: Array.isArray(e.milestones) ? e.milestones.map((m) => code(m, k)) : e.milestones });
    for (const l of levels) if (!k || l.item !== 'phase') v.levels.push({ ...l, number: num(l.number, k), code: code(l.code, k) }); for (const s of sessions) v.sessions.push({ ...s, session: id(s.session, k), started_at: old(s.started_at, k), ended_at: old(s.ended_at, k) }); for (const [p, x] of Object.entries(plans)) v.plans[k ? p.replace(/(P-\d+)/, `$1${k}`) : p] = x;
  }
  const rows = rowsOf(v.events).rows.filter((e) => /^\d/.test(String(e.number))); /* a session waits on nobody */ for (let i = 1; i <= waits; i += 1) Object.assign(rows[Math.floor((rows.length / (waits + 1)) * i)], { waits_on_owner: true, state: 'waiting on you' }); return o;
}
