// The test DOM's own selectors (tests/desk/fake-dom.mjs): the child combinator `>` beside the descendant one, in
// querySelector(All) and closest, with and without spaces around it, chained, and in a selector list (handoff part 50,
// Still open 4). The Builder's own test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installDom } from './fake-dom.mjs';

// <section class="a"><div class="b"><p id="p1"></p><span><p id="p2"></p></span></div><p id="p3"></p></section>
function build() {
  const dom = installDom();
  const d = dom.document;
  const el = (tag, attrs = {}) => { const e = d.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
  const section = el('section', { class: 'a' });
  const div = el('div', { class: 'b', 'data-k': 'x' });
  const span = el('span');
  const p1 = el('p', { id: 'p1' });
  const p2 = el('p', { id: 'p2' });
  const p3 = el('p', { id: 'p3' });
  span.append(p2);
  div.append(p1, span);
  section.append(div, p3);
  d.body.append(section);
  return { dom, d, section, div, span, p1, p2, p3 };
}
const ids = (list) => list.map((e) => e.getAttribute('id') || e.tagName.toLowerCase());

test('fake-dom: `>` matches a child only, where a space matches any descendant', () => {
  const { dom, d } = build();
  try {
    assert.deepEqual(ids(d.querySelectorAll('div p')), ['p1', 'p2']);
    assert.deepEqual(ids(d.querySelectorAll('div > p')), ['p1']);
    assert.deepEqual(ids(d.querySelectorAll('div>p')), ['p1'], 'no spaces around `>`');
    assert.deepEqual(ids(d.querySelectorAll('section > p')), ['p3']);
    assert.deepEqual(ids(d.querySelectorAll('.a > .b > p')), ['p1'], 'chained');
    assert.deepEqual(ids(d.querySelectorAll('.a > span')), [], 'a grandchild is not a child');
    assert.deepEqual(ids(d.querySelectorAll('.a > .b span > p')), ['p2'], 'mixed with a descendant join');
    assert.deepEqual(ids(d.querySelectorAll('[data-k="x"] > span > #p2')), ['p2'], 'with attribute and id compounds');
    assert.deepEqual(ids(d.querySelectorAll('section > p, div > p')), ['p1', 'p3'], 'in a selector list, in tree order');
  } finally { dom.restore(); }
});

test('fake-dom: closest and querySelector honour `>` the same way', () => {
  const { dom, d, section, div, p1, p2 } = build();
  try {
    assert.ok(p1.closest('.a > .b') === div, 'not the element expected: p1.closest(\'.a > .b\') is not div');
    assert.ok(p2.closest('.a > span') === null, 'the span is not the section\'s child');
    assert.ok(p2.closest('.b > span') === p2.parentNode, 'not the element expected: p2.closest(\'.b > span\') is not p2.parentNode');
    assert.ok(section.querySelector('div > p') === p1, 'not the element expected: section.querySelector(\'div > p\') is not p1');
    assert.ok(d.querySelector('span > p') === p2, 'not the element expected: d.querySelector(\'span > p\') is not p2');
    assert.ok(d.querySelector('section > span') === null, 'drawn, and it should not be: d.querySelector(\'section > span\')');
  } finally { dom.restore(); }
});
