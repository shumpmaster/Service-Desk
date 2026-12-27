// join-test: S-039/J1
// S-039 AC2 and J1's last case: five pages stand still, a plain row, one that waits, one that failed and one of Ahead's at the
// pointer, and one opened at a step's own address and scrolled away from it. Drawn again and again with only words
// changing, then through a push that greys them, each keeps its one mark in every drawing and every picture. Check
// author, from specs/S-039.md (frozen 2026-12-27), before any work exists. Red today: each drawing drops the mark.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { world, fresh, memo, until, kept, greys, sleep, P, EV, SD, REPO, NOW, HOUR } from './s039-lib.mjs';

const LOG = 'dispatch-log/2026-12.jsonl'; const FAIL = JSON.stringify({ item: 'P-001', prev: '0'.repeat(64), record: 'reviews/S-001/checks.txt', result: 'ok', role: 'checks', session: 'P-001:build-to-checks:2026-12-20T11:14:54Z', time: '2026-12-20T11:20:21Z', trigger: 'outcome', verdict: 'FAIL' });
const failed = ({ sd, m }) => { const old = execFileSync('git', ['-C', sd.dir, 'show', `main:${LOG}`], { encoding: 'utf8' }); m.record((NOW - 5 * HOUR - m.at(0)) / HOUR, { [LOG]: `${old}${FAIL}\n`, 'reviews/S-001/checks.txt': 'Verdict: FAIL\n' }, 'Orchestrator run: record the checks'); };
const colour = (s, k) => s.x((x) => { const e = window.__s039.el(x); return e ? ['c-wait', 'c-bad'].find((c) => e.classList.contains(c)) || 'plain' : 'gone'; }, k);

test('S-039 AC2, J1: the row at the pointer keeps its mark in every picture while nobody scrolls', async (t) => {
  const w = await world(t, { more: failed }); const pages = {}; const open = (hash) => fresh(w, hash);
  pages['a plain row'] = await open(P(SD)); w.ready(); for (const n of ['a row that waits', 'a row that failed', 'a row of Ahead\'s', 'opened at a step\'s address, then scrolled away']) pages[n] = await open(/address/.test(n) ? EV('/pull request/717') : P(SD));
  const want = { 'a plain row': 'plain', 'a row that waits': 'c-wait', 'a row that failed': 'c-bad' }; const keep = {}; const each = (f) => Promise.all(Object.entries(pages).map(([n, s]) => f(s, n)));
  for (const [n, s] of Object.entries(pages)) {
    if (n === 'a plain row') await s.put(`${REPO}/pull request/717`); if (n === 'a row that waits') await s.put(`${REPO}/gate/queue/P-002-criteria-2.md`);
    if (n === 'a row that failed') { await s.unfold(); const id = await s.x(() => [...document.querySelectorAll('.tl-ev.c-bad')].map((e) => e.dataset.event).filter((e) => /\/check\//.test(e)).pop() || null); assert.ok(id, 'the setting: no row that failed'); await s.put(id); }
    if (/Ahead/.test(n)) { const ks = await s.x(() => [...document.querySelectorAll('[data-k="tl-list"] [data-ahk]')].filter((e) => e.getClientRects().length && /^ms:M[3-9]/.test(e.dataset.ahk)).map(window.__s039.key)); assert.ok(ks.length, 'the setting: Ahead has no later milestone\'s row'); /* the one begun goes from Ahead when the push below names another */ let e = null; for (const k of ks.slice(0, 4)) { e = await s.put(k).then(() => null, (x) => x); if (!e) break; } if (e) throw e; }
    if (/address/.test(n)) { assert.deepEqual(await s.marks(), [`${REPO}/pull request/717`], 'the setting: opened at its address, the step is not marked'); await s.away(`${REPO}/pull request/717`); }
  }
  await sleep(500); await each(async (s, n) => { const b = await s.begin(); keep[n] = b; if (want[n]) assert.equal(await colour(s, b.keep), want[n], `the setting: ${n}`); });

  // At the pace of 8 the 200 ms of the wash's own fade, which no clock of the page's moves, stand as long as ever.
  await each((s) => s.pace(8)); await sleep(24000); await each((s) => s.pace(1)); const got = {}; await each(async (s, n) => { got[n] = await s.all(); });
  for (const n of Object.keys(pages)) await t.test(`${n}: over three minutes of redraws that change only words, one mark, on that row, in the ink it had`, () => {
    const errs = []; const { keep: k, real } = keep[n]; const r = got[n]; const ink = (r.pics.find((x) => x.real >= real) || {}).ink; const polls = r.calls.filter((c) => c.kind === 'poll' && c.real >= real && c.back !== null).length; if (polls < 2) errs.push(`the setting: the page checked ${polls} times`); if (!r.words) errs.push('the setting: no word of the page changed');
    if (!ink || (want[n] && want[n] !== 'plain' ? /no ring/.test(ink) : /^(transparent|rgba\(0, 0, 0, 0\))/.test(ink))) errs.push(`at rest it is marked with ${ink}`); if (/address/.test(n) && k === `${REPO}/pull request/717`) errs.push('the setting: not scrolled away'); kept(r, real, k, errs, n); assert.deepEqual(errs, []);
  });

  // Greyed and back by a push. The page without a ready-made list greys today too, so this holds one that does.
  const from = {}; await each(async (s, n) => { from[n] = await s.begin(); }); const sha = memo(w, 'Memo that greys them'); await each((s) => s.run(20, 3, sha)); await each((s) => until(s, (b) => !!b.told[sha], 40000)); await sleep(6000); await each((s) => until(s, (b) => !b.draws.at(-1).grey, 15000)); await sleep(400); await each(async (s, n) => { got[n] = await s.all(); });
  for (const n of Object.keys(pages)) await t.test(`${n}: greyed by a push and back, the same`, () => { const errs = []; if (!got[n].told[sha] || got[n].draws.at(-1).grey) errs.push('the setting: the page was not told of the push, or is still greyed'); if (n === 'a plain row' && !greys(got[n], from[n].real).length) errs.push('the setting: the page without a ready-made list did not grey'); if (from[n].keep !== keep[n].keep) errs.push(`before the push ${from[n].keep} is marked, not ${keep[n].keep}`); kept(got[n], from[n].real, keep[n].keep, errs, n, { ink: false }); assert.deepEqual(errs, []); });
  for (const s of Object.values(pages)) assert.deepEqual(s.ph.errors, []);
});
