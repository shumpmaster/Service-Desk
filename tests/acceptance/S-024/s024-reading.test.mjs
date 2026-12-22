// join-test: S-024/J1
// S-024 locked check: no case S-024's runner runs leaves a project's read not finished (specs/S-024.md item 9,
// :156-159). Check author, written from specs/S-024.md (frozen 2026-12-12 at draft 3) before any work exists. Stdlib
// only.
//
// A `waiting-list` result may carry `"reading": [ "<owner/repo>", … ]`, the projects whose read S-023 AC3 finds not
// finished (S-024 AC1's second reading); their entries are left out of `waiting` and their places show "Checking
// <project>…". The field is optional (README.md). Every case this runner hands a test is complete (item 10, the
// ledger's audit), so none may produce it: this test runs the adapter's `waiting-list` on every case file the runner
// hands any test that holds `projects[]` reads (s024-audit.mjs handedReads(), the ledger's set), with all of the case's
// projects at the case's `now`, and fails a case whose result carries a non-empty `reading`, naming the project. So a
// build cannot pass by holding back a project's entries that no expectation names. Before the build it fails with
// `does not exist yet`, as every check that runs code does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3 } from './d3-lib.mjs';
import { handedReads } from './s024-audit.mjs';

const strip = (p) => Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith('__')));

test('item 9: no case S-024\'s runner hands a test leaves a project\'s read not finished: the adapter\'s waiting-list on each case\'s reads, at its now, carries no `reading`', () => {
  const reads = handedReads();
  assert.ok(reads.length > 100, `the runner hands ${reads.length} reads (case fault)`);
  const errs = [];
  const seen = new Set();
  for (const r of reads) {
    const body = { case: `${r.case.case || r.file}~s024-reading`, kind: 'waiting-list', now: r.now, projects: r.projects.map(strip) };
    const key = JSON.stringify(body);
    if (seen.has(key)) continue;
    seen.add(key);
    const w = runD3(body);
    if (!Array.isArray(w.waiting)) { errs.push(`${r.label}: waiting-list gave no waiting list`); continue; }
    if (w.reading !== undefined && !(Array.isArray(w.reading) && w.reading.every((x) => typeof x === 'string'))) { errs.push(`${r.label}: \`reading\` is not a list of projects: ${JSON.stringify(w.reading)}`); continue; }
    if (Array.isArray(w.reading) && w.reading.length) errs.push(`${r.label}: the read of ${w.reading.join(', ')} is not finished (\`reading\`), though the case holds every record its entries need (s024-ledger.test.mjs)`);
  }
  assert.deepEqual(errs, []);
});
