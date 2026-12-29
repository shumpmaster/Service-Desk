// S-036 AC5's checks and deploys: they come in a small file of their own and are never steps, so the reader and its door hand
// none. What can go wrong is their place: the row each is folded into. MADE UP here, as old ones aren't on record: a failed
// check of main and a deploy for each commit of main in the days here, and one line for each pull request of those days, every
// fifth about an earlier commit. Placed by the desk's own code (tl-checks.js placeChecks) on the phone's rows and on the whole
// reading's; a line counts once the step it ran on and the row that holds it are confirmed.
import { placeChecks } from './first/src/lib/tl-checks.js';
import { SHA_KEPT } from './first/src/lib/smallfile.js';
import { timeOf, ms } from './lib.mjs';
const shaOf = (id) => id.slice(id.lastIndexOf('/') + 1); const cut = (s) => s.slice(0, SHA_KEPT);
const rowsOf = (steps) => {
  const root = (e) => { let x = e; for (let i = 0; x.rolls_into && steps.has(x.rolls_into) && i < 50; i += 1) x = steps.get(x.rolls_into); return x; };
  const by = new Map(); for (const e of steps.values()) if (!e.rolls_into || !steps.has(e.rolls_into)) by.set(e.id, { event: e, rolled: [] });
  for (const e of steps.values()) { const r = root(e); if (r !== e && by.has(r.id)) by.get(r.id).rolled.push(e); }
  return [...by.values()];
};
export function checksPlaced({ R, w0, w1, N, list, F, P, C }) {
  const main = []; const deploys = []; let run = 1; const at = Math.floor(w1.t / 1000);
  for (const [id, e] of F) if ((e.kind === 'commit' || e.kind === 'merge') && e.state === 'done' && timeOf(e) >= N.cut) { main.push({ commit: cut(shaOf(id)), run: run += 1, flow: 'governance', word: run % 3 ? 'failed' : 'unsaid', ended: at - run }); if (e.kind === 'merge') deploys.push({ commit: cut(shaOf(id)), run: run += 1, env: 'preview', word: 'passed', at: at - run, ended: at - run }); }
  const open0 = new Set(w0.pulls.filter((p) => p.state === 'OPEN').map((p) => p.number)); const pulls = [];
  for (const p of w1.pulls) { const e = F.get(`${R.repo}/pull request/${p.number}`); const h = e && /\/commit\/([0-9a-f]{40})$/.exec((e.links || [])[0] || ''); if (!h || !(timeOf(e) >= N.cut || ms(p.mergedAt) >= N.cut)) continue; pulls.push([p.number, cut(p.number % 5 ? h[1] : w1.commit), p.number % 7 ? 'passed' : 'failed', null, null, open0.has(p.number) ? 1 : 0]); }
  const value = { made_at: new Date(w0.t).toISOString(), pulls, main, deploys };
  const V = new Map(list); for (const [id, e] of P.steps) if (C.ok.has(id) || !V.has(id)) V.set(id, e);
  const put = (steps, ps) => { const tips = new Map(ps.filter((p) => p.state === 'OPEN').map((p) => [p.number, p.headSha])); const { by } = placeChecks(value, { project: R.repo, rows: rowsOf(steps), tipOf: (n) => tips.get(n) || null }); const m = new Map(); for (const [host, ls] of by) for (const l of ls) m.set(l.id, { host, l }); return m; };
  const now = new Map(w0.pulls.map((p) => [p.number, p])); for (const p of P.changedPulls) now.set(p.number, p); // the open list as the phone has it: what it held and what GitHub says changed
  const mine = put(V, [...now.values()]); const whole = put(F, w1.pulls); const bySha = new Map(); for (const id of F.keys()) if (/\/(merge|commit)\/[0-9a-f]{40}$/.test(id)) bySha.set(cut(shaOf(id)), id);
  const stepOf = new Map([...main.map((x) => [`${R.repo}/check/${x.run}`, bySha.get(x.commit)]), ...deploys.map((x) => [`${R.repo}/deploy/${x.run}`, bySha.get(x.commit)]), ...pulls.map(([n]) => [`${R.repo}/pull request/${n}`, `${R.repo}/pull request/${n}`])]);
  let n = 0; const wrong = [];
  for (const [line, step] of stepOf) { if (!C.ok.has(step)) continue; n += 1; if (JSON.stringify(mine.get(line)) !== JSON.stringify(whole.get(line))) wrong.push({ id: step, why: `the place of ${line.slice(R.repo.length + 1)}` }); }
  return { n, wrong };
}
