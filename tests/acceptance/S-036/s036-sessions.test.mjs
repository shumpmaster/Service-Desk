// join-test: S-036/J1
// S-036 AC1 and J1: a session's lines and commits -> its state, in the reader, in the phone's list and on home.
// Check author, from the frozen spec, before any work exists.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { people, S, T } from './s036-people.mjs';
import { readOf, sessionsOf } from './s036-read.mjs';
import { openDesk, close, words, storage, database, clockOf, chicago, PROJECT, SD, ML, PO, PF, NOW, HOUR } from './s036-desk.mjs';
import { smallProject, portfolio, add, lines, sessionFile, iso, drop, commitTo } from './s036-repo.mjs';
import { makeSet } from '../S-027/s027-set.mjs';

after(close);
const NONE = 'No end recorded'; const HANDED = 'Handed over, no end recorded';
const starts = (r, o) => new Map(readOf(r, o).filter((e) => e.kind === 'session start').map((e) => [e.id.match(/session_\w+/)[0], e]));
const said = (m, id) => { const e = m.get(id); assert.ok(e, `no step for ${id}`); return [e.state, e.state_word]; };

test('AC1: with a start and no end, "Running" only while it recorded something in the last 24 hours; else "Handed over, no end recorded" or "No end recorded", both `other`', () => {
  const m = starts(people());
  assert.deepEqual(Object.fromEntries(['almost', 'branch', 'named', 'back', 'silent', 'handed', 'reopen', 'ended', 'twice'].map((k) => [k, said(m, S[k])])), {
    almost: ['running', 'Running'], // silent for 23 hours
    branch: ['running', 'Running'], // handed over 30 hours ago; its one commit since is on a branch, an hour ago
    named: ['running', 'Running'], back: ['running', 'Running'], // opened again 3 hours ago
    silent: ['other', NONE], handed: ['other', HANDED], reopen: ['other', NONE], // opened again, silent for 29 hours
    ended: ['done', 'Done'], twice: ['done', 'Done'] });
});
test('AC1: the hours are counted at the moment of the read, from its last recorded work: at 23 hours and 50 minutes "Running", at 24 and 10 not; and "Running" again once it records again', () => {
  const r = people(); const at = (h) => ({ now: T(23) + h * HOUR }); // `almost`'s last work is at T(23)
  assert.deepEqual(said(starts(r, at(23 + 5 / 6)), S.almost), ['running', 'Running']); assert.deepEqual(said(starts(r, at(24 + 1 / 6)), S.almost), ['other', NONE]);
  add(r, [{ at: T(0.5), who: 'chief-of-staff', message: `P-001: its lines, again\n\nMilestone: M1\nAgent-Session: session_00Filer`, files: { [sessionFile(S.silent)]: lines(S.silent, ['start', T(27), { name: 'Went silent', project: ['P-001'] }], ['helper', T(25)], ['helper', T(0.6)]) } }]);
  add(r, [{ at: T(0.4), who: 'chief-of-staff', message: `P-001: one more of its own\n\nMilestone: M1\nAgent-Session: ${S.handed}`, files: { 'docs/more.md': 'more\n' } }]);
  const m = starts(r); assert.deepEqual([said(m, S.silent), said(m, S.handed)], [['running', 'Running'], ['running', 'Running']], 'by a line of its own, and by a commit of its own on main');
});
test('J16: no end is made up: `ended_at` stays empty for a session with no end after its last start, and is the last end for one that ended', () => {
  const m = new Map(sessionsOf(people()).map((s) => [s.session, s])); const ends = (k) => m.get(S[k]).ended_at;
  assert.deepEqual(['silent', 'handed', 'almost', 'branch', 'reopen', 'back', 'named'].map((k) => [k, ends(k)]).filter(([, e]) => e !== null), []);
  assert.deepEqual([ends('twice'), ends('ended')].map(Date.parse), [T(28), T(10)]);
});

const setOf = (r, x = {}) => makeSet(r, { at: iso(NOW - 5 * 60000), ...x });
const others = () => ({ [ML]: smallProject(ML, {}), [PO]: smallProject(PO, {}), [PF]: portfolio() });
const row = (d, id) => d.say(`session start/${id}`);
test('AC1 on the phone: each of them is in the list, the open ones with the newer keys too, in those words; one with no end shows the time of its last recorded work', async () => {
  const r = people(); const set = await setOf(r); const d = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), before: (gh) => gh.putSet(SD, set) }); await d.pass(70000); await d.unfold(); const errs = [];
  for (const [k, want, last] of [['almost', /\bRunning\b/], ['branch', /\bRunning\b/], ['back', /\bRunning\b/], ['named', /\bRunning\b/], ['silent', NONE, T(25)], ['handed', HANDED, T(26)], ['reopen', NONE, T(29)], ['ended', /\bDone\b/], ['twice', /\bDone\b/]]) {
    const x = row(d, S[k]); if (!x) { errs.push(`${k}: not in the list`); continue; }
    if (!(want instanceof RegExp ? want.test(x) : x.includes(want))) errs.push(`${k}: "${x}" doesn't say ${want}`); if (want === NONE && x.includes(HANDED)) errs.push(`${k} never handed over`); if (last && /\bRunning\b/.test(x)) errs.push(`${k}: Running`);
    if (last && !x.includes(clockOf(last))) { if (!((await d.card(SD, `session start/${S[k]}`)) || '').includes(clockOf(last))) errs.push(`${k}: the time of its last recorded work, ${chicago(last)}, is neither on its row nor in its sheet: ${d.sheet()}`); await d.go(PROJECT(SD)); await d.unfold(); }
  }
  assert.deepEqual(errs, []);
});
test('AC1: one opened again adds its sittings up in "Session took" and says how many', async () => {
  const r = people(); const set = await setOf(r); const d = await openDesk({ samples: { [SD]: r }, hash: PROJECT(SD), before: (gh) => gh.putSet(SD, set) }); await d.pass(70000);
  const x = await d.card(SD, `session start/${S.twice}`); assert.match(x || '', /Sat down again/, 'the setting: its sheet');
  assert.match(x, /took:? 3 h( 0?0 min)?\b/i, `two sittings of 2 hours and 1: ${x}`); assert.match(x, /\b(2|two) sittings\b/i);
});
test('AC1: the phone works it out from the list\'s times: with the same list and nothing new, a session silent for 23 hours reads "No end recorded" two hours later, and leaves At work now and home', async () => {
  const r = people(); const samples = { [SD]: r, ...others() }; const set = await setOf(r); const phone = { store: storage(), base: database() }; const at = (hash, now) => openDesk({ samples, hash, at: now, ...phone, before: (gh) => gh.putSet(SD, set) });
  const NAMES = { almost: 'Almost a day', silent: 'Went silent', handed: 'Handed over', reopen: 'Opened again', ended: 'Over and done', twice: 'Sat down again' };
  const look = async (now) => { let d = await at(PROJECT(SD), now); await d.pass(70000); await d.unfold(); const list = row(d, S.almost); const sent = d.ready('list').length; await d.go(`${PROJECT(SD)}/s/sessions/P-001`); const sheet = d.sheet(); d = await at('#/t/', now); await d.pass(70000); const calm = d.by('data-k', 'tl-home').map(words).join(' '); return { list, sheet, calm, sent }; };
  const a = await look(NOW); assert.match(a.list || '(no row)', /\bRunning\b/); assert.ok(a.sheet.includes(NAMES.almost), a.sheet); assert.ok(a.calm.includes(NAMES.almost), `home names what is at work: ${a.calm}`);
  for (const k of ['silent', 'handed', 'reopen', 'ended', 'twice']) assert.ok(!a.calm.includes(NAMES[k]), `home names ${NAMES[k]} as at work: ${a.calm}`);
  const b = await look(NOW + 2 * HOUR); assert.equal(b.sent, 0, 'the setting: a second opening asks for no list'); assert.ok(b.list.includes(NONE) && !/\bRunning\b/.test(b.list), b.list); assert.ok(!b.calm.includes(NAMES.almost), `home still names it: ${b.calm}`);
  // in the list of all sessions, no silent one stands as at work: what is said of each comes with its name
  const part = (s, n) => { const i = s.indexOf(n); return s.slice(Math.max(0, i - 60), i + 160); }; assert.ok(!/\bRunning\b/.test(part(b.sheet, NAMES.almost)), part(b.sheet, NAMES.almost)); assert.ok(b.sheet.includes(NONE), b.sheet);
});
