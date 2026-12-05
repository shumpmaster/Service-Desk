// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9, 5631ec2f; item/P-005
// at aeaf4bef) before any work exists. Stdlib only. It supersedes, for S-019, the tests of
// tests/acceptance/S-018/d3-ac45-notes.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-019.md:730): AC45's second test (:32-37) without :32-34's `unseen count` entry, which moves with AC41's count to the weekly count's own spec (L-0073): `['unseen count', 'ac41']` and its words in the title.
// It is not address-only: s019-ledger.test.mjs allows exactly S-018's :32 (the test's title) and :34 (its list) to differ.
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s019-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-019's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d3-ac45-notes.test.mjs ----
// AC45 — the operating notes (specs/S-018.md line 262). Read at check time from the handover package
// (docs/handover/P-005/, which the Check author did not open): every state, mark and word the criterion
// lists is explained, and the notes say how to run the counts and the export, add a project and roll back.
// Whether each is said in plain words is the Reviewer's (review-rubric-d3.md D3-R12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, NotYet } from './d3-lib.mjs';

const DIR = path.join(ROOT, 'docs/handover/P-005');
function notes() {
  if (!fs.existsSync(DIR)) throw new NotYet('does not exist yet: docs/handover/P-005/ (the handover package\'s operating notes) is not in this checkout');
  const files = fs.readdirSync(DIR, { recursive: true }).map(String).filter((f) => f.endsWith('.md'));
  return files.map((f) => fs.readFileSync(path.join(DIR, f), 'utf8')).join('\n').toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
}
const WORDS = ['not recorded', 'reconstructed', 'no longer kept', 'from a kept copy', 'stalled', 'late', 'checking…|checking...', "can't read since",
  'stopped since', 'sent, being recorded', 'kicked back', 'start the next session', 'handover needed', "can't be undone",
  'on plan', 'plan adjusted', 'rethinking', 'ended', "can't say yet", 'process fault', 'steps waived', 'new since you looked',
  'first look', 'record writer|who wrote', 'as of|as-of', 'last look'];

// Whole words only (round 1's C3-M): "late" is not found in "later", "ended" not in "recommended", "export" not
// in "exported".
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (t, x) => new RegExp(`(^|[^a-z0-9'])${esc(x)}($|[^a-z0-9'])`).test(t);

test('AC45: the notes say how to run the wait count and the export, how to add a connected project, and how to roll back (redeploy the previous production deployment, then revert the merge)', () => {
  const t = notes();
  const need = [['wait count', 'ac40'], ['export', 'hand check', 'ac42'], ['connected project'], ['redeploy'], ['revert']];
  const missing = need.filter((alts) => !alts.some((a) => has(t, a))).map((a) => a[0]);
  assert.deepEqual(missing, []);
});
