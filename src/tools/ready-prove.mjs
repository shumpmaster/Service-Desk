// S-038: a way to the door from outside, for the checks that lock it (tests/acceptance/S-038/README.md, "The command that only
// prints"). It prints facts and judges nothing. Never run by the job or the desk's server, and asks nothing of the network.
//
//   node src/tools/ready-prove.mjs <kinds|whole|rebuild|phone|keys> --out <file> [--project <owner/repo> --clone <a full copy>
//       --commit <sha> --pulls <file> --now <RFC 3339> --set <a folder with the set's files>] [--leave-out <kind>] [--forget <fault>] …
//
// `--forget`, `--ignore`, `--ask` and `--leave-out` plant a fault, in this process alone.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants, gunzipSync } from 'node:zlib';
import { fileRecords, openDoor } from '../lib/door.js';
import { drawnIn, drawnThrough, lastTimeOf, wordsOf } from '../lib/drawn.js';
import { openNewest, readPart } from '../lib/newest.js';
import { KINDS, SESSION, closure, keysAway, kindOf, nameable, readMarks, readNotes, sumsOf, valueOf, writeNotes } from '../lib/notes.js';
import { judgePulls, timelinePull } from '../lib/pulls.js';
import { eventsAt } from '../lib/ready.js';
import { cutAt } from './ready-cut.mjs';
import { commitsOf, gitAnswers, gitIn, makeSet, projectOf, textsAt } from './ready-list.mjs';

const [mode, ...rest] = process.argv.slice(2); const o = {};
for (let i = 0; i < rest.length; i += 2) { const k = /^--([a-z-]+)$/.exec(rest[i]); if (!k || rest[i + 1] === undefined) throw new Error(`can't read ${rest[i]}`); o[k[1]] = rest[i + 1]; }
const say = (x) => writeFileSync(o.out, JSON.stringify(x));
const git = o.clone ? gitIn(o.clone) : null; const now = Date.parse(o.now);
const commit = o.commit || (git && git(['rev-parse', 'refs/heads/main']).toString('utf8').trim());
const pulls = o.pulls ? JSON.parse(readFileSync(o.pulls, 'utf8')) : null;
const reading = () => makeSet({ project: projectOf(o.project), dir: o.clone, commit, pulls, at: o.now, run: '1' }).whole;
const packed = (text) => brotliCompressSync(text, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: constants.BROTLI_MAX_WINDOW_BITS } }).length;

/** All that a step's row shows, as AC3 compares it. `x` a drawn step (lib/drawn.js), `main` the commit its addresses name. */
function rowOf(x, main) {
  const { e, place } = x;
  return { words: JSON.stringify([wordsOf(x, main), x.said, x.opens]), phase: place.phase, milestone: place.milestone && (place.name || place.milestone), sprint: place.sprint, listed: x.listed, session: x.session ?? null,
    into_main: e.kind === 'merge' ? !x.off : null, folded_into: e.rolls_into ?? null, times: [e.occurred_at ?? null, e.recorded_at ?? null], state: e.state ?? null };
}
const stepOf = (x) => ({ id: x.e.id, recorded_at: x.e.recorded_at, row: rowOf(x, commit) });

/** The project's list as it is at `--now`, in the form the job cuts by. */
function readingNow() {
  const x = reading(); const drawn = drawnThrough(openDoor(fileRecords(x.records, { names: nameable(x.tree) })).door, now);
  const plans = Object.fromEntries(Object.entries(x.records.files).filter(([p]) => /^docs\/projects\//.test(p)));
  return { x: { ...x, now, value: { ...x.value, events: drawn.events, sessions: drawn.sessions, levels: drawn.levels, offMain: drawn.offMain, plans } }, drawn };
}

function rebuild() {
  const { x, drawn } = readingNow(); const events = x.value.events; const c = cutAt({ ...x, forget: o.forget }, 14); if (!c.named) throw new Error(`the reader was stopped on ${c.fresh.unproved}`);
  const { notes, answers } = readNotes(JSON.parse(JSON.stringify(writeNotes({ notes: c.noted.notes, answers: c.noted.answers, names: c.named, events, held: c.held, tree: x.tree, leave: o['leave-out'] || null }))), { names: c.named, events, held: c.held, tree: x.tree });
  const all = closure(notes); const named = new Set(c.named); const from = Date.parse(c.fresh.from); const filed = fileRecords(x.records, { names: nameable(x.tree), sums: sumsOf(x.records.files, x.tree) });
  if (o.ask) { const { door } = openDoor(filed); if (o.ask === 'outside') door.ask('up'); else door.place(() => door.ask('no-such-kind x')); }
  // known, but not held: something that isn't among the new records answers it
  const away = new Set(c.away); const kept = (k) => k === '*' || k === 'now' || k === 'up' || away.has(k); const steps = [];
  for (const y of drawn.values()) {
    if (lastTimeOf(y.e) < from || Date.parse(y.e.recorded_at) > now) continue; const id = y.e.id;
    if (!named.has(id)) { steps.push({ ...stepOf(y), named: false, failed: null, everything: false, notes: [] }); continue; }
    const keys = all(id).keys; const { door, book } = openDoor(filed, { only: keys.has('*') ? null : keys, forget: null }); const z = drawnThrough(door, now).get(id) || null;
    const asked = z ? [...closure(book.notes())(id).keys] : []; const failed = keys.has('*') ? null : asked.find((k) => !keys.has(k)) || null;
    steps.push({ id, recorded_at: y.e.recorded_at, row: z && rowOf(z, commit), named: true, failed, everything: keys.has('*'),
      notes: [...keys].map((k) => { const records = answers.get(k) || []; return { kind: kindOf(k), key: valueOf(k), answer: kept(k) ? 'known, not held' : records.length ? 'records' : 'none', records }; }) });
  }
  say({ steps });
}

/** A set's part in `--set`, as the phone reads it. */
function fileOf(part) { const n = readdirSync(o.set).find((f) => f.endsWith(`-${part}.json.gz`)); if (!n) throw new Error(`the set has no ${part}`); return JSON.parse(gunzipSync(readFileSync(join(o.set, n))).toString('utf8')); }

/** GitHub's answers to the page reader's requests, from the clone. `asked`: what was asked, by name. */
function github(asked) {
  const treeOf = (sha) => new Map(git(['ls-tree', '-r', '-z', '--full-tree', sha]).toString('utf8').split('\0').filter(Boolean).map((l) => { const t = l.indexOf('\t'); const [, type, s] = l.slice(0, t).split(' '); return [l.slice(t + 1), type, s]; }).filter((x) => x[1] === 'blob').map(([p, , s]) => [p, { sha: s }]));
  const tree = treeOf(commit); const answers = gitAnswers(git, commit, tree, projectOf(o.project).defaultBranch); const page = (all, n) => ({ last: Math.max(1, Math.ceil(all.length / 100)), commits: all.slice((n - 1) * 100, n * 100) });
  const isIn = (a, b) => { try { git(['merge-base', '--is-ancestor', a, b]); return true; } catch { return false; } };
  const one = {
    tree: (it) => ({ ok: true, truncated: false, blobs: [...treeOf(it.sha)].map(([p, e]) => [p, e.sha]) }),
    compare: (it) => ({ ok: true, status: it.base === it.head ? 'identical' : isIn(it.base, it.head) ? 'ahead' : isIn(it.head, it.base) ? 'behind' : 'diverged', ...page(commitsOf(git, ['--reverse', '--topo-order', it.head, `^${it.base}`]), it.page), files: [] }),
    fileAt: (it) => { const t = textsAt(git, [`${it.ref}:${it.path}`]).get(`${it.ref}:${it.path}`); return typeof t === 'string' ? { ok: true, text: t } : { ok: false, status: 404 }; },
  };
  const names = { tree: 'tree', compare: 'compare', fileAt: 'text', blob: 'text', history: 'commits of a path', branches: 'branches' };
  return { tree, answer: (it) => { if (!names[it.k]) throw new Error(`the phone asks for something GitHub doesn't give: ${it.k}`); asked.push({ what: names[it.k] }); return one[it.k] ? one[it.k](it) : answers.round([it])[0]; } };
}

function phone() {
  const list = fileOf('list'); const part = fileOf('new'); const asked = [{ what: 'main' }, { what: 'tree' }, { what: 'pulls changed' }, { what: 'pulls open' }]; const hub = github(asked);
  const drop = o['leave-out'] ? [o['leave-out']] : [];
  const p = openNewest({ repo: o.project, list: { commit: list.commit, built: list.built, turns: list.turns }, part, tests: { bare: o.ignore === 'notes', on: o.ignore === 'notes', drop, forget: o.forget } });
  // every pull request into main, the last changed first, a page of 100
  const seen = new Map(); for (const raw of pulls.pages) { const at = new Map(JSON.parse(raw).data.repository.pullRequests.nodes.filter(Boolean).map((n) => [n.number, Date.parse(n.updatedAt)])); for (const x of judgePulls(raw).pulls) if (!seen.has(x.number)) seen.set(x.number, { at: at.get(x.number), x: timelinePull(x) }); }
  const changed = [...seen.values()].filter((v) => v.at >= Date.parse(list.made_at)).sort((a, b) => b.at - a.at || b.x.number - a.x.number); const texts = new Map();
  const ctx = { head: commit, tree: hub.tree, pulls: { changed: changed.slice(0, 100).map((v) => v.x), more: changed.length > 100 },
    session: (path) => { if (!SESSION.test(path)) throw new Error('not a session\'s file'); if (!texts.has(path)) texts.set(path, hub.answer({ k: 'blob', sha: hub.tree.get(path).sha }).text); return texts.get(path); } };
  for (let turn = 0; ; turn += 1) { const items = p.needs(ctx); if (!items.length) break; if (turn > 20) throw new Error('the phone never has what it needs'); for (const it of items) p.take(it, hub.answer(it)); }
  const r = p.confirm(now, pulls.open); const ids = new Set(list.built.value.events.map((e) => e.id)); const then = new Map(eventsAt(list.built.value.events, list.turns, now).map((e) => [e.id, e])); const drawn = drawnIn(list.built.value, { ...p.held?.files, ...p.held?.sessions });
  say({ steps: [...r.steps.values()].map((x) => ({ id: x.e.id, row: rowOf(x, commit), in_list: ids.has(x.e.id), confirmed: r.ok.has(x.e.id) })), untouched: r.untouched.map((id) => ({ id, row: rowOf({ ...drawn.get(id), e: then.get(id) }, list.commit) })), all_grey: r.all, asked });
}

function keys() {
  const x = reading(); const part = fileOf('new'); const c = cutAt(x, Math.round((Math.floor(x.now / 864e5) * 864e5 - Date.parse(part.from)) / 864e5)); const events = x.value.events;
  const { held } = readPart(x.repo, part); const { away, untold } = keysAway(c.noted.records, { repo: x.repo, events, held, tree: x.tree });
  const got = readNotes(part.notes, { names: part.right, events, held, tree: x.tree }); const marked = readMarks(part.marks); const same = (a, b) => a.size === b.size && [...a].every((v) => b.has(v));
  say({ answered: away.size, untold: untold.filter((k) => !marked(k)).map((k) => ({ kind: kindOf(k), key: valueOf(k) })), marks: marked.size,
    read_back: { notes: [...got.notes].every(([id, n]) => same(n.keys, c.noted.notes.get(id).keys) && n.from.join('\n') === c.noted.notes.get(id).from.join('\n')), answers: [...got.answers].every(([k, rs]) => same(new Set(rs), new Set(c.noted.answers.get(k) || []))), marks: [...new Set(untold)].every(marked) },
    packed: packed(JSON.stringify(part)) - packed(JSON.stringify({ ...part, notes: null, marks: '' })) });
}

const modes = { kinds: () => say({ kinds: KINDS }), whole: () => say({ steps: [...readingNow().drawn.values()].map(stepOf) }), rebuild, phone, keys };
if (!modes[mode] || !o.out) throw new Error('a mode and --out are needed: kinds, whole, rebuild, phone or keys');
try { modes[mode](); } catch (e) { if (!e.kind) throw e; console.error(e.message); process.exitCode = 4; }
