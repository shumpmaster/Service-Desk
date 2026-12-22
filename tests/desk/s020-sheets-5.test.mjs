// S-020, M7's piece 12, round 5 (the owner's answer "One more tiny round", decisions/questions/P-005-piece12-stop-2.md):
// a question Needs you answers with one Answer button (its options not lettered) shows that answer's text just above the
// button when a copy fails, from the button or its Copy, as a choice's row does; the Answer and Copy buttons keep a gap.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { waitSheet, answersOf, decodedCard } from '../../src/lib/tl-sheets.js';
import { toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CSS = fs.readFileSync(path.join(ROOT, 'src/public/timeline.css'), 'utf8');
const REPO = 'acme/Desk';
const NOW = '2026-12-19T18:00:00Z';
// its options numbered, not lettered, and long enough that the link can't carry the answer (linkCap 6000): the Answer
// button copies the text and opens GitHub's new-file page with only the file name, and a Copy goes beside it
const NUM = `# Ruling needed: Two things\n\nOPTIONS:\n  1. First thing? ${'Words of the first thing. '.repeat(300)}\n  2. Second thing?\n`;
const FILES = { 'questions/P-005-two.md': NUM };
const ENTRY = { id: 'question:P-005-two', project: REPO, kind: 'question', name: 'Question', title: 'Two things', holds_up: '—', due_at: '2026-12-19T10:00:00Z' };

test('Round 5: the one Answer button sits in its own box, its hidden text just above it', () => {
  const ch = decodedCard(ENTRY, null, FILES).parts.choices;
  const one = answersOf(ENTRY, ch, undefined, undefined, FILES).get(null);
  assert.ok(one && one.plan.copy, 'one Answer button, with text to copy');
  const h = toHtml(waitSheet(ENTRY, { now: NOW, closeHref: '#/t/', files: FILES }).node);
  const box = h.slice(h.indexOf('data-k="tl-one"'));
  assert.ok(h.includes('class="tl-one"'), 'its box');
  assert.ok(box.indexOf('class="tl-cptext"') < box.indexOf('data-k="tl-answer"'), 'the text above the Answer button');
  assert.ok(box.indexOf('data-k="tl-answer"') < box.indexOf('data-k="tl-copy"'), 'then its Copy');
});

test('Round 5: the Answer and Copy buttons keep a gap, at both widths', () => {
  const m = CSS.match(/([^{}]*\.tl-one \.ab[^{}]*)\{([^}]*)\}/);
  assert.ok(m, 'a rule for the box\'s buttons');
  assert.match(m[2], /display:\s*flex/);
  assert.match(m[2], /flex-wrap:\s*wrap/, 'they wrap at the narrow width');
  assert.match(m[2], /gap:\s*8px/, 'with 8 px between them, across and down');
  // no width's rule takes the gap away
  assert.ok(![...CSS.matchAll(/\.tl-one[^{}]*\{([^}]*)\}/g)].some((r) => /gap:\s*0/.test(r[1])));
});

for (const which of ['tl-copy', 'tl-answer']) {
  test(`Round 5, DOM: a failed copy from the one Answer button's ${which === 'tl-copy' ? 'Copy' : 'link'} shows its text, to select by hand`, async () => {
    const at = addressOf(place('project', { project: REPO, sheet: { kind: 'question', id: ENTRY.id } }));
    const world = () => ({ projects: [REPO], hasSheet: () => true, hasEvent: () => true,
      pages: { [REPO]: { events: [], levels: [], files: FILES, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [ENTRY], feed: null } });
    const dom = installDom(at);
    const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true,
      value: { clipboard: { writeText: () => Promise.reject(new Error('no')) } } });
    try {
      const { createTimeline } = await import(`../../src/public/timeline.js?one=${which}${Date.now()}`);
      const tl = createTimeline(null, { fresh: true });
      dom.document.body.append(tl.view(dom.location.hash, world()).node);
      assert.ok(dom.document.querySelector('[data-k="tl-wait-sheet"]'), 'the sheet is open');
      assert.equal(dom.document.querySelectorAll('[data-k="tl-choices"]').length, 0, 'no choices list');
      const box = dom.document.querySelector('[data-k="tl-one"]');
      assert.ok(box, 'the one Answer button\'s box');
      const pre = box.querySelector('.tl-cptext');
      assert.equal(pre.getAttribute('hidden'), 'hidden', 'hidden until a copy fails');
      box.querySelector(`[data-k="${which}"]`).click();
      await new Promise((r) => setTimeout(r, 0));
      if (which === 'tl-copy') assert.equal(box.querySelector('[data-k="tl-copy"]').textContent, 'Copy failed: select the text above');
      assert.equal(pre.hidden, false, 'its text shows');
      assert.equal(pre.textContent, box.querySelector('[data-k="tl-copy"]').getAttribute('data-copy'), 'the answer\'s own text');
    } finally {
      if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator;
      dom.restore();
    }
  });
}
