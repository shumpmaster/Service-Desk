// join-test: S-038/J1
// S-038 AC2, AC3 and AC5 through the command that only prints (README.md): every read by key, the notes, the marks, each
// step built again from its notes alone, and the made-up cases that must go wrong without the notes. On the small sample
// project; the real ones are s038-real.test.mjs's. Check author, from specs/S-038.md (frozen 2026-12-27), before any work
// exists. Red today because there is no src/tools/ready-prove.mjs.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { story, copy, push, MADE, CUT, NOW, SD } from './s038-story.mjs';
import { CASES, LOG } from './s038-cases.mjs';
import { pullsOf, setOf, isCut, open as openPage, whole as wholePage, close as closePage } from './s038-desk.mjs';
import { prove, kindsOfKey, at } from './s038-prove.mjs';
import { filesOf, rebuilt, wrongOf, otherwise, namedOf, shareOf, GITHUB, sayNotes } from './s038-door.mjs';
import { KINDS, REASONED } from './s038-kinds.mjs';
import { MADE as TRIAL } from './s038-trial.mjs';
import { made, real } from './s038-bites.mjs';

let base = null; const given = () => (base ||= (async () => { const s = story(); const set = isCut(await setOf(s)); return { s, set, dir: filesOf(set) }; })()); const moment = (s, now = MADE) => at({ r: s.r, pulls: pullsOf(s), now });
let notes = null; const noted = () => (notes ||= (async () => { const { s } = await given(); return { whole: await prove('whole', moment(s)), re: await prove('rebuild', moment(s)) }; })());
async function phoneOn(c, more = {}) { const { s: was, set, dir } = c.story ? await (async () => { const s = story(c.story); const x = isCut(await setOf(s)); return { s, set: x, dir: filesOf(x) }; })() : await given(); const s = copy(was); c.newer(s); const m = moment(s, c.at || NOW); return { set, whole: await prove('whole', m), phone: await prove('phone', { ...m, set: dir, ...more }) }; }

describe('S-038, the door', { concurrency: 2 }, () => {
  test('AC5: each step of the newest two weeks, built with a door that answers only the questions in its notes, comes out as in the full reading, and asks nothing else', async () => {
    const { whole, re } = await noted(); assert.ok(re.steps.length > 40, `the setting: ${re.steps.length} steps`); assert.ok(namedOf(re).length >= re.steps.length * 0.9, `the job names ${namedOf(re).length} of ${re.steps.length} steps`); assert.deepEqual(rebuilt(whole, re, CUT), []);
  });
  test('AC2: every step carries notes, each a kind of key the reader names, a key and one of three answers; what came with "known, but not held" is told with it', async () => {
    const { re } = await noted(); const kinds = new Set(await kindsOfKey()); assert.deepEqual([...kinds].sort(), [...KINDS].sort(), 'the reader\'s kinds of key aren\'t the rule\'s (s038-kinds.mjs)'); assert.equal(KINDS.length, 42); assert.deepEqual(sayNotes(re, kinds), []);
    const answers = new Set(re.steps.flatMap((x) => x.notes.map((n) => n.answer))); assert.deepEqual([...answers].sort(), ['known, not held', 'none', 'records'], 'the sample asks for all three answers, a lookup with no answer among them');
  });
  test('AC2: at most 1 in 20 of the newest steps is noted as resting on everything', async () => { const { re } = await noted(); const n = namedOf(re).filter((x) => x.everything).length; assert.ok(n <= namedOf(re).length / 20, `${n} of ${namedOf(re).length}`); });
  // The step it bears on is the piece's last line of the log: on the page it reads "Stalled" while nothing later of that piece counts, and "Running" once the ruling's time has come.
  test('AC2: a record dated later than now is left out, and that is noted', { timeout: 300000 }, async () => {
    const { s: was } = await given(); const s = copy(was); push(s, 'File a ruling of tomorrow', { 'decisions/P-001/tomorrow.md': 'Decision: retry\n\nThe owner said so.\n' }, { at: MADE + 26 * 36e5 }); const log = (l) => [...l].find((x) => x.id.includes('dispatch-log/2026-12.jsonl:1'));
    const says = async (now) => { const d = await openPage(s, null, { at: now }); try { return (log((await wholePage(d)).values()).says.match(/Stalled|Running/) || [])[0]; } finally { closePage(); } }; assert.deepEqual([await says(MADE), await says(MADE + 27 * 36e5)], ['Stalled', 'Running'], 'the setting');
    const re = await prove('rebuild', moment(s)); const full = await prove('whole', moment(s)); assert.ok(log(re.steps), 'the setting: no such step'); assert.deepEqual(log(re.steps).row, log(full.steps).row); assert.ok(log(re.steps).notes.some((n) => n.kind === 'now'), 'the step doesn\'t note what is left out for its date (kind "now")');
  });
  test('AC2 and AC3: a step that notes `now` stays grey on the phone, though nothing is newer than the list', { timeout: 300000 }, async () => {
    const c = CASES.find((x) => x.story?.ahead); const { whole, phone } = await phoneOn(c); const step = phone.steps.find((x) => x.id.includes(LOG)); assert.ok(step && step.in_list && whole.steps.some((x) => x.id === step.id), 'the setting: the step is in the list and in the full reading'); assert.equal(step.confirmed, false); assert.ok(shareOf(phone, whole, CUT) >= 0.5, 'the rest stays grey with it');
  });
  test('L-0292: where main\'s own line no longer leads to the list\'s commit, every step stays grey, the cause is its own, and GitHub is asked for nothing more', { timeout: 600000 }, async () => {
    const by = (l) => l.reduce((o, x) => ({ ...o, [x.what]: (o[x.what] || 0) + 1 }), {}); const on = async (re) => (await phoneOn(CASES.find((x) => re.test(x.name)))).phone; const turned = await on(/second parent$/); const plain = await on(/^the same work merged as GitHub/);
    assert.equal(plain.all_grey, null, 'an ordinary merge greys everything'); assert.ok(typeof turned.all_grey === 'string' && /[a-z]{3}/i.test(turned.all_grey), 'no cause'); assert.equal(turned.steps.filter((x) => x.confirmed).length, 0); const revert = await on(/^a revert of a commit that isn't here$/); assert.notEqual(turned.all_grey, revert.all_grey, 'it gives a revert\'s cause');
    const was = by(plain.asked); assert.deepEqual(Object.entries(by(turned.asked)).filter(([k, n]) => n > (was[k] || 0)), [], `asked for more than after an ordinary merge: ${JSON.stringify(was)}`);
  });
  test('AC2: a question the door doesn\'t know, or one asked outside any step, stops the reader and is named by its kind, with none of the records\' words', async () => {
    const { s } = await given(); for (const [how, kind] of [['unknown', 'no-such-kind'], ['outside', null]]) { const r = await prove('rebuild', { ...moment(s), ask: how }, { fails: true }); assert.notEqual(r.code, 0, `${how}: the reader went on`); if (kind) assert.match(r.said, new RegExp(kind)); else assert.match(r.said, /outside/i); assert.doesNotMatch(r.said, /sample step|sample memo|A sample/i); }
  });
  test('AC5: with any one kind of key left out of the notes, building from the notes fails', { timeout: 1200000 }, async (t) => {
    const { s } = await given(); const { whole, re } = await noted(); const asked = [...new Set(re.steps.flatMap((x) => x.notes.map((n) => n.kind)))]; const quiet = []; for (const k of asked) { const r = await prove('rebuild', { ...moment(s), 'leave-out': k }); if (!rebuilt(whole, r, CUT).length) quiet.push(k); } const kinds = await kindsOfKey(); assert.ok(REASONED.every((k) => KINDS.includes(k))); t.diagnostic(`left out one at a time: ${asked.join(', ')}; never asked on the sample: ${kinds.filter((k) => !asked.includes(k)).join(', ') || 'none'}`); assert.deepEqual(quiet, []);
  });
  // The trial's audit planted these three and its cases saw none (reviews/S-038/repeated-trial/_audit-round1.md, point 3).
  for (const [what, says] of [['steps', 'the notes of another step it read'], ['ahead', 'the notes of what was worked out ahead']]) test(`AC2 and AC5: a step that doesn't take on ${says} can't be built from its own: the check sees it`, async () => {
    const { s } = await given(); const { whole } = await noted(); assert.ok(rebuilt(whole, await prove('rebuild', { ...moment(s), forget: what }), CUT).length, 'planted, and every step still comes out of its notes: nothing guards this rule (README.md, "The command that only prints")');
  });
  test('AC3: a phone that forgets the words a changed file held before goes wrong: the check sees it', async () => {
    const l = CASES.filter((c) => c.former); assert.ok(l.length); for (const c of l) { const { whole, phone } = await phoneOn(c, { forget: 'former' }); assert.ok(wrongOf(whole, phone).length, `${c.name}: planted, and nothing goes wrong: this rule is unguarded`); }
  });
  for (const c of CASES.filter((x) => x.freeze)) test(`AC3 and AC5: ${c.name}: with the versions since the list unread it goes wrong: the check sees it`, { timeout: 300000 }, async () => {
    const { whole, phone } = await phoneOn(c, { forget: 'freeze' }); assert.ok(wrongOf(whole, phone).length, 'planted, and nothing goes wrong: the freeze mend\'s first half is unguarded');
  });
  for (const c of CASES.filter((x) => x.untouched)) test(`AC3 and AC5: ${c.name}: what no newer record touches reads the same in full; without "${c.untouched}" in the notes it doesn't`, async () => {
    const { whole, phone } = await phoneOn(c); assert.ok(Array.isArray(phone.untouched) && phone.untouched.length > 10, 'the setting: hardly a step untouched'); assert.deepEqual(otherwise(whole, phone), []); const less = await phoneOn(c, { 'leave-out': c.untouched }); assert.ok(otherwise(less.whole, less.phone).length, `nothing shows that "${c.untouched}" is needed`);
  });
  test('AC5: every key the old records answer is told by a mark, by the list or by main\'s tree; notes and marks read back lose nothing; 3 bytes a mark', async () => {
    const { s, set, dir } = await given(); const k = await prove('keys', { ...moment(s), set: dir }); assert.ok(k.answered > 100, `the setting: the old records answer ${k.answered} keys`); assert.deepEqual(k.untold, []); assert.deepEqual(k.read_back, { notes: true, answers: true, marks: true }); assert.equal(Buffer.from(set.open('new').marks, 'base64').length, k.marks * 3); assert.ok(k.packed <= 90e3, `${k.packed} bytes`);
  });
  test('AC3: the phone is given the set\'s files and what GitHub answers, and asks for nothing that TABLE-40 doesn\'t list', { timeout: 600000 }, async () => {
    const seen = new Set(); for (const name of ['five pushes of memos', 'an old spec changed and changed back', 'an open branch deleted', 'a pull request opened from an old commit']) { const c = CASES.find((x) => x.name === name); assert.ok(c, `the setting: ${name}`); const { phone } = await phoneOn(c); assert.ok(Array.isArray(phone.asked) && phone.asked.length, `${name}: nothing asked`); for (const a of phone.asked) seen.add(a.what); } assert.deepEqual([...seen].filter((x) => !GITHUB.includes(x)), []);
  });
  test('AC3: with the old records\' files taken out of the set\'s folder the phone\'s answer is the same, for it never had them', async () => {
    const c = CASES.find((x) => x.name === 'five pushes of memos'); const { s: was, dir } = await given(); const s = copy(was); c.newer(s); const m = moment(s, NOW); const a = await prove('phone', { ...m, set: dir }); fs.rmSync(`${dir}-less`, { recursive: true, force: true }); fs.cpSync(dir, `${dir}-less`, { recursive: true }); for (const f of fs.readdirSync(`${dir}-less`)) if (/-reads\./.test(f)) fs.rmSync(`${dir}-less/${f}`); const b = await prove('phone', { ...m, set: `${dir}-less` }); assert.deepEqual(b.steps, a.steps);
  });
  for (const c of CASES) test(`J2: ${c.name}: no step confirmed that the full reading has otherwise`, { timeout: 300000 }, async () => {
    const { set, whole, phone } = await phoneOn(c); assert.deepEqual(wrongOf(whole, phone), []); if (c.gone) { const l = set.open('list').built.value.events.map((e) => e.id).filter(c.gone); const has = new Set(whole.steps.map((x) => x.id)); assert.ok(l.length > 1 && !l.some((id) => has.has(id)), 'the setting: the list has both of the spec\'s steps, and the full reading neither'); assert.deepEqual(phone.steps.filter((x) => x.confirmed && l.includes(x.id)).map((x) => x.id), []); } if (c.all) { assert.ok(phone.all_grey, 'nothing says why all stays grey'); assert.equal(phone.steps.filter((x) => x.confirmed).length, 0); } else if (c.most) assert.ok(shareOf(phone, whole, CUT) >= 0.9); else if (c.frees !== false) assert.ok(shareOf(phone, whole, CUT) >= 0.5); assert.ok(set.cut);
  });
  for (const { name, gone } of made) test(`AC5: a phone that ignores its notes goes wrong: ${name}`, { timeout: 300000, skip: gone || false }, async () => { const c = CASES.find((x) => x.name === name); assert.ok(c, 'the list names a case that isn\'t there'); const { whole, phone } = await phoneOn(c, { ignore: 'notes' }); assert.ok(wrongOf(whole, phone).length, 'it bit, and no longer does'); });
  test('AC5: every case of ours that must bite is there, and is like one that bit in the repeated trial', () => { assert.ok(made.length && real.length); assert.deepEqual(made.filter((x) => !CASES.some((c) => c.name === x.name) || !TRIAL.some(([n]) => n === x.like)).map((x) => x.name), []); });
});
