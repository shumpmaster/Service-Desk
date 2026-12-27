// S-035 on the live page, over the fake document: the pointer on a card's heading or a gap, where a lone row's number and
// time stand, and the words that stay whole where their button would take as much room. The Builder's own tests; every
// record here is MADE UP. How the page really lays a line out is measured in a browser by the locked checks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { centreY } from '../../src/lib/tl-map.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const NR = 'not recorded';
const PAGE = addressOf(place('project', { project: REPO }));
const pull = (k) => `https://github.com/${REPO}/pull/${k}`;
const ev = (k, o = {}) => ({ id: `${REPO}/${o.kind || 'commit'}/${k}`, project: REPO, kind: 'commit', kind_name: null, title: `Work ${k}`, plain_title: NR, outcome: NR,
  state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder', occurred_at: `2026-12-10T0${k}:00:00Z`, recorded_at: `2026-12-10T0${k}:00:00Z`,
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false,
  supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...o });
const pr = (k, o = {}) => ev(k, { kind: 'pull request', source: pull(k), ...o });

/** The project's page with `events`, which belong to no phase; `run` sets the rects, then `again()` marks the page anew. */
async function live(events, run, files = {}) {
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?s035=${Date.now()}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const home = { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null };
    dom.document.body.append(tl.view(PAGE, { projects: [REPO], pages: { [REPO]: { events, levels: [], files, sessions: [], runsActive: [] } }, home }).node);
    const at = (el, top, height) => Object.defineProperty(el, 'getBoundingClientRect', { configurable: true, value: () => ({ top, bottom: top + height, height, left: 0, right: 400, width: 400 }) });
    tl.restorePlace(PAGE);
    await run({ dom, at, again: () => tl.restorePlace(PAGE), scroll: () => dom.window.dispatch('scroll'), row: (e) => dom.document.querySelector(`.tl-list [data-event="${e.id}"]`) });
  } finally { dom.restore(); }
}

test('S-035: outside a phase too, the pointer on a card\'s heading or a gap takes the nearest row; above and below the list it takes none', async () => {
  const [a, b, c] = [ev(1), pr(2), ev(3, { links: [pull(2)] })];
  await live([a, b, c], ({ dom, at, scroll, row }) => {
    const y = centreY(dom.window, dom.document);
    const washed = (tops) => {
      for (const x of dom.document.querySelectorAll('.tl-list [data-row]')) at(x, 0, 0);
      const [ta, tb, tc] = tops.map((t) => y + t);
      at(row(a), ta, 60); at(row(b), tb, 60); at(row(c), tc, 60);
      at(dom.document.querySelector('.tl-chd'), tb - 34, 34);
      scroll();
      const on = dom.document.querySelectorAll('.tl-list .is-centre');
      return on.length ? on.map((x) => x.getAttribute('data-event')).join() : null;
    };
    assert.ok(!row(b).closest('.tl-lv'), 'in no phase');
    assert.equal(washed([-90, 10, 76]), b.id, 'on the heading, the row under it');
    assert.equal(washed([-64, 42, 108]), a.id, 'in the gap above the heading, the row above');
    assert.equal(washed([-200, -64, 5]), b.id, 'between two rows of a card');
    assert.equal(washed([-30, 70, 136]), a.id, 'on a row, that row');
    assert.equal(washed([100, 200, 266]), null, 'above the list');
    assert.equal(washed([-400, -300, -234]), null, 'below it');
  });
  await live([b, c], ({ dom, at, scroll, row }) => {
    const y = centreY(dom.window, dom.document);
    for (const x of dom.document.querySelectorAll('.tl-list [data-row]')) at(x, 0, 0);
    at(row(b), y + 10, 60); at(row(c), y + 76, 60); at(dom.document.querySelector('.tl-chd'), y - 24, 34);
    scroll();
    assert.equal(row(b).classList.contains('is-centre'), true, 'on the list\'s first heading');
  });
});

test('S-035: a lone row\'s number and time share a line: the first, or the number alone under the kind, or both under it', async () => {
  // [the number's top, the time's top] as the line falls by itself, then with `two`
  const cases = [
    ['both fit', [0, 0], null, ''],
    ['the time fits, not both', [0, 20], [20, 0], 'two'],
    ['the time fits, not both; the number has wrapped too', [20, 20], [20, 0], 'two'],
    ['neither the time nor the number fits', [20, 20], [40, 20], ''],
    ['the number fits, the time does not', [0, 20], [40, 20], 'both'],
  ];
  for (const [what, plain, two, want] of cases) {
    await live([pr(1)], ({ again, row }) => {
      const line = row(pr(1)).querySelector('.ln1');
      const [num, tm] = [line.querySelector('.prn'), line.querySelector('.tm')];
      const top = (el, i) => Object.defineProperty(el, 'offsetTop', { configurable: true, get: () => (line.classList.contains('two') ? two[i] : plain[i]) });
      for (const x of line.children) Object.defineProperty(x, 'offsetTop', { configurable: true, value: 0 });
      top(num, 0); top(tm, 1);
      for (let i = 0; i < 2; i += 1) {
        again();
        assert.equal(['two', 'both'].filter((x) => line.classList.contains(x)).join(), want, what);
      }
    });
  }
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-ev \.both::after \{[^}]*flex-basis: 100%/, 'a break before the two');
});

test('checklist 16: the owner\'s words in a row stay whole where the fade and its button would take as much room', async () => {
  const words = 'Go with the first one, said at some length. '.repeat(8).trim();
  const file = (k) => `decisions/questions/P-00${k}-colour.md`;
  const xs = [1, 2, 3].map((k) => ev(k, { kind: 'decision', title: 'Ruling: A', who: 'owner', source: `${file(k)}@${'a'.repeat(40)}` }));
  const files = Object.fromEntries([1, 2, 3].map((k) => [file(k), `Ruling: A\n\n## The owner's words, verbatim\n"${words}"\n`]));
  const sizes = [54 + 18, 54 + 44, 54 + 45];
  await live(xs, ({ dom, again }) => {
    const all = dom.document.querySelectorAll('.tl-ev [data-long]');
    assert.equal(all.length, 3);
    const button = (b) => b.nextElementSibling;
    all.forEach((b, i) => {
      Object.defineProperty(b, 'scrollHeight', { value: sizes[i] });
      Object.defineProperty(b, 'clientHeight', { value: 54 });
      Object.defineProperty(button(b), 'offsetHeight', { value: 44 });
    });
    again();
    assert.deepEqual(all.map((b) => [b.classList.contains('cut'), b.classList.contains('whole'), Boolean(button(b).hidden)]),
      [[false, true, true], [false, true, true], [true, false, false]]);
  }, files);
});

test('S-035, L-0236: a step\'s first and who lines and a card\'s heading keep clear of the Needs you bar, whether it is there or not', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const px = (re) => { const m = re.exec(css); assert.ok(m, String(re)); return Number(m[1]); };
  const bar = px(/\n\.tl \.tl-nbar \{[^}]*[ ;]width: (\d+)px/);
  const line = px(/\n\.tl-ev :is\(\.num, \.who\) \{ padding-right: (\d+)px; \}/);
  const heading = px(/\n\.tl-chd \{[^}]*padding: \d+px (\d+)px/);
  const row = px(/\n\.tl-ev \{[^}]*padding: \d+px (\d+)px/);
  assert.equal(heading, line + row, 'the heading\'s number ends where the rows\' times do');
  assert.ok(16 + row + line >= bar, `${16 + row + line} px from the screen's edge, for a bar of ${bar}`);
});
