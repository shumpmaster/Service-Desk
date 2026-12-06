// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9, 5631ec2f; item/P-005
// at aeaf4bef) before any work exists. Stdlib only. It supersedes, for S-019, the tests of
// tests/acceptance/S-018/d2-ac9-14-16-54-home.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-019.md:723, :744): AC9's home cases, AC14, AC16 and AC54, the address only: `#/t/`, where opening the desk lands by the owner's answer to open question 35 (:744).
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s019-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-019's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d2-ac9-14-16-54-home.test.mjs ----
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

test('AC9: home shows every connected project at once', () => {
  const r = view(allOk(), { address: '#/t/' });
  for (const p of names()) assert.ok(has(r, short(p)), `${file}: home does not show ${p}`);
});

test('AC14: the live label gives the as-of time, and each project\'s list ends with Now and how long since it was read', () => {
  const c = allOk();
  const r = view(c, { address: '#/t/' });
  assert.ok(/as of/i.test(flat(r.text)) && holdsClock(flat(r.text), ago(1)), 'home\'s live label does not give the as-of time (the last good read, in Chicago time)');
  const p = view(c, { address: projectAddress(names()[0]) });
  assert.ok(/Read 1 min ago/.test(flat(p.text)), 'the project\'s list does not end with "Read 1 min ago"');
});

test('AC14: a project not yet read since the desk opened shows "Checking <project>…", and is never quiet or "nothing waiting"', () => {
  const reads = data.projects.map(() => ({ ok: ago(1), failed: null }));
  reads[3] = { ok: null, failed: null };
  const c = withReads(reads);
  const unread = c.projects[3].project;
  const r = view(c, { address: '#/t/' });
  assert.ok(new RegExp(`Checking ${short(unread)}(…|\\.\\.\\.)`).test(r.text), `home does not show "Checking ${short(unread)}…"`);
  assert.ok(!has(r, 'Nothing needs you'), '"Nothing needs you" shown while a project is not yet read (AC54)');
  const quiet = flat(r.text).match(/Nothing waits on you in ([^\n.]*)/);
  if (quiet) assert.ok(!quiet[1].includes(short(unread)), `the quiet line names the unread project: ${quiet[0]}`);
});

test('AC14: no project read for more than 4 minutes -> every page shows the Late banner', () => {
  const c = withReads(data.projects.map(() => ({ ok: ago(5), failed: null })));
  for (const address of ['#/t/', '#/t/needs', projectAddress(names()[0])]) {
    const r = view(c, { address });
    const t = flat(r.text);
    assert.ok(t.includes('Late: the last read was 5 minutes ago. The desk reads every 2 minutes, so this is from '), `${address}: no Late banner`);
    assert.ok(t.includes('and may have changed.'), `${address}: the banner does not end "and may have changed."`);
    assert.ok(holdsClock(t.slice(t.indexOf('Late:')), ago(5)), `${address}: the banner's time is not the last read's`);
  }
  const fresh = view(withReads(data.projects.map(() => ({ ok: ago(3), failed: null }))), { address: '#/t/' });
  assert.ok(!has(fresh, 'Late: the last read was'), 'the Late banner at 3 minutes, under twice the read interval');
});

test('AC16: a project whose read failed keeps its events as last read, reads "Can\'t read since <time>", and what waits in it is "Unknown while the desk can\'t read it"', () => {
  const reads = data.projects.map(() => ({ ok: ago(1), failed: null }));
  reads[1] = { ok: ago(30), failed: ago(1) };
  const c = withReads(reads);
  const bad = names().find((p) => short(p) === short(c.projects[1].project));
  const home = view(c, { address: '#/t/' });
  const cant = flat(home.text).split("Can't read since ")[1] || '';
  assert.ok(cant && (holdsClock(cant.slice(0, 12), ago(30)) || holdsClock(cant.slice(0, 12), ago(1))), 'home has no "Can\'t read since <time>" line (the time: the last good read or the failed one, d2-README open point D2-6)');
  assert.ok(has(home, 'Try again') && has(home, 'Open on GitHub'), 'home\'s line for the project has no Try again and Open on GitHub');
  assert.ok(!has(home, 'Nothing needs you'), 'a failed read emptied the list to "Nothing needs you"');
  const page = view(c, { address: projectAddress(bad) });
  assert.ok(has(page, "Unknown while the desk can't read it"), 'the project\'s page does not say "Unknown while the desk can\'t read it"');
  assert.ok(page.rows.some((x) => x.item === 'event'), 'the project\'s events are not shown as last read');
  const about = view(c, { address: `${projectAddress(bad)}/s/about/${encodeURIComponent(bad)}` });
  assert.ok(has(about, "Unknown while the desk can't read it"), 'About this project\'s Next does not say "Unknown while the desk can\'t read it"');
});

test('AC54: nothing waits and every project read -> "Nothing needs you." on home, "Nothing waits on you." in Needs you, no count anywhere', () => {
  const c = allOk();
  assert.equal(readOf(c).filter((e) => e.waits_on_owner).length, 0, `${file}: the reader says something waits in these records`);
  const home = view(c, { address: '#/t/' });
  assert.ok(has(home, 'Nothing needs you.'), 'home does not say "Nothing needs you."');
  assert.equal(home.waiting.length, 0);
  const needs = view(c, { address: '#/t/needs' });
  assert.ok(has(needs, 'Nothing waits on you.'), 'Needs you does not say "Nothing waits on you."');
  assert.ok(needs.controls.some((x) => /Needs you, nothing waiting/.test(x.label)), 'the tab\'s label for screen readers does not read "Needs you, nothing waiting"');
  assert.equal(needs.waiting.length, 0);
  assert.ok(/Waiting on you\W{0,3}0\b/.test(flat(needs.text)), 'Needs you\'s Waiting on you does not read 0');
  // no badge on the tab (its label carries no count), no count on any project pill, no waiting part in a phase heading
  assert.ok(!needs.controls.concat(home.controls).some((x) => /Needs you,? \d/.test(x.label)), 'the tab carries a badge count');
  for (const p of names()) {
    const page = view(c, { address: projectAddress(p) });
    assert.equal(page.waiting.length, 0, `${p}: its pill or list counts something waiting`);
    assert.ok(!/\b\d+ things? waits? on you/.test(flat(page.text)), `${p}: the phase heading keeps its waiting part`);
    assert.ok(has(page, 'Nothing waits on you') || !/waits? on you/.test(flat(page.text)), `${p}: its own list of what waits says other than nothing waits`);
  }
});

test('AC54: while something waits, "Nothing needs you" is never shown (an open owner question)', () => {
  const w = waitingWorld();
  const j4 = j4Of(w);
  assert.ok(j4.length >= 1, 'J4 lists nothing waiting for Q-033 with no answer file');
  for (const address of ['#/t/', '#/t/needs']) {
    const r = view(w, { address });
    assert.ok(!has(r, 'Nothing needs you') && !has(r, 'Nothing waits on you.'), `${address}: says nothing waits`);
    for (const e of j4) assert.ok(r.waiting.some((x) => x.id === e.id), `${address}: ${e.id} is not drawn`);
  }
});

// C2-D: AC16's waiting steps, on records where something waits (the waiting world, its Q-033 project failing).
test('AC16: a failed read keeps the project\'s waiting steps on the list as last read, with their as-of mark; home says the project cannot be read and may hold more; it leaves the quiet group', () => {
  const w = waitingWorld();
  const j4 = j4Of(w);
  assert.ok(j4.length >= 1, 'J4 lists nothing waiting in these records');
  const bad = j4[0].project;
  const okAt = iso(instant(w.now) - 40 * 60000);
  w.projects.forEach((p) => { p.read_at = sameRepo(p.project, bad) ? { ok: okAt, failed: iso(instant(w.now) - 60000) } : { ok: iso(instant(w.now) - 60000), failed: null }; });
  for (const address of ['#/t/', '#/t/needs']) {
    const r = view(w, { address });
    for (const e of j4.filter((x) => x.project === bad)) {
      const x = r.waiting.find((y) => y.id === e.id);
      assert.ok(x, `${address}: ${e.id} left the waiting list when its project's read failed`);
      assert.ok(typeof x.as_of === 'string' && instant(x.as_of) === instant(okAt), `${address}: ${e.id} is not marked with the as-of time of its last read (${okAt}); as_of ${JSON.stringify(x.as_of)}`);
    }
    assert.ok(!has(r, 'Nothing needs you'), `${address}: "Nothing needs you" while a project cannot be read`);
  }
  const home = view(w, { address: '#/t/' });
  const t = flat(home.text);
  // AC16: the sentence "says that the project cannot be read and may hold more" (C2-V: its words are
  // the Builder's; it names the project, by its short or full name, and says it cannot be read and more)
  const names = [short(bad), bad];
  const sentence = t.split(/(?<=[.!?])\s+|\n/).find((x) => names.some((n) => x.includes(n)) && /(can(no|')t|could ?n't|unable to) (be )?read/i.test(x));
  assert.ok(sentence && /\bmore\b/i.test(sentence),
    `home has no sentence saying ${short(bad)} cannot be read and may hold more: ${JSON.stringify(sentence)}`);
  const quiet = t.match(/Nothing waits on you in ([^\n.]*)/);
  if (quiet) assert.ok(!quiet[1].includes(short(bad)), `the quiet line names the unreadable project: ${quiet[0]}`);
  assert.ok(/Can't read since/.test(t) && t.includes(short(bad)), `home has no line of its own for ${short(bad)}`);
});
