// S-032 AC4, "nothing is untrue": a record opened by its address, or by a tap in a greyed list, before its text is here. The
// card says that it is still to come, or that there is no connection; "has not read this file" is kept for a file the desk
// truly does not read, and one its reads gave up says so. Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { homeModel } from '../../src/lib/tl-home.js';
import { overlayOf, PAGE_WORDS } from '../../src/lib/tl-page.js';
import { SHEET_WORDS } from '../../src/lib/tl-sheets.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { headOf } from '../../src/lib/ready-head.js';
import { pageOf } from '../../src/public/timeline.js';
import { NEW, at, filesOf, github, merged, opening, phoneOf } from './s027-opening.mjs';
import { liveDesk } from './live-desk.mjs';
import { SD } from './helpers.mjs';
import { installDom } from './fake-dom.mjs';

const readerOf = (w, path, over = {}) => { const m = pageOf(place('project', { project: SD.repo, reader: path }), w, homeModel(w.home), {}); return textOf(overlayOf({ ...m, ...over }).node); };
const only = (text, words, why) => {
  for (const [k, w] of Object.entries({ coming: PAGE_WORDS.restLoading, offline: PAGE_WORDS.restHavent, failed: SHEET_WORDS.cantReadFile, notRead: SHEET_WORDS.notRead })) assert.equal(text.includes(w), k === words, `${why}: ${text}`);
  assert.ok(text.includes(SHEET_WORDS.openGitHub), `${why}: GitHub stays one tap away`);
};
const [MEMO] = [...filesOf('research').values()];

/** The page with its ready-made list greyed and none of its records here, until `free()`. */
async function greyed() {
  const net = { on: true };
  let free;
  const held = new Promise((r) => { free = r; });
  const gh = github(NEW, merged, { pulls: 'answers' });
  const slow = { ...gh, f: async (u, i) => { if (/\/git\/blobs\//.test(String(u))) await held; return gh.f(u, i); } };
  const o = await opening(at, slow, phoneOf(), null, async (part) => { if (part !== 'list') await held; return null; }, net, true);
  return { ...o, free };
}

test('a record whose text is still to come says so, greyed list or none, and then shows it', async () => {
  const o = await greyed();
  const w = o.world();
  assert.ok(w.pages[SD.repo].asOf && typeof w.pages[SD.repo].files[MEMO] !== 'string', 'the setting: the list is greyed, and the record is not here');
  only(readerOf(w, MEMO), 'coming', 'greyed');
  only(readerOf({ ...w, pages: { [SD.repo]: { ...w.pages[SD.repo], events: null, asOf: null } } }, MEMO), 'coming', 'before any list');
  o.free();
  for (let k = 0; k < 30 && (await o.look(5)).grey; k += 1);
  assert.match(readerOf(o.world(), MEMO), /Research question/);
  await o.stop();
});

test('with no connection the card says that it has not loaded, never that it is loading', async () => {
  const o = await greyed();
  o.online(false);
  only(readerOf(o.world(), MEMO), 'offline', 'no connection');
  o.online(true);
  only(readerOf(o.world(), MEMO), 'coming', 'back again');
  o.free();
  await o.stop();
});

test('a file the desk does not read, and one main does not hold, keep the old words while the rest is still to come', async () => {
  const o = await greyed();
  assert.ok(o.world().pages[SD.repo].paths.length, 'the setting: what main holds is known');
  for (const path of ['src/desk.js', 'research/Q-999.md']) only(readerOf(o.world(), path), 'notRead', path);
  o.free();
  await o.stop();
});

test('a record whose reads fail: still to come while they are tried, and once given up, or while the project can\'t be read, "can\'t read"', async () => {
  const files = { 'research/Q-001.md': '# Research question Q-001\n', 'research/Q-002.md': '# Research question Q-002\n' };
  const d = liveDesk({ now: '2026-12-10T18:00:00Z', files });
  await d.begin();
  let refused = 0;
  d.block((it) => it.k === 'blob' && (refused += 1) > 0);
  d.world().shown(d.project.repo);
  await d.clock.runUntil(d.clock.now() + 1000);
  only(readerOf(d.world(), 'research/Q-001.md'), 'coming', 'first tries');
  for (let k = 0; k < 20 && !d.desk.pageReads(d.project.name).done; k += 1) await d.clock.runUntil(d.clock.now() + 60_000);
  assert.ok(refused >= 3 && d.desk.pageReads(d.project.name).done, 'the setting: its reads are over, without it');
  only(readerOf(d.world(), 'research/Q-001.md'), 'failed', 'given up');
  d.desk.stop();
  const o = await greyed();
  only(readerOf(o.world(), MEMO, { state: 'cant' }), 'failed', 'the project can\'t be read');
  o.free();
  await o.stop();
});

test('a first opening whose reads are all refused says "can\'t read", not "still loading" for ever; read again, the text is there', async () => {
  const say = { pulls: 'answers' };
  const gh = github(NEW, merged, say);
  let down = false;
  const o = await opening(at, { ...gh, f: async (u, i) => (down && /\/git\/blobs\//.test(String(u)) ? new Response('{"message":"no"}', { status: 502 }) : gh.f(u, i)) }, phoneOf(), new Promise((r) => { down = true; setTimeout(r, 50); }),
    async (part) => (down && part !== 'list' ? { failed: true } : null), { on: true }, true);
  for (let k = 0; k < 40; k += 1) await o.look(30);
  assert.ok(o.world().pages[SD.repo].asOf, 'the setting: the list stays grey');
  only(readerOf(o.world(), MEMO), 'failed', 'twenty minutes on');
  down = false;
  for (let k = 0; k < 40 && (await o.look(30)).grey; k += 1);
  assert.match(readerOf(o.world(), MEMO), /Research question/);
  await o.stop();
});

test('the ready-made file of the records\' texts keeps failing, all else read: the card says "can\'t read"; had at last, the text is there', async () => {
  let down = true;
  const phone = phoneOf();
  let said = 'coming';
  const o = await opening(at, github(NEW, merged, { pulls: 'answers' }), phone, null, async (part) => (down && part !== 'list' ? { failed: true } : null), { on: true }, true);
  only(readerOf(o.world(), MEMO), 'coming', 'first tries');
  // an open card is drawn only as the desk says something changed
  phone.onDraw = () => { said = readerOf(o.world(), MEMO).includes(SHEET_WORDS.cantReadFile) ? 'failed' : 'coming'; };
  for (let k = 0; k < 20; k += 1) await o.look(30);
  assert.ok(o.world().pages[SD.repo].asOf && typeof o.world().pages[SD.repo].files[MEMO] !== 'string', 'the setting: the list stays grey, the text not here');
  only(readerOf(o.world(), MEMO), 'failed', 'ten minutes on');
  assert.equal(said, 'failed', 'the open card was not drawn again');
  down = false;
  for (let k = 0; k < 40 && (await o.look(30)).grey; k += 1);
  assert.match(readerOf(o.world(), MEMO), /Research question/);
  await o.stop();
});

// ---------- the live page: the four states and the text, by every way a card opens ----------
const REPO = 'acme/Desk';
const NOW = '2026-12-20T18:00:00Z';
const sha = (k) => String(k).padStart(40, '0');
const iso = (k) => new Date(Date.parse('2026-11-01T12:00:00Z') + k * 3600_000).toISOString().replace('.000Z', 'Z');
const FILE = 'research/Q-007.md';
const STEP_ID = `${REPO}/research question/${FILE}`;
const step = (k, over = {}) => ({ id: `${REPO}/commit/${sha(k)}`, project: REPO, kind: 'commit', kind_name: null, title: `Step ${k}`, plain_title: 'not recorded', outcome: 'not recorded', state: 'done', state_word: 'Done', who: 'builder',
  on_behalf_of: null, writer: 'agent builder', occurred_at: iso(k), recorded_at: iso(k), offset_known: true, piece: 'not recorded', milestones: ['M1'], session: 'not recorded', number: null, source: `https://github.com/${REPO}/commit/${sha(k)}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const EVENTS = Array.from({ length: 900 }, (_, k) => step(k, k === 100 ? { id: STEP_ID, kind: 'research question', title: 'Which bell?', source: `https://github.com/${REPO}/blob/main/${FILE}` } : {}));
const LEVELS = [];
numberEvents(EVENTS, () => ({}), () => [], LEVELS);
const HEAD = headOf({ built: { form: 1, key: 'k', value: { events: EVENTS, levels: LEVELS, offMain: [], plans: {}, sessions: [] } }, turns: [], later: null });
/** The page's world: the head or the whole list, greyed; `state` what its reads say of the file, `text` its text once here. */
function worldOf({ head = true, state = 'coming', net = null, failing = false, text = null } = {}) {
  const from = head ? HEAD.built.value : { events: EVENTS, levels: LEVELS };
  return { projects: [REPO], hasEvent: () => null, opened: () => {},
    pages: { [REPO]: { events: from.events, levels: from.levels, files: text === null ? {} : { [FILE]: text }, sessions: [], runsActive: [], paths: [FILE], unread: { records: true }, asOf: { at: NOW, cant: false }, net,
      fileState: (p) => (p === FILE ? state : null), ...(head ? { facts: HEAD.facts } : {}) } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: failing ? NOW : null, failing }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
}
const PAGE = addressOf(place('project', { project: REPO }));
const AT_FILE = addressOf(place('project', { project: REPO, reader: FILE }));
const AT_STEP = addressOf(place('project', { project: REPO, event: STEP_ID }));
async function live(run) {
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s032r=${Date.now()}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    let was = null;
    const open = (address, world) => {
      dom.location.hash = address;
      const { node } = tl.view(address, world);
      const old = dom.document.querySelector('section.tl');
      if (old) old.replaceWith(node); else dom.document.body.append(node);
      if (was && was !== address) tl.leftPlace(was);
      was = address;
      tl.restorePlace(address);
    };
    const tap = (address, world) => {
      const a = dom.document.createElement('a');
      a.setAttribute('href', address);
      dom.document.body.append(a);
      a.click();
      dom.document.body.removeChild(a);
      open(address, world);
    };
    const card = () => { const e = dom.document.querySelector('[data-k="tl-reader"]'); return e ? e.textContent : null; };
    await run({ open, tap, card });
  } finally {
    dom.restore();
  }
}
const WAYS = {
  'the record\'s own address': [AT_FILE, ({ open }, w) => open(AT_FILE, w)],
  'a tap on the record in the page': [AT_FILE, ({ open, tap }, w) => { open(PAGE, w); tap(AT_FILE, w); }],
  'the step\'s address': [AT_STEP, ({ open }, w) => open(AT_STEP, w)],
  'Show on timeline, or a tap that leads to the step': [AT_STEP, ({ open, tap }, w) => { open(PAGE, w); tap(AT_STEP, w); }],
  'the record, back and forward': [AT_FILE, ({ open }, w) => { open(PAGE, w); open(AT_FILE, w); open(PAGE, w); open(AT_FILE, w); }],
  'the step\'s record, then back to the step': [AT_STEP, ({ open }, w) => { open(AT_STEP, w); open(AT_FILE, w); open(AT_STEP, w); }],
};
for (const [way, [address, go]] of Object.entries(WAYS)) {
  test(`the card opened by ${way} says each state in its own words, and has no loading line in the drawing that brings its text`, async () => {
    for (const [words, over] of [['coming', {}], ['offline', { net: 'offline' }], ['failed', { state: 'failed' }], ['failed', { failing: true }], ['notRead', { state: null }]]) {
      await live(async (p) => {
        go(p, worldOf(over));
        assert.ok(p.card() !== null, `${way}: a card is open`);
        only(p.card(), words, `${way}, ${JSON.stringify(over)}`);
        p.open(address, worldOf({ ...over, head: false })); // the whole list is in, its texts not
        only(p.card(), words, `${way}, ${JSON.stringify(over)}, the whole list in`);
      });
    }
    for (const head of [true, false]) {
      await live(async (p) => {
        go(p, worldOf());
        only(p.card(), 'coming', way);
        p.open(address, worldOf({ head, text: '# Which bell?\n\nAll of its words.\n' })); // still greyed, other records to come
        assert.match(p.card(), /All of its words\./);
        only(p.card(), null, `${way}, its text here, ${head ? 'the head' : 'the whole list'}`);
      });
    }
  });
}

/** sandbox.js's own patch in place, by which every redraw reaches the screen, taken from its source as written. */
function realMorph() {
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const onAt = src.indexOf('function on(el, type, fn) {');
  const [from, to] = [src.indexOf('const tagOf = (n) =>'), src.indexOf('/** Every element under `root`')];
  assert.ok(onAt > 0 && from > 0 && to > from, 'the patch is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${src.slice(onAt, src.indexOf('\n}\n', onAt) + 3)}\n${src.slice(from, to)}\nreturn morphChildren;`)();
}
test('"Open on GitHub" keeps the keyboard\'s place when the open card changes its words, and when its text arrives', async () => {
  const morphChildren = realMorph();
  const TEXT = '# Which bell?\n\n*Written by the Chief of Staff (session_1).*\n\n## Why\n\nAll of its words.\n';
  const states = { coming: {}, offline: { net: 'offline' }, failed: { state: 'failed' }, notRead: { state: null } };
  const dom = installDom(AT_FILE);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s032f=${Date.now()}`);
    const link = () => [...dom.document.querySelectorAll('[data-k="tl-reader"] a')].find((a) => a.textContent.includes(SHEET_WORDS.openGitHub));
    for (const [from, first] of Object.entries(states)) {
      for (const [to, next] of Object.entries({ ...states, text: { text: TEXT }, 'text and the whole list': { head: false, text: TEXT } })) {
        const tl = createTimeline(memoryStore(), { fresh: true });
        const page = dom.document.createElement('main');
        const drawn = (over) => { const m = dom.document.createElement('main'); m.append(tl.view(AT_FILE, worldOf(over)).node); return m; };
        dom.document.body.append(page);
        morphChildren(page, drawn(first));
        const was = link();
        was.focus();
        morphChildren(page, drawn(next));
        assert.equal(link() === was && dom.document.activeElement === was, true, `${from} to ${to}: the keyboard's place is lost`);
        only(dom.document.querySelector('[data-k="tl-reader"]').textContent, to.startsWith('text') ? null : to, `${from} to ${to}`);
        dom.document.body.removeChild(page);
      }
    }
  } finally {
    dom.restore();
  }
});
