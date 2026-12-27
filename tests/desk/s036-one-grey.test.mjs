// S-036 beside S-039: a push greys an open page's confirmed list once, though since S-036 the page also reads every pull
// request of the project, and the push merged one of them. The real scheduler, server and page code over GitHub as Git tells
// it, and a list builder that answers a little later, as the phone's own does. Every record here is made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readTimeline } from '../../src/lib/eventreader.js';
import { makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { deskRead, fixedPulls, makeRepo } from './ready-records.mjs';
import { POOM, SD } from './helpers.mjs';

let building = 0;
class Builder {
  constructor() { queueMicrotask(() => this.onmessage({ data: { ready: true } })); }
  postMessage(m) {
    building += 1;
    setTimeout(() => {
      const levels = []; const offMain = [];
      const r = readTimeline(m.input, { levels, offMain });
      building -= 1;
      this.onmessage({ data: { id: m.id, ok: true, events: r.events, sessions: r.sessions, levels, offMain } });
    }, 1);
  }
  terminate() {}
}

const t = (min) => new Date(Date.parse('2026-10-07T09:00:00Z') + min * 60_000).toISOString().replace('.000Z', 'Z');
const at = (min) => ({ GIT_AUTHOR_NAME: 'builder', GIT_AUTHOR_EMAIL: 'builder@agents.invalid', GIT_AUTHOR_DATE: t(min), GIT_COMMITTER_NAME: 'builder', GIT_COMMITTER_EMAIL: 'builder@agents.invalid', GIT_COMMITTER_DATE: t(min) });
// a v2.5 project, whose pull requests no page read before S-036, in the place of the one that keeps the stop record
const OLDER_MODEL = { ...POOM, name: SD.name, repo: SD.repo, defaultBranch: SD.defaultBranch };

for (const project of [SD, OLDER_MODEL]) for (const merged of [true, false]) test(`S-036 with S-039 AC1: ${project.model}, a push ${merged ? 'that merges a pull request' : 'of one commit'} greys the page's confirmed list once`, async (c) => {
  const dir = mkdtempSync(join(tmpdir(), 's036-grey-'));
  c.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = makeRepo(dir, [{ on: 'main', by: 'builder', at: t(-31), message: 'The stop record', files: { 'intake/desk-ready-list.json': '{"stopped":[],"withdrawn":[]}\n' } },
    { on: 'build/lamp', from: 'main', by: 'builder', at: t(-20), message: 'A lamp', files: { 'src/lamp.js': '1;\n' } }]);
  const given = fixedPulls(project, git);
  const nodes = JSON.parse(given.pages[0]).data.repository.pullRequests.nodes.map((n) => ({ ...n, updatedAt: n.closedAt || n.createdAt }));
  const lamp = { ...nodes[0], number: 3, title: 'A lamp', state: 'OPEN', headRefName: 'build/lamp', createdAt: t(-15), updatedAt: t(-15), mergedAt: null, closedAt: null, mergeCommit: null };
  const tell = (l) => given.pages.splice(0, Infinity, JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: false, endCursor: null }, nodes: l } } } }));
  tell([lamp, ...nodes]);
  const [open] = JSON.parse(given.open[0]);
  const openIs = (l) => given.open.splice(0, Infinity, JSON.stringify(l));
  openIs([{ ...open, number: 3, title: 'A lamp', created_at: t(-15), updated_at: t(-15), head: { ref: 'build/lamp', sha: git(['rev-parse', 'build/lamp']).trim() } }, open]);
  const commit = git(['rev-parse', 'main']).trim();
  const packed = await packSet(makeSet({ project, dir, commit, pulls: given, at: t(0), run: '7' }));
  // from here on the page has a builder; the job's own, which made the set, has none
  Object.assign(globalThis, { window: globalThis, document: { visibilityState: 'visible' }, Worker: Builder });
  c.after(() => { for (const k of ['window', 'document', 'Worker']) delete globalThis[k]; });
  const { deskWorld } = await import(`../../src/public/timeline.js?grey=${project.model}${merged}`);
  const greys = [];
  let on = false;
  const look = (world) => { const p = world().pages[project.repo]; greys.push(Boolean(p.asOf || p.unread.plan)); return p; };
  const built = async () => { do await new Promise((r) => { setTimeout(r, 5); }); while (building); };
  await deskRead(project, dir, given, Date.parse(t(120)), 90, { packed, commit, run: '7', at: t(0), deskWorld, drawn: (world) => { if (on) look(world); }, then: async (d) => {
    for (let k = 0; k < 6; k += 1) { d.world(); await built(); await d.pass(60_000); }
    look(d.world);
    await built();
    assert.deepEqual([look(d.world).unread.plan, d.desk.pageReads(d.name).sure], [false, true], 'the setting: confirmed');
    greys.length = 0;
    on = true;
    git(['checkout', '-q', 'main']);
    if (merged) git(['merge', '-q', '--no-ff', '-m', 'Merge pull request #3 from o/build/lamp', 'build/lamp'], at(126));
    else { writeFileSync(join(dir, 'later.txt'), 'later\n'); git(['add', '-A']); git(['commit', '-q', '-m', 'Work'], at(126)); }
    git(['update-ref', 'refs/remotes/origin/main', 'main']);
    const oid = git(['rev-parse', 'main']).trim();
    if (merged) { tell([{ ...lamp, state: 'MERGED', mergedAt: t(126), closedAt: t(126), updatedAt: t(126), mergeCommit: { oid, message: 'Merge pull request #3 from o/build/lamp', author: { name: 'builder' } } }, ...nodes]); openIs([open]); }
    d.pushed();
    // a drawing each second, as a phone's are at any time, and the builder's answer now after the next read, now before it
    for (let s = 0; s < 420; s += 1) { look(d.world); if (s % 3 === 0) await built(); await d.pass(1000); }
    await built();
    const p = look(d.world);
    on = false;
    assert.ok(p.events.some((e) => e.id.endsWith(oid)), 'the setting: the push is on the page');
    if (merged) assert.equal(d.desk.snapshot(d.name).pulls.all.find((x) => x.number === 3).state, 'MERGED', 'the setting: and its pull request read');
  } });
  const spells = greys.filter((g, i) => g && !greys[i - 1]).length;
  assert.deepEqual([spells, greys.at(-1)], [1, false], greys.map((g) => (g ? 'g' : '.')).join(''));
});
