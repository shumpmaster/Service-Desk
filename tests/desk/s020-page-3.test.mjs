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

// ---------- B3, Design B1, B6: the plan and record files; the pill ----------
test('B3: with the plans or spec headers unread, the pill, its menu and the list say Checking; never "No phases" or "None…"', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const m = pageModel(base(events, { unreadParts: { plan: true, records: false, branches: false } }));
  assert.equal(m.state, 'checking');
  const t = textOf(pageNode(m));
  for (const w of ['No phases', 'None is on record']) assert.ok(!t.includes(w), w);
  const pill = pageNode(m).children[0].children[1];
  assert.match(textOf(pill), /^Checking/, 'the phase pill says Checking');
  assert.ok(textOf(pill).includes('Checking Desk…'), 'its menu says Checking <project>…');
  assert.ok(textOf(pageNode(m)).includes('Checking Desk…'));
  assert.ok(JSON.stringify(pageNode(m)).includes('"data-k":"tl-list-checking"'), 'the list says it where its rows begin');
});

test('B3: with record files unread, the phases read so far are listed, and the pill, its menu and the list still say Checking', () => {
  const events = [ev(1, { milestones: ['M2'] })];
  const m = pageModel(base(events, { unreadParts: { plan: false, records: true, branches: false } }));
  const pill = pageNode(m).children[0].children[1];
  assert.match(textOf(pill), /^Checking/);
  assert.ok(textOf(pill).includes('Build'), 'the menu lists the phase read');
  assert.ok(textOf(pill).includes('Checking Desk…'), 'and says the rest is being read');
  assert.ok(JSON.stringify(pageNode(m)).includes('"data-k":"tl-list-checking"'));
  // branches the read cannot place are an unread part too
  assert.ok(!pageModel(base(events, { unreadParts: { branches: true } })).parts.events);
});

test('B3: "No phases yet" only when the read shows there is no plan; a plan with no event in a phase names its first phase', () => {
  const none = pageModel(base([ev(1)], { files: {}, unreadParts: { plan: false, records: false, branches: false } }));
  assert.ok(textOf(pageNode(none)).includes('No phases yet'));
  assert.ok(textOf(pageNode(none)).includes('None is on record yet'));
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
  assert.match(textOf(pageNode(m).children[0].children[1]), /^Design/);
  // events unread: Checking, not "No phases"
  const r = pageModel(base(null));
  assert.match(textOf(pageNode(r).children[0].children[1]), /^Checking/);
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
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', history: {}, compare: {},
      blobs: Object.fromEntries((body.blobs || []).map((s) => [s, text.has(s) ? text.get(s) : null])),
      ...(body.mainLine ? { mainLine: { sha: body.mainLine.sha, pages: Object.fromEntries(body.mainLine.pages.map((n) => [n, mainList.slice((n - 1) * 100, n * 100)])) } } : {}),
      ...(body.branches ? { branches: { '': { next: null, list: branches } } } : {}) } };
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  return { desk, clock, bodies, SD, tree };
}

test('B3, S-020:553: the plans and specs are read first, every page file within the call\'s 25 and 6 blob calls a cycle, then the page is drawn from them', async () => {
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
  const firstPage = bodies.find((b) => b.path === '/api/blobs' && (b.body.blobs || []).includes(shaOf('docs/projects/P-001.md')));
  assert.ok(firstPage && firstPage.body.blobs.includes(shaOf('specs/S-001.md')), 'the plan and the spec ride the first call that reads page files');
  let w = world();
  assert.ok(w.pages[SD.repo].unread.records, 'the record files are not all read in the first cycle');
  assert.ok(!w.pages[SD.repo].unread.plan, 'the plans and specs are');
  // each call within 25; at most 6 blob calls between two polls
  for (const b of bodies.filter((x) => x.path === '/api/blobs')) {
    const cost = new Set(b.body.blobs || []).size + 2 * (b.body.history || []).length + (b.body.mainLine ? b.body.mainLine.pages.length : 0) + (b.body.branches ? b.body.branches.length : 0);
    assert.ok(cost <= 25, `a call costs ${cost}`);
  }
  const perCycle = [];
  for (const b of bodies) { if (b.path === '/api/poll') perCycle.push(0); else perCycle[perCycle.length - 1] += 1; }
  assert.ok(perCycle.every((k) => k <= 6), JSON.stringify(perCycle));
  for (let k = 0; k < 4; k += 1) await clock.runUntil(clock.now() + 60_000);
  w = world();
  assert.deepEqual(w.pages[SD.repo].unread, { plan: false, records: false, branches: false }, 'every page file read in later cycles');
  assert.equal(Object.keys(w.pages[SD.repo].files).length, 232);
  const m = pageModel({ now: NOW, project: SD.repo, events: w.pages[SD.repo].events, levels: w.pages[SD.repo].levels, files: w.pages[SD.repo].files,
    sessions: w.pages[SD.repo].sessions, runsActive: [], read: { ok: NOW, failed: null }, waiting: [], unreadParts: w.pages[SD.repo].unread });
  assert.ok(m.tree.some((r) => r.item === 'phase' && r.title === 'Build'), 'the plan draws its phase');
  assert.deepEqual(m.phase, { current: 'Build', number: 3 });
  desk.stop();
});

test('7, S-020:553: the owner\'s "Earlier" reads within the cycle\'s cap of 6 blob calls; at the cap, the next cycle reads it', async () => {
  const mainList = Array.from({ length: 1500 }, (_, k) => C(k === 0 ? H : sha(k), new Date(Date.parse('2026-12-10T17:00:00Z') - k * 60_000).toISOString(), [sha(k + 1)]));
  const { desk, clock, bodies, SD } = pageDesk({ files: { 'docs/projects/P-001.md': PLAN['docs/projects/P-001.md'] }, mainList });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  desk.wantPage(SD.name);
  await clock.runUntil(Date.parse(NOW) + 5000);
  const since = () => { const i = bodies.map((b) => b.path).lastIndexOf('/api/poll'); return bodies.slice(i + 1).filter((b) => b.path === '/api/blobs').length; };
  let k = 0;
  while (since() < 6 && k < 10) { await desk.wantEarlier(SD.name); k += 1; }
  assert.equal(since(), 6, 'six blob calls in this cycle');
  const before = bodies.length;
  assert.equal(await desk.wantEarlier(SD.name), false, 'a seventh is not made');
  assert.equal(bodies.length, before);
  await clock.runUntil(clock.now() + 60_000);
  assert.ok(bodies.slice(before).some((b) => b.body.mainLine), 'the next cycle reads the page asked for');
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
  assert.ok(!/no AI session here/.test(textOf(pageNode(m))));
  desk.stop();
});

// ---------- Design B2: branches ----------
test('Design B2: a branch is open only when its head is off the main line read and no main-line commit\'s parent; an unplaced head is unread', async () => {
  const { openBranches, pageForm } = await import('../../src/public/timeline.js');
  const merged = 'e'.repeat(40);
  const mainList = [C(H, '2026-12-10T17:00:00Z', [sha(1), merged]), C(sha(1), '2026-12-09T00:00:00Z', [sha(2)])];
  const b = (name, c) => ({ name, commit: c });
  const pr = { head: H, mainLine: mainList, more: true, branches: { more: false, list: [
    b('main', mainList[0]),
    b('build/builder/merged', C(merged, '2026-12-10T12:00:00Z', [sha(1)])),
    b('build/builder/open', C('f'.repeat(40), '2026-12-10T16:00:00Z', [H], 'Work on it\n\nAgent-Session: session_Y')),
    b('build/builder/old', C('d'.repeat(40), '2026-11-01T00:00:00Z', [sha(9)])),
  ] } };
  const r = openBranches(pr);
  assert.deepEqual(r.branches.map((x) => x.name), ['build/builder/open']);
  assert.equal(r.unplaced, 1, 'older than the main line read, which reaches further back: not placed yet');
  const form = pageForm(REPO, pr, {});
  assert.equal(form.branchesUnread, true, 'an unplaced head is an unread part');
  assert.equal(pageForm(REPO, { ...pr, more: false }, {}).branchesUnread, false, 'the whole line read: it is placed (open)');
  const e = readTimeline({ now: NOW, projects: [form.form] }).events.find((x) => x.kind === 'branch' && x.title === 'build/builder/open');
  assert.equal(e.recorded_at, '2026-12-10T16:00:00Z', 'its head\'s time, from the same query');
  assert.notEqual(e.recorded_at, NR);
  assert.equal(pageForm(REPO, { ...pr, branches: null }, {}).branchesUnread, true, 'the branches unread');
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
    assert.equal(dom.document.querySelector('section.tl'), s0, 'no redraw');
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
  assert.ok(faded.some((r) => /\.ic\b/.test(r.sel)), 'icons fade');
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
