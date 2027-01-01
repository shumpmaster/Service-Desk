// S-038 J1 and AC2, AC5 at the maker: the records cut in two at 14 days, what each half holds, the names of the steps the
// new records alone build right, the notes and marks that ride in the new records' file, and what becomes of a set that
// fails its proof. The parts of S-037's locked checks that come here (reviews/S-038/_locked-table.md), at version 3, and
// S-038's own. Check author, from specs/S-038.md (frozen 2026-12-27), before any work exists. Red today because nothing is
// cut. README.md, "What the Builder provides", fixes the names.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { keep, back, time, DAY, SD, OWNER } from '../S-037/s037-lib.mjs';
import { make, kinds, cutLimit, strings, unpack, unzip, pack, CUT, UNCUT, VERSION } from './s038-set.mjs';
import { gitBlob } from '../S-027/s027-set.mjs';
import { serviceDesk, stopRecord } from '../S-027/s027-projects.mjs';
import { kindsOfKey } from './s038-prove.mjs';

const ok = (m, l, why = 'the files made') => { assert.equal(m.code, 0, `${why}: the job ended with ${m.code}: ${m.said.slice(-600)}`); assert.deepEqual(kinds(m), [...l].sort(), why); };
const fit = (m, l = ['list', 'new', 'reads']) => { for (const p of l) assert.ok(unpack(m.files[`${p}.br`]).equals(unzip(m.files[`${p}.gz`])), `the packed ${p} doesn't open to its plain one's text`); };
let one = null; const cut = () => (one ||= (async () => { const k = keep(); const o = { pulls: k.pulls }; const limit = await cutLimit(k.sample, o); const m = await make(k.sample, { ...o, limit }); const whole = await make(k.sample, { ...o, limit: 1e9 }); return { k, o, limit, m, whole }; })());
const both = async () => { const c = await cut(); ok(c.m, CUT); return { ...c, fresh: c.m.open('new'), old: c.m.open('reads'), list: c.m.open('list') }; };
const count = (o) => { const n = new Map(); for (const t of strings(o)) n.set(t, (n.get(t) || 0) + 1); return n; };
const texts = (o) => { const n = new Map(); for (const [t, i] of count(o)) { const s = gitBlob(t); n.set(s, (n.get(s) || 0) + i); } return (t) => n.get(gitBlob(t)) || 0; };
const starts = (o) => { const l = [...count(o)]; return (x) => l.reduce((n, [t, i]) => n + (t.startsWith(`${x}\n`) ? i : 0), 0); };
describe('S-038, the maker', { concurrency: 2 }, () => {
  test('J1: records under 1.5 MB in all aren\'t cut: the list and the records, each plain and packed, of version 3 and one commit', async () => {
    const m = await make(serviceDesk({ rows: 12 })); ok(m, UNCUT); fit(m, ['list', 'reads']); assert.equal(m.version, VERSION, 'the version'); assert.equal(new Set(m.names.map((f) => f.match(/^\d+-[0-9a-f]{40}/)?.[0])).size, 1, m.names.join(', ')); assert.doesNotMatch(m.said, /differ/i);
  });
  // join-test: S-038/J1
  test('J1: larger ones are cut: six files, each packed one opening to its plain one, each naming the set it is of', async () => {
    const { m, fresh, old, list } = await both(); fit(m); for (const [p, o] of [['list', list], ['new', fresh], ['reads', old]]) assert.deepEqual([o.project, o.version, o.commit, o.made_at, o.run, o.part], [`${OWNER}/${SD}`, VERSION, m.commit, m.at, m.run, p], p);
    const f = Date.parse(fresh.from); assert.ok(f <= back(13.9) && f >= back(15.1), `the new records reach back to ${fresh.from}, for a set of ${m.at}`);
  });
  test('J1: the new records hold the last 14 days, by the day a commit reached main, with the named specs, open plans, months\' logs, pull requests and open branches; the old ones all else', async () => {
    const { k, whole, fresh, old } = await both(); const all = whole.open('reads'); const has = { all: texts(all), new: texts(fresh), old: texts(old) }; const say = { all: starts(all), new: starts(fresh), old: starts(old) }; const wrong = [];
    for (const side of ['new', 'old']) { const other = side === 'new' ? 'old' : 'new';
      for (const [kind, l] of Object.entries(k.texts[side])) { const inAll = l.filter((t) => has.all(t)); if (!inAll.length) { if (!/ledger|still open/.test(kind)) wrong.push(`the setting: a set not cut holds no ${kind}`); continue; } const miss = inAll.filter((t) => !has[side](t)).length; const extra = inAll.filter((t) => has[other](t)).length; if (miss) wrong.push(`${kind}: ${miss} of ${inAll.length} not in the ${side} records`); if (extra) wrong.push(`${kind}: ${extra} of ${inAll.length} in the ${other} records`); }
      const c = k.says[side].filter((x) => say.all(x)); assert.ok(c.length > 40, 'the setting: a set not cut holds the commits'); const miss = c.filter((x) => !say[side](x)); const extra = c.filter((x) => say[other](x)); if (miss.length) wrong.push(`commits not in the ${side} records: ${miss.slice(0, 3).join('; ')} (${miss.length})`); if (extra.length) wrong.push(`commits in the ${other} records: ${extra.slice(0, 3).join('; ')} (${extra.length})`);
      const pr = { new: JSON.stringify(fresh), old: JSON.stringify(old) }; for (const x of k.prs[side]) { if (!pr[side].includes(x)) wrong.push(`the pull request "${x}" is not in the ${side} records`); if (pr[other].includes(x)) wrong.push(`the pull request "${x}" is in the ${other} records`); } }
    const f = strings(fresh).join('\n'); for (const x of ['work/open', k.open.at(-1)]) if (!f.includes(x) && !JSON.stringify(fresh).includes(x)) wrong.push(`the open branch's ${x} is not in the new records`); assert.deepEqual(wrong, []);
  });
  test('J1: together they hold every text and commit of a set not cut, and none twice', async () => {
    const { whole, fresh, old } = await both(); const all = count(whole.open('reads')); const a = count(fresh); const b = count(old); const wrong = []; let n = 0;
    for (const [t, i] of all) { if (t.length < 30 || !/\n/.test(t)) continue; n += 1; const x = (a.get(t) || 0) + (b.get(t) || 0); if (x !== i) wrong.push(`${x} for ${i}: ${t.slice(0, 60).replace(/\n/g, ' ')}`); } assert.ok(n > 150, `the setting: ${n} texts`); assert.deepEqual(wrong, []);
  });
  test('AC2: a project whose ledger makes its steps, having no decisions/ files: the ledger and its older versions are in the old records alone', async () => {
    const k = keep({ decisions: false, old: 30, recent: 30 }); const o = { pulls: k.pulls }; const m = await make(k.sample, { ...o, limit: await cutLimit(k.sample, o) }); ok(m, CUT); const f = JSON.stringify(m.open('new')); const r = JSON.stringify(m.open('reads')); for (const i of [1, 4, 6]) { const x = `Sample entry ${i}`; assert.ok(r.includes(x), `${x} is not in the old records`); assert.ok(!f.includes(x), `${x} is in the new records`); }
  });
  test('AC2: two weeks that pass the limit are cut at fewer days, never under three; three days that pass it aren\'t cut', async (t) => {
    const k = keep({ per: 1500, heavy: 9000, big: 0, onBig: 0 }); const o = { pulls: k.pulls }; const full = await make(k.sample, { ...o, limit: await cutLimit(k.sample, o) }); ok(full, CUT, 'the setting, all 14 days'); const most = Math.round(full.files['new.br'].length * 0.55); const m = await make(k.sample, { ...o, limit: most }); ok(m, CUT, 'fewer days'); const f = Date.parse(m.open('new').from); t.diagnostic(`${full.files['new.br'].length} bytes for 14 days, at most ${most}: ${m.files['new.br'].length} from ${m.open('new').from}`);
    assert.ok(m.files['new.br'].length <= most, 'over the most'); assert.ok(f > back(13) && f <= back(2.99), `it reaches back to ${m.open('new').from}`); const more = k.says.new.filter((x) => /^New/.test(x)); const s = starts(m.open('new')); assert.ok(more.filter((x) => s(x)).length >= more.length * 0.35, 'far fewer days than there was room for');
    const few = await make(k.sample, { ...o, limit: Math.round(full.files['new.br'].length * 0.08) }); ok(few, UNCUT, 'three days pass the limit');
  });
  test('AC2: with nothing said of a limit it is 1.5 MB: records of 1.3 MB aren\'t cut, those of 1.7 are, and the new ones come under it', async () => {
    const weigh = async (mb) => { const k = keep({ big: 0, onBig: 0, per: Math.round((mb * 1e6 * 1.53) / 30) }); return make(k.sample, { pulls: k.pulls }); };
    const small = await weigh(1.25); assert.ok(small.files['reads.br'].length > 1.1e6 && small.files['reads.br'].length < 1.45e6, `the setting: ${small.files['reads.br'].length} bytes`); ok(small, UNCUT); const m = await weigh(1.75); ok(m, CUT); assert.ok(m.files['reads.br'].length + m.files['new.br'].length > 1.55e6, 'the setting'); assert.ok(m.files['new.br'].length < 1.5e6);
  });
  test('AC5: the new records name the steps they alone build as the list has them: 9 in 10 of the newest at least, none older, none whose milestone stands in a spec left out', async (t) => {
    const { fresh, list, k } = await both(); const e = new Map(list.built.value.events.map((x) => [x.id, x])); const from = Date.parse(fresh.from); assert.ok(Array.isArray(fresh.right), 'no names'); assert.deepEqual(fresh.right.filter((id) => !e.has(id)), [], 'names no step of the list has'); assert.equal(new Set(fresh.right).size, fresh.right.length, 'a name twice');
    const late = new Set(k.late); const recent = [...e.values()].filter((x) => time(x) >= from + DAY && !late.has(x.id.split('/').at(-1))); const on = new Set(fresh.right); const n = recent.filter((x) => on.has(x.id)).length; t.diagnostic(`${n} of ${recent.length} named`); assert.ok(recent.length > 60, 'the setting'); assert.ok(n >= recent.length * 0.9, `${n} of ${recent.length} named`);
    const old = fresh.right.map((id) => e.get(id)).filter((x) => time(x) < from - DAY && !late.has(x.id.split('/').at(-1)) && !/pull/.test(x.id)); assert.deepEqual(old.map((x) => x.title), [], 'older steps'); const large = [...e.values()].filter((x) => /^Large sample/.test(x.title)); assert.ok(large.length && large.every((x) => String(x.milestones) === 'M2'), 'the setting: their milestone is the large spec\'s'); assert.deepEqual(large.filter((x) => on.has(x.id)).map((x) => x.title), [], 'named, though their spec isn\'t here');
  });
  test('AC5: under 9 in 10 agree: the records are cut all the same, and the job and the weekly comparison say so', async () => {
    const k = keep({ onBig: 0.34 }); const o = { pulls: k.pulls }; const limit = await cutLimit(k.sample, o); const m = await make(k.sample, { ...o, limit }); ok(m, CUT); assert.match(m.said, /9 in 10/, `it says nothing of it: ${m.said.slice(-600)}`); assert.match((await make(k.sample, { ...o, limit, against: m.dir })).said, /9 in 10/, 'the weekly comparison'); const { m: good } = await both(); assert.doesNotMatch(good.said, /9 in 10/, 'said of a set where they do agree');
  });
  for (const part of ['new', 'reads']) for (const [why, fault] of [['opens to another text', 'differs'], ['won\'t open', 'broken']]) test(`AC5: the packed ${part === 'reads' ? 'old records' : 'new records'} ${why}: that file alone is left out, and the job says so and goes on`, async () => {
    const { k, o, limit } = await cut(); const m = await make(k.sample, { ...o, limit, fault, only: `"part":"${part}"` }); ok(m, CUT.filter((x) => x !== `${part}.br`), why); assert.match(m.said, /packed[^\n]*differ|differ[^\n]*packed/i, m.said.slice(-600)); fit(m, ['list', 'new', 'reads'].filter((x) => x !== part));
  });
  test('AC5: the weekly comparison passes a true set, and finds any of its files changed, a name added, and says how many confirmed steps would be put right', async () => {
    const { k, o, limit, m, list } = await both(); const at = (x) => path.join(m.dir, m.names.find((n) => n.endsWith(`-${x.split('.')[0]}.json.${x.split('.')[1]}`))); const run = () => make(k.sample, { ...o, limit, against: m.dir }); assert.equal((await run()).code, 0, 'a true set');
    const swap = async (x, b, why) => { const p = at(x); const was = fs.readFileSync(p); fs.writeFileSync(p, b); try { const r = await run(); assert.equal(r.code, 1, why); return r.said; } finally { fs.writeFileSync(p, was); } }; const other = (x) => Buffer.from(unzip(m.files[`${x}.gz`]).toString().replace('sample', 'simple'));
    for (const x of ['list', 'new', 'reads']) { await swap(`${x}.br`, pack(other(x)), `the packed ${x}`); await swap(`${x}.gz`, zlib.gzipSync(other(x)), `the plain ${x}`); }
    const f = m.open('new'); const on = new Set(f.right); const large = list.built.value.events.find((e) => /^Large sample/.test(e.title) && !on.has(e.id)); f.right.push(large.id); const p = at('new.br'); const was = fs.readFileSync(p); fs.writeFileSync(p, pack(JSON.stringify(f))); try { const said = await swap('new.gz', zlib.gzipSync(JSON.stringify(f)), 'a name that isn\'t right'); assert.match(said, /\b1 confirmed step\b[^\n]*put right/, said.slice(-600)); } finally { fs.writeFileSync(p, was); }
  });
  test('the stop record stops all six files', async () => { const { k, o, limit } = await cut(); ok(await make(k.sample, { ...o, limit }), CUT); assert.deepEqual((await make(k.sample, { ...o, limit, stop: stopRecord({ stopped: [`${OWNER}/${SD}`] }) })).names, []); });
  // ---- what S-038 adds
  test('J1: the notes and the marks ride in the new records\' file, and in no file of their own', async () => { const { m, fresh, old, list } = await both(); assert.ok(fresh.notes && typeof fresh.notes === 'object', 'no `notes` in the new records'); assert.ok(fresh.marks && fresh.marks.length > 0, 'no `marks` in the new records'); for (const o of [old, list]) for (const k of ['notes', 'marks', 'right']) assert.ok(!(k in o), `${k} in the ${o.part}`); assert.equal(m.names.length, 6, m.names.join(', ')); });
  test('AC2: records that aren\'t cut have no notes, no marks and no names: nothing can be confirmed early there', async () => { const { whole } = await cut(); ok(whole, UNCUT); assert.equal(whole.version, VERSION, 'the version'); for (const p of ['list', 'reads']) for (const k of ['notes', 'marks', 'right', 'unproved']) assert.ok(!(k in whole.open(p)), `${k} in the ${p}`); });
  test('AC2: the list is the same, byte for byte, whether the records are cut or not', async () => { const { m, whole } = await cut(); ok(m, CUT); assert.ok(unzip(m.files['list.gz']).equals(unzip(whole.files['list.gz']))); });
  test('AC5: a set that fails its proof still goes up: six files, the same list, no step named, the kind of key it failed on told in the file and in the job\'s summary, and none of the records\' words', async () => {
    const { k, o, limit, m } = await cut(); ok(m, CUT); assert.ok(!m.open('new').unproved, 'a true set says it is unproved'); const l = await kindsOfKey(); assert.ok(l.length > 3, `the setting: kinds of key: ${l}`); const errs = [];
    for (const kind of [l[0], l[l.length >> 1], l.at(-1)]) { const x = await make(k.sample, { ...o, limit, env: { READY_LEAVE_OUT: kind } }); ok(x, CUT, `${kind} left out of what the phone gets`); if (!unzip(x.files['list.gz']).equals(unzip(m.files['list.gz']))) errs.push(`${kind}: another list`); const f = x.open('new'); if (!f.unproved) { if (JSON.stringify(f) !== JSON.stringify(m.open('new'))) errs.push(`${kind}: something is left out and the set says nothing of it`); continue; } if (!l.includes(f.unproved)) errs.push(`${kind}: it says ${JSON.stringify(f.unproved)}, which is no kind of key`); if (JSON.stringify(f.right) !== '[]') errs.push(`${kind}: ${(f.right || []).length} steps are named all the same`); if (!new RegExp(`\\b${f.unproved}\\b`).test(x.said)) errs.push(`${kind}: the job doesn't say which kind of key`); if (/sample step|sample memo|A ruling of/i.test(x.said)) errs.push(`${kind}: the job tells the records' words: ${x.said.slice(-300)}`); }
    assert.deepEqual(errs, []);
  });
  test('AC5: every kind of key the old records answer fails the proof when it is left out: one at a time', { timeout: 900000 }, async (t) => { const { k, o, limit, m } = await cut(); ok(m, CUT); const quiet = []; for (const kind of await kindsOfKey()) { const x = await make(k.sample, { ...o, limit, env: { READY_LEAVE_OUT: kind } }); ok(x, CUT, kind); if (!x.open('new').unproved && JSON.stringify(x.open('new').notes) + x.open('new').marks !== JSON.stringify(m.open('new').notes) + m.open('new').marks) quiet.push(kind); } t.diagnostic(`kinds of key: ${(await kindsOfKey()).join(', ')}`); assert.deepEqual(quiet, [], 'left out, and the proof passes'); });
});
