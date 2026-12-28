// The points of the four sets, as S-037's RULE-3 had them (its run.mjs `spread`), on main as it stood then: 1,160 pushes, the last 4ac894ea.
import { existsSync, readFileSync } from 'node:fs';
import { openRepo } from './lib.mjs';
const spread = (lo, hi, n = 30) => { const m = Math.min(n, hi - lo + 1); return [...new Set(Array.from({ length: m }, (_, i) => Math.round(lo + (hi - lo) * i / Math.max(1, m - 1))))]; };
export const LAST = 1159; // 4ac894ea
export function setsOf() {
  const R = openRepo('sd'); const t = (i) => R.lineT.get(R.line[i]); if (R.line[LAST].slice(0, 8) !== '4ac894ea') throw new Error('main is not the one the sets were made on');
  const lo = R.line.findIndex((_, i) => t(i) >= t(0) + 15 * 864e5); const dec = R.line.findIndex((_, i) => t(i) >= Date.parse('2026-12-01'));
  const jobs = []; const add = (set, i, k) => { if (i + k < R.line.length) jobs.push({ set, i, k }); };
  for (const i of spread(lo, LAST - 50)) for (const k of [1, 5, 17, 50]) add('old', i, k);
  for (const i of [242, 270, 303, 308, 337, 377, 399, 409, 427, 457, 483, 521, 552, 564, 585, 608, 639, 654, 693, 702, 734, 754, 781, 796, 827, 841, 862, 906, 920, 940]) for (const k of [1, 5, 17, 50]) add('rule-3', i, k);
  for (const k of [1, 5, 17]) for (const i of spread(dec, LAST - k)) add('december', i, k); // RULE-3: thirty for each distance, up to the last push
  const f = new URL('drawn.json', import.meta.url); if (existsSync(f)) for (const p of JSON.parse(readFileSync(f)).points) for (const k of [1, 5, 17, 50]) add('drawn', p.i, k);
  return jobs;
}
export function othersOf(key) { // S-037's points of the other two projects: reported, not bound
  const R = openRepo(key); const lo = R.line.findIndex((_, i) => R.lineT.get(R.line[i]) >= R.lineT.get(R.line[0]) + 4 * 864e5);
  return [1, 5].flatMap((k) => spread(lo, { ml: 130, po: 72 }[key] - k).map((i) => ({ set: key, i, k })));
}
if (process.argv[2] === 'show') { const by = {}; for (const j of setsOf()) (by[`${j.set} ${j.k}`] ??= []).push(j.i); for (const k of ['ml', 'po']) for (const j of othersOf(k)) (by[`${k} ${j.k}`] ??= []).push(j.i); for (const [k, v] of Object.entries(by)) console.log(k, v.length, v.join(',')); console.log('different points', new Set(setsOf().map((j) => j.i)).size, 'judgings', new Set(setsOf().map((j) => `${j.i} ${j.k}`)).size); }
