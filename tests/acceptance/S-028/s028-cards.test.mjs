// S-028 AC1: each waiting step a card of its own, in the panel and on the Needs you tab, measured as drawn. A part is
// found by its words, never by a name of the Builder's. Check author, from the frozen spec, before any work exists. Red
// today: one shared panel with thin lines, titles of 16 on 21, "not recorded" lines and no panel to open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, STEPS, PO, contrast, rgb, over, token } from './s028-lib.mjs';

const TITLES = { 'P-002-criteria-2': 'Sample Build gate: the plan review passed. Proceed, hold, recycle or kill?', 'P-001-stop-1': 'Sample stop: the first piece of work reached its stop rule. What happens next?', 'question:P-001-first-question': 'Sample question one: may the sample go on?', 'question:P-001-second-question': 'Sample question two: which colour should the sample take?', 'question:P-001-ml-question': 'Model-Lab sample question: shall we?', 'pr:701': 'PR #701: Sample pull request: change the sample' };
// What S-020 AC18 names and the sample records, for the steps whose words the sample fixes.
const HAS = { 'P-002-criteria-2': ['Build gate', /Holds up the Build phase/, /waiting 8 days/, /Can't be undone/, /P-002-criteria-2/], 'P-001-stop-1': ['Stop card', /Holds up 1 milestone \(M1\)/, /waiting 8 days/, /Can't be undone/, /P-001-stop-1/], 'question:P-001-first-question': ['Question', /Holds up 1 milestone \(M1\)/, /waiting 9 days/, /P-001-first-question/], 'question:P-001-ml-question': ['Question', /Holds up 1 milestone \(M1\)/, /waiting 5 days/, /P-001-ml-question/] };

// Every card on the screen, its words one run at a time with how each is drawn, its thin lines, its buttons.
const cards = (s, where) => s.x((inPanel) => {
  const X = window.__x; const root = inPanel ? X.panel() : document.querySelector('main'); if (!root) return null;
  const list = X.all('[data-wait]', root).filter((c) => X.shown(c)); const under = (e) => { const out = []; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x).backgroundColor; if (!X.clear(c)) { out.push(c); if (!/rgba|\/ 0?\./.test(c)) break; } } return out; };
  return list.map((c) => {
    c.scrollIntoView({ block: 'center' }); const box = X.box(c.getBoundingClientRect()); const runs = []; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim() || !X.shown(n.parentElement)) continue; const e = n.parentElement; const cs = getComputedStyle(e); const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter((q) => q.width > 0.5); if (!rs.length) continue; const u = r.getBoundingClientRect(); const btn = e.closest('a,button'); let clip = null; for (let x = e; x && x !== c.parentElement; x = x.parentElement) { const o = getComputedStyle(x); if (/hidden|clip/.test(o.overflowX + o.overflowY) && (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1)) clip = x.className || x.tagName; } const lines = new Set(rs.map((q) => Math.round(q.y / 4))).size; runs.push({ t: n.textContent.replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim(), size: parseFloat(cs.fontSize), line: parseFloat(cs.lineHeight), weight: Number(cs.fontWeight), color: cs.color, under: under(e), box: X.box(u), lines, button: !!btn, clip }); }
    const rules = X.all('*', c).concat([c]).flatMap((e) => { const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); const o = []; if (parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderTopWidth) <= 1.5 && cs.borderTopStyle !== 'none' && b.width > box.w * 0.6 && parseFloat(cs.borderBottomWidth) === 0) o.push(b.y); if (parseFloat(cs.borderBottomWidth) > 0 && parseFloat(cs.borderTopWidth) === 0 && b.width > box.w * 0.6) o.push(b.bottom); if (b.height > 0 && b.height <= 1.5 && b.width > box.w * 0.6) o.push(b.y); return o; });
    const buttons = X.all('a,button', c).filter(X.shown).map((e) => { const f = X.face(e); return { t: X.words(e), face: f ? X.box(f.r) : X.box(e.getBoundingClientRect()), reach: X.reach(e) }; });
    const own = getComputedStyle(c).backgroundColor; const marks = X.all('svg', c).filter(X.shown).map((e) => ({ color: getComputedStyle(e).fill === 'none' ? getComputedStyle(e).stroke : getComputedStyle(e).fill, under: under(e) }));
    return { id: c.dataset.wait, h: box.h, box, runs, rules, buttons, own, marks, text: X.words(c) };
  });
}, where === 'panel');
const gaps = (s, where) => s.x((inPanel) => { const root = inPanel ? window.__x.panel() : document.querySelector('main'); const c = [...root.querySelectorAll('[data-wait]')].filter(window.__x.shown).map((e) => e.getBoundingClientRect()); return c.slice(1).map((r, i) => Math.round((r.y - c[i].bottom) * 10) / 10); }, where === 'panel');
const on = (under, page) => under.map(rgb).reverse().reduce((b, c) => over(c, b), page);
async function at(ph, where, opts = {}) { const s = await ph.open(where === 'panel' ? '#/t/' : '#/t/needs', opts); if (opts.size) { await s.page.setViewportSize(opts.size); await s.page.waitForTimeout(200); } if (where === 'panel') { await s.full(); await s.openPanel(); } await rest(s); return s; }
// Until every step is drawn and its cards have stood as they are for half a second, so none is measured half drawn.
async function rest(s) { const look = () => s.x(() => JSON.stringify([...document.querySelectorAll('[data-wait],[data-wait] button,[data-wait] a')].filter((e) => window.__x.shown(e)).map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }))); let k = ''; let n = 0; for (const end = Date.now() + 8000; Date.now() < end && n < 5;) { const v = await look(); n = v === k && v !== '[]' ? n + 1 : 0; k = v; await s.page.waitForTimeout(100); } }

// The Needs you tab opened before pr:701's time is in (S-034 AC4), on a phone that holds nothing: the line lands on its
// card and no card moves (L-0217). Then the tab left for home and opened again, for the order S-020 AC18 gives.
async function opened(u) {
  let free; const gate = new Promise((k) => { free = k; }); const w = await world(u, { before: ({ gh }) => { const real = gh.fetch; gh.fetch = async (i, ...a) => { if (/\/issues\/701\/events/.test(String(i.url || i))) await gate; return real(i, ...a); }; } });
  const ph = await phone(w, { kept: false }); const s = await ph.open('#/t/needs', { wait: false }); const look = () => s.x(() => [...document.querySelectorAll('main [data-wait]')].filter(window.__x.shown).map((c) => ({ id: c.dataset.wait, timed: /waiting \d/.test(window.__x.words(c)) })));
  const until = async (f) => { const end = Date.now() + 20000; for (;;) { const l = await look(); if (f(l) || Date.now() > end) return l; await s.page.waitForTimeout(50); } }; const pr = (l) => l.find((c) => c.id === 'pr:701') || {}; const ids = (l) => l.map((c) => c.id);
  let was = []; for (const end = Date.now() + 20000; Date.now() < end;) { const busy = await s.x(() => !document.body || /Checking [\w-]+…/.test(document.body.innerText)); was = await look(); if (was.length === 10 && !busy) break; await s.page.waitForTimeout(50); } // every project read: until then a card may take its place as its facts come in
  assert.equal(was.length, 10); assert.equal(pr(was).timed, false, 'its time was in already, so this shows nothing'); assert.notDeepEqual(ids(was), STEPS(w), 'the order was right already, so this shows nothing'); free();
  const now = await until((l) => pr(l).timed); assert.equal(pr(now).timed, true, 'its line never came'); await s.settled(4000); assert.deepEqual(ids(await look()), ids(was), 'its time landed with the tab open: no card moves');
  for (const h of ['#/t/', '#/t/needs']) { await s.x((x) => { location.hash = x; }, h); await s.settled(4000); } await s.pace(1); await rest(s); return { s, ph, w, was: process.env.S034_ORDER === 'never' ? ids(was) : null }; // S034_ORDER: S-034's proof, a desk that never re-orders
}

test('S-028 AC1: the waiting cards', { concurrency: 2 }, async (t) => {
  const w = await world(t); const ph = await phone(w); await (await ph.open('#/t/')).page.close(); const all = []; const sub = (...a) => all.push(t.test(...a));

  for (const where of ['panel', 'Needs you tab']) {
    sub(`${where}: ten cards, each on a surface of its own and 14 px from the next; the top line, the title, the body and the code as sized${where === 'panel' ? '' : '; a time that lands moves no card until the tab is opened again'}`, async (u) => {
      const o = where === 'panel' ? { s: await at(ph, where), ph, w } : await opened(u); const { s } = o; const errs = []; const g = await gaps(s, where); const list = await cards(s, where); assert.deepEqual(o.was || list.map((c) => c.id), STEPS(o.w));
      if (g.some((x) => Math.abs(x - 14) > 0.6)) errs.push(`the cards stand ${[...new Set(g)].join(', ')} px apart`);
      for (const c of list) {
        const say = (x) => errs.push(`${c.id}: ${x}`); if (rgb(c.own)[3] !== 1) say(`no surface of its own (${c.own})`);
        const body = c.runs.filter((r) => !r.button); const ti = body.findIndex((r) => r.size === 14 && r.weight === 650); if (ti < 0) { say(`no title of 14 px, weight 650: ${body.map((r) => `${r.size}/${r.line} ${r.weight} "${r.t.slice(0, 24)}"`).join('; ')}`); continue; }
        const title = body[ti]; const top = body.slice(0, ti); const rest = body.slice(ti + 1);
        if (TITLES[c.id] && !title.t.startsWith(TITLES[c.id])) say(`its title reads "${title.t}"`); if (Math.abs(title.line - 18) > 0.1) say(`its title stands on ${title.line} px lines`);
        if (top.length < 3 || !/^\d+$/.test(top[0].t) || !top.some((r) => /^(Service-Desk|Model-Lab)$/.test(r.t)) || top.some((r) => r.size !== 12 || r.lines !== 1) || Math.max(...top.map((r) => r.box.y + r.box.h / 2)) - Math.min(...top.map((r) => r.box.y + r.box.h / 2)) > 3) say(`its top line is not number, project and kind, 12 px on one line: ${top.map((r) => `${r.size} "${r.t}"`).join(', ')}`);
        if (top[0].t !== String(list.indexOf(c) + 1)) say(`it is numbered ${top[0].t}`);
        const code = rest[rest.length - 1]; const words = rest.slice(0, -1);
        if (!code || code.size !== 12 || !(code.t.includes(c.id) || /^[\w:/-]+$/.test(code.t))) say(`its code is not last, at 12 px: "${code && code.t}"`);
        for (const r of words) { if (r.size !== 13 || (Math.abs(r.line - 17) > 0.1 && !/undone/.test(r.t))) say(`"${r.t}" is ${r.size} on ${r.line}`); }
        for (const r of rest) if (r.weight > 500) say(`"${r.t}" is strong (${r.weight}) beside the title`);
        const quiet = words.find((r) => /Holds up/.test(r.t)); if (quiet && quiet.color === title.color) say('its body is as dark as its title');
        const line = c.rules.find((y) => y >= title.box.b - 3 && y <= (rest[0] || title).box.y + 3); if (line === undefined) say('no thin line between its title and its body');
        else { const a = line - title.box.b; const b = rest[0].box.y - line; if (a < 4 || a > 13 || b < 4 || b > 13) say(`its thin line stands ${a.toFixed(1)} px under the title and ${b.toFixed(1)} over the body`); }
      }
      await s.page.close(); assert.deepEqual([...errs, ...(o.ph === ph ? [] : o.ph.errors)], []);
    });

    sub(`${where}: a line whose value is only "not recorded" is left off, and every part that has a value is drawn, "Can't be undone" included`, async () => {
      const s = await at(ph, where); const errs = []; const list = await cards(s, where);
      for (const c of list) { if (/not recorded/i.test(c.text)) errs.push(`${c.id}: ${c.text}`); for (const x of HAS[c.id] || []) if (!(typeof x === 'string' ? c.text.includes(x) : x.test(c.text))) errs.push(`${c.id} lacks ${x}: ${c.text}`); if (!/waiting \d+ (day|hour|minute)/.test(c.text)) errs.push(`${c.id} does not say how long it has waited`); if (!/Show on timeline/.test(c.text) || !/Decide what's next|Answer/.test(c.text)) errs.push(`${c.id} lacks a button`); }
      for (const id of ['Q-900-merge-by-hand', 'deploy:9002/1']) if (/holds up/i.test(list.find((c) => c.id === id).text)) errs.push(`${id} has a line on what it holds up`);
      await s.page.close(); assert.deepEqual(errs, []);
    });

    sub(`${where}: buttons drawn 34 px high, 44 by 44 to touch, 6 px apart side by side and 10 stacked, no two touch areas meeting, on a 390 and a 360 px screen, and stacked on a narrower one where neither stacks them`, async () => {
      const errs = []; let side = 0; let stacked = 0;
      // The plan's own widths, 390 and 360, judged whole. Where no card stacks its buttons there, a narrower screen forces it, for the 10 px and the touch areas alone.
      for (const width of [390, 360, 320, 280]) {
        const forced = width < 360; if (forced && stacked) break;
        const s = await at(ph, where, { size: { width, height: 844 } });
        for (const c of await cards(s, where)) {
          const say = (x) => errs.push(`${width} px, ${c.id}: ${x}`); const b = c.buttons; if (b.length < 2) say(`${b.length} buttons`);
          for (const x of b) { if (!forced && Math.abs(x.face.h - 34) > 0.6) say(`"${x.t}" is drawn ${x.face.h} px high`); if (x.reach.w < 43.4 || x.reach.h < 43.4) say(`"${x.t}" takes a tap over ${x.reach.w} by ${x.reach.h}`); }
          for (let i = 1; i < b.length; i += 1) { const [p, q] = [b[i - 1], b[i]]; if (p.reach.x < q.reach.r - 0.6 && q.reach.x < p.reach.r - 0.6 && p.reach.y < q.reach.b - 0.6 && q.reach.y < p.reach.b - 0.6) say('two touch areas meet'); if (Math.abs(p.face.y - q.face.y) < 2) { if (forced) continue; side += 1; const d = q.face.x - p.face.r; if (Math.abs(d - 6) > 0.6) say(`side by side, ${d.toFixed(1)} px apart`); } else { stacked += 1; const d = q.face.y - p.face.b; if (Math.abs(d - 10) > 0.6) say(`stacked, ${d.toFixed(1)} px apart`); } }
        }
        await s.page.close();
      }
      assert.ok(side > 0, 'no two buttons stand side by side at 390 or 360 px'); assert.ok(stacked > 0, 'no two buttons were stacked, at 280 px either: the 10 px between them was not measured'); assert.deepEqual(errs, []);
    });

    sub(`${where}: words at least 4.5:1 and marks 3:1, light and dark, and no text under 12 px`, async () => {
      const errs = [];
      for (const dark of [false, true]) { const s = await at(ph, where, { dark }); const page = token('ground', dark); for (const c of await cards(s, where)) { for (const r of c.runs) { const g = on(r.under, page); const k = contrast(over(rgb(r.color), g), g); if (k < 4.5) errs.push(`${dark ? 'dark' : 'light'}, ${c.id}: "${r.t}" is ${k.toFixed(2)}:1`); if (r.size < 12) errs.push(`${c.id}: "${r.t}" is ${r.size} px`); } for (const m of c.marks) { const g = on(m.under, page); const k = contrast(over(rgb(m.color), g), g); if (k < 3) errs.push(`${dark ? 'dark' : 'light'}, ${c.id}: a mark is ${k.toFixed(2)}:1`); } } await s.page.close(); }
      assert.deepEqual([...new Set(errs)], []);
    });

    sub(`${where}: nothing cut on a 360 px screen, or at 200% text size`, async () => {
      const errs = []; const BIG = '*{-webkit-text-size-adjust:200%!important;text-size-adjust:200%!important}'; let plain = 0;
      for (const [n, o] of [['360 px', { size: { width: 360, height: 740 } }], ['200% text', { css: BIG }], ['360 px and 200% text', { css: BIG, size: { width: 360, height: 740 } }]]) {
        const s = await at(ph, where, o); const p = where === 'panel' ? (await s.panel()).box : { x: 0, r: (o.size || { width: 390 }).width }; const width = (o.size || { width: 390 }).width; if (p.x < -0.5 || p.r > width + 0.5) errs.push(`${n}: the panel stands from ${p.x} to ${p.r}`);
        for (const c of await cards(s, where)) { if (c.box.x < p.x - 0.5 || c.box.r > p.r + 0.5) errs.push(`${n}, ${c.id}: the card stands from ${c.box.x} to ${c.box.r}`); for (const r of c.runs) { if (r.clip) errs.push(`${n}, ${c.id}: "${r.t}" is cut`); if (r.box.r > c.box.r + 0.5 || r.box.x < c.box.x - 0.5 || r.box.b > c.box.b + 0.5) errs.push(`${n}, ${c.id}: "${r.t}" runs out of its card`); } const h = c.runs.find((r) => TITLES[c.id] && r.t.startsWith(TITLES[c.id])); if (h) { if (n === '360 px') plain = h.box.h / h.lines; else if (n === '200% text' && plain && h.box.h / h.lines < plain * 1.5) errs.push('the text did not grow, so this shows nothing'); } }
        if (await s.x(() => document.documentElement.scrollWidth > innerWidth + 1)) errs.push(`${n}: the page scrolls sideways`); await s.page.close();
      }
      assert.deepEqual([...new Set(errs)].slice(0, 12), []);
    });
  }

  // L-0164: the top line stays one line wherever its number, project and kind fit; where they don't it takes a second, with
  // nothing cut and the kind never split. The eleventh step is a question of the project with the longest name.
  sub('the top line is one line wherever number, project and kind fit, Personal-Org-Operating-Model\'s too; where they don\'t it takes a second, nothing cut and the kind never split', async (u) => {
    const v = await world(u, { po: { ask: 'P-001-po-question' } }); v.all = 11; const p = await phone(v); const errs = []; const BIG = '*{-webkit-text-size-adjust:200%!important;text-size-adjust:200%!important}'; let one = 0; let two = 0;
    for (const [n, o] of [['390 px', { size: { width: 390, height: 844 } }], ['360 px', { size: { width: 360, height: 740 } }], ['360 px and 200% text', { css: BIG, size: { width: 360, height: 740 } }]]) for (const where of ['panel', 'Needs you tab']) {
      const s = await at(p, where, o); const list = await cards(s, where); assert.equal(list.length, 11, `${n}, ${where}: ${list.length} cards`); assert.equal(list.filter((c) => c.text.includes(PO)).length, 1, `${n}, ${where}: no card of ${PO}`);
      for (const c of list) {
        const say = (x) => errs.push(`${n}, ${where}, ${c.id}: ${x}`); const body = c.runs.filter((r) => !r.button); const ti = body.findIndex((r) => r.weight === 650); const top = body.slice(0, Math.max(ti, 0)); const words = HAS[c.id] ? HAS[c.id][0] : /^question:/.test(c.id) ? 'Question' : ''; const kind = [...top].reverse().find((r) => r.t.includes(words)); if (!kind) { say(`no "${words}" whole in its top line: "${top.map((r) => r.t).join(' ')}"`); continue; }
        if (kind.lines !== 1) say(`its kind, "${kind.t}", is split over ${kind.lines} lines`); for (const r of top) { if (r.clip) say(`"${r.t}" is cut`); if (r.box.r > c.box.r + 0.5 || r.box.b > c.box.b + 0.5) say(`"${r.t}" runs out of its card`); if (/…|\.\.\.$/.test(r.t)) say(`"${r.t}" is shortened`); }
        // parts are on one line where they share at least half their height
        const rows = []; for (const r of [...top].sort((x, y) => x.box.y - y.box.y)) { const q = rows[rows.length - 1]; if (q && Math.min(q.b, r.box.b) - Math.max(q.y, r.box.y) >= Math.min(q.b - q.y, r.box.h) / 2) q.b = Math.max(q.b, r.box.b); else rows.push({ y: r.box.y, b: r.box.b }); } const lines = Math.max(rows.length, ...top.map((r) => r.lines)); if (lines === 1) { one += 1; continue; } two += 1;
        // did it have to? Each part's width on one line, 8 px between them, in the card's width less its edges
        const plain = await s.x((l) => { const k = document.createElement('canvas').getContext('2d'); return l.map((r) => { k.font = `${r.weight} ${r.size}px ${getComputedStyle(document.body).fontFamily}`; return k.measureText(r.t).width; }); }, top.map(({ t, size, weight }) => ({ t, size, weight }))); const wide = top.map((r, k) => (r.lines === 1 ? r.box.w : plain[k])); const need = wide.reduce((m, x) => m + x, 0) + 8 * top.length + 12; const room = c.box.w - 2 * (body[ti].box.x - c.box.x); if (need <= room - 4) say(`its top line takes ${lines} lines, though its parts need ${need.toFixed(0)} px of ${room.toFixed(0)}`); if (lines > 2 && Math.max(...wide) <= room) say(`its top line takes ${lines} lines`); // a name wider than the card by itself, at 200% text, may take a line more
      }
      await s.page.close();
    }
    if (!one || !two) errs.push(`${one} top lines of one line and ${two} of two, so one of the two rules was not tried`); assert.deepEqual(errs, []);
  });

  sub('the panel shows two whole cards on a 390 by 844 screen when their titles take two lines or fewer', async () => {
    const s = await at(ph, 'panel'); const list = (await s.panel()).waits; const measured = await cards(s, 'panel'); const top = list[0].box.y; const p = (await s.panel()).box;
    const two = measured.filter((c) => { const h = c.runs.filter((r) => r.size === 14 && !r.button); return h.length && h.every((r) => r.lines <= 2); }).map((c) => c.h).sort((a, b) => b - a); assert.ok(two.length >= 2, 'no two titles of two lines or fewer'); assert.ok(top + two[0] + 14 + two[1] <= p.b - 0.5, `the two tallest such cards, ${two[0]} and ${two[1]} px, need ${top + two[0] + 14 + two[1]} px; the panel ends at ${p.b}`); await s.page.close();
  });

  await Promise.all(all); assert.deepEqual(ph.errors, []);
});
