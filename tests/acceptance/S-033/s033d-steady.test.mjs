// S-033 AC1: on a steady 0.4 Mbit/s Service-Desk's records land and the grey goes, within 4 minutes of the tap (the plan
// says 3½; L-0184 holds the whole wait to 4, for its files as they stand at the freeze). Its own real records and merged
// pull requests, made into a set by the desk's own maker, on a line of that speed shared by all that comes down, on a
// clock 4 times the wall's. Check author, from specs/S-033.md (frozen 2026-12-24), before any work
// exists. Red today because the records are thrown away after 90 seconds, each time. It needs S018_CLONES (README.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pageChange, seen, secs, SD, ML, PO, PF, P, sleep, makeSet, git, stopRecord, STOP_FILE } from './s033d-world.mjs';
import { startLine } from './s033d-line.mjs';
import { startDesk } from '../S-027/s027-desk.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { append, scratch, smallProject, portfolio } from '../S-027/s027-projects.mjs';
import { ofMain, put, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { phone } from '../S-027/s027-phone.mjs';

const NEWEST = /Newest steps checked, back to|Older steps are still being checked/; // S-037 AC4: not all of the grey is gone while these stand
const MBIT = 0.4; const LIMIT = 240 /* seconds from the tap: L-0184, in the place of the plan's 3½ minutes */; const SPEED = 4;
const RECORDS = 7_014_000; // the records' size at S-033's freeze ("Sizes and packing time")
const PIN = '3b53cb35d6c64d4b09192277fcb0890e1208a8f4'; // Service-Desk's main, 22 December 2026
const clones = process.env.S018_CLONES;
test('AC1: on a steady 0.4 Mbit/s', async (t) => {
  assert.ok(clones, 'set S018_CLONES to the folder that holds Service-Desk\'s clone: without it this goes unseen (README.md)');
  const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'st-')), SD); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', path.join(clones, SD), dir]); git(dir, ['checkout', '-q', '--detach', PIN]); for (const r of ['heads', 'remotes/origin']) git(dir, ['update-ref', `refs/${r}/main`, PIN]);
  if (!git(dir, ['ls-tree', PIN, STOP_FILE]).trim()) append(dir, [{ at: Date.parse('2026-12-23T04:00:00Z'), message: 'File the stop record', files: { [STOP_FILE]: stopRecord() } }]);
  const samples = { [SD]: { name: SD, dir, shas: [] }, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }; const pulls = ofMain(dir);
  const start = Date.parse('2026-12-23T06:00:00Z'); const bare = makeGitHub(samples, { now: () => start }); put(bare, SD, pulls); const set = await makeSet(samples[SD], { pulls: process.env.S027_DESK ? [] : forMaker(bare, SD, dir, git(dir, ['rev-parse', 'main']).trim()), at: '2026-12-23T05:00:00Z' });
  const real0 = Date.now(); const now = () => start + (Date.now() - real0) * SPEED; const gh = paged(makeGitHub(samples, { now })); put(gh, SD, pulls); gh.putSet(SD, set, { at: start - 6e5 });
  const standin = process.env.S027_DESK ? (await import('../S-027/s027-standin.mjs')).standin(process.env.S027_DESK) : null; const desk = await startDesk({ fetch: gh.fetch, now, standin });
  // The clone is two days older than the freeze, so its records are a little smaller: they come that much slower. (The
  // proof's stand-in packs them its own, looser way: its file is given the freeze's time too.)
  const line = await startLine(desk.url, { now, speed: SPEED, change: pageChange, mbit: MBIT, readsMbit: (bytes) => MBIT * (standin ? bytes / RECORDS : Math.min(1, (bytes + (set.new || '').length) / RECORDS)) }); const p = await phone({ url: line.url, start: now(), speed: SPEED }); t.after(async () => { await p.close().catch(() => {}); await line.close(); await desk.close(); });
  const w = { now, line }; const t0 = now(); const at = (x) => secs(t0, x).toFixed(0); const s = await p.open(P(SD)); let gone = null;
  await t.test('Service-Desk\'s records land, on the request they began with, and the grey goes', async (u) => {
    const a = await seen(w, 'the records asked for', () => line.of('reads')[0], 140); const fresh = line.of('new'); await seen(w, 'the records whole or given up', () => a.done || a.ended, 330);
    const mb = (f) => (line.sent.filter((x) => f(x.path) && x.at < (a.done || a.ended)).reduce((n, x) => n + x.bytes, 0) / 1e6).toFixed(2);
    u.diagnostic(`the records, ${(a.size / 1e6).toFixed(1)} MB: asked for at ${at(a.at)} s, ${a.done ? `whole at ${at(a.done)}` : `given up at ${at(a.ended)}`}; down the line till then ${mb((x) => !x.startsWith('/api/'))} MB of page files, ${mb((x) => x === '/api/ready')} MB ready-made, ${mb((x) => /poll|blobs/.test(x))} MB of the desk's other answers`);
    assert.ok(a.done, `the records were thrown away ${secs(a.at, a.ended).toFixed(0)} s after they were asked for, still arriving`); assert.ok(secs(Math.min(a.at, ...fresh.map((x) => x.at)), a.done) > 130, 'the setting: the line was quicker than 0.4 Mbit/s');
    for (const end = now() + 60e3; gone === null && now() < end; await sleep(60)) { const o = await s.look(); if (o.ids.length && o.grey === false && !NEWEST.test(o.text)) gone = now(); }
    assert.notEqual(gone, null, 'the records landed and the grey never went'); assert.equal(line.of('reads').length, 1); assert.equal(line.of('new').length, set.new ? 1 : 0, 'one request for the new records, where there are any'); assert.deepEqual(p.errors, []);
  });
  await t.test('the whole wait, from the tap to the grey going, is within 4 minutes (L-0184)', (u) => { assert.notEqual(gone, null, 'the grey never went'); u.diagnostic(`the grey went at ${at(gone)} s`); assert.ok(secs(t0, gone) <= LIMIT, `the grey went after ${at(gone)} s, not within ${LIMIT} (L-0184)`); });
});
