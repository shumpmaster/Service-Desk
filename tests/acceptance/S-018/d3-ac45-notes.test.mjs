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

test('AC45: the operating notes name every state, mark and word the desk shows', () => {
  const t = notes();
  const missing = WORDS.filter((w) => !w.split('|').some((x) => has(t, x)));
  assert.deepEqual(missing, [], 'words the operating notes never mention');
});
test('AC45: the notes say how to run the wait count, the unseen count and the export, how to add a connected project, and how to roll back (redeploy the previous production deployment, then revert the merge)', () => {
  const t = notes();
  const need = [['wait count', 'ac40'], ['unseen count', 'ac41'], ['export', 'hand check', 'ac42'], ['connected project'], ['redeploy'], ['revert']];
  const missing = need.filter((alts) => !alts.some((a) => has(t, a))).map((a) => a[0]);
  assert.deepEqual(missing, []);
});
