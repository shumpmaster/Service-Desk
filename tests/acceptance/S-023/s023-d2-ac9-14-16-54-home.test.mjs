// S-023 locked check. Check author, written from specs/S-023.md (frozen 2026-12-09 at draft 2) before any work
// exists. Stdlib only. It supersedes, for S-023, the one test of tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs
// whose `test(` call is at :45 (specs/S-023.md:83, item 7, resting on the owner's approval at the freeze, whose
// card names it: "the 'Nothing waits on you' test reads the line with or without a full stop", specs/S-023.md:154). Only its :53 changes: the capture of "Nothing waits on you in …" ends before the next "Checking " or
// "Can't read" line, a full stop or the end of a line, read on the unflattened text (`r.text`), so it accepts the
// quiet line with or without a closing full stop (S-020:451's example has none). The check that the line does not
// name the unread project stays, with the same `short()` names the test's "Checking" check uses.
// Below the marker line are S-020's file's lines 10-31 (its header note, imports and helpers, ending in its blank
// line 31), then its lines 45-55 with only :53 changed; nothing else differs (s023-ledger.test.mjs holds that).
// Its import of ./d2-lib.mjs is S-023's copy, S-020's line for line but for `view`'s `opened_at`, which this test
// does not use.
// The other tests of the S-020 file stand and run from tests/acceptance/S-020/ (run.cjs).
// ---- copied from tests/acceptance/S-020/s020-d2-ac9-14-16-54-home.test.mjs ----
// AC9 (home shows every connected project, line 152), AC14 (as-of, Checking, Late, line 157), AC16
// (a failed read, line 159) and AC54 (nothing waits, line 168), through the adapter's "view" kind.
// Real records: cases/d2/S018-D2-four-projects.json (the four projects' main head commits; nothing in
// them waits) and a world where something waits (d2-lib `waitingWorld`: part 3's real
// Personal-Org-Operating-Model at 2981b9d, Q-033 with no answer file, beside Model-Lab's and the
// portfolio's main head commits). Each project's read history (`read_at`, d2-README) is the case's own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, j4Of, waitingWorld, has, flat, holdsClock, projectAddress, iso, instant, sameRepo } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-four-projects');
const NOW = data.now;
const ago = (min) => iso(instant(NOW) - min * 60000);
function withReads(reads) {
  const c = JSON.parse(JSON.stringify(data));
  c.projects.forEach((p, i) => { p.read_at = reads[i]; });
  return c;
}
const allOk = () => withReads(data.projects.map(() => ({ ok: ago(1), failed: null })));
const names = () => [...new Set(readOf(data).map((e) => e.project))];
const short = (p) => p.split('/').pop();

test('AC14: a project not yet read since the desk opened shows "Checking <project>…", and is never quiet or "nothing waiting"', () => {
  const reads = data.projects.map(() => ({ ok: ago(1), failed: null }));
  reads[3] = { ok: null, failed: null };
  const c = withReads(reads);
  const unread = c.projects[3].project;
  const r = view(c, { address: '#/t/' });
  assert.ok(new RegExp(`Checking ${short(unread)}(…|\\.\\.\\.)`).test(r.text), `home does not show "Checking ${short(unread)}…"`);
  assert.ok(!has(r, 'Nothing needs you'), '"Nothing needs you" shown while a project is not yet read (AC54)');
  const quiet = r.text.match(/Nothing waits on you in (.*?)(?=\s*(?:Checking |Can[’']t read|\.|\n|$))/);
  if (quiet) assert.ok(!quiet[1].includes(short(unread)), `the quiet line names the unread project: ${quiet[0]}`);
});
