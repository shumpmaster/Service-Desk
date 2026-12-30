// S-038: a set's new records in the read form without the page's whole reader (lib/newest.js readPart), held to that reader itself
// (lib/scheduler.js createPageReader): the same to the last key, on a made project's set cut in two.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openRepo, momentAt, readAt, setAt } from './S-038/history.mjs';
import { madeUp } from './S-038/made-up.mjs';
import { readPart } from '../../src/lib/newest.js';
import { createPageReader, pageFileClass } from '../../src/lib/scheduler.js';

test('the new records\' read form is the page reader\'s own', () => {
  const dir = mkdtempSync(join(tmpdir(), 's038-form-'));
  try {
    const made = madeUp(join(dir, 'made')); const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: made.dir, dir: made.dir, pulls: made.pulls });
    let adds = 0; let changes = 0;
    for (const n of [30, 48]) {
      const w = momentAt(R, R.line[n]); const { part } = setAt(R, w, readAt(R, w), 14);
      const reader = createPageReader({ classOf: pageFileClass, now: () => 0 });
      assert.ok(reader.restore({ ...part.keep, keptAt: 0 }));
      const theirs = reader.form(R.repo); const { base } = readPart(R.repo, part);
      assert.deepEqual(base, theirs);
      assert.deepEqual(Object.keys(base.files), Object.keys(theirs.files), 'the files in the same order');
      adds += base.commits.filter((c) => c.adds).length; changes += base.commits.filter((c) => c.changes).length;
    }
    assert.ok(adds > 0 && changes > 0, 'the records hold no added file or changed spec, so nothing is shown');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
