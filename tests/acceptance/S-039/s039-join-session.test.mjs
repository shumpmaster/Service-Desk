// join-test: S-039/J1
// S-039 J1, its first awkward case and one more: a session file read just after the first grey ends brings no grey back; and a
// list confirmed in an earlier opening greys at a push as any does. Check author, from specs/S-039.md (frozen
// 2026-12-27), before any work exists. The session file's case is green today, for the page never greys again, and is
// there for the mend; the other is red today.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, memo, until, greys, told, sleep, P, SD, NOW, HOUR } from './s039-lib.mjs';

const FILE = 'sessions/chief-of-staff/s039-later.jsonl'; const DOING = 'Sorting the later samples';
const line = JSON.stringify({ event: 'start', session: 's039-later', time: new Date(NOW - HOUR / 2).toISOString().replace(/\.\d+Z/, 'Z'), doing: DOING });

test('S-039 J1: a session file read just after the first grey ends: no grey comes back; and the first grey does not wait for it', async (t) => {
  const w = await world(t, { more: ({ m }) => { m.record(173, { [FILE]: `${line}\n` }, 'Open a session', { who: 'chief-of-staff', spec: null }); } }); w.ready();
  const sha = w.blobOf(SD, FILE); let asked = 0; const free = w.gh.hold((e) => { const h = e.repo === SD && (`${e.url} ${e.body || ''}`.includes(sha) || (e.url.includes('/contents/') && decodeURIComponent(e.url).includes(FILE))); if (h) asked ||= Date.now(); return h; });
  // At twice the wall's pace, so that the 30 seconds after which a question is given up are 15 of the wall's: a grey that went only then would have waited.
  const s = await (await phone(w)).at(P(SD), { wait: false, speed: 2 }); await s.hear(DOING); const end = await until(s, (b) => b.draws.length > 0 && !b.draws.at(-1).grey, 60000); const r0 = await s.all(); const at = r0.draws.find((d) => d.rows > 0 && !d.grey);
  if (!end || !at) { free(); assert.fail(`the first grey did not go while the session file was out${asked ? '' : ', which was never asked for'}`); }
  assert.ok(r0.draws.some((d) => d.rows > 0 && d.grey), 'the setting: the page did not open greyed'); assert.equal(r0.calls.filter((c) => c.lost && c.gone < at.real).length, 0, 'the first grey went only once the question for the session file was given up');
  for (const e = Date.now() + 30000; !asked && Date.now() < e;) await sleep(50); assert.ok(asked, 'the setting: the session file was never asked for'); const b0 = (await s.brief()).builds; free(); await s.pace(5);
  assert.ok(await until(s, (b) => !!b.told[DOING], 30000), 'the setting: the session file never landed'); assert.ok(await until(s, (b) => b.builds > b0, 5000), 'the setting: the session file brought no rebuilding of the list, so nothing was tried'); await s.pace(12); await sleep(7000);
  const r = await s.all(); const g = greys(r, at.real); assert.equal(g.length, 0, `greyed again ${g.length} times after the first grey: ${g.slice(0, 3).map((x) => `${Math.round(x.from - (r.told[DOING] || at).real)} ms from the session file's landing, for ${x.to === null ? 'good' : `${Math.round(x.to - x.from)} ms`}`).join('; ')}`); assert.deepEqual(s.ph.errors, []);
});

test('S-039 J1: a list confirmed in an earlier opening: opened again, a push greys it once, and the grey goes', async (t) => {
  const w = await world(t); w.ready(); const p = await phone(w); const one = await p.at(P(SD)); await one.pace(5); await sleep(1500); await one.hide(true); await sleep(1200); await one.page.close();
  const n = w.desk.calls.length; const s = await p.at(P(SD)); assert.equal(w.desk.calls.slice(n).filter((c) => c.path === '/api/ready' && c.query.part && c.status === 200).length, 0, 'the setting: the phone kept no list, and asked for the ready-made one again');
  const errs = []; const from = await s.begin(); const sha = memo(w, 'Memo for a kept list'); await s.run(20, 3, sha); await until(s, (b) => !!b.told[sha], 40000); await until(s, (b) => greys({ draws: b.draws.map((d) => ({ ...d, rows: 1 })) }, from.real).some((g) => g.to !== null), 15000); await sleep(600);
  const r = await s.all(); told(r, [sha], errs, 'opened again'); const g = greys(r, from.real); if (g.length !== 1) errs.push(`it greyed ${g.length} times for one push`); if (g.some((x) => x.to === null)) errs.push('its grey never went'); assert.deepEqual(errs, []); assert.deepEqual(p.errors, []);
});
