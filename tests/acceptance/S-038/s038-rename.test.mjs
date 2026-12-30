// join-test: S-038/J2
// S-025 AC6 (specs/S-025.md:89: "greyed … until every part is read. Then the new list replaces it whole, in one draw") and S-039 AC1:
// a push takes one record away and adds another while the page stands open, with a ready-made list and without. The grey goes as
// after any push: here, no later than after a push that only adds a record, and one check of GitHub more. Then the push stands in
// the list. This fault is older than S-038: it is red on main at 7ecd6fdf too. Check author, blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, push, show, NOW, SD } from './s038-story.mjs';
import { open, setOf, isCut, pullsOf, rowsOf, close, grey } from './s038-desk.mjs';
import { make } from './s038-set.mjs';

after(close);
const AT = NOW + 120000; const CHECK = 60; const OLD = 'research/Q-203-memo.md'; const MEMO = '# A quiet memo\n\nMilestone: M1\n\nA sample memo.\n';
let one = null; const given = () => (one ||= story());
const PLAIN = (s) => push(s, 'File a quiet memo', { 'research/Q-801-memo.md': MEMO }, { at: AT });
const PUSHES = {
  'renames a record': (s) => push(s, 'Rename a memo', { [OLD]: null, 'research/Q-203-memo-renamed.md': show(s, OLD) }, { at: AT }),
  'takes one record away and adds another': (s) => push(s, 'Swap two memos', { [OLD]: null, 'research/Q-801-memo.md': MEMO }, { at: AT }),
  'renames a spec': (s) => push(s, 'Rename a spec', { 'specs/S-101.md': null, 'specs/S-101-renamed.md': show(s, 'specs/S-101.md') }, { at: AT }),
};
const LISTS = {
  'without a ready-made list': async () => null,
  'with a ready-made list': async (s) => make(s.r, { pulls: pullsOf(s) }),
  ...(process.env.S038_BEFORE ? {} : { 'with a ready-made list that is cut': async (s) => isCut(await setOf(s)) }), // the code before S-038 cuts none
};
// What came of a push: the seconds until the page asked for it, and until it stood in the list with no grey left; null: not in ten minutes.
async function after_(list, f) {
  const s = copy(given()); const d = await open(s, await list(given())); for (let i = 0; i < 120 && grey(d); i += 1) await d.pass(5000); assert.ok(!grey(d), 'the setting: the first grey never went'); while (Date.now() < AT + 5000) await d.pass(5000); const t0 = Date.now(); const sha = f(s); d.hub.move(SD);
  /* a new spec has rows named by the commit that added it, and the commit none */ const there = () => [...rowsOf(d).keys()].some((id) => id.includes(sha)); let done = null; const seen = () => d.calls.some((c) => c.at >= t0 && c.path === '/api/blobs' && JSON.stringify(c.body).includes(sha)); let asked = false; let last = null;
  for (let i = 0; i < 240 && done === null; i += 1) { await d.pass(2500); asked ||= seen(); last = grey(d); if (!last) { await d.unfold(); if (there()) done = (Date.now() - t0) / 1000; } } assert.ok(asked, 'the setting: the page never asked for the push'); const o = { done, grey: last, there: there() }; close(); return o;
}
const late = (o, plain) => (o.done === null ? [`ten minutes after the push ${o.grey ? 'the grey is still there' : 'the push isn\'t in the list'}`] : o.done > plain + CHECK ? [`the grey went ${o.done} s after the push, and after a plain one ${plain} s`] : []);
describe('S-038, a record goes and another comes in one push', { concurrency: 1 }, () => {
  for (const [with_, list] of Object.entries(LISTS)) {
    let base = null; const plain = async () => { base ||= await after_(list, PLAIN); assert.ok(base.done !== null, 'the setting: after a plain push the grey doesn\'t go either'); return base.done; };
    for (const [name, f] of Object.entries(PUSHES)) test(`S-025 AC6, S-039 AC1: a push ${name} while the page is open, ${with_}: the grey goes as after any push`, { timeout: 900000 }, async (t) => {
      const p = await plain(); const o = await after_(list, f); t.diagnostic(`${o.done ?? 'never'} s after the push; after a plain one ${p} s`);
      assert.deepEqual(late({ done: p }, p), [], 'the check itself'); for (const x of [{ done: null, grey: true }, { done: null, grey: false }, { done: p + CHECK + 5 }]) assert.ok(late(x, p).length, 'the check itself: a planted fault isn\'t found');
      assert.deepEqual(late(o, p), []);
    });
  }
});
