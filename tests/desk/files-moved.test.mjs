// A push that takes records away and adds as many leaves the number of files as it was: the page reads the new ones all the same, and its
// grey goes (scheduler.js `ordered`). Through the desk, on the Check author's stand-in for a phone and a project (tests/acceptance/S-036).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { close, MIN, NOW, openDesk, OWNER, PROJECT, PO } from '../acceptance/S-036/s036-desk.mjs';
import { smallProject, write } from '../acceptance/S-036/s036-repo.mjs';

after(close);
const review = (n) => `# Review ${n}\n\nVerdict: PASS\n`; const memo = (t) => `# ${t}\n\nMilestone: M1\n\nA sample memo.\n`;
const HELD = { 'reviews/S-701/reviewer.md': review(1), 'reviews/S-702/reviewer.md': review(2), 'research/Q-701-memo.md': memo('A first memo') };
const SHAPES = {
  'a rename': { 'reviews/S-701/reviewer.md': null, 'reviews/S-711/reviewer.md': review(1) },
  'two renames': { 'reviews/S-701/reviewer.md': null, 'reviews/S-711/reviewer.md': review(1), 'research/Q-701-memo.md': null, 'research/Q-711-memo.md': memo('A first memo') },
  'one taken away and one of another kind added': { 'reviews/S-702/reviewer.md': null, 'research/Q-721-memo.md': memo('Another memo') },
};
const grey = (d) => d.all((e) => /\breading\b/.test(e.className || '')).length > 0;
/** Seconds till the page has no grey, or null after ten minutes. */
const ends = async (d) => { for (let i = 0; i < 120; i += 1) { if (!grey(d)) return i * 5; await d.pass(5000); } return null; };
const rows = (d) => d.rows().map((r) => r.attrs['data-event']);
const pushed = (r, files, at) => write(r.dir, [{ id: `p${at}`, at, who: 'chief-of-staff', message: 'What came meanwhile\n\nOutcome: a sample\nAgent-Session: session_01Later', files }]);
const sample = () => { const r = smallProject(PO, { rows: 36 }); pushed(r, HELD, NOW - 30 * MIN); return r; };

for (const [what, files] of Object.entries(SHAPES)) for (const reading of [false, true]) test(`${what}, pushed ${reading ? 'while the page is still reading' : 'once the page has read all'}: the new record's step comes, the old one's goes, and the grey ends`, { timeout: 300000 }, async () => {
  const r = sample(); let free; const until = new Promise((k) => { free = k; }); let n = 0;
  // still reading: the first call for its records is answered, and every one after it only once main has moved
  const d = await openDesk({ samples: { [PO]: r }, hash: PROJECT(PO), onCall: (c, p) => (reading && c.path === '/api/blobs' && (c.body.page || []).some((it) => it.k === 'blob' || it.k === 'history') && (n += 1) > 1 ? p.hold(until) : null) });
  if (!reading) assert.notEqual(await ends(d), null, 'the setting: its grey goes'); else { for (let i = 0; i < 150 && n < 2; i += 1) await d.pass(1000); assert.ok(grey(d) && n > 1, `the setting: it is still reading, ${n} calls`); }
  pushed(r, files, NOW + 20000); d.gh.move(PO); for (let i = 0; i < 15; i += 1) await d.pass(5000); // the next check of main
  free(); await d.pass(1000);
  assert.notEqual(await ends(d), null, 'its grey never goes'); await d.unfold(); const ids = rows(d);
  for (const [p, t] of Object.entries(files)) assert.equal(ids.some((id) => id.includes(p.replace(/\/reviewer\.md$|-memo\.md$/, ''))), t !== null, `${p}: ${t === null ? 'its step stands on' : 'no step'}`);
  const l = d.calls.filter((c) => c.path === '/api/blobs').flatMap((c) => c.body.page || []); assert.deepEqual(l.filter((it) => it.k === 'blob' && !it.sha), [], 'a text with no name is asked for');
  close();
});
