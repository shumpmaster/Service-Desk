// S-038, first step 5: the four sets of 30 points of Service-Desk's history, each 1 and 5 pushes ahead, on the finished code
// (specs/S-038.md, "The bounds"). The set is made and cut by the job's own code, and a phone of the page's own lib/newest.js has
// it with GitHub's answers of the later moment (history.mjs). Judges nothing itself: `sum` holds the saved rows against the bounds.
//
//   node tests/desk/S-038/points.mjs run --clones <folder> --drawn <the trial's drawn.json> --out <folder> --part <n>/<of>
//   the same with --only <point> tries one, and with --without notes the phone ignores its notes: it must then stop at a wrong step
//   node tests/desk/S-038/points.mjs show --clones <folder> --drawn <the same>: each set's points
//   node tests/desk/S-038/points.mjs sum --drawn <the same> --clones <folder> --out <folder>
//
// Where the job would send all the records in one file, as they are small enough, the set is cut at 14 days all the same (`whole`).
// `--clones` as cases.mjs has it: full clones, their branches under refs/remotes/origin, with each one's pull requests beside them.
// Any number of parts may run side by side. All end at the first wrong step. A run taken up again keeps the points it has.
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { lastTimeOf, wordsOf } from '../../../src/lib/drawn.js';
import { KINDS } from '../../../src/lib/notes.js';
import { cutAt, cutToFit } from '../../../src/tools/ready-cut.mjs';
import { DAY, commitTime, momentAt, numbersMoved, openRepo, phoneAt, readAt } from './history.mjs';

const [mode, ...rest] = process.argv.slice(2); const o = {}; for (let i = 0; i < rest.length; i += 2) o[rest[i].replace(/^--/, '')] = rest[i + 1];
const SETS = { old: 'the old thirty', 'rule-3': 'RULE-3\'s thirty', december: 'since 1 December', drawn: 'newly drawn' }; const AHEAD = [1, 5];
const HERE = fileURLToPath(new URL('../../../', import.meta.url)); const git = (...a) => execFileSync('git', ['-C', HERE, ...a]).toString('utf8').trim();
const CODE = mode === 'run' ? `${git('rev-parse', 'HEAD')}${git('status', '--porcelain', '--untracked-files=no') ? ' and changed since' : ''}` : null; // what each row was made with
const LAST = 1159; // 4ac894ea, the last push of main when the sets were made
const RULE_3 = [242, 270, 303, 308, 337, 377, 399, 409, 427, 457, 483, 521, 552, 564, 585, 608, 639, 654, 693, 702, 734, 754, 781, 796, 827, 841, 862, 906, 920, 940];
const spread = (lo, hi, n = 30) => [...new Set(Array.from({ length: n }, (_, i) => Math.round(lo + (hi - lo) * i / (n - 1))))];
const rows = () => readdirSync(o.out).filter((f) => f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(o.out, f), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));

/** The sets as the trials have them (reviews/S-038/repeated-trial/sets.mjs): by point, the sets it is in at 1 and at 5 pushes. */
function setsOf(R) {
  if (!R.line[LAST].startsWith('4ac894ea')) throw new Error('main is not the one the sets were made on');
  const at = R.line.map((c) => commitTime(R, c)); const by = new Map(); const add = (set, i, k) => { if (!by.has(i)) by.set(i, {}); (by.get(i)[k] ??= []).push(set); };
  const lo = at.findIndex((t) => t >= at[0] + 15 * DAY); const dec = at.findIndex((t) => t >= Date.parse('2026-12-01'));
  for (const k of AHEAD) { for (const i of spread(lo, LAST - 50)) add('old', i, k); for (const i of RULE_3) add('rule-3', i, k); for (const i of spread(dec, LAST - k)) add('december', i, k); for (const p of JSON.parse(readFileSync(o.drawn, 'utf8')).points) add('drawn', p.i, k); }
  return new Map([...by].sort((a, b) => a[0] - b[0]));
}

/** All that a step's row shows, as AC3 compares it (ready-prove.mjs rowOf). */
function rowOf(x, main) {
  const { e, place } = x;
  return JSON.stringify([wordsOf(x, main), x.said, x.opens, place.phase, place.milestone && (place.name || place.milestone), place.sprint, x.listed, x.session ?? null, e.kind === 'merge' ? !x.off : null, e.rolls_into ?? null, e.occurred_at ?? null, e.recorded_at ?? null, e.state ?? null]);
}

if (mode === 'show') {
  const dir = mkdtempSync(join(tmpdir(), 's038-points-')); const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: join(o.clones, 'Service-Desk'), dir: join(dir, 'Service-Desk') });
  for (const [i, by] of setsOf(R)) for (const k of AHEAD) if (by[k]) console.log(`${i}\t${k}\t${by[k].join(',')}`);
  rmSync(dir, { recursive: true, force: true });
} else if (mode === 'run') {
  mkdirSync(o.out, { recursive: true }); const STOP = join(o.out, 'STOP'); const [n, of] = o.part.split('/').map(Number);
  const dir = mkdtempSync(join(tmpdir(), 's038-points-')); const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: join(o.clones, 'Service-Desk'), dir: join(dir, 'Service-Desk') });
  const points = o.only ? new Map([[Number(o.only), { 1: ['a try'], 5: ['a try'] }]]) : setsOf(R); const had = new Set(rows().map((r) => `${r.i} ${r.k}`)); const stopped = () => existsSync(STOP);
  for (const [m, [i, by]] of [...points].entries()) {
    const ks = AHEAD.filter((k) => by[k] && !had.has(`${i} ${k}`)); if (m % of !== n - 1 || !ks.length) continue; if (stopped()) break;
    const t0 = performance.now(); const w0 = momentAt(R, R.line[i]); const read = readAt(R, w0); const send = (v) => JSON.parse(JSON.stringify(v));
    const fit = cutToFit(read.x); const c = fit || cutAt(read.x, 14); if (c.fresh.unproved) throw new Error(`${i}: its proof failed on ${c.fresh.unproved}`);
    const set = { w: w0, part: send(c.fresh), list: send({ commit: w0.commit, built: read.list.built, turns: read.list.turns }) }; const from = Math.floor(w0.t / DAY) * DAY - 14 * DAY;
    for (const k of ks) {
      const w1 = momentAt(R, R.line[i + k]); const r = phoneAt(R, set, w1).confirm(o.without === 'others' ? { skip: new Set(['pull', 'part']) } : o.without === 'notes' ? { drop: new Set(KINDS), skip: new Set(['filed', 'pull', 'part']) } : {}); const end = readAt(R, w1); const full = end.drawn;
      const wrong = [...r.ok].filter((id) => !full.has(id) || rowOf(full.get(id), w1.commit) !== rowOf(r.steps.get(id), w1.commit));
      wrong.push(...(o.without === 'notes' ? [] : numbersMoved(set, r, end.list.built.value, w1.t)));
      // the newest two weeks' steps: the list's own, and the newer ones the whole reading adds
      const newest = [...[...read.drawn.values()].filter((x) => lastTimeOf(x.e) >= from).map((x) => x.e.id), ...[...full.values()].filter((x) => !read.drawn.has(x.e.id) && lastTimeOf(x.e) >= from).map((x) => x.e.id)];
      appendFileSync(join(o.out, `${n}-${of}.jsonl`), `${JSON.stringify({ code: CODE, i, k, sets: by[k], list: w0.commit.slice(0, 8), main: w1.commit.slice(0, 8), whole: !fit, days: Math.round((Math.floor(w0.t / DAY) * DAY - Date.parse(c.fresh.from)) / DAY), n: newest.length, ok: newest.filter((id) => r.ok.has(id)).length, confirmed: r.ok.size, wrong, all: r.all || null })}\n`);
      if (wrong.length) { writeFileSync(STOP, `${i} at ${k}: ${wrong.length} steps confirmed wrongly\n`); break; }
    }
    console.log(`${i}: ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  }
  rmSync(dir, { recursive: true, force: true }); if (stopped()) { console.error(`STOPPED: ${readFileSync(STOP, 'utf8')}`); process.exitCode = 3; }
} else if (mode === 'sum') {
  const all = rows(); const missed = []; const say = (x) => console.log(x); const share = (r) => (r.n ? r.ok / r.n : 0); const pc = (x) => `${(100 * x).toFixed(2)}%`;
  for (const [set, name] of Object.entries(SETS)) for (const k of AHEAD) {
    const xs = all.filter((r) => r.k === k && r.sets.includes(set)).sort((a, b) => share(a) - share(b)); if (xs.length !== 30) { missed.push(`${name}, ${k} ahead: ${xs.length} points, not 30`); if (!xs.length) continue; }
    const h = xs.length >> 1; const middle = xs.length % 2 ? share(xs[h]) : (share(xs[h - 1]) + share(xs[h])) / 2; const under = xs.filter((r) => share(r) < 0.5); const big = under.filter((r) => /800 KB/.test(r.all || '')); const own = under.filter((r) => !big.includes(r));
    const told = (r) => `${r.i} ${pc(share(r))}${r.all ? ` (${r.all})` : ''}`;
    say(`${name}, ${k} ahead: ${xs.length} points; middle ${pc(middle)}; under half ${own.length}${own.length ? `: ${own.map(told).join(', ')}` : ''}; greyed by a record over 800 KB ${big.length}${big.length ? `: ${big.map((r) => r.i).join(', ')}` : ''}; lowest of the rest ${xs.filter((r) => !under.includes(r)).slice(0, 1).map(told)}`);
    if (middle < 0.9) missed.push(`${name}, ${k} ahead: the middle is ${pc(middle)}, under 9 in 10`); if (own.length > 3) missed.push(`${name}, ${k} ahead: ${own.length} points under half`);
  }
  const wrong = all.flatMap((r) => r.wrong.map((id) => `${r.i} at ${r.k}: ${id}`)); if (wrong.length) missed.push(...wrong);
  const codes = [...new Set(all.map((r) => r.code || 'not written down'))]; say(`made with ${codes.join(' and ')}`); if (codes.length > 1) missed.push('rows of more than one code');
  const days = {}; for (const r of all) days[r.days] = (days[r.days] || 0) + 1;
  say(`${all.length} moments; ${all.reduce((n, r) => n + r.confirmed, 0)} steps confirmed, ${wrong.length} of them wrongly; days of new records: ${JSON.stringify(days)}; ${new Set(all.filter((r) => r.whole).map((r) => r.i)).size} of ${new Set(all.map((r) => r.i)).size} points small enough to go uncut`); say(missed.length ? `MISSED:\n${missed.join('\n')}` : 'every bound holds'); process.exitCode = missed.length ? 1 : 0;
}
