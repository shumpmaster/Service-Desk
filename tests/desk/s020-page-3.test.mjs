// A project's page, round 3 (S-020 M7, piece 10; docs/briefs/P-005-S-020-builder-page-3.md). The Builder's own tests.
// Every record here is MADE UP.
//  - B3 / Design B1: the plans, the spec headers and the record files are read for the page, plans and specs first, in
//    the call's room and the cycle's cap of 6 blob calls; until each is read, the pill, its menu and the list say
//    "Checking"; "No phases yet" only where the read shows no plan;
//  - Design B2: a branch is open only when its head is neither on the main line read nor a parent of a commit on it; a
//    head the read cannot place is an unread part, never a row; an open branch's row has its head's time;
//  - Design B3: each tap on "Earlier" shows more rows, from the first; the fold the page opens itself sets no reach;
//  - Design B4, B5: being read, only icons fade; words on the fill take text-2-on-field; the reading rule wins over the
//    rows' own colour; every word 4.5:1 or better in both themes;
//  - Design B6: the phase pill names the phase holding the newest event;
//  - 7 to 11: wantEarlier within the cap; strictly older; J15's failed and over-the-limit reads; an earlier deployment's
//    full statuses page; no "Earlier" while the main line is unread; the sessions sheet says Checking once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, sessionsNode, NR } from '../../src/lib/tl-page.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { reachedMainOf, deployDue } from '../../src/lib/tl-waiting.js';
import { createDesk, pageFileClass } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { parseCss, parseSelector, specificity } from './css-cascade.mjs';
import { installDom } from './fake-dom.mjs';
import { CONFIG, fakeClock } from './helpers.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  recorded_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Design\n- Build it (M2) · done when it is · phase: Build\n- Ship it (M3) · done when it is · phase: Build\n\n## 4. Next\n' };
const levelsOf = (events, files = PLAN) => { const levels = []; numberEvents(events, () => files, () => [], levels); return levels; };
const base = (events, over = {}) => ({ now: NOW, project: REPO, events, levels: events ? levelsOf(events, over.files || PLAN) : [], files: PLAN, sessions: [],
  runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
// the top row (TopPills), inside the floating band since piece 11 (MapFold: "still floating, with the top row")
const pillsOf = (node) => {
  const walk = (x) => (!x || typeof x !== 'object' ? null : x.attrs && x.attrs['data-k'] === 'tl-pills' ? x : (x.children || []).map(walk).find(Boolean) || null);
  return walk(node);
};

// ---------- B3, Design B1, B6: the plan and record files; the pill ----------
test('B3: with the plans or spec headers unread, the pill, its menu and the list say Checking; never "No phases" or "None…"', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const m = pageModel(base(events, { unreadParts: { plan: true, records: false, branches: false } }));
  assert.equal(m.state, 'checking');
  const t = textOf(pageNode(m));
  for (const w of ['No phases', 'None on record yet']) assert.ok(!t.includes(w), w);
  const pill = pillsOf(pageNode(m)).children[1];
  assert.match(textOf(pill), /^Checking/, 'the phase pill says Checking');
  // S-025 AC6: "Checking <project>…" shows once on the screen, ProjectStates' line under the pills; the pill says Checking
  // and its menu says in its own words that the phases are being read, never "Checking" twice (piece 10, N5)
  assert.ok(textOf(pill).includes('Its phases show here once they are read.') && !textOf(pill).includes('Checking Desk…'), 'its menu says the phases are being read');
  assert.equal((textOf(pill).match(/Checking/g) || []).length, 1, textOf(pill));
  assert.equal((textOf(pageNode(m)).match(/Checking Desk…/g) || []).length, 1, 'the page says Checking <project>… once');
  assert.ok(textOf(pageNode(m)).includes('Checking Desk…'));
});

test('B3: with record files unread, the phases read so far are listed, and the pill, its menu and the list still say Checking', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const m = pageModel(base(events, { unreadParts: { plan: false, records: true, branches: false } }));
  const pill = pillsOf(pageNode(m)).children[1];
  assert.match(textOf(pill), /^Checking/);
  assert.ok(textOf(pill).includes('Build'), 'the menu lists the phase read');
  assert.ok(textOf(pill).includes('Any other phase shows here once the rest is read.') && !textOf(pill).includes('Checking Desk…'), 'and says the rest is being read (S-025 AC6: in its own words)');
  assert.equal((textOf(pill).match(/Checking/g) || []).length, 1, textOf(pill));
  // branches the read cannot place are an unread part too
  assert.ok(!pageModel(base(events, { unreadParts: { branches: true } })).parts.events);
});

test('B3: "No phases yet" only when the read shows there is no plan; a plan with no event in a phase names its first phase', () => {
  const none = pageModel(base([ev(1)], { files: {}, unreadParts: { plan: false, records: false, branches: false } }));
  assert.ok(textOf(pageNode(none)).includes('No phases yet'));
  assert.ok(textOf(pageNode(none)).includes('None on record yet. When the AI team files a plan for this project, its phases and gates show here.'));
  const planned = pageModel(base([ev(1)], { unreadParts: { plan: false, records: false, branches: false } }));
  assert.deepEqual(planned.phase, { current: 'Design', number: 2 });
  assert.ok(!textOf(pageNode(planned)).includes('No phases'));
});

test('Design B6: the phase pill names the phase holding the newest event (the fold opened at load), not the last phase drawn', () => {
  // the newest event is in Design (M1); an older one in Build (M2): the list draws Build after Design
  const events = [ev(1, { milestones: ['M2'] }), ev(5, { milestones: ['M1'] }), ev(9)];
  const m = pageModel(base(events));
  const drawn = m.tree.filter((r) => r.item === 'phase').map((r) => r.title);
  assert.deepEqual(drawn, ['Design', 'Build']);
  assert.deepEqual(m.phase, { current: 'Design', number: 2 }, 'the newest event placed in a phase is in Design');
  assert.match(textOf(pillsOf(pageNode(m)).children[1]), /^Design/);
  // events unread: Checking, not "No phases"
  const r = pageModel(base(null));
  assert.match(textOf(pillsOf(pageNode(r)).children[1]), /^Checking/);
});

// ---------- B3: the reads, in the desk ----------
test('B3: the page files are, in read order, the plans, the specs, then the cards, rulings and logs, then the verdict files', () => {
  assert.equal(pageFileClass('docs/projects/P-005.md'), 0);
  assert.equal(pageFileClass('docs/projects/_TEMPLATE.md'), null);
  assert.equal(pageFileClass('specs/S-020.md'), 1);
  assert.equal(pageFileClass('decisions/P-005/dor-1.md'), 2);
  assert.equal(pageFileClass('queue/P-005-dor-1.md'), 2);
  assert.equal(pageFileClass('dispatch-log/2026-12.jsonl'), 2);
  assert.equal(pageFileClass('reviews/41/reviewer.md'), 3);
  assert.equal(pageFileClass('research/Q-001.md'), 3);
  assert.equal(pageFileClass('src/lib/x.js'), null);
  assert.equal(pageFileClass('sessions/chief-of-staff/a.jsonl'), null, 'the session lines are the desk\'s own records');
});

const H = 'a'.repeat(40);
const C = (sha, date, parents = [], message = 'A commit\n\nAgent-Session: session_X') => ({ sha, parents: parents.map((s) => ({ sha: s })),
  commit: { message, author: { name: 'builder', date }, committer: { date } } });
const sha = (k) => k.toString(16).padStart(40, '0');

function pageDesk({ files, mainList, branches = [], activeFor = () => null }) {
  const clock = fakeClock(Date.parse(NOW));
  const SD = CONFIG.projects.find((p) => p.model === 'v3');
  const tree = Object.keys(files).map((path, i) => ({ path, type: 'blob', mode: '100644', sha: sha(1000 + i), size: files[path].length }));
  const text = new Map(tree.map((e) => [e.sha, files[e.path]]));
  const bodies = [];
  const call = async (path, body) => {
    bodies.push({ path, body, at: clock.now() });
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: NOW,
        head: body.head ? null : { sha: H, treeSha: 'b'.repeat(40), committedAt: NOW }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree }),
        ...(body.active ? { active: activeFor(bodies.filter((b) => b.body.active).length) } : {}) } };
    }
    // S-025 J2: the page's part, one answer an item (each record file added by the list's oldest commit)
    const last = Math.max(1, Math.ceil(mainList.length / 100));
    const pageAnswer = (it) => (it.k === 'list' ? { ok: true, last, commits: mainList.slice((it.page - 1) * 100, it.page * 100) }
      : it.k === 'branches' ? { ok: true, next: null, list: branches }
        : it.k === 'tree' ? { ok: true, truncated: false, blobs: tree.map((e) => [e.path, e.sha]) }
          : it.k === 'history' ? { ok: true, last: 1, oldest: mainList[mainList.length - 1] }
            : it.k === 'blob' ? (text.has(it.sha) ? { ok: true, text: text.get(it.sha) } : { ok: false, status: 404 }) : { ok: false, status: 404 });
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', history: {}, compare: {},
      blobs: Object.fromEntries((body.blobs || []).map((s) => [s, text.has(s) ? text.get(s) : null])),
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  return { desk, clock, bodies, SD, tree };
}

test('B3, S-020:553, S-025: the plans and specs are read first, every page read within the call\'s 25 and 6 blob calls a cycle, then the page is drawn from them whole', async () => {
  const files = { 'docs/projects/P-001.md': PLAN['docs/projects/P-001.md'], 'specs/S-001.md': '# Spec S-001 — A thing\n\nwork-type: feature   design_id: P-001   milestones: M2\n' };
  for (let k = 0; k < 230; k += 1) files[`reviews/${k + 1}/reviewer.md`] = `# Review ${k + 1}\n\nVerdict: PASS\n`;
  const mainList = [C(H, '2026-12-10T17:00:00Z', [sha(1)], 'Build it\n\nAgent-Session: session_X\nSpec: S-001'), C(sha(1), '2026-12-09T00:00:00Z', [])];
  const { desk, clock, bodies, SD, tree } = pageDesk({ files, mainList });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  const { deskWorld } = await import('../../src/public/timeline.js');
  const world = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  world().shown(SD.repo);
  await clock.runUntil(Date.parse(NOW) + 5000);
  const shaOf = (p) => tree.find((e) => e.path === p).sha;
  const items = bodies.filter((b) => b.path === '/api/blobs' && Array.isArray(b.body.page)).flatMap((b) => b.body.page);
  const fileItems = items.filter((it) => it.k === 'history' || it.k === 'blob');
  const firstOf = (p) => fileItems.findIndex((it) => it.path === p || it.sha === shaOf(p));
  assert.ok(firstOf('docs/projects/P-001.md') === 0 && firstOf('specs/S-001.md') >= 0, 'the plan is read first');
  assert.ok(fileItems.slice(0, firstOf('specs/S-001.md')).every((it) => it.path === 'docs/projects/P-001.md' || it.sha === shaOf('docs/projects/P-001.md')), 'then the spec');
  let w = world();
  assert.deepEqual(w.pages[SD.repo].unread, { plan: true, records: true, branches: true }, 'S-025 AC6: every part unread until the read is whole');
  assert.equal(w.pages[SD.repo].events, null, 'and nothing drawn from it on a first open');
  // each call within 25; at most 6 blob calls between two polls
  for (const b of bodies.filter((x) => x.path === '/api/blobs')) {
    const cost = new Set(b.body.blobs || []).size + 2 * (b.body.history || []).length + (b.body.page ? b.body.page.length : 0);
    assert.ok(cost <= 25, `a call costs ${cost}`);
  }
  const perCycle = [];
  for (const b of bodies) { if (b.path === '/api/poll') perCycle.push(0); else perCycle[perCycle.length - 1] += 1; }
  assert.ok(perCycle.every((k) => k <= 6), JSON.stringify(perCycle));
  for (let k = 0; k < 6; k += 1) await clock.runUntil(clock.now() + 60_000);
  w = world();
  assert.deepEqual(w.pages[SD.repo].unread, { plan: false, records: false, branches: false }, 'every page file read in later cycles');
  assert.equal(Object.keys(desk.pageReads(SD.name).form().files).length, 232);
  const m = pageModel({ now: NOW, project: SD.repo, events: w.pages[SD.repo].events, levels: w.pages[SD.repo].levels, files: w.pages[SD.repo].files,
    sessions: w.pages[SD.repo].sessions, runsActive: [], read: { ok: NOW, failed: null }, waiting: [], unreadParts: w.pages[SD.repo].unread });
  assert.ok(m.tree.some((r) => r.item === 'phase' && r.title === 'Build'), 'the plan draws its phase');
  assert.deepEqual(m.phase, { current: 'Build', number: 3 });
  desk.stop();
});

test('7, S-020:553 as S-025 AC5 settles it: the whole commit list is read in the cycles\' cap of 6 blob calls, with no "Earlier" read', async () => {
  const mainList = Array.from({ length: 1500 }, (_, k) => C(k === 0 ? H : sha(k), new Date(Date.parse('2026-12-10T17:00:00Z') - k * 60_000).toISOString(), k === 1499 ? [] : [sha(k + 1)]));
  const { desk, clock, bodies, SD } = pageDesk({ files: { 'docs/projects/P-001.md': PLAN['docs/projects/P-001.md'] }, mainList });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  desk.wantPage(SD.name);
  await clock.runUntil(Date.parse(NOW) + 5000);
  const before = bodies.length;
  assert.equal(await desk.wantEarlier(SD.name), false, 'no "Earlier" read: the list is read whole');
  assert.equal(bodies.length, before);
  for (let k = 0; k < 4; k += 1) await clock.runUntil(clock.now() + 60_000);
  const pages = bodies.filter((b) => Array.isArray(b.body.page)).flatMap((b) => b.body.page).filter((it) => it.k === 'list').map((it) => it.page);
  assert.deepEqual([...new Set(pages)].sort((x, y) => x - y), Array.from({ length: 15 }, (_, k) => k + 1));
  assert.equal(pages.length, 15, 'no page read twice');
  const perCycle = [];
  for (const b of bodies) { if (b.path === '/api/poll') perCycle.push(0); else perCycle[perCycle.length - 1] += 1; }
  assert.ok(perCycle.every((k) => k <= 6), JSON.stringify(perCycle));
  assert.equal(desk.pageReads(SD.name).commits.size, 1500);
  desk.stop();
});

test('AC54, J15: home names the runs at work from the page\'s list only while the newest poll brought it; a held run is never at work', async () => {
  const of = (id, name, status) => ({ id, name, status, run_started_at: NOW });
  const list = (...r) => JSON.stringify({ workflow_runs: r });
  const { desk, clock, SD } = pageDesk({ files: {}, mainList: [C(H, NOW)], activeFor: () => ({ etags: {},
    runs: { queued: list(), in_progress: list(of(5, 'ci', 'in_progress')), waiting: list(of(6, 'desk-deploy', 'waiting')) } }) });
  const { deskWorld } = await import('../../src/public/timeline.js');
  const runs = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now()).home.projects[0].runs;
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  desk.wantPage(SD.name);
  await clock.runUntil(Date.parse(NOW) + 5000);
  assert.deepEqual(runs(), ['ci']);
  assert.equal(desk.pageReads(SD.name).active.length, 2, 'the page itself still has the held run');
  await desk.recheck(SD.name, null);
  assert.deepEqual(runs(), [], 'the re-read before an answer opens is a newer poll, without the list');
  await clock.runUntil(clock.now() + 60_000);
  assert.deepEqual(runs(), ['ci'], 'the next poll brings it again');
  desk.leavePage(SD.name);
  assert.deepEqual(runs(), ['ci'], 'no poll since');
  const was = desk.snapshot(SD.name).lastSuccessAt;
  while (desk.snapshot(SD.name).lastSuccessAt === was) await clock.runUntil(clock.now() + 1000);
  assert.deepEqual(runs(), [], 'the first poll after the page is left did not bring the list');
  desk.stop();
});

test('9, J15: a failed runs-at-work read makes the pipeline unknown; a read over the limit replaces the list, never keeping it', async () => {
  const ok = { runs: { queued: JSON.stringify({ workflow_runs: [{ id: 5, name: 'ci', status: 'queued', run_started_at: NOW }] }), in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} };
  const answers = [ok, null, { runs: { queued: false, in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} }];
  const { desk, clock, SD } = pageDesk({ files: {}, mainList: [C(H, NOW)], activeFor: (n) => answers[Math.min(n, answers.length) - 1] });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  desk.wantPage(SD.name);
  await clock.runUntil(Date.parse(NOW) + 5000);
  assert.equal(desk.pageReads(SD.name).active.length, 1);
  await clock.runUntil(clock.now() + 60_000);
  assert.equal(desk.pageReads(SD.name).active, null, 'answered null: unread, not the list before');
  assert.equal(desk.pageReads(SD.name).activeFailed, false);
  await clock.runUntil(clock.now() + 60_000);
  assert.equal(desk.pageReads(SD.name).activeFailed, true);
  const { deskWorld } = await import('../../src/public/timeline.js');
  const w = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  assert.equal(w.pages[SD.repo].runsFailed, true);
  const m = pageModel(base([ev(1)], { runsActive: null, runsFailed: true, sheet: { kind: 'sessions', id: 'x' } }));
  assert.equal(m.atWork.pipeline, 'unknown');
  assert.match(textOf(pageNode(m)), /The pipeline: unknown/);
  assert.ok(!/no AI session (here|at work)/i.test(textOf(pageNode(m))));
  desk.stop();
});

// ---------- Design B2: branches ----------
test('Design B2, S-025 AC2: a branch is open only when its head is not a commit main holds; the list and the branches are read whole first', async () => {
  const { createPageReader } = await import('../../src/lib/scheduler.js');
  const { pageForm } = await import('../../src/public/timeline.js');
  const merged = 'e'.repeat(40);
  const mainList = [C(H, '2026-12-10T17:00:00Z', [sha(1), merged]), C(merged, '2026-12-10T12:00:00Z', [sha(1)]), C(sha(1), '2026-12-09T00:00:00Z', [])];
  const b = (name, c) => ({ name, commit: c });
  const branches = [b('main', mainList[0]), b('build/builder/merged', mainList[1]),
    b('build/builder/open', C('f'.repeat(40), '2026-12-10T16:00:00Z', [H], 'Work on it\n\nAgent-Session: session_Y'))];
  const r = createPageReader({ classOf: pageFileClass, now: () => Date.parse(NOW) });
  r.head(H);
  const ctx = { cycle: 1, head: H, tree: new Map(), deskHistory: () => null, deskBlob: () => null };
  const first = r.plan(25, ctx);
  assert.deepEqual(first.map((it) => it.k), ['list', 'branches'], 'nothing of the records before the list and the branches are read');
  r.apply(first, [{ ok: true, last: 1, commits: mainList }, { ok: true, next: null, list: branches }], 1);
  r.plan(25, ctx); // the tree taken from the desk's read at the head: no record file, no ledger
  assert.ok(r.done() && r.drawable());
  const form = r.form(REPO);
  assert.deepEqual(form.branches.map((x) => x.name), ['build/builder/open']);
  const pf = pageForm(REPO, { drawable: true, form: () => form }, {});
  const e = readTimeline({ now: NOW, projects: [pf.form] }).events.find((x) => x.kind === 'branch' && x.id.endsWith('/branch/build/builder/open'));
  assert.equal(e.recorded_at, '2026-12-10T16:00:00Z', 'its head\'s time, from the same query');
  assert.equal(e.title, 'Work on it', 'and its head commit\'s title');
  assert.notEqual(e.recorded_at, NR);
  assert.equal(pageForm(REPO, { drawable: false, form: () => form }, {}), null, 'no form while the page holds no whole read');
});

// ---------- Design B3: Earlier moves on every tap ----------
test('Design B3: each tap on "Earlier" shows more rows than before, from the first; the fold the page opens sets no reach', async () => {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?b3=${Date.now()}`);
    // the newest fold (M2) holds 30 events; the project's own level holds 60 older ones; M1, closed, 30 more
    const events = [...Array.from({ length: 60 }, (_, k) => ev(k + 1)), ...Array.from({ length: 30 }, (_, k) => ev(100 + k, { milestones: ['M1'] })),
      ...Array.from({ length: 30 }, (_, k) => ev(200 + k, { milestones: ['M2'] }))];
    const world = { projects: [REPO], pages: { [REPO]: { events, levels: levelsOf(events), files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world).node);
    const drawn = () => dom.document.querySelectorAll('.tl-list [data-event]').length;
    // the browser fires toggle for the fold drawn open: not the owner's tap, so no redraw and no reach
    const auto = dom.document.querySelector('details[data-auto="yes"]');
    assert.ok(auto && auto.open, 'the newest event\'s fold is open, marked as the page\'s own');
    const s0 = dom.document.querySelector('section.tl');
    dom.document.dispatch('toggle', { target: auto });
    assert.ok(dom.document.querySelector('section.tl') === s0, 'no redraw');
    const counts = [drawn()];
    for (let k = 0; k < 6 && dom.document.querySelector('[data-earlier]'); k += 1) {
      dom.document.querySelector('[data-earlier]').click();
      counts.push(drawn());
    }
    for (let k = 1; k < counts.length; k += 1) assert.ok(counts[k] > counts[k - 1], `tap ${k} shows more rows: ${counts}`);
    assert.equal(counts[counts.length - 1], 90, 'back to the first record of what can be seen');
  } finally {
    dom.restore();
  }
  // the owner opens the older fold: its newest page is drawn; a tap after it still shows more
  const dom2 = installDom(addressOf(place('project', { project: REPO })));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?b3b=${Date.now()}`);
    const events = [...Array.from({ length: 60 }, (_, k) => ev(k + 1)), ...Array.from({ length: 30 }, (_, k) => ev(100 + k, { milestones: ['M1'] })),
      ...Array.from({ length: 30 }, (_, k) => ev(200 + k, { milestones: ['M2'] }))];
    const world = { projects: [REPO], pages: { [REPO]: { events, levels: levelsOf(events), files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const dom = dom2;
    const drawn = () => dom.document.querySelectorAll('.tl-list [data-event]').length;
    const tl2 = createTimeline(null, { fresh: true });
    dom.document.body.append(tl2.view(dom.location.hash, world).node);
    const m1 = [...dom.document.querySelectorAll('details[data-fold]')].find((d) => !d.open);
    m1.open = true;
    dom.document.dispatch('toggle', { target: m1 });
    const n1 = drawn();
    dom.document.querySelector('[data-earlier]').click();
    assert.ok(drawn() > n1, 'the first tap after a fold\'s reach shows more');
    // the owner closes the page's own fold: it stays closed
    const a2 = dom.document.querySelector('details[data-auto="yes"]');
    a2.open = false;
    dom.document.dispatch('toggle', { target: a2 });
    const key = a2.getAttribute('data-fold');
    const again = [...dom.document.querySelectorAll('details[data-fold]')].find((d) => d.getAttribute('data-fold') === key);
    assert.equal(again.open, false);
  } finally {
    dom.restore();
  }
});

// ---------- Design B4, B5: contrast while being read ----------
const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const lum = (hex) => {
  const v = hex.replace('#', '').slice(0, 6).match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const tokens = (dark) => {
  const part = dark ? CSS.slice(CSS.indexOf('@media (prefers-color-scheme: dark)')) : CSS;
  const out = {};
  for (const m of part.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)) if (!(m[1] in out)) out[m[1]] = m[2];
  return out;
};

test('Design B4, B5: being read, only icons fade; tags keep their words; words on the fill take text-2-on-field; the reading rule wins', () => {
  const rules = parseCss(CSS);
  const reading = rules.filter((r) => /\.reading/.test(r.sel));
  const faded = reading.filter((r) => r.decls.some((d) => d.prop === 'opacity'));
  for (const r of faded) assert.ok(!/tl-state|tl-mark|tl-flag|tl-ktag/.test(r.sel), `a tag fades: ${r.sel}`);
  assert.ok(faded.some((r) => /\.tl-ki\b/.test(r.sel)), 'icons fade');
  const spec = (s) => specificity(parseSelector(s));
  const gt = (a, b) => a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
  const titleRule = reading.find((r) => /\.tl-ev a\.t/.test(r.sel) && r.decls.some((d) => d.prop === 'color' && /text-2\)/.test(d.value)));
  assert.ok(titleRule, 'a reading rule greys the titles');
  assert.ok(gt(spec(titleRule.sel), spec('html.tl-page .tl .tl-ev a.t')), 'it wins over the row\'s own colour');
  const work = reading.find((r) => /\.tl-work \.t > b/.test(r.sel));
  assert.ok(work && work.decls.some((d) => d.prop === 'color' && /text-2-on-field/.test(d.value)), '"At work now" on the fill');
  assert.ok(gt(spec(work.sel), spec('html.tl-page .tl a.tl-work')));
  for (const dark of [false, true]) {
    const t = tokens(dark);
    assert.ok(ratio(t['--text-2-on-field'], t['--fill']) >= 4.5, `text-2-on-field on fill, ${dark ? 'dark' : 'light'}: ${ratio(t['--text-2-on-field'], t['--fill']).toFixed(2)}`);
    for (const g of ['--ground', '--surface']) assert.ok(ratio(t['--text-2'], t[g]) >= 4.5, `text-2 on ${g}, ${dark ? 'dark' : 'light'}: ${ratio(t['--text-2'], t[g]).toFixed(2)}`);
  }
});

// ---------- 8, 10, 11 ----------
test('8: a commit is taken at its own time only when strictly older than the whole main line read', () => {
  const old = 'e'.repeat(40);
  const p = { main: H, commits: [C(H, '2026-12-03T00:00:00Z', [sha(1)]), C(sha(1), '2026-12-01T00:00:00Z')] };
  assert.equal(reachedMainOf(p)(C(old, '2026-11-01T00:00:00Z')), '2026-11-01T00:00:00Z');
  assert.equal(reachedMainOf(p)(C(old, '2026-12-01T00:00:00Z')), null, 'as old as the oldest read: not strictly older, needed');
});

test('10: an earlier deployment whose statuses are one full page needs the rest, never read as the whole', () => {
  const RUN = { id: 111, run_attempt: 1, head_sha: 'abc', run_started_at: '2026-12-01T10:00:00Z' };
  const D1 = { id: 3, sha: 'abc', created_at: '2026-12-01T10:10:00Z' };
  const D2 = { id: 4, sha: 'abc', created_at: '2026-12-01T10:30:00Z' };
  const mine = [{ state: 'waiting', created_at: '2026-12-01T10:30:02Z', target_url: 'https://github.com/o/r/actions/runs/111/job/1' }];
  const st = { 3: Array.from({ length: 100 }, () => ({ state: 'success', created_at: '2026-12-01T10:11:00Z', target_url: 'https://github.com/o/r/actions/runs/7/job/1' })), 4: mine };
  assert.equal(deployDue(RUN, [D1, D2], st).due, '2026-12-01T10:30:02Z', 'read whole: the later one is the run\'s');
  assert.deepEqual(deployDue(RUN, [D1, D2], st, new Set(['3'])).needs, ["deployment 3's statuses past the first 100"]);
});

test('11: no "Show earlier events" while the main line is unread; the sessions sheet says Checking once', () => {
  const m = pageModel(base(null, { more: true, sheet: { kind: 'sessions', id: 'x' } }));
  assert.equal(m.more, false);
  assert.ok(!textOf(pageNode(m)).includes('Show earlier events'));
  const s = pageModel(base([ev(1)], { sessions: null, sheet: { kind: 'sessions', id: 'x' } }));
  assert.equal((textOf(sessionsNode(s)).match(/Checking Desk…/g) || []).length, 1);
});
