// S-038 J1: how the two halves of a set's records lie among each other (`order`) is a file's word. Runs that ask for more than the
// halves hold are refused at the first of them, before anything is laid out for it, however large: a faulty set can't hang the page.
// The page then goes on as with no usable set. On the Check author's stand-ins (tests/acceptance/S-038/s038-desk.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { joinReads } from '../../src/lib/ready.js';
import { story } from '../acceptance/S-038/s038-story.mjs';
import { remade } from '../acceptance/S-038/s038-set.mjs';
import { close, grey, isCut, open, rowsOf, setOf, whole } from '../acceptance/S-038/s038-desk.mjs';

after(close); const s = story(); const set = isCut(await setOf(s));
/** `list`, which stops the test where it is read past its end: a run that isn't refused at once would go on for as long as its number says. */
const ended = (list) => new Proxy(list, { get(l, k) { if (typeof k === 'string' && /^\d+$/.test(k) && Number(k) >= l.length) throw new Error('read past its end'); return l[k]; } });

test('a run longer than what is left of its half is refused before it is laid out, and so is one that is no whole number', () => {
  const [fresh, old] = [set.open('new'), set.open('reads')]; const { commits } = fresh.order; assert.ok(commits.length > 1 && joinReads(fresh, old).keep.commits.length, 'the setting: as made they join');
  fresh.keep.commits = ended(fresh.keep.commits); old.keep.commits = ended(old.keep.commits); assert.ok(joinReads(fresh, old), 'and so with their ends watched');
  const bad = { 'a run without end': [Number.MAX_SAFE_INTEGER], 'the last one too long by one': [...commits.slice(0, -1), commits.at(-1) + 1], 'one without end after good ones': [...commits, 0, Number.MAX_SAFE_INTEGER], 'less than none': [-1, ...commits], 'half a step': [0.5, ...commits], 'words': ['9e15', ...commits], 'nothing': [null, ...commits] };
  for (const [what, runs] of Object.entries(bad)) assert.throws(() => joinReads({ ...fresh, order: { ...fresh.order, commits: runs } }, old), /not of one read/, what);
});

test('a set whose order asks for more than it holds: the page reads the project itself, as with no usable set, and the grey goes', { timeout: 300000 }, async () => {
  const put = remade((o) => { o.new.order.commits = [Number.MAX_SAFE_INTEGER]; })(set); const d = await open(s, set, { put });
  const got = await whole(d); assert.equal(grey(d), false); const none = await open(s, null); const own = await whole(none); assert.ok(own.size > 20); assert.deepEqual([...got].sort(), [...own].sort()); assert.ok(rowsOf(d).size);
});
