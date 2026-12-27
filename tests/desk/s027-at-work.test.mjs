// S-027 AC4, AC6; S-020 AC49: At work now on a new phone filled from a ready-made list. The session files that say who is at work
// are read before the review verdicts; a session the list holds as ended is known, unless its file has changed on main since.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEW, S, at, github, merged, opening, phoneOf, sessionBlobs } from './s027-opening.mjs?sessions';
import * as few from './s027-opening.mjs';
import { endedInList } from '../../src/lib/sessionevents.js';
import { pageNode, sessionsNode } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';

const blobs = sessionBlobs();
const names = (call) => (call.body.blobs || []).map((b) => blobs.get(b)).filter(Boolean).sort();
const ofSessions = (o) => o.asked.filter((c) => names(c).length);

test('main moved on: the open, changed and new session files go in one of the first minute\'s calls, before most of the verdicts, and At work now is known at once', async () => {
  const o = await opening(at, github(NEW, merged, { pulls: 'answers' }), phoneOf(), null, null, { on: true }, true);
  await o.look(5);
  const m = o.model();
  assert.equal(m.parts.sessions, true, 'no longer checking');
  // the one the set held open has ended; the unchanged one that had ended needs no read; the one opened again after its end is at work (S-036 AC1)
  assert.deepEqual(m.openSessions.map((s) => s.session), [S.again]);
  const ended = (sid) => m.sessions.find((s) => s.session === sid).ended_at;
  assert.deepEqual([ended(S.open), ended(S.ended)], ['2026-10-06T12:36:00Z', '2026-10-06T08:30:00Z']);
  const [first, ...rest] = ofSessions(o);
  assert.deepEqual([names(first), rest], [['again', 'fresh', 'open'], []]);
  assert.ok(first.body.blobs.length <= 25);
  // no call more than AC8 allows a page filling from a set, and what waits was asked for before
  assert.ok(o.asked.length <= 12, `${o.asked.length} calls`);
  assert.ok(o.asked.indexOf(first) > 0);
  await o.stop();
});

test('home opened first, so the desk\'s first calls may have gone to its own records: At work now is known with the next minute\'s', async () => {
  const o = await opening(at, github(NEW, merged, { pulls: 'answers' }), phoneOf());
  let secs = 0;
  for (; secs < 130 && !o.model().parts.sessions; secs += 5) await o.look(5);
  assert.ok(secs <= 125, `after ${secs} s`);
  await o.stop();
});

test('their read fails: nobody is told as at work or as ended on the set\'s word, and it goes on checking; read, it says', async () => {
  const gh = github(NEW, merged, { pulls: 'answers' });
  let refuse = true;
  const f = (url, init) => (refuse && ['again', 'open', 'fresh'].includes(blobs.get(String(url).split('/').pop())) ? new Response('{}', { status: 502 }) : gh.f(url, init));
  const o = await opening(at, { ...gh, f }, phoneOf());
  for (const s of [0, 5, 60]) {
    await o.look(s);
    const m = o.model();
    assert.equal(m.parts.sessions, false);
    assert.deepEqual([m.openSessions, m.atWork.sessions], [[], []]);
    assert.doesNotMatch(textOf(sessionsNode(m)), /At work since|Ended \d/);
  }
  refuse = false;
  await o.look(240);
  assert.equal(o.model().parts.sessions, true);
  await o.stop();
});

test('S-020 AC49, S-027 AC2: the pull requests refused, the list can\'t be built again: the row says what is known and what can\'t be checked, with a still mark, for as long as it lasts; answered, it says who is at work', async () => {
  const say = { pulls: 'refused' };
  const o = await opening(at, github(NEW, merged, say), phoneOf(), null, null, { on: true }, true);
  const find = (x) => (!x || typeof x !== 'object' ? null : x.attrs && x.attrs['data-k'] === 'tl-at-work' ? x : x.children.map(find).find(Boolean));
  const row = () => { const x = find(pageNode(o.model())); return [x.children[0].attrs.class, textOf(x).trim()]; };
  for (const [secs, words] of [[5, 'AI sessions: can’t check'], [60, 'The pipeline: no run on GitHub · AI sessions: can’t check'], [600, 'The pipeline: no run on GitHub · AI sessions: can’t check']]) {
    await o.look(secs);
    const [dot, text] = row();
    assert.deepEqual([dot, text.replace(/^At work now\s*/, '')], ['d unknown', words]);
    const sheet = textOf(sessionsNode(o.model()));
    assert.match(sheet, /AI sessions: can’t check/);
    assert.doesNotMatch(sheet, /At work since|Ended \d|None at work/);
    if (secs > 5) assert.doesNotMatch(sheet, /Checking/);
  }
  say.pulls = 'answers';
  for (let n = 0; n < 70 && !o.model().parts.sessions; n++) await o.look(60);
  assert.equal(row()[0], 'd');
  assert.match(row()[1], /1 session at work here/); // the one opened again after its end (S-036 AC1)
  await o.stop();
});

test('ended by the list\'s word only where the file is still the one the set was made from', () => {
  const path = `sessions/chief-of-staff/${S.ended}.jsonl`;
  const value = (ended_at) => ({ events: [{ kind: 'session start', session: { id: S.ended }, source: `${path}:1@${'a'.repeat(40)}` }], sessions: [{ session: S.ended, ended_at }] });
  const tree = new Map([[path, { sha: 'x' }]]);
  const done = '2026-10-06T08:30:00Z';
  assert.equal(endedInList(value(done), { [path]: 'x' }, tree, path), true);
  for (const [v, shas] of [[value(done), { [path]: 'y' }], [value(done), {}], [value(done), null], [value(null), { [path]: 'x' }], [null, { [path]: 'x' }]]) assert.equal(endedInList(v, shas, tree, path), false);
});

test('a phone that holds no list keeps the order it had, however few the session files: the specs first', async () => {
  const none = () => ({ failed: true });
  const o = await few.opening(few.at, few.github(few.NEW, few.merged, { pulls: 'answers' }), few.phoneOf(), null, none);
  await o.look(65);
  const [specs, sessions] = [few.filesOf('specs/'), few.filesOf('sessions/')];
  assert.ok(sessions.size > 0 && sessions.size <= 25);
  const order = o.asked.flatMap(({ body }) => body.blobs || []);
  const [spec, session] = [specs, sessions].map((files) => order.findIndex((b) => files.has(b)));
  assert.ok(spec >= 0 && session > spec, `spec ${spec}, session ${session}`);
  await o.stop();
});
