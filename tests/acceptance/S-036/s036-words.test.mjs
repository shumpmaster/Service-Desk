// S-036 AC2, AC3 and AC4: the words, outcomes, openers and review rounds that the records hold, in the reader and in the
// phone's list. Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { records, SID, T, BODY } from './s036-records.mjs';
import { readOf } from './s036-read.mjs';
import { openDesk, close, clockOf, listOf, words, PROJECT, SD } from './s036-desk.mjs';

after(close);
const NR = 'not recorded'; const r = records(); const id = (e) => e.id.split('/').slice(2).join('/'); const same = (v) => String(v).toLowerCase().replace(/[-_]/g, ' ').replace(/^the /, '');
const read = () => readOf(r, { pulls: r.pulls }); const at = (k) => { const l = read().filter((e) => id(e).startsWith(k)); return l; }; const one = (k) => { const l = at(k); assert.equal(l.length, 1, `${l.length} steps for ${k}, not 1`); return l[0]; };
const about = (path) => read().filter((e) => String(e.source).includes(path) && e.kind !== 'commit');

test('AC2: a drafted spec and a registered experiment show the word their file held; a filled `frozen:` line is "frozen", an empty one and the form\'s sample text aren\'t', () => {
  const word = (path) => { const l = about(path); assert.ok(l.length, `no step for ${path}`); return l[0].state_word.toLowerCase(); };
  assert.deepEqual(['EXP-101-filled', 'EXP-102-empty', 'EXP-103-form'].map((f) => word(`experiments/${f}.md`)), ['frozen', 'unknown', 'unknown']); assert.equal(word('specs/S-013.md'), 'draft');
});
test('AC2: a source check whose first line is exactly `Verdict: PASS` or `Verdict: FAIL` shows it, whatever it quotes lower down; another first line stays unknown', () => {
  assert.deepEqual([101, 102, 103].map((n) => about(`research/Q-${n}-source-check.md`)[0].state), ['passed', 'failed', 'unknown']);
});
test('AC3: a review\'s `Outcome:` line counts after blank lines too', () => { assert.equal(one('review/reviews/45/reviewer.md').outcome, 'The blank lines hide nothing'); assert.equal(one('review/reviews/45/critic.md').outcome, 'The next line says it'); });
test('AC3: a merge\'s outcome is its own `Outcome:` line, wherever it stands; else its pull request\'s, as that one\'s own step takes it; else "not recorded"', () => {
  assert.equal(one(`merge/${r.of.m42}`).outcome, 'The merge says so itself'); assert.equal(one('pull request/43').outcome, 'The sample now keeps its rows.', 'the setting: the pull request\'s own step takes the first sentence after what failed');
  assert.equal(one(`merge/${r.of.m43}`).outcome, 'The sample now keeps its rows.'); assert.equal(one(`merge/${r.of.m44}`).outcome, NR); assert.equal(one(`merge/${r.of.m41}`).outcome, NR, 'a merge whose pull request isn\'t known');
});
test('AC3: who opened a pull request is the author of its newest commit at that moment, reconstructed; with none that old, "not recorded"', () => {
  const p = one('pull request/46'); assert.equal(p.who, 'builder', 'its newest commit now is the design reviewer\'s, made after the opening'); assert.ok([].concat(p.reconstructed).some(Boolean), 'not marked reconstructed'); assert.equal(one('pull request/47').who, NR);
});
test('AC3: a session named by its file\'s path is that session', () => { assert.equal(one(`commit/${r.of.path}`).session.id, SID); });

test('AC4: each file under reviews/ added since 6 December with a line that is exactly a verdict is a step, whatever its name, folded into its folder\'s final verdict where there is one', () => {
  const FINAL = one('review/reviews/48/reviewer.md').id; const errs = [];
  for (const [path, state, outcome, into] of [['reviews/48/_reviewer-r1-verbatim.md', 'failed', 'The first round found three faults', FINAL], ['reviews/48/_design-page-round2.md', 'passed', 'The second round found the page right', FINAL], ['reviews/48/a-form-not-yet-invented.txt.md', 'passed', 'A new form is read too', FINAL], ['reviews/S-040-pieces/_critic-round1.md', 'failed', 'The piece stands alone', null]]) {
    const l = about(path).filter((e) => e.kind === 'review'); if (l.length !== 1) { errs.push(`${path}: ${l.length} steps`); continue; } const e = l[0]; if (e.state !== state) errs.push(`${path}: ${e.state}`); if (e.outcome !== outcome) errs.push(`${path}: outcome ${e.outcome}`); if (e.rolls_into !== into) errs.push(`${path}: folded into ${e.rolls_into}`);
  }
  assert.deepEqual(errs, []);
});
test('AC4: who reviewed is the role the file\'s name or folder gives, else "not recorded"', () => {
  const who = (path) => { const l = about(path); return l.length ? same(l[0].who) : 'no step'; };
  assert.equal(who('reviews/48/_reviewer-r1-verbatim.md'), 'reviewer'); assert.match(who('reviews/48/_design-page-round2.md'), /^design( reviewer)?$/); assert.equal(who('reviews/S-040-pieces/_critic-round1.md'), 'critic'); assert.equal(who('reviews/48/a-form-not-yet-invented.txt.md'), NR);
});
test('AC4: no step for a word-for-word copy of another verdict, for a file without such a line, or for one from before 6 December', () => {
  assert.ok(about('reviews/48/_reviewer-r1-verbatim.md').length, 'the setting: no round is read yet, so nothing can be told apart'); for (const f of ['reviews/48/_reviewer-r3-verbatim.md', 'reviews/48/_plan-notes.md', 'reviews/40/_reviewer-round1.md']) assert.deepEqual(about(f).map((e) => e.id), [], f); assert.equal(about('reviews/48/reviewer.md').length, 1);
});

// The phone, from a list the job made in the full history. It holds the steps after the list was checked against main too.
let desk; const phone = async () => { if (desk) return desk; desk = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), before: await listOf(SD, r, r.plain) }); await desk.pass(130000); await desk.unfold(); return desk; };
test('AC2 on the phone: a spec main holds as frozen has its "A spec is frozen" step, dated by the first commit on main\'s own line that says so, also where main got it days after its `frozen_at`; and its draft shows the word it was filed with', async () => {
  const d = await phone(); const all = d.rows().map((e) => [e.attrs['data-event'], d.say(e.attrs['data-event'])]); const of = (s, re) => all.filter(([k, t]) => k.includes(`specs/${s}.md`) && re.test(t)).map(([, t]) => t);
  const errs = []; const frozen = (s, when) => { const l = of(s, /spec is frozen/i); if (l.length !== 1) errs.push(`${s}: ${l.length} "A spec is frozen" steps among ${JSON.stringify(of(s, /./))}`); else if (!l[0].includes(clockOf(when))) errs.push(`${s}: dated otherwise than ${clockOf(when)}: ${l[0]}`); };
  frozen('S-011', T(480)); frozen('S-012', T(400)); if (of('S-013', /spec is frozen/i).length) errs.push('S-013 is only a draft');
  for (const [s, word] of [['S-011', /\bdraft\b/i], ['S-012', /\bfrozen\b/i], ['S-013', /\bdraft\b/i]]) { const l = of(s, /spec is drafted/i); if (s === 'S-012' && !l.length) continue; if (l.length !== 1 || !word.test(l[0].replace(/spec is drafted|Drafted, then frozen|Frozen before main held it|Only a draft/gi, '')) || /Unknown/.test(l[0])) errs.push(`${s}'s draft: ${l}`); }
  assert.deepEqual(errs, []);
});
test('AC2 on the phone: an experiment shows what its file held when it was registered, not what it holds now', async () => {
  const d = await phone(); const t = (n) => (d.rows().map((e) => [e.attrs['data-event'], d.say(e.attrs['data-event'])]).find(([k]) => k.includes(`experiments/EXP-${n}`)) || [0, 'no row'])[1]; assert.match(t('101-filled'), /\bfrozen\b/i); assert.match(t('104-later'), /Unknown/, 'its `frozen:` line was filled in only later');
});
test('AC4 on the phone: the rounds are in the fold of their folder\'s final verdict, and the one with none has a row of its own', async () => {
  const d = await phone(); assert.ok(d.say('review/reviews/S-040-pieces/_critic-round1.md'), 'the round with no final verdict has no row'); const FINAL = 'review/reviews/48/reviewer.md'; const ROUNDS = [['reviews/48/_reviewer-r1-verbatim.md', /\bFailed\b/], ['reviews/48/_design-page-round2.md', /\bPassed\b/], ['reviews/48/a-form-not-yet-invented.txt.md', /\bPassed\b/]];
  const lone = () => ROUNDS.filter(([p]) => d.row(p)).map(([p]) => p); assert.deepEqual(lone(), [], 'a folded round has a row of its own'); const f = await d.show(FINAL); assert.ok(f, 'nothing is folded into the final verdict'); const steps = d.within(FINAL).filter((e) => /review\//.test((e.attrs || {})['data-event'] || ''));
  for (const [p, word] of ROUNDS) { const l = steps.filter((e) => e.attrs['data-event'].endsWith(`/${p}`)); assert.equal(l.length, 1, `${p}: ${l.length} steps in the fold: ${f.open}`); assert.match(words(l[0]), word, p); } assert.deepEqual(lone(), [], 'opened, a folded round is a row of its own');
});
