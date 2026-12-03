// AC9 (home shows every connected project, line 152), AC14 (as-of, Checking, Late, line 157), AC16
// (a failed read, line 159) and AC54 (nothing waits, line 168), through the adapter's "view" kind.
// Real records: cases/d2/S018-D2-four-projects.json (the four projects' main head commits; nothing in
// them waits) and cases/d2/S018-D2-waiting.json (an owner question with no answer). Each project's
// read history (`read_at`, d2-README) is the case's own: when its last good and failed reads were.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, readOf, view, has, flat, holdsClock, projectAddress, iso, instant } from './d2-lib.mjs';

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
  const r = view(allOk(), { address: '#/' });
  for (const p of names()) assert.ok(has(r, short(p)), `${file}: home does not show ${p}`);
});

test('AC14: the live label gives the as-of time, and each project\'s list ends with Now and how long since it was read', () => {
  const c = allOk();
  const r = view(c, { address: '#/' });
  assert.ok(/as of/i.test(flat(r.text)) && holdsClock(flat(r.text), ago(1)), 'home\'s live label does not give the as-of time (the last good read, in Chicago time)');
  const p = view(c, { address: projectAddress(names()[0]) });
  assert.ok(/Read 1 min ago/.test(flat(p.text)), 'the project\'s list does not end with "Read 1 min ago"');
});

test('AC14: a project not yet read since the desk opened shows "Checking <project>…", and is never quiet or "nothing waiting"', () => {
  const reads = data.projects.map(() => ({ ok: ago(1), failed: null }));
  reads[3] = { ok: null, failed: null };
  const c = withReads(reads);
  const unread = c.projects[3].project;
  const r = view(c, { address: '#/' });
  assert.ok(new RegExp(`Checking ${short(unread)}(…|\\.\\.\\.)`).test(r.text), `home does not show "Checking ${short(unread)}…"`);
  assert.ok(!has(r, 'Nothing needs you'), '"Nothing needs you" shown while a project is not yet read (AC54)');
  const quiet = flat(r.text).match(/Nothing waits on you in ([^\n.]*)/);
  if (quiet) assert.ok(!quiet[1].includes(short(unread)), `the quiet line names the unread project: ${quiet[0]}`);
});

test('AC14: no project read for more than 4 minutes -> every page shows the Late banner', () => {
  const c = withReads(data.projects.map(() => ({ ok: ago(5), failed: null })));
  for (const address of ['#/', '#/needs', projectAddress(names()[0])]) {
    const r = view(c, { address });
    const t = flat(r.text);
    assert.ok(t.includes('Late: the last read was 5 minutes ago. The desk reads every 2 minutes, so this is from '), `${address}: no Late banner`);
    assert.ok(t.includes('and may have changed.'), `${address}: the banner does not end "and may have changed."`);
    assert.ok(holdsClock(t.slice(t.indexOf('Late:')), ago(5)), `${address}: the banner's time is not the last read's`);
  }
  const fresh = view(withReads(data.projects.map(() => ({ ok: ago(3), failed: null }))), { address: '#/' });
  assert.ok(!has(fresh, 'Late: the last read was'), 'the Late banner at 3 minutes, under twice the read interval');
});

test('AC16: a project whose read failed keeps its events as last read, reads "Can\'t read since <time>", and what waits in it is "Unknown while the desk can\'t read it"', () => {
  const reads = data.projects.map(() => ({ ok: ago(1), failed: null }));
  reads[1] = { ok: ago(30), failed: ago(1) };
  const c = withReads(reads);
  const bad = names().find((p) => short(p) === short(c.projects[1].project));
  const home = view(c, { address: '#/' });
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
  const home = view(c, { address: '#/' });
  assert.ok(has(home, 'Nothing needs you.'), 'home does not say "Nothing needs you."');
  assert.equal(home.waiting.length, 0);
  const needs = view(c, { address: '#/needs' });
  assert.ok(has(needs, 'Nothing waits on you.'), 'Needs you does not say "Nothing waits on you."');
  assert.ok(needs.controls.some((x) => /Needs you, nothing waiting/.test(x.label)), 'the tab\'s label for screen readers does not read "Needs you, nothing waiting"');
});

test('AC54: while something waits, "Nothing needs you" is never shown (an open owner question)', () => {
  const w = loadD2('S018-D2-waiting').data;
  const waiting = readOf(w).filter((e) => e.waits_on_owner);
  assert.ok(waiting.length >= 1, 'the reader gives no waiting event for an owner question with no answer');
  for (const address of ['#/', '#/needs']) {
    const r = view(w, { address });
    assert.ok(!has(r, 'Nothing needs you') && !has(r, 'Nothing waits on you.'), `${address}: says nothing waits`);
    assert.ok(r.waiting.length >= 1, `${address}: draws nothing waiting`);
  }
});
