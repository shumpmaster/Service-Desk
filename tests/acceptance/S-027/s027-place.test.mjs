// S-027 AC2: the row being read stays where it is. A page opened at an event and left alone, as from a notice; a later
// read brings a new commit; the row must stand where it stood and still be the marked one, when the read is done and in
// every picture the phone draws meanwhile. On the desk of 23 December 2026 the page scrolls itself away at some reads
// and not at others (Check author, S-030's checks), so many phones try it, each left alone for a time of its own before
// the commit, and each through two reads. No finger touches the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, SD, E, sleep } from './s027-world.mjs';

const PX = 3; // a few px, from the pointer's mark as s027-gaps.test.mjs has it; from the screen's top while no mark is drawn
const PHONES = Number(process.env.S027_PLACE_PHONES) || 4; const ROUNDS = 6;

// On the page: where the row stands, and what each drawn picture showed of it from `__watch(id)` to `__seen()`. It looks
// just after a picture is drawn (a message sent from the frame's own turn), so what it reads is what was on the screen.
const EYE = () => {
  window.__place = (id) => {
    const row = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].find((e) => e.dataset.event === id); const mark = document.querySelector('.tl-centre'); const m = mark && mark.getClientRects().length ? mark.getBoundingClientRect() : null; const r = row && row.getClientRects().length ? row.getBoundingClientRect() : null; const c = document.querySelector('[data-k="tl-list"] .is-centre');
    return { top: r ? r.y : null, y: r && m ? r.y - m.y - m.height / 2 : null, marked: !!(row && (row.matches('.is-centre') || row.querySelector('.is-centre'))), other: c ? c.dataset.event || c.dataset.row || c.className : 'none', scroll: scrollY, news: ((document.querySelector('[data-k="tl-list"]') || document.body).textContent.match(/Add later memo \d+/g) || []).length };
  };
  window.__off = (was, now) => (now.top === null ? null : now.y === null || was.y === null ? now.top - was.top : now.y - was.y);
  let on = null; const port = new MessageChannel();
  port.port1.onmessage = () => { if (!on) return; const now = window.__place(on.id); const off = window.__off(on.was, now); on.n += 1; if (off === null) on.gone += 1; else { if (Math.abs(off) > on.px) { on.away += 1; on.at = on.at || Date.now(); } if (Math.abs(off) > Math.abs(on.worst)) on.worst = off; } if (!now.marked) on.unmarked += 1; if (now.y === null) on.nomark += 1; };
  const f = () => { if (!on) return; port.port2.postMessage(0); requestAnimationFrame(f); };
  window.__watch = (id, px) => { on = { id, px, was: window.__place(id), n: 0, away: 0, gone: 0, unmarked: 0, nomark: 0, worst: 0 }; requestAnimationFrame(f); return on.was; };
  window.__seen = () => { const o = on; on = null; return o; };
};
// The proof, never in a normal run (S027_PLACE): "right" holds the row at the pointer from outside the desk, in every
// picture; "drift" lets it slip 8 px with the commit, "unmarked" takes its mark away then, "blink" moves the page 32 px
// for three pictures and back.
const HOLD = (which) => {
  let id = null; let was = null; let calm = 0; let blink = 0;
  const f = () => { requestAnimationFrame(f); const want = decodeURIComponent((location.hash.match(/\/e\/(.*)$/) || [])[1] || ''); if (!want || !window.__place) return; const o = window.__place(want); if (want !== id) { id = want; was = null; calm = 0; } if (o.top === null) return;
    if (!was) { calm = o.marked && o.y !== null && !document.querySelector('.tl-pp.reading') ? calm + 1 : 0; if (calm > 20) was = o; return; }
    const row = [...document.querySelectorAll('[data-k="tl-list"] [data-event]')].find((e) => e.dataset.event === id); if (!o.marked) { document.querySelectorAll('[data-k="tl-list"] .is-centre').forEach((e) => e.classList.remove('is-centre')); row.classList.add('is-centre'); }
    if (o.news > was.news) { was.news = o.news; if (which === 'drift') was.y += 8; if (which === 'blink') blink = 3; if (which === 'unmarked') was.bare = true; }
    if (was.bare) row.classList.remove('is-centre'); const off = window.__off(was, o) + (blink > 0 ? 32 : 0); blink -= 1; if (Math.abs(off) > 0.6) window.scrollBy(0, off);
  };
  requestAnimationFrame(f);
};
const HELD = process.env.S027_PLACE || '';
const INIT = { init: { content: `(${EYE})();${HELD ? `(${HOLD})(${JSON.stringify(HELD)});` : ''}` } };

test('AC2: opened at an event and left alone, a page keeps that row where it stands, and marked, through each later read that brings a new commit', async (t) => {
  let w = await world(t); const p0 = await w.phone(INIT); const first = await p0.open(`#/t/p/${SD}`); await first.listed(60000); await first.settled(); const all = (await first.look()).ids; await p0.close();
  const errs = []; const blinks = []; let tries = 0; let n = 0; let drawn = 0;
  for (let round = 0; round < ROUNDS; round += 1) {
    if (round) w = await world(t); // projects of its own, so that no more than two later memos stand in the list and none is rolled up
    const open = []; for (let i = 0; i < PHONES; i += 1) { const id = all[Math.round((all.length - 1) * (0.25 + (0.5 * ((round * PHONES + i) % 5)) / 4))]; const p = await w.phone(INIT); const s = await p.open(E(SD, id)); open.push({ s, p, id, i }); await sleep(350); }
    for (const o of open) { await o.s.listed(60000); await o.s.until('the event at the pointer, marked', (l) => l.at.some((a) => a.id === o.id && a.marked), 20000); await o.s.settled(); }
    await sleep(round * 500);
    for (let turn = 0; turn < 2; turn += 1) {
      const place = (o) => o.s.page.evaluate((x) => window.__place(x), o.id);
      for (const o of open) { o.was = await o.s.page.evaluate(([x, px]) => window.__watch(x, px), [o.id, PX]); assert.ok(o.was.y !== null, `the setting: ${o.id} is not on the page before the read`); }
      n += 1; w.commit(SD, { [`research/place-${n}-memo.md`]: `# A later memo, ${n}\n\nMilestone: M2\n\nLater.\n` }, `Add later memo ${n}`);
      await Promise.all(open.map(async (o) => {
        // the read has brought it once the list tells of one later memo more; then the page is left until it is still
        let now = o.was; for (const end = Date.now() + 40000; Date.now() < end && !(now.news > o.was.news);) { await sleep(150); now = await place(o); } if (!(now.news > o.was.news)) throw new Error(`the setting: the new commit never came (${o.was.news} later memos, then ${now.news})`);
        let still = 0; let k = ''; for (const end = Date.now() + 15000; still < 5 && Date.now() < end;) { await sleep(150); now = await place(o); const x = JSON.stringify(now); still = x === k ? still + 1 : 0; k = x; } assert.ok(still >= 5, 'the setting: the page never came to rest');
        const seen = await o.s.page.evaluate(() => window.__seen()); drawn += seen.n; tries += 1; const who = `phone ${o.i + 1} of round ${round + 1}, read ${turn + 1}`; const off = now.top === null ? null : now.y === null ? now.top - o.was.top : now.y - o.was.y;
        if (off === null || Math.abs(off) > PX) errs.push(`${who}: the row ${off === null ? 'is gone from the list' : `moved ${off.toFixed(0)} px`} (the page's scroll ${o.was.scroll.toFixed(0)}, then ${now.scroll.toFixed(0)})`); else if (!now.marked) errs.push(`${who}: the row is no longer marked (marked: ${now.other})`);
        else if (seen.away || seen.gone || seen.unmarked) blinks.push(`${who}: of ${seen.n} pictures drawn, the row was away in ${seen.away} (${seen.worst.toFixed(0)} px at most), gone in ${seen.gone}, unmarked in ${seen.unmarked}; the pointer's mark was missing in ${seen.nomark}`);
      }));
    }
    for (const o of open) { assert.deepEqual(o.p.errors, []); await o.p.close(); }
  }
  assert.equal(tries, PHONES * ROUNDS * 2); assert.ok(drawn > tries * 20, `the setting: only ${drawn} pictures were watched`); t.diagnostic(`${tries} reads, ${drawn} pictures: ${errs.length} took the row away, ${blinks.length} more moved it and brought it back`);
  assert.deepEqual([...errs, ...blinks], [], `${errs.length} of ${tries} reads took the row away, and ${blinks.length} more moved it for a moment`);
});
