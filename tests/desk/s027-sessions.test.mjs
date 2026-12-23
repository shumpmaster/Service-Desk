// S-027 AC3, AC4; S-020 AC51: a list drawn from a ready-made set loses no event as it is built again on a phone that has not
// read what the set was made from beside its records: the session lines (S-001 J13) and the pull requests (J12).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { keptReadOf } from '../../src/lib/ready.js';
import { createPageReader, pageFileClass } from '../../src/lib/scheduler.js';
import { parseRecord } from '../../src/lib/model.js';
import { judgePulls } from '../../src/lib/pulls.js';
import { listedEvents } from '../../src/lib/sessionevents.js';
import { pageModel } from '../../src/lib/tl-page.js';
import { makeSet } from '../../src/tools/ready-list.mjs';
import { deskWorld } from '../../src/public/timeline.js';
import { FIXED_AT, fixedPulls, makeRepo } from './ready-records.mjs';
import { SD } from './helpers.mjs';

const dir = mkdtempSync(join(tmpdir(), 'sessions-'));
after(() => rmSync(dir, { recursive: true, force: true }));
const ENDED = 'session_02NamedNamedNamedNamed0';
const OPEN = 'session_03OpenOpenOpenOpenOp0';
const fileOf = (sid) => `sessions/chief-of-staff/${sid}.jsonl`;
const line = (o) => `${JSON.stringify(o)}\n`;
const git = makeRepo(dir, [
  { on: 'main', by: 'chief-of-staff', at: '2026-10-06T10:30:00Z', message: `Two sessions\n\nAgent-Session: ${ENDED}`, files: {
    // one whose own lines name its piece of work, with a handover only its session places, and one still open
    [fileOf(ENDED)]: line({ event: 'start', session: ENDED, time: '2026-10-05T12:00:00Z', doing: 'Choosing the bell', name: 'The bell', project: ['P-001'] })
      + line({ event: 'end', session: ENDED, time: '2026-10-05T13:00:00Z', usage: null }),
    [fileOf(OPEN)]: line({ event: 'start', session: OPEN, time: '2026-10-06T09:00:00Z', doing: 'Trying the bell', project: ['P-001'] }),
    'docs/handoff/2026-10-05-the-bell.md': `# The bell is chosen\n\nWritten by the Chief of Staff (${ENDED}) for the next one.\n`,
  } }]);
const HEAD = git(['rev-parse', 'main']).trim();
const given = fixedPulls(SD, git);
const set = makeSet({ project: SD, dir, commit: HEAD, pulls: given, at: FIXED_AT, run: '7' });
const SET = set.list.built.value;
const now = Date.parse(FIXED_AT);
const tree = new Map(git(['ls-tree', '-r', '-z', 'main']).split('\0').filter(Boolean).map((l) => [l.slice(l.indexOf('\t') + 1), { sha: l.split(/\s/)[2] }]));
const lines = (sid, more = '') => [fileOf(sid), parseRecord('cos-session', git(['show', `main:${fileOf(sid)}`]) + more, fileOf(sid))];
const READ = { list: judgePulls(given.pages[0]).pulls, reach: 'whole', tooMany: false, left: [], current: true, unread: false };

/** A new phone's desk over the set: `page(records, pulls)` draws the project's page from what the phone itself has read so far. */
function phone(open = given.open) {
  const reader = createPageReader({ classOf: pageFileClass, now: () => now });
  assert.ok(reader.restore(keptReadOf(set.reads, { ...set.list.built, turns: set.list.turns })));
  // what the phone reads itself before its list is built again: the branches, and the one record the set leaves out, not UTF-8 as written
  reader.head(HEAD);
  assert.equal(reader.done(), false);
  for (let cycle = 1; !reader.done() && cycle < 5; cycle += 1) {
    const items = reader.plan(Infinity, { cycle, head: HEAD, tree });
    reader.apply(items, items.map((i) => (i.k === 'branches' ? { ok: true, next: null, list: set.reads.keep.branches.list } : { ok: true, text: git(['cat-file', 'blob', i.sha]) })), cycle);
  }
  assert.equal(reader.done(), true);
  const desk = { states: new Map(), openedAt: now, pageReads: () => ({ head: reader.cur, version: reader.version, drawable: true, done: true, lineWhole: true, commits: reader.state.commits, keptAt: null, at: now,
    built: reader.built, setBuilt: (b) => reader.setBuilt(b), form: () => reader.form(SD.repo) }) };
  return (records = [], pulls = READ) => {
    const snap = { tree, records: new Map(records), history: new Map(), head: HEAD, headAt: null, pullPages: open, checkPages: [], cards: new Map(), pulls };
    return deskWorld([{ project: SD, model: null, snap }], desk, now).pages[SD.repo];
  };
}
const byId = (events) => Object.fromEntries(events.map((e) => [e.id, e]));
const listed = (pg) => listedEvents(pg.events, pg.sessions).map((e) => e.id).sort();
const model = (pg) => pageModel({ now, tz: 'UTC', project: SD.repo, ...pg, unreadParts: null, read: { ok: FIXED_AT }, runsActive: [] });

test('a phone that has read no session lines keeps every session and handover of the set, each as it was, and says nobody is at work until it has', () => {
  const page = phone();
  const first = page();
  assert.notEqual(first.events, SET.events, 'the list was built again');
  assert.deepEqual(byId(first.events), byId(SET.events));
  assert.deepEqual(listed(first), listedEvents(SET.events, SET.sessions).map((e) => e.id).sort());
  for (const id of [`session start/${ENDED}`, 'handover/docs/handoff/2026-10-05-the-bell.md']) assert.ok(listed(first).includes(`${SD.repo}/${id}`), id);

  // the set's word that a session is at work is not this phone's: At work now goes on checking
  const m = model(first);
  assert.deepEqual([m.parts.sessions, m.openSessions, m.atWork.sessions], [false, [], []]);
  assert.ok(m.sessions.some((s) => s.session === ENDED), 'a tap on a start opens its session');

  // the lines come one by one: nothing goes in between, and what they say replaces what the set said
  const ended = lines(OPEN, line({ event: 'end', session: OPEN, time: '2026-10-06T11:00:00Z', usage: null }));
  const some = page([ended]);
  // (one still at work is on no project's list, S-025 AC8; ended, it is placed by its own record)
  const now_ = [...listed(first), `${SD.repo}/session start/${OPEN}`].sort();
  assert.deepEqual(listed(some), now_);
  assert.equal(byId(some.events)[`${SD.repo}/session start/${OPEN}`].state, 'done');
  assert.equal(byId(some.events)[`${SD.repo}/session start/${ENDED}`].title, 'Choosing the bell');
  const all = page([...tree.keys()].filter((p) => p.startsWith('sessions/')).map((p) => (p === fileOf(OPEN) ? ended : lines(/([^/]+)\.jsonl$/.exec(p)[1]))));
  assert.deepEqual(listed(all), now_);
  assert.equal(model(all).parts.sessions, true);
});

test('a session whose file has left main leaves the list', () => {
  const kept = tree.get(fileOf(ENDED));
  tree.delete(fileOf(ENDED));
  try { assert.ok(!listed(phone()()).includes(`${SD.repo}/session start/${ENDED}`)); } finally { tree.set(fileOf(ENDED), kept); }
});

test('until the phone has read the pull requests, or while it can\'t, the set\'s list stays whole and is not called current', () => {
  const page = phone();
  const unread = { list: null, reach: 'part', tooMany: false, left: [], current: false, unread: true };
  for (const pulls of [unread, { ...unread, unread: false, failure: 'cloudflare', failedAt: now }]) {
    const pg = page([], pulls);
    assert.deepEqual(byId(pg.events), byId(SET.events));
    assert.equal(pg.unread.records, true);
  }
  assert.deepEqual(byId(page().events), byId(SET.events), 'then it is built again, with them');
});
