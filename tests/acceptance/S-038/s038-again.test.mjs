// join-test: S-038/J2
// S-038 AC3 ("all steps stay grey … with anything newer still unread") and S-025 AC6: once the page knows of a push it
// hasn't read, the steps it has shown as checked turn grey again, within the half second of S-039 AC1. They lose the grey at
// the next check, or, with the old records in, at the full check. While all are grey the lines "Newest steps checked, back
// to …" and "Older steps are still being checked" are gone: they stand "when only the newest steps are confirmed", and no
// word says more is checked than is (S-037 AC4). A session file alone greys nothing (S-039 AC1). So the Critic reads the
// words, 30 December 2026. "Knows": the page has asked for something by the push's own commit, or has checked GitHub twice
// since; what it then asks of GitHub's records is held back. After each reading faults are planted, and the judge must find
// each. Check author, from specs/S-038.md (frozen 2026-12-27) and that reading, written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { copy, git, sessionFile, SID, SD } from './s038-story.mjs';
import { open, truth, strays, newest, rowsOf, close, grey, FIRST, OLDER } from './s038-desk.mjs';
import { look, wrongly } from './s038-early-cases.mjs';
import { AT, NOW_END, given, quiet } from './s038-between.mjs';

after(close);
const HALF = 500;
const SAYS = [/Newest steps checked/i, /Older steps are still being checked/i]; // at the top, and in the list as the border to the checked ones
const allGrey = (looks) => looks.flatMap((x) => [...(x.sure.length ? [`${x.what}: ${x.sure.length} steps shown as checked, ${x.sure[0].id} first`] : []), ...SAYS.filter((w) => w.test(x.text)).map((w) => `${x.what}: the page still says "${x.text.match(w)[0]}"`)]);
const plant = (o, errs, faults) => { for (const [what, f] of Object.entries(faults)) { const x = structuredClone(o); f(x); assert.ok(errs(x).length, `the check itself: the planted fault "${what}" isn't found`); } };
// The newest steps checked, then a push of one memo that touches none of them, known and not read.
async function known(t) {
  const { s: first, set } = await given(); const then = copy(first); const pushed = quiet(then); const end = await truth(then, set, { at: NOW_END }); const s = copy(first);
  let free; const gate = new Promise((k) => { free = k; }); let shut = false; let polls = 0; let named = false; let held = 0;
  const d = await open(s, set, { hold: ['reads'], onCall: async (c, p) => { if (!shut) return null; if (JSON.stringify([c.body, c.query]).includes(pushed)) named = true; if (c.path === '/api/poll' && String((c.body || c.query || {}).project || '').split('/').pop() === SD) polls += 1; if (c.path === '/api/blobs') { held += 1; await p.hold(gate); } return null; } });
  await newest(d); const was = await look(d, 'before the push'); assert.ok(was.grey && was.sure.length > 20, 'the setting: few steps confirmed'); assert.match(was.text, FIRST, 'the setting: the line at the top before the push'); assert.ok(was.text.includes(OLDER), 'the setting: the line in the list before the push'); while (Date.now() < AT + 5000) await d.pass(5000);
  assert.equal(quiet(s), pushed, 'the setting: main moved in two ways'); shut = true; d.hub.move(SD); for (let i = 0; i < 300 && !named && polls < 2; i += 1) await d.pass(HALF); assert.ok(named || polls >= 2, 'the setting: the page was never told of the push'); t.diagnostic(named ? 'the page asked for the push by its commit' : 'the page checked GitHub twice after the push');
  await d.pass(HALF); const looks = [await look(d, 'half a second after the page knew')]; for (let i = 0; i < 10; i += 1) { await d.pass(HALF); looks.push(await look(d, `${(i + 2) / 2} s after the page knew`)); }
  assert.ok(held, 'the setting: nothing was held back'); assert.ok(![...rowsOf(d).keys()].some((id) => id.endsWith(`/commit/${pushed}`)), 'the setting: the push was read'); return { d, end, was, looks, release: () => { shut = false; free(); } };
}
const LEFT = { 'the checked steps left as they were': (was) => (x) => { x[0].sure = was.sure; }, 'one step left checked': (was) => (x) => { x.at(-1).sure = [was.sure[0]]; }, 'the line at the top left standing': (was) => (x) => { x[0].text = was.text.match(FIRST)[0]; }, 'the line in the list left standing': () => (x) => { x[0].text = OLDER; } };
const planted = (seen, was) => { const looks = seen.map((l) => ({ ...l, sure: [], text: '' })); assert.deepEqual(allGrey(looks), [], 'the check itself'); plant(looks, allGrey, Object.fromEntries(Object.entries(LEFT).map(([k, f]) => [k, f(was)]))); };

describe('S-038, a push known and not read', { concurrency: 1 }, () => {
  test('S-038 AC3, S-025 AC6, S-039 AC1: with only the newest steps checked, they all turn grey within half a second, and the words go; at the next check they lose it, and the words stand again', { timeout: 900000 }, async (t) => {
    const { d, end, was, looks, release } = await known(t); planted(looks, was); assert.deepEqual(allGrey(looks), []);
    release(); let l = null; for (let i = 0; i < 24 && !(l && l.sure.length > 20); i += 1) { await d.pass(5000); l = await look(d, 'the next check'); } const still = grey(d); close(); assert.ok(l.sure.length > 20, 'two minutes after the push could be read, the newest steps are still grey'); assert.ok(still, 'the setting: all grey is gone with the old records held'); assert.match(l.text, FIRST, 'the newest steps are checked again, and the page doesn\'t say so'); assert.ok(l.text.includes(OLDER), 'the newest steps are checked again, and nothing in the list says where the older ones begin'); assert.deepEqual(wrongly([l], end), []);
  });

  test('S-038 AC3, S-025 AC6: the old records come in with the push still unread: every step stays grey, and no words say otherwise, until the full check; then all of it goes at once', { timeout: 900000 }, async (t) => {
    const { d, end, was, looks, release } = await known(t); d.go(); for (let i = 0; i < 20; i += 1) { await d.pass(HALF); const l = await look(d, `${(i + 1) / 2} s after the old records`); looks.push(l); assert.ok(l.grey, `${l.what}: no grey is left, with the push unread`); } assert.ok(d.asked('reads').some((c) => c.status === 200), 'the setting: the old records never came');
    release(); for (let i = 0; i < 480 && grey(d); i += 1) { await d.pass(HALF); const l = await look(d, 'the push readable, the full check still to come'); if (l.grey) looks.push(l); } assert.ok(!grey(d), 'the grey never went, though every file is in'); const last = rowsOf(d); close();
    planted(looks, was); assert.deepEqual(allGrey(looks), []); assert.deepEqual(strays(last, end), [], 'the steps once all is in');
  });

  // On main since before the list. Only what the desk reads for "At work" is late.
  test('S-039 AC1: a session file that comes in alone, after the newest steps are checked, greys none of them', { timeout: 900000 }, async () => {
    const { s: first, set } = await given(); const s = copy(first); const sha = git(s.r.dir, ['rev-parse', `main:${sessionFile(SID('Today'))}`]).trim(); let free; const gate = new Promise((k) => { free = k; }); let asked = 0; let shut = true;
    const d = await open(s, set, { hold: ['reads'], onCall: async (c, p) => { if (shut && c.path === '/api/blobs' && JSON.stringify(c.body).includes(sha)) { asked += 1; await p.hold(gate); } return null; } });
    await newest(d); const was = await look(d, 'before the session file'); assert.ok(was.grey && was.sure.length > 20, 'the setting: few steps confirmed'); assert.ok(asked, 'the setting: the session file was never asked for'); shut = false; free(); const looks = []; for (let i = 0; i < 20; i += 1) { await d.pass(HALF); looks.push(await look(d, `${(i + 1) / 2} s after the session file`)); } close();
    const errs = (l) => l.flatMap((x) => { const now = new Set(x.sure.map((r) => r.id)); const gone = was.sure.filter((r) => !now.has(r.id)); return gone.length ? [`${x.what}: ${gone.length} checked steps turned grey, ${gone[0].id} first`] : []; }); assert.deepEqual(errs(looks), []);
    plant(looks, errs, { 'all of them greyed for one picture': (x) => { x[3].sure = []; }, 'one step greyed': (x) => { x[0].sure = x[0].sure.slice(1); } });
  });
});
