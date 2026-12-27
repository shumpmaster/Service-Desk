// node run.mjs <sd|ml|po> <out> <set: even|recent> <part>/<parts> [days] : each point and each distance, one line of JSON each
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { openRepo, wholeAt, formOf, stepsOf, ms } from './lib.mjs';
import { cutRecords, packedSize, wholeSize, jobNames, phoneBuild, confirm, judge, CAP } from './rule.mjs';
const [, , key, out, set, partOf, forced] = process.argv;
const [part, parts] = partOf.split('/').map(Number);
const R = openRepo(key);
const STOP = `${dirname(out)}/STOP`;
const goOn = () => { if (existsSync(STOP)) { console.log('stopped: a wrong step was found'); process.exit(3); } };
const check = (wrong, where) => { if (wrong.length) { writeFileSync(STOP, `${JSON.stringify({ at: new Date().toISOString(), key, ...where, wrong })}\n`, { flag: 'a' }); console.log('STOP: a wrong step', key, JSON.stringify(where), wrong.length); process.exit(3); } };
const H = R.line.length - 1;
const tAt = (i) => R.lineT.get(R.line[i]);
const spread = (lo, hi, n = 30) => { const m = Math.min(n, hi - lo + 1); return [...new Set(Array.from({ length: m }, (_, i) => Math.round(lo + (hi - lo) * i / Math.max(1, m - 1))))]; };
export function pointsOf() {
  const start = tAt(0);
  const jobs = [];
  if (process.env.TRY) { for (const i of process.env.TRY.split(',').map(Number)) for (const k of [1, 5]) jobs.push([i, k]); return jobs; } // a try of the script on points already used, never part of the run
  if (set === 'fresh') { for (const i of JSON.parse(readFileSync(new URL('fresh3.json', import.meta.url))).points) for (const k of [1, 5]) jobs.push([i, k]); }
  else if (set === 'recent') { const lo = R.line.findIndex((_, i) => tAt(i) >= Date.parse('2026-12-01')); for (const k of [1, 5, 17]) for (const i of spread(lo, H - k)) jobs.push([i, k]); }
  else if (key === 'sd') { const lo = R.line.findIndex((_, i) => tAt(i) >= start + 15 * 864e5); for (const i of spread(lo, H - 50)) for (const k of [0, 1, 5, 17, 50]) jobs.push([i, k]); }
  else { const lo = R.line.findIndex((_, i) => tAt(i) >= start + 4 * 864e5); for (const k of [0, 1, 5, 17, 50]) for (const i of spread(lo, H - k)) jobs.push([i, k]); }
  return jobs;
}
const jobs = pointsOf();
const at = [...new Set(jobs.map((j) => j[0]))].sort((a, b) => a - b).filter((_, i) => i % parts === part);
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => { const o = JSON.parse(l); return `${o.i} ${o.k}`; }) : []);
const until = Date.now() + Number(process.env.SECONDS_MAX || 55) * 1000;
for (const i of at) {
  const ks = jobs.filter((j) => j[0] === i && !done.has(`${i} ${j[1]}`)).map((j) => j[1]);
  if (!ks.length) continue;
  if (Date.now() > until) { console.log('more'); process.exit(0); }
  const w0 = wholeAt(R, R.line[i]);
  const turns = []; const list = stepsOf(formOf(R, w0), w0.t, turns);
  // the steps that will read "Stalled" with time alone (ready-list.mjs `turns`)
  if (turns.length) { const later = stepsOf(formOf(R, w0), Math.max(...turns.map((t) => ms(t.after))) + 1000); for (const t of turns) { const e = list.get(t.id); t.set = Object.fromEntries(Object.entries(later.get(t.id)).filter(([k, v]) => k !== 'number' && JSON.stringify(e[k]) !== JSON.stringify(v))); } }
  // J1, AC2: fourteen days, fewer where they pass 1.5 MB, never under three
  const make = (d) => { const N = cutRecords(R, w0, d); const job = jobNames(R, w0, N, list); return { N, job, size: packedSize(N, [...job.names].map((x) => x.slice(R.repo.length + 1)).sort()) }; };
  let c = null; const sizes = {};
  const get = (d) => { const x = make(d); sizes[d] = x.size; return x; };
  if (forced) c = get(Number(forced));
  else { c = get(14); if (c.size > CAP) { let lo = 3; let hi = 13; let best = null; while (lo <= hi) { const m = (lo + hi) >> 1; const x = get(m); if (x.size <= CAP) { best = x; lo = m + 1; } else hi = m - 1; } c = best || get(3); } }
  const { N, job, size } = c;
  const whole = forced ? null : wholeSize(w0);
  for (const k of ks) {
    goOn();
    const w1 = k ? wholeAt(R, R.line[i + k]) : w0;
    const F = k ? stepsOf(formOf(R, w1), w1.t) : list;
    const P = phoneBuild(R, w0, w1, N);
    const res = {};
    { const C = confirm(R, { w0, w1, N, job, list, turns, P }); const J = judge({ w0, w1, N, list, P, C, F }); res.read = { wrong: J.wrong, two: J.two, here: J.here, all: C.all, reasons: C.reasons, grey: C.grey, nw: C.nw }; }
    { const C = confirm(R, { w0, w1, N, job, list, turns, P, bare: true }); const J = judge({ w0, w1, N, list, P, C, F }); const by = {}; for (const x of J.wrong) { const q = `${list.has(x.id) ? 'list' : 'newer'} ${x.id.slice(R.repo.length + 1).split('/')[0]}: ${x.why}`; by[q] = (by[q] || 0) + 1; } res.bare = { n: J.wrong.length, by }; }
    appendFileSync(out, `${JSON.stringify({ key, i, k, at: R.line[i].slice(0, 8), to: w1.commit.slice(0, 8), day: new Date(w0.t).toISOString().slice(0, 16), days: N.days, size, sizes, whole, newest: job.newest, named: job.names.size, off: job.off, extra: job.extra.size, asked: P.asked, said: Object.fromEntries(Object.entries(N.said).map(([a, b]) => [a, b.length])), records: P.diff.size, commits: P.newer.length, ...res })}\n`);
    const s = (r) => `${r.wrong.length} wrong, ${r.two.ok}/${r.two.n} (${(100 * r.two.ok / r.two.n).toFixed(0)}%)${r.all ? ' ALL GREY ' + r.all.slice(0, 60) : ''}`;
    console.log(i, k, new Date(w0.t).toISOString().slice(0, 10), `${N.days}d ${Math.round(size / 1000)}KB named ${job.names.size}/${job.newest}`, '| read:', s(res.read), '| no guard:', res.bare.n);
    check(res.read.wrong, { i, k });
  }
}
console.log('done');
