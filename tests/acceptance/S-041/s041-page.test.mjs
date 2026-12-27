// join-test: S-041/J1
// S-041 AC2, AC3 and J1 on the screen: where Now lands, what the first screen shows, what stands at the very end, and the
// row the pointer keeps there. Check author, from specs/S-041.md (frozen 2026-12-27) before any work exists. The icons, the
// plan's rows and the pointer are found by the names the page already gives them (README.md).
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
// The very end, once the page is still there: its map may change on the way down.
const toEnd = async (s) => { let still = 0; let o; for (let i = 0; i < 40 && still < 4; i += 1) { await s.x(() => window.scrollTo({ top: 1e7, behavior: 'instant' })); if (!i) await s.scrollBy(30); await pause(s, 200); o = await look(s); still = o.end < 1.5 ? still + 1 : 0; } assert.ok(still >= 4, `the setting: never at the page's end: ${JSON.stringify(o)}`); return look(s); };
const lands = (o) => { const x = o.now && o.now.t - o.pointer; return o.now && Math.abs(x - LANDS) <= 0.6 && o.marked.join() === 'now' ? [] : [`Now stands ${x} px from the pointer, not ${LANDS}; the pointer is on ${o.marked}`]; };
const clear = (o, row, map = true) => [...(o.key ? [] : ['no icons']), ...(o.key && o.key.b > o.floor ? [`the icons end at ${o.key.b}, the bottom buttons begin at ${o.floor}`] : []), ...(o.low && o.low.length ? [`below the icons: ${o.low}`] : []), ...(map && (!o.plan || o.past) ? ['the map is not on the plan'] : []), ...(o.marked.join() === row ? [] : [`the pointer is on ${o.marked.join() || 'nothing'}, not ${row}`])];

test('S-041 on the screen', { concurrency: 1 }, async (t) => {
  let gate = null; let shutAll = false; const w = await world(t, { quiet: true, onCall: async (c) => { const part = c.query && c.query.part; if (gate && part === 'checks') await gate; if (shutAll && c.path !== '/api/poll') await new Promise((k) => { setTimeout(k, 60000).unref(); }); } });
  const sha = git(w.sd.dir, ['rev-parse', 'main~3']).trim(); const hub = makeHub({ [SD]: { dir: w.sd.dir, name: SD } }, { now: () => NOW }); hub.run(SD, { sha, at: NOW - 36e5, jobs: [job('governance', 'failure', 'Tests')] }); await hub.listen(); t.after(() => hub.close()); await w.putSet(SD); putSmall(w.gh, SD, await makeSmall(hub, { dir: w.sd.dir, name: SD }), { at: w.now() });
  const on = async (size, hash = P(SD), o = {}) => { const ph = await phone(w, { size, kept: false }); if (script()) await ph.context.addInitScript(script()); const s = await ph.open(hash, { css: style(), ...o }); s.ph = ph; return s; };
  const noted = async (s, ms = 30000) => { for (const end = Date.now() + ms; Date.now() < end; await pause(s, 80)) if (/as read at/.test((await look(s)).note)) return pause(s, 400); throw new Error(`the icons' line never said when checks and deploys were read: "${(await look(s)).note}"`); };

  for (const [name, size] of [['440 by 956', TALL], ['390 by 664', SHORT]]) await t.test(`AC2, AC3, J1: at ${name}: Now lands where it did, from the opening and from the round button; at the very end the icons and their line stand clear of the bottom buttons, the map is on the plan and the pointer on the plan's last row, with the map open and folded, after a redraw and a reload`, async () => {
    const s = await on(size); await noted(s); const errs = []; const say = (when, l) => errs.push(...l.map((x) => `${when}: ${x}`)); let o = await look(s); say('opened', lands(o)); if (!(o.now.b <= o.work.t + 1 && o.work.b <= o.ahead.t && o.ahead.b <= o.key.t + 1)) errs.push(`opened: the parts stand at ${JSON.stringify([o.now, o.work, o.ahead, o.key])}`); if (size === TALL && !(o.first.t < o.floor)) errs.push(`opened: the first planned step starts at ${o.first.t}, the bottom buttons at ${o.floor}`);
    say('the end', clear(await toEnd(s), 'foot'));
    const id = w.commit(SD, { 'research/Q-941-memo.md': '# A later memo\n\nMilestone: M2\n\nLater.\n' }, 'Add a later memo'); await s.pace(w.speed); await s.until('the later commit read', (x) => /Nothing newer/.test(x.text) && x.ids.some((i) => i.endsWith(id)), 45000).catch(() => errs.push('the setting: the later commit never came')); await s.pace(1); await pause(s, 700); say('redrawn there', clear(await toEnd(s), 'foot'));
    await s.page.reload(); await s.loaded(); await pause(s, 500); o = await look(s); if (o.marked.includes('tl-key')) errs.push('reloaded: the pointer is on the icons'); say('reloaded there', clear(await toEnd(s), 'foot'));
    await s.x(() => [...document.querySelectorAll('[data-k="tl-map"] button')].find((e) => /^Show or hide the map/.test(window.__x.name(e))).click()); await pause(s, 900); say('its map folded', clear(await toEnd(s), 'foot', false));
    await s.x(() => document.querySelector('[data-k="tl-round-now"]').click()); await pause(s, 1500); say('the round button', lands(await look(s))); assert.deepEqual(errs, []); assert.deepEqual(s.ph.errors, []); await s.page.close();
  });
  await t.test('AC2, J1: the icons\' line arriving late moves nothing the owner is reading, at Now and at the page\'s end', async () => {
    const errs = []; for (const where of ['Now', 'the end']) { let open; gate = new Promise((k) => { open = k; }); const s = await on(TALL); if (where !== 'Now') await toEnd(s); await pause(s, 500); const a = await look(s); assert.ok(!/as read at/.test(a.note), 'the setting: the line was there already'); open(); gate = null; await noted(s); const b = await look(s); for (const k of ['now', 'work', 'first', 'foot']) if (Math.abs(a[k].t - b[k].t) > 0.6) errs.push(`${where}: ${k} went from ${a[k].t} to ${b[k].t}`); if (a.marked.join() !== b.marked.join()) errs.push(`${where}: the pointer went from ${a.marked} to ${b.marked}`); await s.page.close(); } assert.deepEqual(errs, []);
  });
  await t.test('AC1: Words opened from the icons and closed: the page is at the icons again, where it was', async () => {
    const s = await on(SHORT); await noted(s); const a = await toEnd(s); await s.page.locator('[data-k="tl-key-open"]').tap(); await s.until('the Words sheet', (o) => /What the words mean/.test(o.dialog || ''), 8000); await s.page.locator('[role="dialog"] [aria-label="Close"]').first().tap(); await s.until('the project again', (o) => !o.dialog && o.project, 8000); await pause(s, 700); const b = await look(s); assert.ok(Math.abs(a.key.t - b.key.t) <= 1, `the icons stood at ${a.key.t}, and stand at ${b.key.t}`); assert.deepEqual(clear(b, 'foot'), []); await s.page.close();
  });
  await t.test('AC3: with no plan the pointer keeps "Not milestones yet" at the end; before the plan is read, its heading', async () => {
    let s = await on(TALL, P(PF)); assert.deepEqual(clear(await toEnd(s), 'notyet', false), [], 'no plan'); await s.page.close();
    shutAll = true; s = await on(SHORT, P(SD), { wait: false }); await s.until('the plan not read yet', (o) => /What's planned from here/.test(o.text) && o.ids.length === 0, 15000); const o = await toEnd(s); shutAll = false; assert.equal(o.foot, null, 'the setting: the plan is read'); assert.deepEqual(clear(o, 'div', false), [], 'not read yet'); await s.page.close();
  });
});
