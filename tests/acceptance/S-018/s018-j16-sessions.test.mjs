// join-test: S-018/J16
// J16 — the session lines and handovers -> session items, At work now, SessionList and the handover
// kind (specs/S-018.md line 433; AC49, AC51, AC59). Real-on-real: cases/j16 hold Chief of Staff
// session lines and a handover copied from Service-Desk's main, each naming its source. The reader is
// run through the adapter's "read" kind; its result's `sessions` holds one J16 object per session.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runCase, readEvents, sessionFormErrors, checkValue } from './s018-lib.mjs';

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
