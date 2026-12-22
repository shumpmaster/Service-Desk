// join-test: S-018/J1
// J1 — the records -> the event reader (specs/S-018.md lines 265-418). Real-on-real: each case in
// cases/j1/ holds records copied from the four projects' files and GitHub's objects, each naming its
// source (repository, path or object, and the commit or read date). The reader is run on them through
// the adapter (README, "The adapter contract"); every event it hands on must be in J1's form (line 266)
// and the case's expectations, each citing the J1 line it holds, must hold.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, readEvents, expectErrors } from './s018-lib.mjs';

const cases = loadCases('j1');

test('J1: the case set is there and every case names its sources', () => {
  assert.ok(cases.length >= 20, `only ${cases.length} J1 cases`);
  for (const { file, data } of cases) {
    assert.equal(data.kind, 'read', `${file}: kind`);
    assert.ok(Array.isArray(data.sources) && data.sources.length > 0, `${file}: names no source`);
    for (const s of data.sources) assert.ok(s.repo && (s.path || s.object) && (s.commit || s.read), `${file}: source ${JSON.stringify(s)} lacks repository, path or object, or commit`);
    assert.ok(Array.isArray(data.expect) && data.expect.length > 0, `${file}: no expectation`);
  }
});

for (const { file, data } of cases) {
  test(`J1 ${data.case}: ${data.about}`, () => {
    const events = readEvents(data);
    const errs = expectErrors(data, events);
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}
