// S-032 AC4, "nothing is untrue": a record opened by its address, or by a tap in a greyed list, before its text is here. The
// card says that it is still to come, or that there is no connection; "has not read this file" is kept for a file the desk
// truly does not read, and one its reads gave up says so. Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { homeModel } from '../../src/lib/tl-home.js';
import { overlayOf, PAGE_WORDS } from '../../src/lib/tl-page.js';
import { SHEET_WORDS } from '../../src/lib/tl-sheets.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { pageOf } from '../../src/public/timeline.js';
import { NEW, at, filesOf, github, merged, opening, phoneOf } from './s027-opening.mjs';
import { liveDesk } from './live-desk.mjs';
import { SD } from './helpers.mjs';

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
