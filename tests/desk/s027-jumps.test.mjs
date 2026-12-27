// S-027 AC10, AC11, J1: Show on timeline and Go to it land on the step's own event; the page opens at Now. The Builder's
// own tests, over the fake document (tests/acceptance/S-027 drives a real browser). Every record here is MADE UP.
//  - J1: the event each waiting step names, and the events a list holds for it as it moves on;
//  - the words: a step with no row, and the steps a commit at the pointer filed;
//  - the step's own card over a page whose list is not read; who moves the page while its row is awaited.
import test from 'node:test';
import assert from 'node:assert/strict';
import { questionEntries, portfolioEntries, entriesOfModel } from '../../src/lib/tl-waiting.js';
import { cardEventKind } from '../../src/lib/recordevents.js';
import { heldEvent, pageModel, pageNode, overlayOf } from '../../src/lib/tl-page.js';
import { showHref } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { resolvePlace, addressOf, place } from '../../src/lib/tl-address.js';
import { centreY } from '../../src/lib/tl-map.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { memoryStore, keepAt } from '../../src/lib/tl-place.js';
import config from '../../src/lib/config.js';
import { headOf } from '../../src/lib/ready-head.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NR = 'not recorded';
const NOW = '2026-12-10T18:00:00Z';
const START = Date.parse('2026-12-01T12:00:00Z');
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const sha = (k) => String(k).padStart(40, '0');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${sha(k)}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: iso(START + k * 60_000), recorded_at: iso(START + k * 60_000),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const levelsOf = (events) => { const levels = []; numberEvents(events, () => ({}), () => [], levels); return levels; };
const all = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const key = (node, k) => all(node, (x) => x.attrs['data-k'] === k)[0];
const MANY = Array.from({ length: 300 }, (_, k) => ev(k + 1));
const wait = (name, event, over = {}) => ({ id: `question:${name}`, project: REPO, kind: 'question', name: 'Question', title: `Which ${name}?`, due_at: NOW, holds_up: NR, event, ...over });
const model = (events, over = {}) => pageModel({ now: NOW, project: REPO, events, levels: levelsOf(events), files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });

// ---------- J1: the event a step names ----------
test('J1: a question names the commit that filed it, two filed by one commit share it, and one whose commit is not read names none', () => {
  const paths = ['questions/P-009-a.md', 'questions/P-009-b.md', 'questions/P-009-c.md'];
  const h = (k) => ({ oldest: NOW, newest: NOW, oldestSha: k, oldestMain: true });
  const got = questionEntries(REPO, paths, { files: Object.fromEntries(paths.map((p) => [p, '# Q\n'])), history: new Map([[paths[0], h(sha(7))], [paths[1], h(sha(7))]]) });
  assert.deepEqual(got.map((e) => e.event), [`${REPO}/commit/${sha(7)}`, `${REPO}/commit/${sha(7)}`, null]);
});

test('J1: a card names its own event by the kind the list gives it: its own first line before its name; no other file has one', () => {
  assert.deepEqual(['dor', 'criteria', 'launch', 'dor-fail', 'failure', 'stop'].map((g) => cardEventKind(`queue/P-009-${g}-1.md`, '')), ['gate', 'gate', 'gate', 'decision', 'decision', 'stop']);
  assert.equal(cardEventKind('queue/P-009-dor-1.md', '# Card\nitem: P-009 kind: x gate: stop card: 1\n'), 'stop');
  assert.deepEqual(['queue/P-009-other-1.md', 'questions/P-009-a.md', 'queue/readme.md'].map((p) => cardEventKind(p, '')), [null, null, null]);
});

test('J1: a flagged card names its own event, by its first line where its text is read; a pull request names its own; a deploy names none', () => {
  const card = { kind: 'card', title: 'Stop', card: { item: 'P-009', gate: 'stop', n: 1, path: 'queue/P-009-stop-1.md', parsed: null } };
  const pr = { kind: 'pr', title: 'A pull', pr: { number: 9, title: 'A pull', html_url: 'u', user: { login: 'x' }, head: { ref: 'b', sha: sha(9) } } };
  const deploy = { kind: 'deploy', title: 'Deploy', deploy: { id: 7, html_url: 'u' } };
  const of = (f, ctx = {}) => entriesOfModel(REPO, { flagged: [f] }, { deploys: true, ...ctx }).map((e) => e.event);
  assert.deepEqual(of(card), [`${REPO}/stop/queue/P-009-stop-1.md`]);
  assert.deepEqual(of(card, { files: { 'queue/P-009-stop-1.md': '# Card\nitem: P-009 kind: x gate: failure card: 1\n' } }), [`${REPO}/decision/queue/P-009-stop-1.md`]);
  assert.deepEqual(of(pr), [`${REPO}/pull request/9`]);
  assert.deepEqual(of(deploy), [null]);
});

test('J1, S-036 AC7: a step of the portfolio names its event as the other projects\' do: a card its own, a question or any other file in queue/ the commit that filed it', () => {
  const pf = config.portfolio.repo;
  const files = { 'queue/P-009-stop-1.md': 'x', 'queue/some-idea.md': 'x', 'questions/P-009-a.md': '# Q\n' };
  const history = new Map(Object.keys(files).map((p) => [p, { oldest: NOW, newest: NOW, oldestSha: sha(7), oldestMain: true }]));
  const rows = [...portfolioEntries(pf, Object.keys(files), { files, history }), ...questionEntries(pf, Object.keys(files), { files, history })];
  assert.deepEqual(rows.map((e) => [e.id, e.event]), [['P-009-stop-1', `${pf}/stop/queue/P-009-stop-1.md`], ['some-idea', `${pf}/commit/${sha(7)}`], ['question:P-009-a', `${pf}/commit/${sha(7)}`]]);
});

test('J1: the link is the event\'s own address, percent-encoded, or the project\'s page where there is none', () => {
  assert.equal(showHref(wait('a', `${REPO}/pull request/7`)), '#/t/p/acme%2FDesk/e/acme%2FDesk%2Fpull%20request%2F7');
  assert.equal(showHref(wait('a', null)), addressOf(place('project', { project: REPO })));
});

// ---------- the event a list holds ----------
test('AC10: a list holds the event itself, the merge a commit is, or the ruling a card became; else none', () => {
  const merge = ev(400, { id: `${REPO}/merge/${sha(400)}`, kind: 'merge' });
  const ruling = ev(401, { id: `${REPO}/decision/decisions/P-009/dor-fail-2.md`, kind: 'decision' });
  const events = [ev(1), merge, ruling];
  assert.equal(heldEvent(events, ev(1).id), ev(1).id);
  assert.equal(heldEvent(events, `${REPO}/commit/${sha(400)}`), merge.id);
  assert.equal(heldEvent(events, `${REPO}/decision/queue/P-009-dor-fail-2.md`), ruling.id);
  for (const id of [`${REPO}/commit/${sha(2)}`, `${REPO}/decision/queue/P-009-dor-fail-3.md`, null, undefined]) assert.equal(heldEvent(events, id), null);
  assert.equal(heldEvent(null, ev(1).id), null);
});

test('AC10: a waiting step\'s event the whole list lacks opens the page as a step with no row; any other event can\'t be found', () => {
  const step = wait('a', `${REPO}/commit/${sha(999)}`);
  const world = { projects: [REPO], hasEvent: () => false, hasSheet: () => true, stepAt: (p, id) => (id === step.event ? step : null) };
  const at = (event) => resolvePlace(addressOf(place('project', { project: REPO, event })), world);
  const [own, other] = [at(step.event), at(`${REPO}/commit/${sha(998)}`)];
  assert.deepEqual([own.step, own.notFound, own.address], [step, null, addressOf(place('project', { project: REPO }))]);
  assert.ok(!other.step && other.notFound);
});

// ---------- the words ----------
test('AC10: a step with no row is said in one line right above Now, its id after its plain words; no step, no line', () => {
  const m = model(MANY);
  assert.equal(key(pageNode(m), 'tl-no-row'), undefined);
  m.noRow = wait('a', null);
  const list = key(pageNode(m), 'tl-list');
  const kids = list.children.filter((x) => x && x.attrs);
  const i = kids.findIndex((x) => x.attrs['data-k'] === 'tl-no-row');
  assert.equal(kids[i + 1].attrs['data-row'], 'now');
  assert.equal(textOf(kids[i]), 'Question, “Which a?”, has no row on the timeline, so this is Now. question:a');
});

test('AC10: the commit at the pointer names the steps it filed, every one; another row, and a card\'s own event, say nothing', () => {
  const at = MANY[290].id;
  const waiting = [wait('a', at), wait('b', at), wait('c', MANY[291].id)];
  const said = (event) => all(pageNode(model(MANY, { event, waiting })), (x) => x.attrs['data-k'] === 'tl-filed').map((x) => textOf(x).replace(/ ([,;])/g, '$1'));
  assert.deepEqual(said(at), ['Filed here, and waiting on you: Question, “Which a?” question:a; Question, “Which b?” question:b']);
  assert.deepEqual(said(undefined), []);
  assert.deepEqual(said(MANY[280].id), []);
});

test('WaitSheet: Go to it leads where Show on timeline does, and is left out on a card already opened over that place', () => {
  const e = wait('a', MANY[5].id);
  const m = model(MANY, { waiting: [e], sheet: { kind: 'question', id: e.id } });
  const go = () => key(overlayOf(m).node, 'tl-go-to-it');
  assert.deepEqual([go().attrs.href, go().attrs['data-step'], textOf(go())], [showHref(e), e.id, 'Go to it']);
  m.jumped = true;
  assert.equal(go(), undefined);
});

// ---------- the live page ----------
const HOME = '#/t/';
const PAGE = addressOf(place('project', { project: REPO }));
const worldOf = (events, waiting, unread = null) => ({ projects: [REPO],
  pages: { [REPO]: { events: events || [], levels: events ? levelsOf(events) : [], files: {}, sessions: [], runsActive: [], ...(unread ? { unread } : {}) } },
  home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting, feed: null } });
const reading = (events, waiting) => worldOf(events, waiting, { records: true });
async function live(run, store = memoryStore()) {
  const dom = installDom(HOME);
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s027=${Date.now()}${Math.random()}`);
    const tl = createTimeline(store, { fresh: true });
    const q = (s) => dom.document.querySelector(s);
    let was = null;
    const open = (address, world) => {
      dom.location.hash = address;
      const node = tl.view(address, world).node;
      const old = q('section.tl');
      if (old) old.replaceWith(node); else dom.document.body.append(node);
      if (was && was !== address) tl.leftPlace(was);
      was = address;
      tl.restorePlace(address);
    };
    /** A finger on a step's Show on timeline, from home. */
    const show = (step, world) => {
      open(HOME, world);
      const a = dom.document.createElement('a');
      a.setAttribute('href', showHref(step));
      a.setAttribute('data-step', step.id);
      dom.document.body.append(a);
      a.click();
      dom.document.body.removeChild(a);
      open(showHref(step), world);
    };
    const off = (sel) => { const r = q(sel).getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - centreY(dom.window, dom.document)); };
    /** The row at the pointer, by its event or number, and where its top stands from the pointer. */
    const at = () => {
      const y = centreY(dom.window, dom.document);
      const el = [...dom.document.querySelectorAll('.tl-list [data-row]')].find((x) => { const r = x.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
      return el ? [el.getAttribute('data-event') || el.getAttribute('data-row'), Math.round(el.getBoundingClientRect().top - y)] : null;
    };
    await run({ dom, q, open, show, off, at });
  } finally {
    dom.restore();
  }
}
const CARD = '[data-k="tl-wait-sheet"]';
const STEP = wait('a', MANY[40].id);
const ROW = `.tl-list [data-event="${STEP.event}"]`;

test('AC10: tapped again with the page left elsewhere, the step lands again, never at the place kept', async () => {
  const store = memoryStore();
  keepAt(store, showHref(STEP), { y: 40 });
  await live(async ({ dom, show, off }) => {
    for (let i = 0; i < 2; i += 1) {
      show(STEP, worldOf(MANY, [STEP]));
      assert.ok(off(ROW) <= 1, `${off(ROW)} from the pointer`);
      dom.window.scrollY = 9000;
    }
  }, store);
});

test('AC10: no list yet: the step\'s card opens at once; closed or not, by the owner\'s taps in it, its row takes the pointer when the list has it', async () => {
  for (const close of [false, true]) {
    await live(async ({ dom, q, open, show, off }) => {
      show(STEP, reading(null, [STEP]));
      assert.ok(q(CARD), 'its own card, over the page');
      if (close) {
        dom.document.dispatch('pointerdown', { target: q(`${CARD} .tl-sheet-close`) });
        q(`${CARD} .tl-sheet-close`).click();
        assert.equal(q(CARD), null, 'closed, though the address is the page\'s own');
        assert.equal(dom.location.hash, showHref(STEP));
      }
      open(showHref(STEP), worldOf(MANY, [STEP]));
      assert.ok(off(ROW) <= 1, `${off(ROW)} from the pointer`);
      assert.equal(Boolean(q(CARD)), !close, 'the card stays as the owner left it');
    });
  }
});

test('AC10: rows shown while records are still read: a step in them is at the pointer at once and stays there as newer ones join; one newer than them has its card, and nothing says it can\'t be found, until its row comes', async () => {
  const first = MANY.slice(0, 200);
  await live(async ({ q, open, show, off }) => {
    show(STEP, reading(first, [STEP]));
    assert.ok(off(ROW) <= 1 && !q(CARD), 'at the pointer, with no card over it');
    open(showHref(STEP), worldOf(MANY, [STEP]));
    assert.ok(off(ROW) <= 1, `${off(ROW)} from the pointer once newer ones joined`);
  });
  const late = wait('late', MANY[260].id);
  await live(async ({ dom, q, open, show, off }) => {
    show(late, reading(first, [late]));
    assert.ok(q(CARD));
    assert.doesNotMatch(dom.document.body.textContent, /can.t find|could not be found|has no row/i);
    open(showHref(late), worldOf(MANY, [late]));
    assert.ok(off(`.tl-list [data-event="${late.event}"]`) <= 1);
  });
});

test('AC10: Escape closes that card too, and the page keeps its address', async () => {
  await live(async ({ dom, q, show }) => {
    show(STEP, reading(null, [STEP]));
    dom.document.dispatch('keydown', { key: 'Escape', target: dom.document.body });
    assert.equal(q(CARD), null);
    assert.equal(dom.location.hash, showHref(STEP));
  });
});

test('AC10: once the owner has scrolled, the row that comes in takes nothing from them; a tap on the page alone does not count', async () => {
  for (const [type, over] of [['wheel', true], ['touchmove', true], ['pointerdown', false]]) {
    await live(async ({ dom, open, show, off, at }) => {
      show(STEP, reading(null, [STEP]));
      dom.document.dispatch(type, { type, target: dom.document.body });
      dom.window.scrollY = 77;
      const was = at();
      open(showHref(STEP), worldOf(MANY, [STEP]));
      if (over) assert.deepEqual(at(), was, type); else assert.ok(off(ROW) <= 1, type);
    });
  }
});

test('AC10, J1: a step with no event opens the page at Now with the line; the line goes with the owner\'s next visit', async () => {
  const none = wait('n', null);
  await live(async ({ q, open, show, off }) => {
    const w = worldOf(MANY, [none]);
    show(none, w);
    assert.ok(off('[data-row="now"]') <= 1);
    assert.ok(q('[data-k="tl-no-row"]'));
    open(HOME, w);
    open(PAGE, w);
    assert.equal(q('[data-k="tl-no-row"]'), null);
  });
});

test('AC10: a scroll with no wheel or touch before it is the owner\'s; the desk\'s own, and the browser\'s as a drawing changes the page\'s height, are not', async () => {
  const cases = [
    ['a tap on the status bar, a dragged scrollbar, a screen reader', (w) => { w.scrollY = 180; }, true],
    ['the desk\'s own landing told late', () => {}, false],
    ['the page grew or shrank under it', (w, d) => { d.documentElement.scrollHeight += 500; w.scrollY = 180; }, false],
  ];
  for (const [what, move, over] of cases) {
    await live(async ({ dom, q, open, show, off, at }) => {
      show(STEP, reading(null, [STEP]));
      dom.document.dispatch('pointerdown', { target: q(`${CARD} .tl-sheet-close`) });
      q(`${CARD} .tl-sheet-close`).click();
      move(dom.window, dom.document);
      dom.window.dispatch('scroll');
      const was = at();
      open(showHref(STEP), worldOf(MANY, [STEP]));
      if (over) assert.deepEqual(at(), was, what); else assert.ok(off(ROW) <= 1, what);
    });
  }
  // the page's new height is known once that scroll is told: the owner's next one counts
  await live(async ({ dom, open, show, at }) => {
    show(STEP, reading(null, [STEP]));
    dom.document.documentElement.scrollHeight += 500;
    dom.window.scrollY = 180;
    dom.window.dispatch('scroll');
    dom.window.scrollY = 90;
    dom.window.dispatch('scroll');
    const was = at();
    open(showHref(STEP), worldOf(MANY, [STEP]));
    assert.deepEqual(at(), was);
  });
});

test('AC10: a jump that takes the map\'s filter off says so in one line on the row; with no filter, and once the owner filters again, nothing', async () => {
  const line = '[data-k="tl-unfiltered"]';
  const w = worldOf(MANY, [STEP]);
  await live(async ({ q, open, show, off }) => {
    show(STEP, w);
    assert.equal(q(line), null, 'no filter was on');
    open(PAGE, w);
    q('[data-map-cut="you"]').click();
    assert.ok(q('.tl-mc').classList.contains('filtering'), 'the filter is on');
    show(STEP, w);
    assert.ok(off(ROW) <= 1);
    assert.ok(!q('.tl-mc').classList.contains('filtering'));
    assert.equal(q(`${ROW} ${line}`).textContent, 'The map\'s filter is off now: it hid this row.');
    q('[data-map-cut="you"]').click();
    q('[data-map-cut="all"]').click();
    assert.equal(q(line), null);
  });
});

test('AC10: of two steps one commit filed, the one tapped is named first on their row, and is the one named where the whole list lacks the commit', async () => {
  const [a, b] = [wait('a', STEP.event), wait('b', STEP.event)];
  for (const [step, first, then] of [[a, 'a', 'b'], [b, 'b', 'a']]) {
    await live(async ({ q, show }) => {
      show(step, worldOf(MANY, [a, b]));
      assert.equal(q('[data-k="tl-filed"]').textContent, `Filed here, and waiting on you: Question, “Which ${first}?” question:${first}; Question, “Which ${then}?” question:${then}`);
    });
    await live(async ({ q, open, show }) => {
      // the desk's own answers for such a list (deskWorld): the event is not in it, and the first of the two is its step
      const without = { ...worldOf(MANY.filter((e) => e.id !== STEP.event), [a, b]), hasEvent: () => false, stepAt: () => a };
      show(step, without);
      open(PAGE, without); // as sandbox.js puts the address the page resolved to
      assert.match(q('[data-k="tl-no-row"]').textContent, new RegExp(`question:${first}$`));
    });
  }
});

test('S-032 AC4: an older step the head of the list does not hold takes the pointer when its row comes; a tap before that, or a scroll, and it takes nothing', async () => {
  const long = Array.from({ length: 900 }, (_, k) => ev(k + 1));
  const step = long[40];
  const row = `.tl-list [data-event="${step.id}"]`;
  const address = addressOf(place('project', { project: REPO, event: step.id }));
  const head = headOf({ project: REPO, turns: [], built: { form: 1, value: { events: long, levels: levelsOf(long), offMain: [], plans: {}, sessions: [] } } });
  assert.ok(!head.built.value.events.some((e) => e.id === step.id), 'the setting');
  const some = { ...reading(head.built.value.events, []), hasEvent: () => null };
  Object.assign(some.pages[REPO], { facts: head.facts, levels: head.built.value.levels });
  const whole = { ...reading(long, []), hasEvent: (p, id) => long.some((e) => e.id === id) };
  for (const type of [null, 'pointerdown', 'wheel']) {
    await live(async ({ dom, q, open, off, at }) => {
      open(address, some);
      assert.ok(q('[data-k="tl-step-loading"]'), 'the line that names it');
      assert.ok(off('[data-row="now"]') <= 1, 'the page is at Now');
      if (type) dom.document.dispatch(type, { type, target: dom.document.body });
      const was = at();
      open(address, whole);
      if (!type) { assert.ok(off(row) <= 1, `${off(row)} from the pointer`); return; }
      assert.deepEqual(at(), was, type);
      open(address, whole); // nor at the next drawing
      assert.deepEqual(at(), was, `${type}, drawn again`);
    });
  }
});
