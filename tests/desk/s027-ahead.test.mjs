// Ahead while a later commit is read (spec S-027 AC2, S-020 AC10; the Design reviewer's F1, F2 and F4 on #617): the plan
// stays under Now, greyed, as the list does, so the owner reading it, or typing in its sheets, is left where they are.
// The live path: the real desk over a made-up GitHub, drawn through sandbox.js's own redraw. Every record is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { centreY } from '../../src/lib/tl-map.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { FakeElement, installDom } from './fake-dom.mjs';
import { commit, liveDesk, projectOf } from './live-desk-fixture.mjs';

const NAME = 'Service-Desk';
const PAGE = addressOf(place('project', { project: projectOf(NAME).repo }));
const PLAN = 'docs/projects/P-001.md';
const plan = (more = '') => `# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is too · phase: Launch\n${more}\n## 4. Next\n`;
const LATER = '# Later work\n\n## Not milestones yet\n- A quieter bell (B1) · said at night\n';
const when = (k) => new Date(Date.parse('2026-12-08T00:00:00Z') + k * 3_600_000).toISOString();
const names = Array.from({ length: 60 }, (_, k) => `c${k}`);
const work = (x, k, parent) => commit(x, parent ? [parent] : [], { message: `Work ${k}\n\nAgent-Session: session_X`, at: when(k) });

/** sandbox.js's own redraw, taken from its source. */
function realMorph() {
  const src = readFileSync(new URL('../../src/public/sandbox.js', import.meta.url), 'utf8');
  const onAt = src.indexOf('function on(el, type, fn) {');
  const [from, to] = [src.indexOf('const tagOf = (n) =>'), src.indexOf('/** Every element under `root`')];
  assert.ok(onAt > 0 && from > 0 && to > from, 'the morph is where sandbox.js keeps it');
  // eslint-disable-next-line no-new-func
  return new Function(`${src.slice(onAt, src.indexOf('\n}\n', onAt) + 3)}\n${src.slice(from, to)}\nreturn morphChildren;`)();
}

/** The project's page read whole on a phone with no ready-made list, and what a later commit does to it: `push` lands one, whose records are asked for and not had until `land`. */
async function reading(run) {
  const repo = { commits: names.map((x, k) => work(x, k, k ? names[k - 1] : null)).reverse(), files: { [PLAN]: plan(), 'intake/later-work.md': LATER }, fails: null };
  const d = liveDesk({ [NAME]: repo });
  const dom = installDom(PAGE);
  dom.document.documentElement.scrollHeight = 1e6;
  const { insertBefore, getBoundingClientRect } = FakeElement.prototype;
  // as a browser has it: an element moved loses the keyboard's focus, and Ahead's box holds all that is in it
  FakeElement.prototype.insertBefore = function move(node, ref) {
    const on = dom.document.activeElement;
    if (node.parentNode && on && (on === node || [...node.descendants()].includes(on))) dom.document.activeElement = null;
    return insertBefore.call(this, node, ref);
  };
  FakeElement.prototype.getBoundingClientRect = function box() {
    const r = getBoundingClientRect.call(this);
    const n = this.classList.contains('tl-ahead') ? [...this.descendants()].length : 0;
    return n ? { ...r, bottom: r.bottom + n * 40, height: r.height + n * 40 } : r;
  };
  try {
    await d.open(NAME, 5);
    const { createTimeline } = await import(`../../src/public/timeline.js?ahead=${Date.now()}${Math.random()}`);
    const tl = createTimeline(memoryStore(), { fresh: true });
    const morph = realMorph();
    const q = (s) => dom.document.querySelector(s);
    const draw = () => {
      const next = dom.document.createElement('main');
      next.append(tl.view(PAGE, d.world()).node);
      const main = q('main');
      if (main) morph(main, next); else dom.document.body.append(next);
      tl.restorePlace(PAGE);
    };
    const y = () => centreY(dom.window, dom.document);
    const scroll = (by) => { dom.document.dispatch('touchmove', { target: dom.document.body }); dom.window.scrollY += by; dom.window.dispatch('scroll'); };
    const to = (el) => { scroll(0); scroll(Math.round(el.getBoundingClientRect().top + 13 - y())); };
    const push = async (files = {}) => {
      repo.commits = [work('newer', 66, 'c59'), ...repo.commits];
      repo.files = { ...repo.files, ...files };
      repo.fails = (it) => it.k === 'compare';
      await d.minutes(1);
      assert.equal(d.desk.pageReads(NAME).done, false, 'the setting: the desk is checking');
      draw();
      assert.ok(q('.tl-pp.reading'), 'the setting: the page says so, its list greyed');
    };
    const land = async () => { repo.fails = null; await d.minutes(4); assert.equal(d.desk.pageReads(NAME).done, true); draw(); assert.ok(!q('.tl-pp.reading')); };
    draw();
    await run({ d, dom, q, draw, push, land, to, repo, from: (el) => Math.round(el.getBoundingClientRect().top - y()) });
  } finally {
    Object.assign(FakeElement.prototype, { insertBefore, getBoundingClientRect });
    dom.restore();
    d.stop();
  }
}

test('F4: the keyboard on a row of the list stays there while a later commit is read, and as the new list takes the old one\'s place', async () => {
  await reading(async ({ dom, q, push, land, to }) => {
    const rows = [...dom.document.querySelectorAll('.tl-list .tl-ev')];
    const row = rows[rows.length - 2];
    to(row);
    const link = row.querySelector('a.t');
    link.focus();
    await push();
    assert.ok(dom.document.activeElement === link, 'while it is read');
    await land();
    assert.ok(q(`[data-event="${row.getAttribute('data-event')}"]`), 'the row is still drawn');
    assert.ok(dom.document.activeElement === link, 'and once it has joined');
  });
});
