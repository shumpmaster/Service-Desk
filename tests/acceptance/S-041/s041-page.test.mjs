// join-test: S-041/J1
// S-041 AC2, AC3 and J1 on the screen: where Now lands, what the first screen shows, what stands at the very end, and the
// row the pointer keeps there. Check author, from specs/S-041.md (frozen 2026-12-27) before any work exists. The icons, the
// plan's rows and the pointer are found by the names the page already gives them (README.md). Mended on 28 December 2026: in
// the plan the row at the pointer is what must keep its place, not Now (the coordinator's trace of the plan row's fault).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, PF, P, NOW, git } from '../S-028/s028-lib.mjs';
import { makeHub, job } from '../S-036/s036-github.mjs';
import { makeSmall, putSmall } from '../S-036/s036-small.mjs';
import { script, style } from './s041-standin.mjs';

const TALL = { width: 440, height: 956 }; const SHORT = { width: 390, height: 664 };
const LANDS = -22; // where Now's top stands from the pointer's middle before this change, at both sizes: read off S-036's build (0e808d3f)
const look = (s) => s.x(() => {
  const X = window.__x; const one = (q) => [...document.querySelectorAll(q)].find((e) => X.shown(e)) || null; const box = (q) => { const e = one(q); if (!e) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom }; };
  const list = one('[data-k="tl-list"]'); const key = one('[data-k="tl-key"]'); const c = box('.tl-centre'); const floor = Math.min(...['.tl-tabbar', '[data-k="tl-round-now"]'].map((q) => (box(q) || { t: 1e6 }).t));
  const low = key ? [...list.querySelectorAll('*')].filter((e) => !key.contains(e) && !e.contains(key) && !e.closest('[role="dialog"],[data-ahclose]') && X.shown(e) && e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().bottom > key.getBoundingClientRect().top + 1).map((e) => e.className || e.tagName).slice(0, 4) : null;
  return { y: scrollY, end: document.documentElement.scrollHeight - innerHeight - scrollY, now: box('[data-k="tl-now"]'), work: box('[data-k="tl-at-work"]'), ahead: box('[data-k="tl-ahead"]'), first: box('.tl-ah-ms'), foot: box('[data-ahk="foot"]'), key: box('[data-k="tl-key"]'), note: (one('[data-k="tl-key-note"]') || {}).textContent || '', low, floor, pointer: c && (c.t + c.b) / 2,
    marked: [...document.querySelectorAll('.is-centre')].filter((e) => X.shown(e)).map((e) => e.dataset.ahk || e.dataset.event || e.dataset.row || e.dataset.k || e.className), plan: !!one('[data-k="tl-plan-map"]'), past: !!one('[data-k="tl-branch-map"]') };
});
const pause = (s, ms) => s.page.waitForTimeout(ms);
// Once nothing the checks look at changes any more: four looks alike. It waits as long as a busy machine needs, and judges nothing.
const rest = async (s, ms = 20000) => { let was = ''; let same = 0; let o; for (const end = Date.now() + ms; Date.now() < end && same < 4; await pause(s, 150)) { o = await look(s); const k = JSON.stringify(o); same = k === was ? same + 1 : 0; was = k; } assert.ok(same >= 4, `the setting: the page never came to rest: ${was}`); return o; };
// The very end, once the page is still there: its map may change on the way down.
const toEnd = async (s) => { let still = 0; let o; for (let i = 0; i < 80 && still < 4; i += 1) { await s.x(() => window.scrollTo({ top: 1e7, behavior: 'instant' })); if (!i) await s.scrollBy(30); await pause(s, 200); o = await look(s); still = o.end < 1.5 ? still + 1 : 0; } assert.ok(still >= 4, `the setting: never at the page's end: ${JSON.stringify(o)}`); return rest(s); };
const lands = (o) => { const x = o.now && o.now.t - o.pointer; return o.now && Math.abs(x - LANDS) <= 0.6 && o.marked.join() === 'now' ? [] : [`Now stands ${x} px from the pointer, not ${LANDS}; the pointer is on ${o.marked}`]; };
const clear = (o, row, map = true) => [...(o.key ? [] : ['no icons']), ...(o.key && o.key.b > o.floor ? [`the icons end at ${o.key.b}, the bottom buttons begin at ${o.floor}`] : []), ...(o.low && o.low.length ? [`below the icons: ${o.low}`] : []), ...(map && (!o.plan || o.past) ? ['the map is not on the plan'] : []), ...(o.marked.join() === row ? [] : [`the pointer is on ${o.marked.join() || 'nothing'}, not ${row}`])];

const NOTES = () => {
  window.__s027.pace(1); const l = window.__s041 = []; let was = null; const y = (q) => { const e = document.querySelector(q); const r = e && e.getClientRects().length ? e.getBoundingClientRect() : null; return r && { t: r.top, b: r.bottom }; };
  const f = () => { requestAnimationFrame(f); const e = document.querySelector('[data-k="tl-key-note"]'); const c = y('.tl-centre'); const at = document.querySelector('[data-k="tl-ahead"] .is-centre'); const o = { note: e && e.getClientRects().length ? e.textContent : '', at: (at && at.dataset.ahk) || null, line: c && (c.t + c.b) / 2, rows: Object.fromEntries([...document.querySelectorAll('[data-k="tl-ahead"] [data-ahk]')].filter((x) => x.getClientRects().length).map((x) => [x.dataset.ahk, x.getBoundingClientRect().top])), now: y('[data-k="tl-now"]'), work: y('[data-k="tl-at-work"]'), ahead: y('[data-k="tl-ahead"]'), plan: !!y('[data-ahk="foot"]') }; if (was && was.note !== o.note) l.push([was, o]); if (window.__s041armed && was && was.at && was.at in o.rows && Math.abs(o.rows[was.at] - was.rows[was.at]) > 0.6) window.__s041moved.push([was, o]); was = o; }; window.__s041moved = []; f();
};
test('S-041 on the screen', { concurrency: 1 }, async (t) => {
  let gate = null; let newer = null; let shutAll = false; const w = await world(t, { quiet: true, onCall: async (c) => { const part = c.query && c.query.part; if (gate && part === 'checks') await gate; if (newer && c.path === '/api/blobs') await newer; if (shutAll && c.path !== '/api/poll') await new Promise((k) => { setTimeout(k, 60000).unref(); }); } });
  const sha = git(w.sd.dir, ['rev-parse', 'main~3']).trim(); const hub = makeHub({ [SD]: { dir: w.sd.dir, name: SD } }, { now: () => NOW }); hub.run(SD, { sha, at: NOW - 36e5, jobs: [job('governance', 'failure', 'Tests')] }); await hub.listen(); t.after(() => hub.close()); await w.putSet(SD); putSmall(w.gh, SD, await makeSmall(hub, { dir: w.sd.dir, name: SD }), { at: w.now() });
  // A page whose clock runs at its normal speed from its first moment: the desk gives up on the small file 30 s after it asks
  // (S-036), and at the world's own speed, 20 times too fast, those would be 1.5. `NOTES` keeps each frame in which the icons' line is new.
  const on = async (size, hash = P(SD), o = {}) => { const ph = await phone(w, { size, kept: false }); await ph.context.addInitScript(NOTES); if (script()) await ph.context.addInitScript(script()); const s = await ph.open(hash, { css: style(), ...o }); s.ph = ph; return s; };
  const noted = async (s, ms = 30000) => { for (const end = Date.now() + ms; Date.now() < end; await pause(s, 80)) if (/as read at/.test((await look(s)).note)) return rest(s); throw new Error(`the icons' line never said when checks and deploys were read: "${(await look(s)).note}"`); };

  // A later commit on main, read by the open page: the owner is away for a minute of the page's time and comes back, so it looks at
  // once. It reads at the clock's normal speed, or its own time limits would be up before a busy machine answers; and if it
  // missed it, its look of each minute comes too.
  const later = async (s) => {
    const id = w.commit(SD, { 'research/Q-941-memo.md': `# A later memo\n\nMilestone: M2\n\nLater, at ${Date.now()}.\n` }, 'Add a later memo'); const has = (x) => x.ids.some((i) => i.endsWith(id)); let n = 0;
    for (const end = Date.now() + 240000; Date.now() < end;) { n += 1; await s.x(() => window.__s027.hide(true)); await s.pace(w.speed); await pause(s, 3500); await s.pace(1); await s.x(() => window.__s027.hide(false)); if (await s.until('the later commit read', (x) => has(x) && /Nothing newer/.test(x.text), 70000).then(() => true, () => false)) return rest(s); }
    throw new Error(`the setting: the later commit never came, in ${n} tries`);
  };

  for (const [name, size] of [['440 by 956', TALL], ['390 by 664', SHORT]]) await t.test(`AC2, AC3, J1: at ${name}: Now lands where it did, from the opening and from the round button; at the very end the icons and their line stand clear of the bottom buttons, the map is on the plan and the pointer on the plan's last row, with the map open and folded, after a redraw and a reload`, async () => {
    const s = await on(size); await noted(s); const errs = []; const say = (when, l) => errs.push(...l.map((x) => `${when}: ${x}`)); let o = await look(s); say('opened', lands(o)); if (!(o.now.b <= o.work.t + 1 && o.work.b <= o.ahead.t && o.ahead.b <= o.key.t + 1)) errs.push(`opened: the parts stand at ${JSON.stringify([o.now, o.work, o.ahead, o.key])}`); if (size === TALL && !(o.first.t < o.floor)) errs.push(`opened: the first planned step starts at ${o.first.t}, the bottom buttons at ${o.floor}`);
    say('the end', clear(await toEnd(s), 'foot'));
    await later(s); say('redrawn there', clear(await toEnd(s), 'foot'));
    await s.page.reload(); await s.loaded(); await pause(s, 500); o = await rest(s); if (o.marked.includes('tl-key')) errs.push('reloaded: the pointer is on the icons'); say('reloaded there', clear(await toEnd(s), 'foot'));
    await s.x(() => [...document.querySelectorAll('[data-k="tl-map"] button')].find((e) => /^Show or hide the map/.test(window.__x.name(e))).click()); await pause(s, 900); say('its map folded', clear(await toEnd(s), 'foot', false));
    await s.x(() => document.querySelector('[data-k="tl-round-now"]').click()); await pause(s, 1500); say('the round button', lands(await rest(s))); assert.deepEqual(errs, []); assert.deepEqual(s.ph.errors, []); await s.page.close();
  });
  // The page opens on the ready-made list and draws once more when the newer commits are read; a commit for M2 takes the plan's
  // row for the rest of M1 away. What brings those commits is held back until the page stands where it is to be read, so the
  // draw never comes first. From then on every frame counts: the row at the pointer stays where it is.
  const moved = async (s, say) => (await s.x(() => window.__s041moved)).map(([p, q]) => `${say}: the row at the pointer, ${p.at}, went ${(q.rows[p.at] - p.rows[p.at]).toFixed(1)} px${p.note === q.note ? '' : ` as "${p.note}" became "${q.note.slice(0, 40)}"`}`);
  const inPlan = async (size, reach) => {
    w.commit(SD, { 'research/Q-941-memo.md': `# A later memo\n\nMilestone: M2\n\nLater, at ${Date.now()}.\n` }, 'Add a later memo'); let letIn; newer = new Promise((done) => { letIn = done; });
    try {
      const s = await on(size); const a = await reach(s); const rows = () => s.x(() => [...document.querySelectorAll('[data-k="tl-ahead"] [data-ahk]')].filter((e) => e.getClientRects().length).map((e) => e.dataset.ahk)); const was = await rows(); assert.ok(was.includes('ms:M1') && a.note === '', `the setting: the newer read was drawn before the page stood at its place: ${was}, "${a.note}"`); assert.ok(a.marked.length === 1 && was.includes(a.marked[0]), `the setting: the pointer is on ${a.marked}, no row of the plan`);
      await s.x(() => { window.__s041armed = true; }); newer = null; letIn(); let is; for (const end = Date.now() + 60000; Date.now() < end; await pause(s, 80)) { is = await rows(); if (!is.includes('ms:M1') && (await look(s)).note) break; } assert.ok(!is.includes('ms:M1') && is.includes(a.marked[0]), `the setting: the newer read took no row of the plan away: ${is}`); return { s, a, b: await rest(s) };
    } finally { newer = null; letIn(); }
  };
  for (const [name, size] of [['440 by 956', TALL], ['390 by 664', SHORT]]) await t.test(`J1: at ${name}, the pointer in the middle of the plan, and the newer read takes a row above it away: the row at the pointer stays where it is, frame by frame`, async () => {
    const { s, a, b } = await inPlan(size, async (q) => { await rest(q); for (let i = 0; i < 5; i += 1) { const d = await q.x(() => { const g = document.querySelector('[data-ahk^="gate:"]').getBoundingClientRect(); const c = document.querySelector('.tl-centre').getBoundingClientRect(); return Math.round(g.top + g.height / 2 - (c.top + c.height / 2)); }); if (Math.abs(d) < 3) break; await q.scrollBy(d); await pause(q, 300); } await pause(q, 1000); const o = await rest(q); assert.match(o.marked.join(), /^gate:/, 'the setting: the pointer is not on the gate'); return o; });
    const errs = await moved(s, 'the newer read'); if (a.marked.join() !== b.marked.join()) errs.push(`the pointer went from ${a.marked} to ${b.marked}`); assert.deepEqual(errs, []); assert.deepEqual(s.ph.errors, []); await s.page.close();
  });
  // The line's three changes. It comes ("aren't read yet") as the page asks; then the file is held, and either let in within the
  // 30 s of the page's time or never. A page that gave up before its file was let in shows nothing of this: it is opened again.
  await t.test('AC2, J1: the icons\' line moves nothing the owner is reading when it comes, when it says when checks and deploys were read, and when it says they couldn\'t be, at Now and at the page\'s end', async () => {
    const errs = []; const FULL = /as read at/; const NONE = /couldn.t be read/;
    for (const where of ['Now', 'the end']) for (const [then, WANT] of [['the file comes', FULL], ['it never comes', NONE]]) {
      for (let k = 1; ; k += 1) {
        let open; gate = new Promise((done) => { open = done; }); let s; let a; if (where === 'Now') { s = await on(TALL); a = await rest(s); } else { ({ s, b: a } = await inPlan(TALL, toEnd)); } assert.ok(!FULL.test(a.note), 'the setting: the line was there already');
        if (!NONE.test(a.note)) { if (WANT === FULL) { open(); gate = null; } } let b = a; for (const end = Date.now() + 90000; /* its own 30 s run at the clock's normal speed */ Date.now() < end && !FULL.test(b.note) && !NONE.test(b.note); await pause(s, 80)) b = await look(s); open(); gate = null;
        if (NONE.test(a.note) || (WANT === FULL && NONE.test(b.note))) { await s.page.close(); if (k === 5) throw new Error('the setting: five pages in a row gave up on the file before it was let in'); continue; }
        if (!WANT.test(b.note)) throw new Error(`${where}, ${then}: the icons' line never said it: "${b.note}"`); b = await rest(s); const say = `${where}, "${a.note}" to "${b.note.slice(-60)}"`;
        for (const x of ['now', 'work', 'first', 'foot']) if (Math.abs(a[x].t - b[x].t) > 0.6) errs.push(`${say}: ${x} went from ${a[x].t} to ${b[x].t}`); if (a.marked.join() !== b.marked.join()) errs.push(`${say}: the pointer went from ${a.marked} to ${b.marked}`);
        // Frame by frame, from the line's first word: in that frame the box may grow, as it says "Checking", and the plan's own
        // rows may be read anew. So at Now, Now is held to its place, and at the page's end the row at the pointer, whatever goes
        // above it: Now, out of sight there, may move. The plan's top is held to the box's foot, where the icons used to stand.
        const news = (await s.x(() => window.__s041)).filter(([p, q]) => p.plan && q.plan && q.note); if (where === 'Now' && !news.some(([p]) => p.note === '')) errs.push('the setting: the line was never seen to come');
        for (const [p, q] of news) { const by = { Now: q.now.t - p.now.t, 'the plan': (q.ahead.t - q.work.b) - (p.ahead.t - p.work.b) }; for (const x of where === 'Now' ? ['Now', 'the plan'] : ['the plan']) if (Math.abs(by[x]) > 0.6) errs.push(`${where}: as "${p.note}" became "${q.note.slice(0, 40)}", ${x} went ${by[x]} px`); } if (where !== 'Now') errs.push(...await moved(s, `${where}, ${then}`));
        await s.page.close(); break;
      }
    }
    assert.deepEqual(errs, []);
  });
  await t.test('AC1: Words opened from the icons and closed: the page is at the icons again, where it was', async () => {
    const s = await on(SHORT); await noted(s); const a = await toEnd(s); await s.page.locator('[data-k="tl-key-open"]').tap(); await s.until('the Words sheet', (o) => /What the words mean/.test(o.dialog || ''), 8000); await s.page.locator('[role="dialog"] [aria-label="Close"]').first().tap(); await s.until('the project again', (o) => !o.dialog && o.project, 8000); await pause(s, 700); const b = await look(s); assert.ok(Math.abs(a.key.t - b.key.t) <= 1, `the icons stood at ${a.key.t}, and stand at ${b.key.t}`); assert.deepEqual(clear(b, 'foot'), []); await s.page.close();
  });
  await t.test('AC3: with no plan the pointer keeps "Not milestones yet" at the end; before the plan is read, its heading', async () => {
    let s = await on(TALL, P(PF)); assert.deepEqual(clear(await toEnd(s), 'notyet', false), [], 'no plan'); await s.page.close();
    shutAll = true; s = await on(SHORT, P(SD), { wait: false }); await s.until('the plan not read yet', (o) => /What's planned from here/.test(o.text) && o.ids.length === 0, 15000); const o = await toEnd(s); shutAll = false; assert.equal(o.foot, null, 'the setting: the plan is read'); assert.deepEqual(clear(o, 'div', false), [], 'not read yet'); await s.page.close();
  });
});
