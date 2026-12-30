// S-053 AC1, S-038: on a project's page whose ready-made list is coming, early.js leaves the worker's file alone (s038-worker-line.test.mjs).
// The page asks for it itself, by starting its worker, once the list's rows are drawn and before anything is to be built (timeline.js
// warmBuilder): else the first of the newest steps' turns would wait for the file. In a file of its own, as the page makes its worker once.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, story, verdict } from '../acceptance/S-038/s038-story.mjs';
import { close, isCut, open, setOf } from '../acceptance/S-038/s038-desk.mjs';

const s = story(); const set = isCut(await setOf(s)); const x = copy(s); push(x, 'A verdict', { 'reviews/S-105/new.md': verdict('PASS', 'S-105') });
const made = []; const jobs = [];
globalThis.Worker = class { constructor(url) { made.push(String(url)); setTimeout(() => this.onmessage && this.onmessage({ data: { ready: true } }), 1); } postMessage(m) { jobs.push(m.id); } terminate() { this.onmessage = null; } };
after(() => { close(); delete globalThis.Worker; });

test('the page starts its worker once the list\'s rows are drawn, with nothing to build yet, and not while the list is still coming', { timeout: 120000 }, async () => {
  let come; const list = new Promise((k) => { come = k; });
  const d = await open(x, set, { hold: ['new', 'reads'], onCall: (c, p) => (c.path === '/api/ready' && c.query.part === 'list' ? p.hold(list) : c.path === '/api/blobs' ? p.hold(new Promise(() => {})) : null) });
  for (let i = 0; i < 12; i += 1) await d.pass(250); assert.equal(d.rows().length, 0, 'the setting: no row is drawn'); assert.deepEqual(made, [], 'it takes nothing from the list\'s line');
  come(); for (let i = 0; i < 40 && !d.rows().length; i += 1) await d.pass(250); assert.ok(d.rows().length, 'the setting: the rows are drawn'); await d.pass(1000);
  assert.equal(made.length, 1, 'the worker is started'); assert.match(made[0], /tl-build\.js$/); assert.deepEqual(jobs, [], 'the setting: nothing was to be built');
});
