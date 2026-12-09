// join-test: S-023/J2
// S-023 locked check. Check author, written from specs/S-023.md (frozen 2026-12-09 at draft 2) before any work
// exists. Stdlib only.
// AC14a (:62), by the owner's answer "Add the words (Recommended)" (decisions/questions/P-005-late-first-open.md):
// on a device's first open, when no read of any project has worked and none has for more than 4 minutes since the
// desk opened, every page shows the Late banner with AC14a's words; when the device holds an earlier successful read
// (kept from an earlier open, S-020 AC38), AC14's own words apply. Item 8 (:84) fixes this check; J2 (:106-109),
// the device's read times -> the Late banner, is covered by it.
// Real records: cases/d2/S018-D2-four-projects.json (the four projects' main head commits), as S-020's
// s020-d2-ac9-14-16-54-home.test.mjs:45-62 use it. The view kind's two optional fields S-023 adds (README.md,
// "The view kind, S-023's additions"): the place's `opened_at`, the moment the desk opened on this device, which
// S-023's d2-lib.mjs `view` carries to the adapter; and a project's `kept: true`, its `read_at.ok` a read kept on the
// device from an earlier open, not one made since `opened_at`. Each project's `read_at` is d2-README.md's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, flat, holdsClock, projectAddress, iso, instant } from './d2-lib.mjs';

const { file, data } = loadD2('S018-D2-four-projects');
const NOW = data.now;
const ago = (min) => iso(instant(NOW) - min * 60000);
const names = () => [...new Set(readOf(data).map((e) => e.project))];
// AC14a's words (:62), <n> the whole minutes since the desk opened
const FIRST = (n) => `Late: no read has worked in the ${n} minutes since the desk opened. The desk reads every 2 minutes, so nothing here is known yet.`;
// AC14's words (S-020:440)
const AC14 = 'Late: the last read was';

// The desk opened 5 minutes before the view and every read since has failed (the reads run every 2 minutes; the
// last failed 1 minute ago). With `keptAt`, the first project holds a successful read kept on the device from an
// earlier open, made at that moment.
function firstOpen(keptAt) {
  const c = JSON.parse(JSON.stringify(data));
  c.projects.forEach((p) => { p.read_at = { ok: null, failed: ago(1) }; });
  if (keptAt) { c.projects[0].read_at = { ok: keptAt, failed: ago(1) }; c.projects[0].kept = true; }
  return c;
}

test('AC14a: no read of any project has ever worked on this device, 5 minutes after the desk opened -> every page shows "Late: no read has worked in the 5 minutes since the desk opened. …", and not AC14\'s words', () => {
  const c = firstOpen(null);
  const errs = [];
  for (const address of ['#/t/', '#/t/needs', projectAddress(names()[0])]) {
    const t = flat(view(c, { address, opened_at: ago(5) }).text);
    if (!t.includes(FIRST(5))) errs.push(`${address}: no Late banner with AC14a's words, "${FIRST(5)}" (${file}, desk opened ${ago(5)}, now ${NOW})`);
    if (t.includes(AC14)) errs.push(`${address}: AC14's words "${AC14} …" shown though no read has ever worked on this device`);
  }
  assert.deepEqual(errs, []);
});

test('AC14a: a device holding a read kept from an earlier open, 5 minutes old, shows AC14\'s words with that read\'s time, never AC14a\'s', () => {
  const kept = ago(5);
  const t = flat(view(firstOpen(kept), { address: '#/t/', opened_at: ago(5) }).text);
  assert.ok(t.includes('Late: the last read was 5 minutes ago. The desk reads every 2 minutes, so this is from '), `home has no AC14 Late banner for the kept read 5 minutes old (${kept})`);
  assert.ok(holdsClock(t.slice(t.indexOf('Late:')), kept), 'the banner\'s time is not the kept read\'s');
  assert.ok(!t.includes('Late: no read has worked'), 'AC14a\'s words shown though the device holds a successful read');
});
