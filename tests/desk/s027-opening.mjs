// One opening after another of Service-Desk's page on a phone, over a small repository and a ready-made list of it
// (spec S-027): main has moved on from the list's commit. Shared by s027-pulls and s027-unfinished; no test of its own.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { READY_VERSION } from '../../src/lib/ready.js';
import { deskWorld, pageOf, BUILT_FORM } from '../../src/public/timeline.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { homeModel } from '../../src/lib/tl-home.js';
import { makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { FIXED_AT, fixedPulls, githubOver, makeRepo } from './ready-records.mjs';
import { CONFIG, ENV, SD, certsRoute, fakeClock, goodClaims, makeKey, request, signJwt } from './helpers.mjs';

// `?project=<name>`: the page is that project's, its repository the same small one, with Service-Desk beside it (`beside`)
const ML = { name: 'Model-Lab', repo: 'shumpmaster/Model-Lab', defaultBranch: 'main', model: 'v3' }; // not in the locked checks' settings
const named = new URL(import.meta.url).searchParams.get('project');
const PAGE = named ? [...CONFIG.projects, ML].find((p) => p.name === named) : SD;
const dir = mkdtempSync(join(tmpdir(), 'pulls-'));
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const STOP = { on: 'main', by: 'Owner', at: '2026-10-06T10:30:00Z', message: 'The stop record', files: { 'intake/desk-ready-list.json': '{"stopped":[],"withdrawn":[]}\n' } };
const LAST = { on: 'main', merge: 'build/bell', by: 'orchestrator', at: '2026-10-06T12:30:00Z', message: 'Merge pull request #2 from o/build/bell\n\nA quieter bell' };
const NOTE = { on: 'main', by: 'chief-of-staff', at: '2026-10-06T12:40:00Z', message: 'More research', files: { 'research/Q-002.md': '# Research question Q-002 — which bell\n\nasked: 2026-10-06\n', 'research/Q-003.md': '# Research question Q-003 — how loud\n\nasked: 2026-10-06\n' } };
// imported as './s027-opening.mjs?sessions', the repository also holds AI sessions, two of which main has moved on, and more
// review verdicts than the desk reads in its first minutes
export const S = { ended: 'session_1EndedEndedEndedEnded0', again: 'session_2AgainAgainAgainAgain0', open: 'session_3OpenOpenOpenOpenOp0', fresh: 'session_4FreshFreshFreshFresh0' };
const lines = (sid, ...of) => ({ [`sessions/chief-of-staff/${sid}.jsonl`]: of.map(([event, time, more]) => `${JSON.stringify({ event, session: sid, time: `2026-10-06T${time}:00Z`, ...(event === 'start' ? { doing: 'Asking' } : { usage: null }), ...more })}\n`).join('') });
const own = { name: 'The bell', project: ['P-001'] };
const many = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`reviews/${300 + i}/reviewer.md`, `# Review ${i}\n\nVerdict: PASS\nOutcome: Right.\n`]));
const WITH = new URL(import.meta.url).search === '?sessions';
const BEFORE = { on: 'main', by: 'chief-of-staff', at: '2026-10-06T12:20:00Z', message: 'Sessions', files: { ...many, ...lines(S.ended, ['start', '08:00', own], ['end', '08:30']), ...lines(S.again, ['start', '09:00', own], ['end', '09:30']), ...lines(S.open, ['start', '10:00', own]),
  ...Object.assign({}, ...Array.from({ length: 30 }, (_, i) => lines(`session_9Past${String(i).padStart(20, '0')}`, ['start', '07:00', own], ['end', '07:30']))) } };
if (WITH) Object.assign(NOTE.files, lines(S.again, ['start', '09:00', own], ['end', '09:30'], ['start', '12:35']), lines(S.open, ['start', '10:00', own], ['end', '12:36']), lines(S.fresh, ['start', '12:30'], ['end', '12:38']));
// `?waiting=<n>`: n open questions wait on the owner there, whose texts and dates are read before the comparison with main
const asks = Number(new URL(import.meta.url).searchParams.get('waiting')) || 0;
// `?newer=<n>`: n more research questions are newer than the ready-made list
const newer = Number(new URL(import.meta.url).searchParams.get('newer')) || 0;
for (let i = 0; i < newer; i += 1) NOTE.files[`research/Q-${100 + i}.md`] = `# Research question Q-${100 + i} — sample ${i}\n\nasked: 2026-10-06\n`;
const ASKS = { on: 'main', by: 'orchestrator', at: '2026-10-06T12:10:00Z', message: 'Ask', files: Object.fromEntries(Array.from({ length: asks }, (_, i) => [`questions/P-${500 + i}-a.md`, `# Question ${i}\n`])) };
// `?inner`: pull request 3, merged before the ready-made list was made, held a merge of its own from another branch
const INNER = new URL(import.meta.url).searchParams.has('inner') ? [
  { on: 'build/lamp', from: 'main', by: 'builder', at: '2026-10-06T10:02:00Z', message: 'A lamp', files: { 'src/lamp.js': '1;\n' } },
  { on: 'build/shade', from: 'build/lamp', by: 'builder', at: '2026-10-06T10:04:00Z', message: 'Its shade', files: { 'src/shade.js': '1;\n' } },
  { on: 'build/lamp', merge: 'build/shade', by: 'builder', at: '2026-10-06T10:06:00Z', message: "Merge branch 'build/shade' into build/lamp" },
  { on: 'main', merge: 'build/lamp', by: 'orchestrator', at: '2026-10-06T10:08:00Z', message: 'Merge pull request #3 from o/build/lamp\n\nA lamp' }] : [];
const git = makeRepo(dir, [...INNER, STOP, ...(asks ? [ASKS] : []), ...(WITH ? [BEFORE] : []), LAST, NOTE]);
export const sessionBlobs = () => new Map(Object.entries(S).map(([k, sid]) => [git(['rev-parse', `main:sessions/chief-of-staff/${sid}.jsonl`]).trim(), k]));
export const NEW = git(['rev-parse', 'main']).trim();
const MERGE = git(['rev-parse', 'main~1']).trim();
export const OLD = git(['rev-parse', 'main~2']).trim();
export const STOP_BLOB = git(['rev-parse', 'main:intake/desk-ready-list.json']).trim();
/** The files of main under `path`, by their fingerprints. */
export const filesOf = (path) => new Map(git(['ls-tree', '-r', 'main', path]).split('\n').filter(Boolean).map((l) => [l.split(/\s/)[2], l.split('\t')[1]]));
export const Q2_BLOB = git(['rev-parse', 'main:research/Q-002.md']).trim();
const main = (sha) => git(['update-ref', 'refs/remotes/origin/main', sha]);
main(OLD);
export const before = fixedPulls(PAGE, git);
export const INNER_MERGE = INNER.length ? git(['rev-parse', 'build/lamp']).trim() : null;
if (INNER.length) {
  const page = JSON.parse(before.pages[0]);
  const { nodes } = page.data.repository.pullRequests;
  const [, , , last] = INNER;
  const oid = git(['log', '--merges', '--first-parent', '-1', '--format=%H', OLD]).trim();
  nodes.unshift({ ...nodes.find((n) => n.number === 1), number: 3, title: 'A lamp', headRefName: 'build/lamp', createdAt: '2026-10-06T10:07:00Z', mergedAt: last.at, closedAt: last.at, files: { nodes: [{ path: 'src/lamp.js' }] }, mergeCommit: { oid, message: last.message, author: { name: 'orchestrator' } } });
  before.pages = [JSON.stringify(page)];
}
export const set = makeSet({ project: PAGE, dir, commit: OLD, pulls: before, at: FIXED_AT, run: '7' });
const files = await packSet(set);
const now_ = before.pages.length ? JSON.parse(before.pages[0]) : null;
if (now_) Object.assign(now_.data.repository.pullRequests.nodes.find((n) => n.number === 2), { state: 'MERGED', mergedAt: LAST.at, closedAt: LAST.at,
  mergeCommit: { oid: MERGE, message: LAST.message, author: { name: 'orchestrator' } } });
export const merged = { project: PAGE.repo, open: ['[]'], pages: now_ ? [JSON.stringify(now_)] : [] };

const json = (v) => new Response(JSON.stringify(v));
/** GitHub with main at `head`; `pulls` tells how its pull requests' query goes: 'answers', 'out' or 'refused' (`say.pulls`). */
export function github(head, given, say) {
  main(head);
  const g = githubOver(dir, PAGE, given);
  main(NEW);
  const tree = (sha) => git(['ls-tree', '-r', '-l', sha]).split('\n').filter(Boolean).map((l) => { const [m, path] = l.split('\t'); const [mode, type, s, size] = m.split(/\s+/); return { path, mode, type, sha: s, size: Number(size) || 0 }; });
  const waiting = [];
  const f = async (url, init = {}) => {
    const u = new URL(String(url));
    if (u.pathname.includes('/git/blobs/')) (say.blobs = say.blobs || []).push(u.pathname.split('/').pop());
    if (say.hold && u.search.includes(say.hold)) { say.held = true; await new Promise((r) => waiting.push(r)); }
    if (u.pathname === '/graphql' && !/refs\(refPrefix/.test(JSON.parse(init.body).query)) {
      say.asked = (say.asked || 0) + 1;
      if (say.pulls === 'refused') return new Response('{"message":"no"}', { status: 502 });
      if (say.pulls === 'out') await new Promise((r) => waiting.push(r));
    }
    const c = /\/compare\/([0-9a-f]{40})\.\.\.([0-9a-f]{40})$/.exec(u.pathname);
    if (c) {
      const all = await (await g(`https://api.github.com/repos/${PAGE.repo}/commits?sha=main&page=1`)).json();
      const mine = new Set(git(['rev-list', `${c[1]}..${c[2]}`]).split('\n'));
      const side = git(['log', '--format=%H %P', `${c[1]}..${c[2]}`]).split('\n').filter(Boolean).map((l) => l.split(' ')[0]);
      const held = new Map(all.map((x) => [x.sha, x]));
      const commits = side.filter((s) => mine.has(s)).reverse().map((s) => held.get(s));
      return json({ status: 'ahead', ahead_by: commits.length, behind_by: 0, total_commits: commits.length, commits,
        files: git(['diff', '--raw', '--no-abbrev', c[1], c[2]]).split('\n').filter(Boolean).map((l) => { const [m, path] = l.split('\t'); const x = m.split(' '); return { filename: path, status: x[4] === 'A' ? 'added' : 'modified', sha: x[3] }; }) });
    }
    const t = /\/git\/trees\/([0-9a-f]{40})$/.exec(u.pathname);
    if (t) return json({ sha: t[1], truncated: false, tree: tree(t[1]) });
    return g(url, init);
  };
  return { f, free: () => { say.pulls = 'answers'; waiting.splice(0).forEach((r) => r()); } };
}

const key = await makeKey('pulls');
const walk = (n) => (Array.isArray(n) ? n.map(walk).join('') : n == null || typeof n !== 'object' ? String(n ?? '') : walk(n.children || []));

/** One opening of the project's page on a phone (`phone` keeps what the last left; its `onDraw` is called each time the desk has the page drawn); `onPage`, at the page's own address: else the desk's first check may begin before the page is shown; 'home': the page is never opened. */
export async function opening(start, gh, phone, before_ = null, answer = null, net = { on: true }, onPage = false, beside = null) {
  _resetKeyCache();
  const jwt = await signJwt(key, goodClaims({ exp: Math.floor(start / 1000) + 864000, iat: Math.floor(start / 1000) - 60 }));
  const certs = certsRoute([key]);
  const clock = fakeClock(start);
  const other = beside ? beside(clock) : null; // Service-Desk's own calls, answered by live-desk.mjs
  const config = { ...CONFIG, projects: [...(other ? [SD] : []), PAGE] };
  let calls = 0;
  const asked = []; // each call of the desk's for reads: { at (seconds since the opening), body }
  const call = async (path, body) => {
    calls += 1;
    if (path === '/api/blobs') asked.push({ at: (clock.now() - start) / 1000, body });
    if (!net.on) return { ok: false, status: 0, reason: 'network' };
    if (other && body.project === SD.name) return other(path, body);
    const work = handle({ request: request(path, { jwt, body }), env: ENV }, path === '/api/poll' ? 'poll' : 'blobs', { config, now: () => clock.now(),
      fetch: async (u, i) => { const c = certs(String(u)); return c ? new Response(c.body) : gh.f(u, i); } })
      .then(async (res) => (res.status === 200 ? { ok: true, status: 200, json: await res.json() } : { ok: false, status: res.status, reason: 'cloudflare' }));
    try { return await work; } finally { calls += 1; }
  };
  const ready = async ({ part, signal }) => (!net.on ? { failed: true, lost: true } : null) || (answer && await answer(part, clock, signal)) || (part === 'list' && before_ && await before_) || ({ ok: true, bytes: files[part].bytes || files[part], named: { project: PAGE.repo, version: READY_VERSION, part, commit: OLD, run: '7', made_at: FIXED_AT, sha256: files[part].sha256 } });
  ready.begun = () => null;
  const desk = createDesk({ config, call, clock, store: phone.store, pageStore: phone.pages, pullsStore: phone.pulls, isVisible: () => true, isOnline: () => net.on, onChange: () => { if (phone.onDraw) phone.onDraw(); }, j11: true,
    ready, builtForm: BUILT_FORM, startedAt: start });
  /** The world drawn from the desk, or from one whose page reads stand as `reads(what they are)` says, with nothing built yet. */
  const world = (reads = null) => deskWorld(config.projects.map((project) => ({ project, model: desk.model(project.name), snap: desk.snapshot(project.name) })), reads ? { ...desk, pageReads: (n) => reads(desk.pageReads(n)) } : desk, clock.now());
  const settle = async () => { for (let still = 0, c = calls; still < 6; c = calls) { await new Promise((r) => setTimeout(r, 5)); world(); still = c === calls ? still + 1 : 0; } };
  desk.start();
  if (onPage === true) world().shown(PAGE.repo); // opened at the project's page, not on home first
  await clock.runUntil(start + 10);
  if (onPage !== 'home') world().shown(PAGE.repo);
  await settle();
  const look = async (seconds = 0) => {
    await clock.runUntil(clock.now() + seconds * 1000);
    await settle();
    const w = world();
    const pg = w.pages[PAGE.repo];
    const m = pageOf({ project: PAGE.repo }, w, homeModel(w.home), {});
    const text = walk(pageNode(m));
    return { grey: Boolean(pg.asOf) || !pg.events || Object.values(pg.unread).some(Boolean), rows: (pg.events || []).map((e) => e.kind), pull: (pg.events || []).some((e) => e.kind === 'pull request' && e.state_word === 'Merged' && /quieter bell/i.test(`${e.title}${JSON.stringify(e)}`)), text };
  };
  const model = (w = world()) => { return pageOf({ project: PAGE.repo }, w, homeModel(w.home), {}); };
  return { desk, look, world, asked, model, online: (on) => { net.on = on; desk.onlineChanged(); }, events: () => world().pages[PAGE.repo].events || [], stop: async () => { desk.keepPages(); await settle(); desk.stop(); } };
}
/** A phone's own storage, which a later opening finds as the last left it. */
const storage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };
export const phoneOf = () => { const s = storage(); return { store: createStore(s), pulls: createStore(s), pages: memoryPageStore() }; };
export const at = Date.parse('2026-10-06T13:00:00Z');
