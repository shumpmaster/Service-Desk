// join-test: S-018/J16
// J16 — the session lines and handovers -> session items, At work now, SessionList and the handover
// kind (specs/S-018.md line 433; AC49, AC51, AC59). Real-on-real: cases/j16 hold Chief of Staff
// session lines and a handover copied from Service-Desk's main, each naming its source. The reader is
// run through the adapter's "read" kind; its result's `sessions` holds one J16 object per session.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runCase, readEvents, sessionFormErrors, checkValue, expectErrors } from './s018-lib.mjs';

const cases = loadCases('j16');

for (const { file, data } of cases) {
  test(`J16 ${data.case}: ${data.about}`, () => {
    const events = readEvents(data);
    const r = runCase(data);
    assert.ok(Array.isArray(r.sessions), `${file}: result.sessions is not a list (J16: "What the desk hands on per session")`);
    const form = r.sessions.flatMap((s, i) => sessionFormErrors(s).map((m) => `sessions[${i}]: ${m}`));
    assert.deepEqual(form, [], `${file}: sessions out of J16's form`);
    const errs = [];
    for (const x of data.expect_sessions) {
      const hit = r.sessions.filter((s) => s.session === x.match.session);
      if (hit.length !== 1) { errs.push(`${x.match.session}: ${hit.length} session objects, not 1`); continue; }
      for (const [f, w] of Object.entries(x.fields)) {
        const m = checkValue(f, w, hit[0][f], hit[0], events, data);
        if (m) errs.push(`${x.match.session}: ${m} — ${x.note}`);
      }
    }
    // The case's events, where it names any (J1's session start and handover kinds).
    errs.push(...expectErrors(data, events));
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('J16: a session start line with no end line is at work, and the reader makes no handover event for it', () => {
  const c = cases.find((x) => x.data.case === 'S018-J16-no-end');
  assert.ok(c, 'case S018-J16-no-end missing');
  const ev = readEvents(c.data);
  assert.equal(ev.filter((e) => e.kind === 'handover').length, 0, 'J1 awkward case (line 417): a session with no handover file has no handover event');
  assert.equal(ev.filter((e) => e.kind === 'session start').length, 1, 'J1: its start line is one session start');
});

test('J16: a session that handed on part of its work and carried on shows its handover and is still at work (both at once)', () => {
  const c = cases.find((x) => x.data.case === 'S018-J16-handover-at-work');
  assert.ok(c, 'case S018-J16-handover-at-work missing');
  const sid = c.data.expect_sessions[0].match.session;
  const s = runCase(c.data).sessions.find((x) => x.session === sid);
  assert.ok(s, `no session object for ${sid}`);
  assert.equal(s.ended_at, null, 'J16 awkward case (line 433): the session has no end line, so it is at work (AC49): `ended_at` null');
  assert.equal(s.handover, 'docs/handoff/2026-11-02-chief-of-staff-p002-2.md', 'J16 awkward case (line 433): its handover is shown: `handover` its path');
  const ev = readEvents(c.data);
  assert.equal(ev.filter((e) => e.kind === 'handover').length, 1, 'J16: its handover is one handover event');
});

test('J16: a session whose lines hold no helper line hands on an empty helper list, never a guess (What it took says so: rubric R9)', () => {
  const c = cases.find((x) => x.data.case === 'S018-J16-start-end');
  assert.ok(c, 'case S018-J16-start-end missing');
  const lines = Object.entries(c.data.projects[0].files).filter(([k]) => k.startsWith('sessions/chief-of-staff/'));
  assert.ok(lines.length === 1 && !/"event": "helper"/.test(lines[0][1]), 'the case\'s session lines are to hold no helper line');
  const s = runCase(c.data).sessions.find((x) => x.session === c.data.expect_sessions[0].match.session);
  assert.ok(s, 'no session object');
  assert.deepEqual(s.helpers, [], 'J16: "helpers": [ … as their lines record them ]: none recorded, so an empty list');
});
