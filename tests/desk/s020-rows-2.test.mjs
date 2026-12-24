// The page's rows, round 2 (S-020 M7; the Design reviewer's and the Reviewer's first returns on the rows). The Builder's
// own tests. Every record here is MADE UP, but for this repository's own answer records in the first test.
//  - J13, AC24: an answered question's sheet asks the whole question, and says so where the answer's words are not read;
//    nothing is said to have left the list while the newest read's list is not known; an unknown event can't be found (AC48);
//  - checklist 16: long words show three lines, faded, with a button for the rest;
//  - AC11, J13, AC48, AC19: an old event's address draws a page of rows around it; the page lands at the pointer;
//  - PlainTitle: the line under each phase heading, in v56's words; a sprint's line from its pull request's Purpose (T12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pageModel, pageNode, pagePlaces, drawnRows, overlayOf, questionPut, DONE_WORDS, NR } from '../../src/lib/tl-page.js';
import { homeModel } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { resolvePlace, addressOf, place } from '../../src/lib/tl-address.js';
import { centreY, toPointer } from '../../src/lib/tl-map.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { memoryStore, keepAt, readKept, rowKeptAt } from '../../src/lib/tl-place.js';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { installDom } from './fake-dom.mjs';
import { CONFIG, fakeClock } from './helpers.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const START = Date.parse('2026-12-01T12:00:00Z');
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: iso(START + k * 60_000), recorded_at: iso(START + k * 60_000),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build · sprints: PR #10\n\n## 4. Next\n' };
const levelsOf = (events, files = PLAN, sprints = []) => { const levels = []; numberEvents(events, () => files, () => sprints, levels); return levels; };
const model = (events, over = {}) => pageModel({ now: NOW, project: REPO, events, levels: levelsOf(events, over.files || PLAN, over.sprints || []), files: PLAN, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], ...over });
const all = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const key = (node, k) => all(node, (x) => x.attrs['data-k'] === k)[0];
const Q = 'question:P-001-colour';
const ANSWER = 'decisions/questions/P-001-colour.md';
const answered = (question, over = {}) => model([ev(1)], { files: { ...PLAN, [ANSWER]: `Ruling: B, the blue one\n\n${question}\n` }, sheet: { kind: 'question', id: Q }, ...over });

// ---------- the question, whole ----------
test('J13: the heading of an answered question is the whole question as its record puts it, in each form the records use', () => {
  const forms = [
    ['Question, as put: "Which colour?"', 'Which colour?'],
    ['Question, as put: "Should "Checking…" keep its capital, as "Home" does?"', 'Should "Checking…" keep its capital, as "Home" does?'],
    ['Question, as put: "Say \\"moved\\" on the row?" Options: A, B.', 'Say "moved" on the row?'],
    ['Question, as put: “Is “moved” enough?”', 'Is “moved” enough?'],
    ['Question, as put: One view or two?\nOptions, as put: A; B', 'One view or two?'],
    ['Question (asked in the session on 2026-10-04): do you accept this staying open,\nclosed by a test?\n\nMore.', 'do you accept this staying open, closed by a test?'],
    ['Question: questions/P-001-colour.md (filed in #3)\n\n## Words\nPut as: "Which blue?" Options: x', 'Which blue?'],
    ['Questions (asked in the session on 2026-10-07):\n1. Add a step? Recommendation: yes. Yes.\n2. Research first? Yes.', 'Add a step? Research first?'],
  ];
  for (const [text, want] of forms) assert.equal(questionPut(`Ruling: A\n${text}\n`), want, text);
  for (const text of ['Question: none filed. Put to the owner in chat.', 'Question: questions/P-001-colour.md', 'Question: put in chat, no file.']) assert.equal(questionPut(`Ruling: A\n${text}\n`), null, text);
  const m = answered(forms[1][0]);
  assert.equal(textOf(all(overlayOf(m).node, (x) => x.tag === 'h2')[0]), forms[1][1]);
});

test('J13 over this repository\'s own answer records: a quoted question is never cut at a quotation mark inside it', () => {
  const dir = new URL('../../decisions/questions/', import.meta.url);
  let quoted = 0;
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    const text = readFileSync(new URL(f, dir), 'utf8');
    const line = /^Question, as put: "(.*)"$/m.exec(text);
    if (!line) continue;
    quoted += 1;
    assert.equal(questionPut(text), line[1].replace(/\\(["\\])/g, '$1').replace(/\s+/g, ' ').trim(), f);
  }
  assert.ok(quoted > 30, `${quoted} records quote their question on one line`);
});

test('AC24: where the answer\'s own words are not read, the sheet says so; read, it gives them and does not', () => {
  const words = (m) => textOf(overlayOf(m).node);
  const unread = model([ev(1)], { sheet: { kind: 'question', id: Q }, paths: [ANSWER] });
  assert.ok(words(unread).includes('Answered') && words(unread).includes(DONE_WORDS.unread), words(unread));
  const read = answered('Question, as put: "Which colour?"');
  assert.ok(words(read).includes('B, the blue one') && !words(read).includes(DONE_WORDS.unread));
});

// ---------- checklist 16 ----------
test('checklist 16: long words carry a button that opens them, in a row and in a sheet; short ones carry none', () => {
  const long = 'The desk opens on the newest work and '.repeat(8).trim();
  const events = [ev(1, { outcome: long }), ev(2, { outcome: 'It is faster.' })];
  const draw = (open) => pageNode(model(events, { view: { long: new Set(open) } }));
  const row = (node, k) => all(node, (x) => x.attrs['data-event'] === events[k].id)[0];
  const [shut, open] = [draw([]), draw([`row ${events[0].id}`])];
  const parts = (r) => [all(r, (x) => x.attrs['data-long'])[0], all(r, (x) => x.attrs['data-whole'])[0]];
  const [words, more] = parts(row(shut, 0));
  assert.equal(textOf(words), long, 'the whole of it is on the page');
  assert.deepEqual([words.attrs.class, more.tag, more.attrs['aria-expanded'], more.attrs.hidden], ['oc tl-long', 'button', 'false', true]);
  const [on, less] = parts(row(open, 0));
  assert.deepEqual([on.attrs.class, less.attrs['aria-expanded'], less.attrs.hidden, textOf(less)], ['oc tl-long on', 'true', false, 'Show less']);
  assert.deepEqual(parts(row(shut, 1)), [undefined, undefined]);
  const [title] = parts(overlayOf(answered(`Question, as put: "${long}?"`)).node);
  assert.deepEqual([title.tag, textOf(title)], ['h2', `${long}?`]);
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-long:not\(\.on\):not\(\.whole\) \{[^}]*max-height: 3lh[^}]*overflow: hidden/);
  assert.match(css, /\.tl-more \{[^}]*min-height: var\(--size-hit\)/);
});

test('checklist 16: a list row fades long words only where that takes less room than the words; a sheet\'s heading always does', async () => {
  await live(memoryStore(), async ({ dom, open, tl }) => {
    const words = 'What it changed, said at some length. '.repeat(8);
    open(PAGE, worldOf([ev(1, { outcome: words }), ev(2, { outcome: words }), ev(3, { outcome: words })]));
    const sizes = [54 + 18, 54 + 44, 54 + 45];
    const all = dom.document.querySelectorAll('.tl-ev [data-long]');
    assert.equal(all.length, 3);
    all.forEach((b, i) => {
      Object.defineProperty(b, 'scrollHeight', { value: sizes[i] });
      Object.defineProperty(b, 'clientHeight', { value: 54 });
      Object.defineProperty(b.nextElementSibling, 'offsetHeight', { value: 44 });
    });
    tl.restorePlace(PAGE);
    assert.deepEqual(all.map((b) => [b.classList.contains('cut'), b.classList.contains('whole'), Boolean(b.nextElementSibling.hidden)]),
      [[false, true, true], [false, true, true], [true, false, false]]);
  });
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-long:not\(\.on\):not\(\.whole\) \{[^}]*max-height: 3lh/);
});

// ---------- an old event's address ----------
test('AC11, J13: an old event\'s address draws a page of rows around it, and each side loads a page more; never every row back to it', () => {
  const events = Array.from({ length: 2500 }, (_, k) => ev(k + 1));
  const rows = (m) => drawnRows(m).filter((r) => r.item === 'event').map((r) => r.event);
  const at = (k, around) => model(events, { event: events[k].id, view: around ? { around: { id: events[k].id, earlier: 0, later: 0, ...around } } : {} });
  const first = at(0);
  assert.ok(rows(first).includes(events[0].id) && rows(first).length <= 20, `${rows(first).length} rows`);
  assert.equal(first.window.hidden.length, 0);
  const mid = at(1200);
  assert.deepEqual([rows(mid)[0], rows(mid).at(-1), rows(mid).length], [events[1191].id, events[1210].id, 20]);
  assert.match(textOf(key(pageNode(mid), 'tl-later')), /^Later: 1289 more events, /);
  assert.match(textOf(key(pageNode(mid), 'tl-earlier')), /^Earlier this month: 1191 more events, /);
  assert.deepEqual([rows(at(1200, { later: 1 })).length, rows(at(1200, { earlier: 2 })).length], [40, 60]);
  assert.equal(rows(at(1200, { later: 1 }))[0], events[1191].id, 'later rows come after');
  // an event on the newest page keeps that page, with no later row
  const near = at(2490);
  assert.equal(rows(near).length, 20);
  assert.ok(!key(pageNode(near), 'tl-later'));
});

// ---------- the live page ----------
const home = (over = {}) => ({ now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null, ...over });
const worldOf = (events, files = PLAN, waiting = []) => ({ projects: [REPO], pages: { [REPO]: { events, levels: levelsOf(events, files), files, sessions: [], runsActive: [] } }, home: home({ waiting }) });
const PAGE = addressOf(place('project', { project: REPO }));
/** The page as sandbox.js drives it, over the fake document: `open` draws an address and puts its place. */
async function live(store, run, { fresh = true, morph = null } = {}) {
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?rows2=${Date.now()}${Math.random()}`);
    const tl = createTimeline(store, { fresh });
    let was = null;
    const open = (address, world) => {
      dom.location.hash = address;
      const node = tl.view(address, world).node;
      const old = dom.document.querySelector('section.tl');
      if (morph) {
        // as sandbox.js shows it: the new drawing patched onto the one on the screen
        const next = dom.document.createElement('main');
        next.append(node);
        const main = dom.document.querySelector('main');
        if (main) morph(main, next); else dom.document.body.append(next);
      } else if (old) old.replaceWith(node); else dom.document.body.append(node);
      if (was && was !== address) tl.leftPlace(was);
      was = address;
      tl.restorePlace(address);
    };
    const off = (sel) => { const r = dom.document.querySelector(sel).getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - centreY(dom.window, dom.document)); };
    await run({ dom, tl, open, off });
  } finally {
    dom.restore();
  }
}
/** The list's row at the pointer, or the nearest to it: its event or number, and where its top stands from the pointer. */
const atPointer = (dom) => {
  const y = centreY(dom.window, dom.document);
  const [near] = dom.document.querySelectorAll('.tl-list [data-row]').map((x) => [x.getAttribute('data-event') || x.getAttribute('data-row'), Math.round(x.getBoundingClientRect().top + 20 - y)])
    .sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]));
  assert.ok(Math.abs(near[1]) < 400, 'a row is in sight');
  return near;
};
/** sandbox.js's own morph, taken from its source as written (as s020-ahead.test.mjs does). */
function realMorph() {
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const onAt = src.indexOf('function on(el, type, fn) {');
  const [from, to] = [src.indexOf('const tagOf = (n) =>'), src.indexOf('/** Every element under `root`')];
  assert.ok(onAt > 0 && from > 0 && to > from, 'the morph is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${src.slice(onAt, src.indexOf('\n}\n', onAt) + 3)}\n${src.slice(from, to)}\nreturn morphChildren;`)();
}
const MANY = Array.from({ length: 300 }, (_, k) => ev(k + 1));
const waits = [1, 2, 3].map((k) => ({ id: `question:P-001-q${k}`, project: REPO, kind: 'question', name: 'Question', title: `Which ${k}?`, due_at: NOW, holds_up: NR }));

test('S-027 AC11, AC19: a page opened from home lands on Now, whatever waits there, with a plan or none; Back brings back the place kept', async () => {
  await live(memoryStore(), async ({ dom, tl, open, off }) => {
    const tap = (href, wait) => {
      const a = dom.document.createElement('a');
      a.setAttribute('href', href);
      const li = dom.document.createElement('li');
      if (wait) li.setAttribute('data-wait', wait);
      li.append(a);
      dom.document.body.append(li);
      a.click();
      dom.document.body.removeChild(li);
    };
    const w = worldOf(MANY);
    open('#/t/', w);
    tap(PAGE);
    open(PAGE, w);
    assert.ok(off('[data-row="now"]') <= 1, 'Now at the pointer');
    // the owner reads elsewhere on the page, leaves and comes Back: the place kept, not Now
    dom.window.scrollY = 700;
    tl.keepPlace(PAGE, 700);
    open('#/t/', w);
    dom.window.scrollY = 0;
    open(PAGE, w);
    assert.equal(dom.window.scrollY, 700, 'Back');
    // tapped again from home: opened afresh
    open('#/t/', w);
    tap(PAGE);
    open(PAGE, w);
    assert.ok(off('[data-row="now"]') <= 1, 'afresh again');
    // the same where steps wait there (S-027 AC11)
    const held = worldOf(MANY, PLAN, waits);
    open('#/t/', held);
    tap(PAGE, waits[2].id);
    dom.window.scrollY = 5000;
    open(PAGE, held);
    assert.ok(off('[data-row="now"]') <= 1, 'Now, with three steps waiting');
    // no plan on record: Now too
    const bare = worldOf(MANY, {});
    open('#/t/', bare);
    tap(PAGE);
    dom.window.scrollY = 5000;
    open(PAGE, bare);
    assert.ok(off('[data-row="now"]') <= 1, 'Now, with no plan');
  });
});

test('AC48: an event\'s address lands that event at the pointer, again as rows come in, and leaves the page alone once the owner scrolls', async () => {
  const at = addressOf(place('project', { project: REPO, event: MANY[40].id }));
  const sel = `[data-event="${MANY[40].id}"]`;
  const reading = (w) => ({ ...w, pages: { [REPO]: { ...w.pages[REPO], unread: { records: true } } } });
  await live(memoryStore(), async ({ dom, open, off }) => {
    open(at, worldOf(MANY));
    assert.ok(off(sel) <= 1, `${off(sel)} from the pointer`);
  });
  await live(memoryStore(), async ({ dom, open, off }) => {
    open(at, reading(worldOf(MANY)));
    dom.window.scrollY += 333; // rows above came in and moved it
    open(at, worldOf(MANY));
    assert.ok(off(sel) <= 1, 'landed again');
  });
  await live(memoryStore(), async ({ dom, open, off }) => {
    open(at, reading(worldOf(MANY)));
    dom.document.dispatch('wheel', { target: dom.document.body });
    dom.window.scrollY += 333;
    const was = atPointer(dom);
    open(at, worldOf(MANY));
    assert.deepEqual(atPointer(dom), was, 'the owner\'s own place: the row at the pointer (S-027 AC2)');
  });
});

test('AC11: the later row draws the page after, by a tap; the earlier row the page before, around the same event', async () => {
  const at = addressOf(place('project', { project: REPO, event: MANY[40].id }));
  await live(memoryStore(), async ({ dom, open }) => {
    open(at, worldOf(MANY));
    const ids = () => dom.document.querySelectorAll('.tl-list [data-event]').map((x) => x.getAttribute('data-event'));
    assert.equal(ids().length, 20);
    dom.document.querySelector('[data-later]').click();
    assert.deepEqual([ids().length, ids()[0]], [40, MANY[31].id]);
    dom.document.querySelector('[data-earlier]').click();
    assert.deepEqual([ids().length, ids()[0]], [60, MANY[11].id]);
  });
});

test('AC10: a reload keeps the place through the drawings before the page\'s list is read', async () => {
  const store = memoryStore();
  keepAt(store, PAGE, { y: 2000 });
  await live(store, async ({ dom, tl, open }) => {
    const unread = { projects: [REPO], pages: { [REPO]: { events: null, levels: [], files: {}, sessions: null, runsActive: null } }, home: home() };
    const real = dom.window.scrollTo;
    dom.window.scrollTo = () => { dom.window.scrollY = 0; }; // a few lines: nothing to scroll
    for (let i = 0; i < 9; i++) open(PAGE, unread);
    dom.window.scrollY = 2000; // drawn before its styles came in, the page was tall enough for a moment
    open(PAGE, unread);
    dom.window.scrollY = 0;
    dom.document.documentElement.scrollHeight = 800;
    tl.keepPlace(PAGE, 0);
    assert.equal(readKept(store).at[PAGE].y, 2000);
    dom.window.scrollTo = real;
    open(PAGE, worldOf(MANY));
    assert.equal(dom.window.scrollY, 2000);
  }, { fresh: false });
});

test('AC10, AC48: the place kept is the row at the pointer, so a list a line longer or shorter above it, another width or a newer event never moves it; the owner\'s own scroll ends it', async () => {
  const store = memoryStore();
  const w = worldOf(MANY);
  const reading = { ...w, pages: { [REPO]: { ...w.pages[REPO], unread: { records: true } } } };
  let row = null;
  let top = null;
  const topOf = (dom, id) => dom.document.querySelector(`.tl-list [data-event="${id}"]`).getBoundingClientRect().top - centreY(dom.window, dom.document);
  await live(store, async ({ dom, tl, open }) => {
    open(PAGE, w);
    const ids = dom.document.querySelectorAll('.tl-list .tl-ev').map((x) => x.getAttribute('data-event'));
    const el = dom.document.querySelector(`.tl-list [data-event="${ids[8]}"]`);
    dom.window.scrollY += Math.round(el.getBoundingClientRect().top - centreY(dom.window, dom.document) + 5);
    tl.keepPlace(PAGE, dom.window.scrollY);
    const kept = readKept(store).at[PAGE];
    assert.match(kept.row, /^event /);
    row = kept.row.slice(6);
    top = topOf(dom, row);
    assert.equal(kept.off, Math.round(top));
  });
  const within = (dom) => Math.abs(topOf(dom, row) - top) <= 1;
  // a reload: the first drawing, still being read, then the whole read with an event newer than it
  await live(store, async ({ dom, open }) => {
    open(PAGE, reading);
    assert.ok(within(dom), 'put back');
    dom.window.scrollY -= 20; // a line came in above it
    open(PAGE, worldOf([...MANY, ev(301)]));
    assert.ok(within(dom), 'and held until the read is in');
    dom.window.scrollY += 90;
    const y = dom.window.scrollY;
    open(PAGE, worldOf([...MANY, ev(301)]));
    assert.equal(dom.window.scrollY, y, 'then it is the owner\'s');
  }, { fresh: false });
  await live(store, async ({ dom, open }) => {
    open(PAGE, reading);
    dom.document.dispatch('wheel', { target: dom.document.body });
    dom.window.scrollY += 333;
    const was = atPointer(dom);
    open(PAGE, w);
    assert.deepEqual(atPointer(dom), was, 'the row at the pointer, though the map came in above it (S-027 AC2)');
  }, { fresh: false });
  // a new opening of the desk is no reload: the page opens afresh (AC19), and only then does Back find the place kept
  await live(store, async ({ dom, open, off }) => {
    open(PAGE, w);
    assert.ok(off('[data-row="now"]') <= 1, 'Now at the pointer');
  });
});

test('AC10, AC48: a kept row the newest page no longer draws has the list drawn around it; one rolled up goes to the row that holds it; one gone, to its nearest in time; never to the old scroll', async () => {
  const at = MANY[288];
  const leave = async () => {
    const store = memoryStore();
    await live(store, async ({ dom, tl, open }) => {
      open(PAGE, worldOf(MANY));
      const el = dom.document.querySelector(`.tl-list [data-event="${at.id}"]`);
      dom.window.scrollY += Math.round(el.getBoundingClientRect().top - centreY(dom.window, dom.document) + 5);
      tl.keepPlace(PAGE, dom.window.scrollY);
    });
    assert.equal(rowKeptAt(readKept(store), PAGE).row, `event ${at.id}`);
    assert.equal(rowKeptAt(readKept(store), PAGE).t, Date.parse(at.occurred_at));
    return store;
  };
  const newer = Array.from({ length: 30 }, (_, k) => ev(301 + k));
  const shown = (dom) => dom.document.querySelectorAll('.tl-list .tl-ev').map((x) => x.getAttribute('data-event'));
  const topOf = (dom, id) => dom.document.querySelector(`.tl-list [data-event="${id}"]`).getBoundingClientRect().top - centreY(dom.window, dom.document);
  // on the list, not on its newest page: drawn around it, a page of rows and no more (S-025 AC5), and still so a minute on
  await live(await leave(), async ({ dom, open, off }) => {
    const w = worldOf([...MANY, ...newer]);
    open(PAGE, w);
    assert.equal(shown(dom).length, 20);
    assert.ok(Math.abs(topOf(dom, at.id) + 5) <= 1, 'where it stood');
    assert.equal(dom.document.querySelectorAll('.tl-list .is-centre').length <= 1, true);
    open(PAGE, w);
    assert.ok(shown(dom).includes(at.id));
    // Now asked for: the newest page again
    dom.document.querySelector('.tl-round').click();
    assert.ok(off('[data-row="now"]') <= 1);
    assert.equal(shown(dom).at(-1), newer[29].id);
    assert.equal(shown(dom).includes(at.id), false);
  }, { fresh: false });
  // rolled into a later merge that is itself off the newest page
  const merge = ev(300.5, { id: `${REPO}/merge/m`, kind: 'merge', title: 'Merge it' });
  await live(await leave(), async ({ dom, open, off }) => {
    open(PAGE, worldOf([...MANY.map((e) => (e === at ? { ...e, rolls_into: merge.id } : e)), merge, ...newer]));
    assert.ok(off(`.tl-list [data-event="${merge.id}"]`) <= 1, 'the row that holds it, at the pointer');
  }, { fresh: false });
  // gone from the list
  await live(await leave(), async ({ dom, open, off }) => {
    open(PAGE, worldOf([...MANY.filter((e) => e !== at && e !== MANY[287]), ...newer]));
    assert.ok(off(`.tl-list [data-event="${MANY[289].id}"]`) <= 1, 'its nearest in time, at the pointer');
  }, { fresh: false });
});

test('FixedCentre, AC48: a row taller than the list\'s window lands with its top just under the map card, the pointer inside it; any other at the pointer', () => {
  const land = (height, y) => {
    const win = { innerHeight: 896, scrollY: 0, scrollBy(_, by) { this.scrollY += by; } };
    const box = (top, h) => ({ getBoundingClientRect: () => ({ top, bottom: top + h, height: h }) });
    const doc = { querySelector: (q) => (q === '.tl-band' ? box(0, 240) : q === '.tl-tabbar' ? box(822, 74) : null) };
    const el = { children: [], getBoundingClientRect: () => ({ top: y - win.scrollY, bottom: y - win.scrollY + height, height }) };
    toPointer(el, win, doc);
    const r = el.getBoundingClientRect();
    return { top: r.top, middle: r.top + height / 2, holds: r.top <= centreY(win, doc) && r.bottom >= centreY(win, doc) };
  };
  assert.deepEqual(land(700, 5000), { top: 260, middle: 610, holds: true });
  assert.deepEqual(land(700, 100), { top: 260, middle: 610, holds: true }, 'from above too');
  assert.equal(land(560, 5000).top, 260, 'nor is its top nearer to the card than 20 px (S-031 AC4)');
  assert.deepEqual(land(200, 5000), { top: 431, middle: 531, holds: true });
});

test('AC19, AC48: a reload, and the browser\'s Back from another site, is no fresh opening of the desk', async () => {
  const { freshOpen } = await import('../../src/public/timeline.js');
  const was = performance.getEntriesByType;
  try {
    for (const [type, fresh] of [['navigate', true], ['reload', false], ['back_forward', false]]) {
      performance.getEntriesByType = () => [{ type }];
      assert.equal(freshOpen(), fresh, type);
    }
  } finally { performance.getEntriesByType = was; }
});

test('RoundButton: Now tapped while rows are still coming in lands again once they are, unless the owner scrolls', async () => {
  const w = worldOf(MANY);
  const reading = { ...w, pages: { [REPO]: { ...w.pages[REPO], unread: { records: true } } } };
  for (const moved of [false, true]) {
    const store = memoryStore();
    keepAt(store, PAGE, { y: 40 });
    await live(store, async ({ dom, open, off }) => {
      open(PAGE, reading);
      dom.document.querySelector('.tl-round').click();
      assert.ok(off('[data-row="now"]') <= 1);
      if (moved) dom.document.dispatch('wheel', { target: dom.document.body });
      dom.window.scrollY += 37;
      open(PAGE, w);
      assert.equal(off('[data-row="now"]') <= 1, !moved);
    });
  }
});

test('RoundButton v55, FixedCentre v34 and v36: its tap lands on Now, on an event\'s page too, whatever waits (S-027 AC11)', async () => {
  for (const at of [PAGE, addressOf(place('project', { project: REPO, event: MANY[40].id }))]) {
    await live(memoryStore(), async ({ dom, open, off }) => {
      open(at, worldOf(MANY, PLAN, waits));
      dom.window.scrollY = 9000;
      dom.document.querySelector('.tl-round').click();
      assert.ok(off('[data-row="now"]') <= 1, 'three steps wait: Now');
    });
    await live(memoryStore(), async ({ dom, open, off }) => {
      open(at, worldOf(MANY));
      dom.window.scrollY = 0;
      dom.document.querySelector('.tl-round').click();
      assert.ok(off('[data-row="now"]') <= 1, 'nothing waits: Now');
    });
  }
});

// ---------- folds the page opens itself ----------
const TWO = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const FOLDED = Array.from({ length: 900 }, (_, k) => ev(k + 1, k < 300 ? { milestones: ['M1'] } : k < 600 ? {} : { milestones: ['M2'] }));
test('AC11: the browser\'s word that a fold the page opened is open is not the owner\'s tap; the owner\'s own tap is', async () => {
  const levels = levelsOf(FOLDED, TWO);
  const w = { projects: [REPO], pages: { [REPO]: { events: FOLDED, levels, files: TWO, sessions: [], runsActive: [] } }, home: home() };
  const target = FOLDED[100].id;
  const at = addressOf(place('project', { project: REPO, event: target }));
  await live(memoryStore(), async ({ dom, open }) => {
    const q = (s) => dom.document.querySelector(s);
    const rows = () => dom.document.querySelectorAll('.tl-list [data-event]').length;
    const folds = () => dom.document.querySelectorAll('details[data-fold]');
    const say = (d) => { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); };
    // a browser says so of each fold drawn open, and again of each the redraw draws
    const settle = () => { for (let i = 0; i < 3; i++) for (const d of folds()) if (d.open) say(d); };
    open(PAGE, w);
    settle();
    const plain = rows();
    assert.ok(plain <= 40, `${plain} rows on the ordinary page`);
    open(at, w);
    settle();
    assert.ok(q(`[data-event="${target}"]`));
    assert.ok(rows() <= 20, `${rows()} rows around the event`);
    assert.ok(q('[data-later]'), 'the later row stays');
    // the owner closes the event's fold: it closes, and opens again by a tap; the list is still a page, not every row
    const holder = () => folds().find((d) => d.getAttribute('data-auto') === 'yes');
    const num = holder().getAttribute('data-fold');
    const fold = () => folds().find((d) => d.getAttribute('data-fold') === num);
    const tap = (d) => { d.open = !d.open; say(d); settle(); };
    tap(holder());
    assert.equal(fold().open, false, 'closed by the owner');
    tap(fold());
    assert.equal(fold().open, true);
    // another fold, opened by the owner: its own newest page, then a page more at a time (N6, N9)
    const other = folds().find((d) => !d.open).getAttribute('data-fold');
    const at_ = () => folds().find((d) => d.getAttribute('data-fold') === other);
    const inside = () => at_().querySelectorAll('[data-event]').map((x) => x.getAttribute('data-event'));
    const others = rows();
    tap(at_());
    assert.deepEqual([inside().length, inside().at(-1), rows()], [20, FOLDED.at(-1).id, others + 20], 'its newest page, and no row between');
    assert.ok(q('[data-later]'));
    at_().querySelector('[data-fold-earlier]').click();
    settle();
    assert.deepEqual([inside().length, rows()], [40, others + 40]);
    // opened again, the address opens its event's fold, whatever was closed there before
    tap(fold());
    open(PAGE, w);
    open(at, w);
    assert.ok(q(`[data-event="${target}"]`));
  });
});

test('AC11: on the ordinary page too, an old fold opens on its own newest page and loads the rest a page at a time, back to its first event', async () => {
  const w = { projects: [REPO], pages: { [REPO]: { events: FOLDED, levels: levelsOf(FOLDED, TWO), files: TWO, sessions: [], runsActive: [] } }, home: home() };
  await live(memoryStore(), async ({ dom, open }) => {
    open(PAGE, w);
    const rows = () => dom.document.querySelectorAll('.tl-list [data-event]').length;
    const old = () => dom.document.querySelectorAll('details[data-fold]')[0];
    const before = rows();
    const say = (d) => { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); };
    const d0 = old();
    d0.open = true;
    say(d0);
    const picked = dom.document.querySelector('.tl-mchip').textContent;
    assert.match(picked, /^3\.1 M1/, 'the milestone the owner opened is the selected one');
    const told = () => { for (const d of dom.document.querySelectorAll('details[data-fold]')) if (d.open) say(d); }; // the browser's word on each fold drawn open
    told();
    open(PAGE, w);
    assert.equal(dom.document.querySelector('.tl-mchip').textContent, picked, 'still the owner\'s pick, not the page\'s own fold');
    const inside = () => old().querySelectorAll('[data-event]').map((x) => x.getAttribute('data-event'));
    assert.deepEqual([inside().length, inside().at(-1), rows()], [20, FOLDED[299].id, before + 20]);
    assert.match(old().querySelector('[data-fold-earlier]').textContent, /Earlier here: 280 more events, 1 Dec/);
    for (let k = 0; k < 14; k++) old().querySelector('[data-fold-earlier]').click();
    assert.deepEqual([inside().length, inside()[0]], [300, FOLDED[0].id]);
    assert.ok(!old().querySelector('[data-fold-earlier]'), 'all of it is drawn');
  });
});

test('MilestoneSelect: a fold the page opens for an address is not the owner\'s pick, even one the owner had closed before', async () => {
  const w = { projects: [REPO], pages: { [REPO]: { events: FOLDED, levels: levelsOf(FOLDED, TWO), files: TWO, sessions: [], runsActive: [] } }, home: home() };
  await live(memoryStore(), async ({ dom, open }) => {
    const say = (d) => { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); };
    open(PAGE, w);
    const d = dom.document.querySelector('details[data-auto="yes"]');
    d.open = false;
    say(d);
    const chip = () => { const c = dom.document.querySelector('.tl-mchip'); return c ? c.textContent : 'none'; }; // its words, never the element: a failure would print the whole page
    assert.equal(chip(), 'none', 'folded: nothing is selected');
    const at = addressOf(place('project', { project: REPO, event: FOLDED[700].id }));
    open(at, w);
    for (const x of dom.document.querySelectorAll('details[data-fold]')) if (x.open) say(x);
    open(at, w);
    assert.ok(dom.document.querySelector(`[data-event="${FOLDED[700].id}"]`));
    assert.equal(chip(), 'none');
  });
});

test('AC48, J13, through sandbox.js\'s own redraw: an event\'s fold is open on its page and shut again on the project\'s; after a sheet and a reload too', async () => {
  const w = { projects: [REPO], pages: { [REPO]: { events: FOLDED, levels: levelsOf(FOLDED, TWO), files: TWO, sessions: [], runsActive: [] } }, home: home() };
  const at = addressOf(place('project', { project: REPO, event: FOLDED[100].id }));
  const sheet = addressOf(place('project', { project: REPO, sheet: { kind: 'event', id: FOLDED[102].id } }));
  const store = memoryStore();
  const run = async ({ dom, open }) => {
    const first = () => dom.document.querySelectorAll('details[data-fold]')[0];
    const shown = () => first().open && Boolean(first().querySelector(`[data-event="${FOLDED[100].id}"]`));
    const say = (d) => { dom.window.dispatch('toggle', { target: d }); dom.document.dispatch('toggle', { target: d }); };
    open(sheet, w); // a reload opens on the sheet
    open(dom.document.querySelector('.tl-sheet .tl-sheet-close').getAttribute('href'), w);
    const closed = shown();
    open(PAGE, w);
    assert.deepEqual([first().open, first().querySelectorAll('[data-event]').length], [false, 0], 'shut on the project\'s page, never open and empty');
    open(at, w);
    assert.ok(shown(), 'straight from the project\'s page');
    // a redraw leaves the owner's own state alone: a tap the page has not heard of yet
    first().open = false;
    const d = first();
    open(at, w);
    assert.ok(first() === d, 'the same fold is kept');
    assert.equal(first().open, false);
    say(first());
    open(at, w);
    assert.equal(first().open, false, 'closed by the owner, it stays closed');
    return closed;
  };
  await live(store, async (x) => { x.open(at, w); await run(x); x.open(PAGE, w); x.open(at, w); x.open(sheet, w); }, { morph: realMorph() });
  await live(store, async (x) => assert.ok(await run(x), 'the sheet closed after a reload: the event is shown'), { fresh: false, morph: realMorph() });
});

test('AC11: "Earlier here" shows more on every tap, whatever the list already draws of that fold; no row is counted twice', async () => {
  const newest = 'M2';
  const events = Array.from({ length: 200 }, (_, k) => ev(k + 1, k % 2 ? { milestones: [newest] } : {}));
  const count = (m) => {
    const drawn = drawnRows(m).filter((r) => r.item === 'event').length;
    const inFolds = [...(m.window.foldHidden || new Map()).values()].reduce((a, x) => a + x.length, 0);
    assert.equal(drawn + m.window.hidden.length + m.window.later.length + inFolds, 200, 'every row drawn or counted, once');
    return drawn;
  };
  const fold = model(events, { files: TWO }).auto;
  for (const pages of [1, 4, 8]) {
    let was = 0;
    for (let k = 1; k <= 6; k++) {
      const m = model(events, { files: TWO, view: { open: new Set(fold), pages, foldPages: new Map([...fold].map((h) => [h, k])) } });
      const n = count(m);
      const left = m.window.foldHidden.size;
      assert.ok(n > was, `${pages} pages of the list, tap ${k}: ${was} then ${n}`);
      was = n;
      if (!left) break;
    }
  }
});

test('AC10: a reload keeps the pages loaded and the folds opened, so the place kept is still there; a new opening starts at the newest page', async () => {
  const store = memoryStore();
  const at = addressOf(place('project', { project: REPO, event: MANY[40].id }));
  const count = (dom) => dom.document.querySelectorAll('.tl-list [data-event]').length;
  const w = worldOf(MANY);
  let page = 0;
  await live(store, async ({ dom, open }) => {
    open(PAGE, w);
    dom.document.querySelector('[data-earlier]').click();
    page = count(dom);
    open(at, w);
    dom.document.querySelector('[data-later]').click();
    assert.deepEqual([page > 20, count(dom)], [true, 40]);
  });
  await live(store, async ({ dom, open }) => {
    open(at, w);
    assert.equal(count(dom), 40);
    open(PAGE, w);
    assert.equal(count(dom), page);
  }, { fresh: false });
  await live(store, async ({ dom, open }) => {
    open(PAGE, w);
    assert.equal(count(dom), 20, 'a new opening');
  });
});

test('AC48: a sheet opened from an old event\'s page closes back to that event, after a reload too; from the project\'s page, to the project', async () => {
  const store = memoryStore();
  const at = addressOf(place('project', { project: REPO, event: MANY[40].id }));
  const sheet = addressOf(place('project', { project: REPO, sheet: { kind: 'event', id: MANY[42].id } }));
  const w = worldOf(MANY);
  const closes = (dom) => dom.document.querySelector('.tl-sheet .tl-sheet-close').getAttribute('href');
  await live(store, async ({ dom, open }) => {
    open(at, w);
    open(sheet, w);
    open(sheet, w);
    assert.equal(closes(dom), at);
  });
  await live(store, async ({ dom, open }) => {
    open(sheet, w);
    assert.equal(closes(dom), at, 'after a reload');
    open(at, w);
    open(PAGE, w);
    open(sheet, w);
    assert.equal(closes(dom), PAGE);
  }, { fresh: false });
});

test('AC48: an address that can\'t be found opens at the top, its line in view; the place kept is there for the next ordinary visit', async () => {
  const w = worldOf(MANY);
  const bad = [place('project', { project: REPO, event: `${REPO}/commit/none` }), place('project', { project: REPO, sheet: { kind: 'question', id: 'question:P-009-none' } })].map(addressOf);
  const known = { ...w, hasEvent: (repo, id) => MANY.some((e) => e.id === id), hasSheet: () => false };
  for (const address of bad) for (const from of ['#/t/', PAGE]) {
    const store = memoryStore();
    keepAt(store, PAGE, { y: 2000 });
    await live(store, async ({ dom, tl, open }) => {
      open(from, known);
      dom.window.scrollY = from === PAGE ? 2000 : 0;
      dom.location.hash = address;
      const r = tl.view(address, known);
      assert.equal(r.address, PAGE, address);
      open(PAGE, known);
      assert.match(dom.document.querySelector('section.tl').textContent, /Can.t find/);
      assert.equal(dom.window.scrollY, 0, 'at the top');
      // scrolled and reloaded there, it is where the owner had it; the page's own place is untouched
      dom.window.scrollY = 300;
      tl.keepPlace(PAGE, 300);
      open(PAGE, known);
      assert.equal(dom.window.scrollY, 300, 'left where the owner scrolled');
      assert.equal(readKept(store).at[PAGE].y, 2000);
      open('#/t/', known);
      dom.window.scrollY = 0;
      open(PAGE, known);
      assert.equal(dom.window.scrollY, 2000, 'the next ordinary visit');
    }, { fresh: false });
  }
});

// ---------- what left the list, through the desk's own world ----------
const dates = { oldest: '2026-12-10T17:00:00Z', newest: '2026-12-10T17:00:00Z' };
function deskOf(paths, dated, { failing = false, ok = Date.parse(NOW) - 60000 } = {}) {
  const at = Date.parse(NOW);
  const desk = { states: new Map([['Desk', { lastSuccessAt: ok, failure: failing ? { since: at - 30000, reason: 'x' } : null }]]), openedAt: at, portfolio: () => null };
  const built = [{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: { flagged: [] }, snap: { tree: new Map(paths.map((p) => [p, {}])), records: new Map(), history: new Map(dated.map((p) => [p, dates])), headAt: NOW } }];
  return { desk, built, at };
}
const sheetIn = (w, kind, id) => {
  const r = resolvePlace(addressOf(place('project', { project: REPO, sheet: { kind, id } })), w);
  const ov = overlayOf(pageOf(r.place, w, homeModel(w.home), {}));
  return ov ? textOf(ov.node) : null;
};
const [OLD, NEW] = ['questions/P-001-colour.md', 'questions/P-001-new.md'];

test('AC24, AC16: a read left unfinished and then failing never says a step that still waits has left the list; a whole one says so, as of its time', () => {
  const s = deskOf([OLD], [OLD]);
  deskWorld(s.built, s.desk, s.at);
  const later = deskOf([OLD, NEW], [OLD]);
  s.desk.states.set('Desk', later.desk.states.get('Desk'));
  s.desk.states.get('Desk').lastSuccessAt += 30000;
  assert.equal(sheetIn(deskWorld(later.built, s.desk, s.at), 'question', 'question:P-001-new'), null, 'unfinished');
  s.desk.states.get('Desk').failure = { since: s.at - 10000, reason: 'x' };
  assert.equal(sheetIn(deskWorld(later.built, s.desk, s.at), 'question', 'question:P-001-new'), null, 'unfinished, then failing');
  const none = deskOf([OLD], [], { failing: true });
  assert.equal(sheetIn(deskWorld(none.built, none.desk, none.at), 'question', Q), null, 'nothing kept');
  // a pull request off the list of a read that was whole: gone, and as of that read
  const words = textOf(overlayOf(model([ev(1, { kind: 'pull request', state: 'other', state_word: 'open', source: `https://github.com/${REPO}/pull/7` })],
    { sheet: { kind: 'pull request', id: 'pr:7' }, read: { ok: '2026-12-10T15:00:00Z', failed: '2026-12-10T17:00:00Z', failing: true } })).node);
  assert.ok(words.includes(DONE_WORDS.gone) && /That is as the desk last read it, .*9:00 am\./.test(words), words);
  assert.ok(!/open\.|GitHub’s own word/.test(words), 'a state the desk kept from an earlier read is not said');
});

test('AC24, AC16, through the desk\'s real reads: a poll brings a new question, then its records fail or the file list is cut short: never "No longer on the list"', async () => {
  const T0 = Date.parse(NOW);
  const h = (c) => c.repeat(40);
  const project = CONFIG.projects.find((p) => p.model === 'v3');
  const text = '# Ruling needed: Which colour?\n\nMilestone: M1\n\nWHY: x\nOPTIONS:\n  A. red\nRECOMMENDATION: A\n';
  const heads = [{ sha: h('a'), files: { [OLD]: h('1') } }, { sha: h('b'), files: { [OLD]: h('1'), [NEW]: h('2') } }];
  const commit = JSON.stringify([{ sha: h('e'), parents: [], commit: { message: 'A commit', author: { name: 'b', date: '2026-12-10T10:00:00Z' }, committer: { date: '2026-12-10T10:00:00Z' } } }]);
  const none = '{"workflow_runs":[]}';
  // main's commits, which say when a question reached main (S-023 AC1); nothing else of the page's is given
  const main = (it) => (it.k === 'list' ? { ok: true, last: 1, commits: [{ ...JSON.parse(commit)[0], sha: it.sha, parents: [{ sha: h('e') }] }, ...JSON.parse(commit)] } : { ok: false, status: 404 });
  for (const mode of ['records', 'cut short', 'whole']) {
    const clock = fakeClock(T0);
    let at = 0;
    const call = async (path, body) => {
      const now = heads[at];
      const readAt = new Date(clock.now()).toISOString();
      if (path === '/api/poll') {
        const same = body.head === now.sha;
        return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt, head: same ? null : { sha: now.sha, treeSha: h('d'), committedAt: readAt }, etags: {}, pulls: [],
          pullUrls: [], pullNext: [], checks: [], checkUrls: [], checkNext: [], checksState: 'ok',
          tree: same ? null : JSON.stringify({ sha: h('d'), truncated: mode === 'cut short' && at === 1, tree: Object.entries(now.files).map(([p, sha]) => ({ path: p, type: 'blob', mode: '100644', sha, size: 90 })) }),
          ...(body.active ? { active: { runs: { queued: none, in_progress: none, waiting: none }, etags: {} } } : {}) } };
      }
      if (at === 1 && mode === 'records') return { ok: false, status: 502, reason: 'github' };
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', history: Object.fromEntries((body.history || []).map((x) => [typeof x === 'string' ? x : x.path, [commit]])), compare: {},
        blobs: Object.fromEntries((body.blobs || []).map((x) => [x, text])), ...(Array.isArray(body.page) ? { page: body.page.map(main) } : {}) } };
    };
    const desk = createDesk({ config: { ...CONFIG, projects: [project] }, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
    const settle = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 2)); };
    const minutes = async (from, to) => { for (let m = from; m < to; m++) { await clock.runUntil(T0 + m * 60000 + 1000); await settle(); } };
    const sheet = (id) => {
      const w = deskWorld([{ project, model: { flagged: [] }, snap: desk.snapshot(project.name) }], desk, clock.now());
      const r = resolvePlace(addressOf(place('project', { project: project.repo, sheet: { kind: 'question', id } })), w);
      const ov = overlayOf(pageOf(r.place, w, homeModel(w.home), {}));
      return ov ? textOf(ov.node) : '';
    };
    desk.start();
    await settle();
    await minutes(0, 4);
    assert.match(sheet('question:P-001-colour'), /P-001-colour/, 'the first question waits');
    at = 1;
    for (let m = 4; m < 7; m++) {
      await minutes(m, m + 1);
      const words = sheet('question:P-001-new');
      assert.ok(!words.includes(DONE_WORDS.gone), `${mode}, minute ${m}: ${words}`);
      assert.equal(desk.states.get(project.name).failure !== null, mode !== 'whole');
    }
    if (mode === 'whole') assert.match(sheet('question:P-001-new'), /P-001-new/, 'read whole, it waits');
    if (typeof desk.stop === 'function') desk.stop();
  }
});

test('AC24, AC16: the portfolio\'s kept list is known only for the files it was made from', () => {
  const s = deskOf([OLD], [OLD]);
  const repo = 'acme/portfolio';
  const pf = { repo, head: 'a', headAt: NOW, tree: new Map([[OLD, {}]]), history: new Map([[OLD, dates]]), lastSuccessAt: s.at - 60000, failure: null };
  s.desk.portfolio = () => pf;
  assert.equal(deskWorld(s.built, s.desk, s.at).pages[repo].listHeld, true);
  pf.failure = { since: s.at, reason: 'github' };
  assert.equal(deskWorld(s.built, s.desk, s.at).pages[repo].listHeld, true, 'failing, the same files');
  Object.assign(pf, { head: 'b', tree: new Map([[OLD, {}], [NEW, {}]]) });
  assert.equal(deskWorld(s.built, s.desk, s.at).pages[repo].listHeld, false, 'a newer file list');
});

test('AC48: an event the records do not hold can\'t be found, and the page says so; nothing is said until its list is read whole', () => {
  const s = deskOf([OLD], [OLD]);
  const at = addressOf(place('project', { project: REPO, event: `${REPO}/commit/none` }));
  const w = deskWorld(s.built, s.desk, s.at);
  assert.equal(w.hasEvent(REPO, 'x'), null);
  assert.equal(resolvePlace(at, w).notFound, null);
  Object.assign(w.pages[REPO], { events: [ev(1)], unread: { plan: false, records: false, branches: false } });
  assert.deepEqual([w.hasEvent(REPO, ev(1).id), w.hasEvent(REPO, 'x'), w.hasSheet(REPO, 'event', 'x')], [true, false, false]);
  assert.match(resolvePlace(at, w).notFound, /^Can.t find/);
});

test('J13: a step that still waits opens its own sheet, whatever kind its address names', () => {
  const s = deskOf([OLD], [OLD]);
  const w = deskWorld(s.built, s.desk, s.at);
  const own = sheetIn(w, 'question', Q);
  assert.ok(own);
  assert.equal(sheetIn(w, 'card', Q), own);
});

// ---------- what each thing is ----------
test('PlainTitle: each phase heading has its line under it, in v56\'s own words', () => {
  const v56 = readFileSync(new URL('../../docs/design/mockups/timeline-v56-craft.html', import.meta.url), 'utf8');
  const build = /var PWPH = \{[\s\S]*?Build: '([^']*)'/.exec(v56)[1];
  const m = model([ev(1, { milestones: ['M1'] })]);
  const phase = all(pageNode(m), (x) => /\bphase\b/.test(x.attrs.class || '') && x.tag === 'section' && textOf(x).includes('Build'))[0];
  assert.equal(textOf(phase.children[1]), `Build: ${build}`);
});

test('T12: a sprint\'s line is its pull request\'s Purpose, from that pull request\'s event; "not recorded" without one', () => {
  const SD = 'shumpmaster/Service-Desk';
  const pull = (number, purpose) => ({ number, title: 'Open faster', body: `## What this means for you\nThe desk opens faster.\n\n## Tasks\n- [x] a\n${purpose}`, state: 'open', created_at: '2026-12-09T00:00:00Z', html_url: `https://github.com/${SD}/pull/${number}`, head: { ref: 'orch/x' } });
  const pulls = readTimeline({ now: NOW, projects: [{ project: SD, main: 'a'.repeat(40), commits: [], branches: [], branch_commits: {}, pull_commits: {}, files: {}, files_at: {}, runs: [],
    pulls: [pull(10, '\n## Purpose\nMake the desk open\nfaster.\n'), pull(11, '')] }] }).events.filter((e) => e.kind === 'pull request');
  assert.deepEqual(pulls.map((e) => e.purpose), ['Make the desk open faster.', NR]);
  const events = [10, 11].flatMap((k, i) => [ev(k, { milestones: ['M1'], links: [`https://github.com/${REPO}/pull/${k}`] }), { ...pulls[i], id: `${REPO}/pull request/${k}`, project: REPO }]);
  const sprints = [10, 11].map((k) => ({ code: `PR #${k}`, milestone: 'M1', pull: String(k), holds: (e) => e.links.some((l) => l.endsWith(`/pull/${k}`)) }));
  const m = model(events, { sprints, view: { open: 'all' } });
  const p = pagePlaces(m);
  assert.deepEqual(Object.entries(p).filter(([k]) => k.startsWith('sprint line')).map(([, v]) => v), ['Make the desk open faster.', NR]);
  assert.ok(textOf(pageNode(m)).includes('What it is: Make the desk open faster.'));
});

test('At work now names the last commit or merge by its writer, never a run or a commit GitHub wrote; sessions named elsewhere are still counted', () => {
  const s = (id) => ({ id });
  const events = [ev(1, { session: s('session_A') }), ev(2, { writer: 'GitHub', session: s('session_B') }), ev(3, { kind: 'check', session: s('session_C') })];
  const work = (m) => textOf(key(pageNode(m), 'tl-work') || all(pageNode(m), (x) => /\btl-work\b/.test(x.attrs.class || ''))[0]);
  assert.match(work(model(events)), /The last: a commit by the Builder/i);
  assert.match(work(model(events.slice(1))), /The list’s events name 2 AI sessions/);
});

// ---------- a row and its steps fold, through the redraw ----------
test('a newer event joins the list, which loses no row the owner is reading among (S-027 AC2), through sandbox.js\'s own redraw: a row keeps its place, its steps fold as the owner left it, the focus', async () => {
  const host = (n) => ev(n, { kind: 'review' });
  const listOf = (n) => Array.from({ length: n }, (_, k) => (k === 290 ? host(291) : k === 270 ? ev(271, { rolls_into: host(291).id }) : ev(k + 1)));
  await live(memoryStore(), async ({ dom, open }) => {
    open(PAGE, worldOf(listOf(300)));
    const row = () => dom.document.querySelector(`.tl-ev[data-event="${host(291).id}"]`);
    const ids = () => dom.document.querySelectorAll('.tl-list .tl-ev').filter((x) => !x.classList.contains('rolled')).map((x) => x.getAttribute('data-event'));
    const at = ids();
    const steps = () => dom.document.querySelectorAll('.tl-rolls [data-event]').length;
    assert.equal(steps(), 0);
    row().querySelector('[data-roll]').click(); // the owner opens it
    assert.equal(steps(), 1);
    const was = row();
    const step = dom.document.querySelector('.tl-rolls [data-event]');
    // a move of a kept row would take the focus: count the moves the redraw makes of the rows already there
    const kept = new Set(dom.document.querySelectorAll('.tl-list .tl-ev'));
    const parent = was.parentNode;
    const put = parent.insertBefore;
    let moved = 0;
    parent.insertBefore = function insertBefore(x, y) { if (kept.has(x)) moved += 1; return put.call(this, x, y); };
    open(PAGE, worldOf(listOf(301)));
    assert.deepEqual(ids(), [...at, ev(301).id], 'one more');
    assert.ok(row() === was, 'the same row');
    assert.equal(steps(), 1, 'its step still shown');
    assert.ok(dom.document.querySelector('.tl-rolls [data-event]') === step, 'and is the same row, so focus stays on it');
    assert.equal(moved, 0, 'no row already there is moved');
  }, { morph: realMorph() });
});

test('AC48, through sandbox.js\'s own redraw: a step\'s address opens the row it is rolled into, and leaving it shuts the row again', async () => {
  const host = ev(291, { kind: 'review' });
  const step = ev(271, { rolls_into: host.id });
  const w = worldOf(Array.from({ length: 300 }, (_, k) => (k === 290 ? host : k === 270 ? step : ev(k + 1))));
  const at = addressOf(place('project', { project: REPO, event: step.id }));
  await live(memoryStore(), async ({ dom, open }) => {
    const shown = () => dom.document.querySelectorAll('.tl-rolls [data-event]').length;
    open(PAGE, w);
    assert.equal(shown(), 0);
    open(at, w);
    assert.equal(shown(), 1, 'to the step');
    open(PAGE, w);
    assert.equal(shown(), 0, 'and from it');
  }, { morph: realMorph() });
});

test('S-027 AC2, through sandbox.js\'s own redraw: while a later read runs, the map\'s room stays as tall as the map it stands for', async () => {
  await live(memoryStore(), async ({ dom, open }) => {
    const reading = worldOf(MANY);
    reading.pages[REPO] = { ...reading.pages[REPO], unread: { plan: true, records: true, branches: true } };
    open(PAGE, worldOf(MANY));
    const q = (s) => dom.document.querySelector(s);
    const h = q('.tl-bm').getAttribute('height');
    assert.ok(Number(h) > 0, 'the map is drawn');
    open(PAGE, reading);
    assert.ok(q('.tl-pp.reading'), 'the desk checks');
    assert.equal(q('.tl-bm').getAttribute('height'), h, 'the map stays, greyed by the page alone (S-031 AC6)');
    open(PAGE, worldOf(MANY));
    assert.ok(!q('.tl-pp.reading') && q('.tl-bm').getAttribute('height') === h, 'and it is the same map after');
  }, { morph: realMorph() });
});
