// S-047 AC3, measured: `S018_CLONES=<folder of the clones> node tests/acceptance/S-047/s047-measure.mjs`. Not
// part of a push's run. The same script on the code before (99db49d9, from Git) and after (this folder's): the first four
// openings of home and of each project's page on a new phone, every call then played again on its server alone, five times to warm
// up and 15 times timed. It prints the figures and ends with 1 when one of AC3's three limits is missed. Run it with nothing
// else heavy on the machine: processor time doesn't count waiting, but a crowded processor still works slower.
//   --after <folder>  another copy of the repository in the place of this one   --runs 15   --out <file>  the figures as JSON
// The setting: the projects at S-027's freeze, each with its ready-made list one push behind and its merged pull requests;
// Service-Desk's file list filled up to its 7,558 entries; GitHub's answers at their real size and packed (s047-play.mjs).
// Check author, from specs/S-047.md (frozen 2026-12-28).
import fs from 'node:fs';
import { frozen, ofMain, put, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { makeGitHub, SD, ML, PO, PF } from '../S-027/s027-github.mjs';
import { makeSet } from '../S-027/s027-set.mjs';
import { deskOf, before, ROOT } from './s047-then.mjs';
import { record, time, kind, keyOf, middle } from './s047-play.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; }; const RUNS = Number(arg('runs', 15)); const clones = process.env.S018_CLONES;
if (!clones) { console.error('set S018_CLONES to the folder that holds the clones of the three projects and the portfolio'); process.exit(2); }
const AT = Date.parse('2026-12-23T12:00:00Z'); const NAMES = [SD, ML, PO]; const samples = Object.fromEntries([...NAMES, PF].map((r) => [r, frozen(clones, r)])); const pulls = Object.fromEntries(NAMES.map((r) => [r, ofMain(samples[r].dir)])); const sets = {};
for (const r of NAMES) { const gh = makeGitHub(samples, { now: () => AT }); put(gh, r, pulls[r]); sets[r] = await makeSet(samples[r], { commit: samples[r].behind, pulls: forMaker(gh, r, samples[r].dir, samples[r].behind), at: '2026-12-23T11:50:00Z' }); }
const open = (n) => ({ number: 9000 + n, title: `An open sample ${n}`, body: 'A sample. '.repeat(170), branch: `build/builder/sample-${n}`, tip: samples[SD].head, opened: AT - n * 36e5, updated: AT - n * 36e5, files: ['src/sample.txt'] });
const lay = (gh) => { paged(gh); for (const r of NAMES) { put(gh, r, [...pulls[r], ...(r === SD ? [1, 2, 3].map(open) : [])]); gh.putSet(r, sets[r], { at: AT - 6e5 }); } };
const desks = { before: await deskOf(before()), after: await deskOf(arg('after', ROOT)) };
if (process.env.S047_SERVER === 'slow') { const f = desks.after.callFunction; desks.after = { ...desks.after, callFunction: async (...x) => { const r = await f(...x); if (/\/api\/blobs$/.test(x[0].url)) { const t = process.cpuUsage(); while (process.cpuUsage(t).user < 2000); } return r; } }; } // the proof's own fault (README.md)
const PAGES = { home: '#/t/', ...Object.fromEntries(NAMES.map((r) => [r, `#/t/p/${encodeURIComponent(`shumpmaster/${r}`)}`])) };
const uses = []; const calls = new Map(); // every call of every opening, and each different one once
for (const [side, desk] of Object.entries(desks)) for (const [page, hash] of Object.entries(PAGES)) { const l = await record(desk, { samples, lay, hash, at: AT, ms: 45000, laid: side === 'after' }); l.forEach((o, i) => { for (const c of o.calls) { const k = keyOf(c); if (!calls.has(k)) calls.set(k, { ...c, kind: kind(c), ms: { before: [], after: [] }, on: new Set() }); calls.get(k).on.add(side); uses.push({ side, page, opening: i + 1, k }); } }); console.log(`${side}, ${page}: ${l.map((o) => o.calls.length).join(', ')} calls in four openings; ${l.at(-1).rows} rows`); }
// Before and after side by side, so a busy moment meets both, and in a shuffled order, so nothing that returns at every so
// many calls (the sweeping of memory) falls on one side alone.
let seed = 47; const coin = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 < 0.5; };
const round = async (c) => { const ms = { before: [], after: [] }; for (let i = -5; i < RUNS; i += 1) for (const side of coin() ? c.on : [...c.on].reverse()) { const x = await time(desks[side], c); if (i >= 0) ms[side].push(x); } return ms; };
for (const c of calls.values()) c.ms = await round(c);
const ms = (side, k) => middle(calls.get(k).ms[side]); const of = (side, f = () => true) => uses.filter((u) => u.side === side && f(u)); const over = (side) => of(side).filter((u) => ms(side, u.k) > 10); const f1 = (n) => (n === null || Number.isNaN(n) ? '–' : n.toFixed(1));
// How much slower a kind is: over the very same calls where both sides make them, their middle; else its middle call's.
const slowerBy = (name, f) => { const l = [...calls.values()].filter((c) => c.kind === name); const same = l.filter((c) => c.on.size === 2); if (same.length) return middle(same.map((c) => middle(f(c).after) - middle(f(c).before))); const of1 = (side) => { const x = uses.filter((u) => u.side === side && calls.get(u.k).kind === name).map((u) => middle(f(calls.get(u.k))[side])); return x.length ? middle(x) : null; }; const [a, b] = [of1('after'), of1('before')]; return a === null || b === null ? null : a - b; };
const kinds = [...new Set(uses.map((u) => calls.get(u.k).kind))].map((name) => { const a = (side, f) => { const l = of(side, (u) => calls.get(u.k).kind === name && (!f || f(calls.get(u.k)))); return l.length ? middle(l.map((u) => ms(side, u.k))) : null; }; const slower = slowerBy(name, (c) => c.ms); return { kind: name, 'calls before': of('before', (u) => calls.get(u.k).kind === name).length, 'calls after': of('after', (u) => calls.get(u.k).kind === name).length, before: a('before'), after: a('after'), 'slower by': slower }; }).sort((a, b) => (b.before ?? b.after) - (a.before ?? a.after));
// A kind that seems slower by more than 1 ms is timed in two rounds more, 15 runs each, and the middle round judges it: a
// stray is gone by then, a real slowdown isn't.
for (const k of kinds) if (k['slower by'] > 1) { const l = [k['slower by']]; for (let n = 0; n < 2; n += 1) { const m = new Map(); for (const c of calls.values()) if (c.kind === k.kind) m.set(c, await round(c)); l.push(slowerBy(k.kind, (c) => m.get(c))); } k['slower by'] = middle(l); console.log(`timed again: ${k.kind}: slower by ${l.map((x) => x.toFixed(1)).join(', ')}`); }
console.log(`\nMilliseconds of processor time, warm, the middle of ${RUNS} runs; "slower by" compares the very same calls where both have them, the middle call of the kind`); console.table(kinds.map((k) => ({ ...k, before: f1(k.before), after: f1(k.after), 'slower by': f1(k['slower by']) })));
console.table(Object.keys(PAGES).flatMap((page) => [1, 2, 3, 4].map((n) => { const t = (side) => over(side).filter((u) => u.page === page && u.opening === n).map((u) => f1(ms(side, u.k))).join(' '); return { page, opening: n, 'over 10 ms before': t('before'), 'over 10 ms after': t('after') }; })));
const check = of('after', (u) => u.opening > 1 && /^board check, Service-Desk/.test(calls.get(u.k).kind)); const [b, a] = [over('before').length, over('after').length]; const slow = kinds.filter((k) => k['slower by'] > 1); const most = Math.max(...check.map((u) => ms('after', u.k)));
const verdict = [[`calls over 10 ms: ${b} of ${of('before').length} before, ${a} of ${of('after').length} after; a fall of ${b - a}, at least 12 asked`, b - a >= 12], [`Service-Desk's board check in the ${check.length} openings after the first, its list unchanged: at most ${f1(most)} ms, 5 asked`, check.length > 0 && most <= 5], [`kinds of call slower by more than 1 ms: ${slow.map((k) => `${k.kind} (${f1(k['slower by'])})`).join('; ') || 'none'}`, !slow.length]];
for (const [t, ok] of verdict) console.log(`${ok ? 'met   ' : 'MISSED'} ${t}`); if (arg('out', null)) fs.writeFileSync(arg('out'), JSON.stringify({ kinds, before: b, after: a, check: most })); process.exit(verdict.every(([, ok]) => ok) ? 0 : 1);
