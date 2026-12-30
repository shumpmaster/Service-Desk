// join-test: S-053/J1
// S-053 AC1: when the worker's file, tl-build.js, is asked for, by early.js or by the page. Without a browser. In front of app.js:
// s053-early.mjs, early.js alone. Behind it: s053-page.mjs, the whole page in a process for each opening. S-027's s027-early.test.mjs
// holds the pages without a list, the kept list and the plain "none". Each demand is tried on a wrong stand-in or a planted
// fault, and must find it. Check author, from specs/S-053.md (frozen 2026-12-30), written blind to the build.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { early, EARLIES } from './s053-early.mjs';

const LATEST = 10; // seconds after app.js started
const PAGE = fileURLToPath(new URL('./s053-page.mjs', import.meta.url)); const STEP = 0.5; // the page is looked at each half second
const open = (way) => new Promise((k, no) => { const c = spawn(process.execPath, [PAGE, way], { stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; let err = ''; c.stdout.on('data', (x) => { out += x; }); c.stderr.on('data', (x) => { err += x; }); c.on('close', () => { const l = out.trim().split('\n').at(-1); try { k(JSON.parse(l)); } catch { no(new Error(`the setting: the page of "${way}" gave nothing: ${err.slice(-800)}`)); } }); });
// What is wrong with one opening. The latest moment: the request's end, the first rows, or 10 seconds, whichever comes first.
function judge({ asks, first, failed }, { again = false } = {}) {
  const e = []; const early_ = asks.filter((x) => x.before); if (early_.length) e.push('asked for before app.js runs, with a list on its way');
  const ends = [['the request for the list ended', failed], ['the first rows were drawn', first], ['app.js had run for 10 seconds', LATEST]].filter(([, t]) => t !== null).sort((a, b) => a[1] - b[1]); const [why, by] = ends[0]; const at = asks.find((x) => !x.before);
  if (!at) e.push(`never asked for, though ${why} at ${by} s`); else if (at.t > by + STEP) e.push(`asked for at ${at.t} s, and ${why} at ${by} s`);
  // A line put into the page and the worker that then starts from it are one asking; two workers, or two lines, are two, and so is
  // a line after the worker's start. The page is looked at each half second, so within one look the order can't be told.
  for (const k of ['line', 'worker']) { const n = asks.filter((x) => (x.by === 'worker') === (k === 'worker')).length; if (n > 1 && !again) e.push(`asked for ${n} times, by a ${k}`); } const started = asks.find((x) => x.by === 'worker'); const late = started && asks.find((x) => x.by !== 'worker' && x.t > started.t); if (late && !again) e.push(`its worker started at ${started.t} s, and a line asks for it again at ${late.t} s`); return e;
}
const planted = (o, faults) => { for (const [what, x] of Object.entries(faults)) assert.ok(judge(x).length, `the check itself: the planted fault "${what}" isn't found`); assert.deepEqual(judge({ ...o, asks: [{ t: Math.min(o.first ?? 99, o.failed ?? 99, LATEST), before: false, by: 'worker' }] }), [], 'the check itself'); };
const at = (t, before = false) => [{ t, before, by: 'worker' }]; const line = (t) => ({ t, before: false, by: 'page' });

describe('S-053 AC1, the worker\'s file', { concurrency: 1 }, () => {
  test('before app.js runs: the request for the list fails, breaks off, or is told there is none: it is asked for at once, once', { timeout: 120000 }, async () => {
    assert.deepEqual(await early(EARLIES.right), [], 'the check itself: a right early.js'); for (const [what, text] of Object.entries(EARLIES)) if (what !== 'right') assert.ok((await early(text)).length, `the check itself: the wrong early.js "${what}" isn't found`);
    assert.deepEqual(await early(fs.readFileSync(new URL('../../../src/public/early.js', import.meta.url), 'utf8')), []);
  });
  for (const [way, what] of Object.entries({ fails: 'the request for the list fails', breaks: 'the answer breaks off', none: 'the server says that there is none' })) test(`app.js runs, and then ${what}: it is asked for at once`, { timeout: 300000 }, async (t) => {
    const o = await open(way); t.diagnostic(JSON.stringify(o)); assert.ok(o.lists, 'the setting: no list was asked for'); assert.ok(o.failed >= 3 && o.failed < 4, `the setting: the request ended at ${o.failed} s`);
    planted(o, { 'waits for the first rows or the 10 seconds': { ...o, first: null, asks: at(LATEST) }, never: { ...o, asks: [] }, 'before app.js': { ...o, asks: at(0, true) }, twice: { ...o, asks: [...at(o.failed), ...at(o.failed)] } }); assert.deepEqual(judge(o), []);
  });
  test('the latest moment: the list comes after 4 seconds, and it is asked for as the first rows are drawn', { timeout: 300000 }, async (t) => {
    const o = await open('rows'); t.diagnostic(JSON.stringify(o)); assert.ok(o.first >= 4 && o.first < LATEST - 1, `the setting: the first rows at ${o.first} s`); assert.ok(o.news !== null && o.given >= o.first + 2, `the setting: the new records were to come well after the first rows: asked for at ${o.news} s, given at ${o.given} s`); planted(o, { 'a second later': { ...o, asks: at(o.first + 1) }, 'at 10 seconds': { ...o, asks: at(LATEST) }, never: { ...o, asks: [] }, 'a line once more at 10 seconds': { ...o, asks: [...at(o.first), line(LATEST)] } }); assert.deepEqual(judge({ ...o, asks: [line(o.first), ...at(o.first)] }), [], 'the check itself: a line, and the worker from it'); assert.deepEqual(judge(o), []);
  });
  test('the list neither comes nor fails: it is asked for 10 seconds after app.js started, at the latest', { timeout: 300000 }, async (t) => {
    const o = await open('silent'); t.diagnostic(JSON.stringify(o)); assert.ok(o.failed === null && (o.first === null || o.first > LATEST + 1), `the setting: rows at ${o.first} s, the request's end at ${o.failed}`); planted(o, { 'with today\'s reading, after 30 seconds': { ...o, asks: at(30) }, never: { ...o, asks: [] }, 'early all the same': { ...o, asks: at(0, true) } }); assert.deepEqual(judge(o), []);
  });
  test('J1: the worker\'s file doesn\'t come when the page asks for it: the page builds the list itself, all of it, and right', { timeout: 300000 }, async (t) => {
    const o = await open('lost'); t.diagnostic(JSON.stringify({ ...o, strays: o.strays.length })); assert.ok(o.asks.some((x) => x.by === 'worker'), 'the setting: the page started no worker, so none failed'); const errs = (x) => [...judge(x, { again: true }), ...(x.grey ? ['the grey never went'] : []), ...(x.rows ? [] : ['no list is drawn']), ...x.strays];
    for (const [what, f] of Object.entries({ 'waits for the worker for ever': { grey: true }, 'no list': { rows: 0 }, 'a step missing': { strays: ['missing: one'] } })) assert.ok(errs({ ...o, grey: false, rows: 9, strays: [], ...f }).length, `the check itself: the planted fault "${what}" isn't found`); assert.deepEqual(errs(o), []);
  });
});
