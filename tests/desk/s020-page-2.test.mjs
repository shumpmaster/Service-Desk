// A project's page, round 2 (S-020 M7, piece 10; the rulings of docs/briefs/P-005-S-020-builder-page-2.md). The Builder's
// own tests. Every record here is MADE UP.
//  - B1: while a part is unread, the phase pill's menu, the sessions sheet's sections and At work now say "Checking";
//  - Design 1: taps redraw: opening a fold, "Earlier" and the scroll up, driven through src/public/timeline.js's DOM path;
//  - Design 2: Escape closes the sessions sheet; Design 3 to 7: Now as a hairline line, the page's own phase, Ahead's sentence;
//  - B2: the page's reads (the main line's pages, the branches, J15's runs at work) through the function and the desk,
//    filling `world.pages`; N4's `oldestMain`; N3's "needs" in reachedMainOf; N5's clamp and full pages; N6's AC12 fallback.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, pageNode, sessionsNode, drawnRows, NR } from '../../src/lib/tl-page.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { reachedMainOf, deployDue } from '../../src/lib/tl-waiting.js';
import { readBlobs, pollProject, urlsFor } from '../../src/lib/github.js';
import { handle } from '../../src/lib/api.js';
import { _resetKeyCache } from '../../src/lib/access.js';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { installDom } from './fake-dom.mjs';
import { makeKey, signJwt, goodClaims, certsRoute, request, fakeFetch, ENV, NOW as T0, CONFIG, fakeClock, response } from './helpers.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  recorded_at: new Date(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000).toISOString().replace('.000Z', 'Z'),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build\n- The second thing (M2) · done when it is · phase: Build\n\n## 4. Next\n' };
const levelsOf = (events) => { const levels = []; numberEvents(events, () => PLAN, () => [], levels); return levels; };
const base = (events, over = {}) => ({ now: NOW, project: REPO, events, levels: events ? levelsOf(events) : [], files: PLAN, sessions: [], runsActive: [],
  read: { ok: NOW, failed: null }, waiting: [], ...over });

// ---------- B1: Checking everywhere ----------
test('B1: while the events are unread the phase pill\'s menu says its phases are being read, never that a plan is missing', () => {
  const m = pageModel(base(null));
  const t = textOf(pageNode(m));
  assert.ok(t.includes('Checking Desk…'));
  assert.ok(t.includes('Its phases show here once they are read.'), 'the menu is being read');
  assert.ok(!t.includes('None on record yet'), 'the menu is being read');
  const read = textOf(pageNode(pageModel(base([], { files: {} }))));
  assert.ok(read.includes('No phases yet') && read.includes('None on record yet. When the AI team files a plan for this project, its phases and gates show here.'), 'once read with no plan, the pill and its menu say so in v56\'s words');
  // a plan with no work in a phase yet: the pill names the plan's first phase, and its menu says the same, never "no plan"
  const planned = textOf(pageNode(pageModel(base([]))));
  assert.ok(planned.includes('No work is on record in a phase yet; the plan begins with Build.') && !planned.includes('None on record yet'), planned);
});

test('B1: while the runs at work are unread, the sessions sheet\'s pipeline and At work now say "Checking", never "No run…"', () => {
  const m = pageModel(base([ev(1)], { runsActive: null, sheet: { kind: 'sessions', id: 'x' } }));
  const sheet = textOf(sessionsNode(m));
  assert.ok(sheet.includes('Checking Desk…'));
  assert.ok(!/No run is queued/.test(sheet));
  assert.equal(m.atWork.pipeline, 'checking');
  const t = textOf(pageNode(m));
  assert.ok(!/no AI session (here|at work)/i.test(t), 'At work now is being read');
});

test('B1: while the session lines are unread, every session section says "Checking", never "None at work", "No AI session" or "No session"', () => {
  const m = pageModel(base([ev(1)], { sessions: null, sheet: { kind: 'sessions', id: 'x' } }));
  const sheet = textOf(sessionsNode(m));
  for (const w of ['None at work here now', 'No AI session has worked here', 'No session here has ended']) assert.ok(!sheet.includes(w), w);
  // round 3 (Reviewer 11): the sheet says it once, in its line, not again for the list and the handovers
  assert.equal((sheet.match(/Checking Desk…/g) || []).length, 1, sheet);
  const t = textOf(pageNode(m));
  assert.ok(t.includes('At work now') && t.includes('Checking Desk…') && !/no AI session (here|at work)/i.test(t));
  // with a run at work, the run is named and only the sessions are being read
  const r = pageModel(base([ev(1)], { sessions: null, runsActive: [{ name: 'ci', status: 'queued', created_at: NOW }] }));
  assert.match(textOf(pageNode(r)), /The pipeline: 1 run on GitHub · sessions: Checking Desk…/);
});

// ---------- Design 5, 7 ----------
test('Design 5: Now is a hairline line, the blue dot and "Now · <time>", then the read line; no NowBlock', () => {
  const m = pageModel(base([ev(1)], { read: { ok: '2026-12-10T17:59:00Z', failed: null } }));
  const html = toHtml(pageNode(m));
  assert.match(html, /<div class="tl-now" data-row="now" data-k="tl-now"><i class="dot" aria-hidden="true"><\/i><b>Now · 11:59 am<\/b><span class="s">Nothing newer\. Read 1 min ago\.<\/span><\/div>/);
  // S-025 AC6: on a first open with a part unread the list draws no row, Now's included, and ends "Checking for anything newer…"
  const checking = toHtml(pageNode(pageModel(base(null))));
  assert.match(checking, /<p class="tl-checking tl-list-checking" data-row="checking" data-k="tl-list-checking"><i class="spin" aria-hidden="true"><\/i>Checking for anything newer…<\/p>/);
  assert.doesNotMatch(checking, /data-row="now"/);
});

test('Design 7: the phase pill takes the page\'s own phase (the list\'s), its ring holding the number; Ahead keeps its full sentence', () => {
  const events = [ev(1, { milestones: ['M1'] })];
  const m = pageModel(base(events, { phase: { current: 'Design' } }));
  assert.deepEqual(m.phase, { current: 'Build', number: 3 });
  const html = toHtml(pageNode(m));
  assert.match(html, /<i class="ring" aria-hidden="true"><span class="pn">3<\/span><\/i><span class="nm">Build<\/span>/);
  assert.ok(textOf(pageNode(m)).includes('What’s planned from here, in your order. No rough finish is estimated yet; when your Chief of Staff makes one, it is an expectation, never a deadline.'));
  // round 3 (Design B6): "No phases yet" only where the read shows no plan
  const none = pageModel(base([ev(1)], { files: {} }));
  assert.equal(none.phase, null);
  assert.ok(textOf(pageNode(none)).includes('No phases yet'));
  assert.match(toHtml(pageNode(none)), /<span class="nm">No phases<span class="yet"> yet<\/span><\/span>/);
});

// ---------- Design 1 and 2: the DOM path ----------
test('Design 1: taps redraw through the page\'s DOM path: opening a fold, "Earlier" and the scroll up each draw the place again', async () => {
  const dom = installDom(addressOf(place('project', { project: REPO })));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?dom=${Date.now()}`);
    const events = [...Array.from({ length: 70 }, (_, k) => ev(k + 1)), ev(71, { milestones: ['M1'] }), ev(72, { milestones: ['M2'] }), ev(73)];
    const levels = levelsOf(events);
    const world = { projects: [REPO], pages: { [REPO]: { events, levels, files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const errors = [];
    const ce = console.error;
    console.error = (...a) => errors.push(a);
    try {
      const tl = createTimeline(null, { fresh: true });
      const first = tl.view(dom.location.hash, world).node;
      dom.document.body.append(first);
      const shown = () => dom.document.querySelector('section.tl');
      // opening the folded milestone 3.1 draws its rows
      const fold = dom.document.querySelector('details[data-fold]');
      assert.ok(fold && !fold.open, 'a folded milestone is drawn');
      const evIn = events[70].id;
      assert.ok(dom.document.querySelector(`[data-event="${evIn}"]`) === null, 'folded: its event is not drawn');
      fold.open = true;
      dom.document.dispatch('toggle', { target: fold });
      assert.ok(shown() !== first, 'opening a fold drew the place again');
      assert.ok(dom.document.querySelector(`[data-event="${evIn}"]`), 'its event is drawn once opened');
      // "Earlier" draws the page before
      const before = dom.document.querySelectorAll('.tl-list [data-event]').length;
      const btn = dom.document.querySelector('[data-earlier]');
      assert.ok(btn, 'the earlier row is drawn');
      const s1 = shown();
      btn.click();
      assert.ok(shown() !== s1, 'tapping Earlier drew the place again');
      // the sweep: the focus goes back to Earlier drawn anew, never to the page's body
      assert.ok(dom.document.activeElement === dom.document.querySelector('[data-earlier]'), 'the focus is on Earlier again');
      assert.ok(dom.document.querySelectorAll('.tl-list [data-event]').length > before, 'more events are drawn');
      // the scroll up past the earliest event shown loads the page before it
      const s2 = shown();
      const n2 = dom.document.querySelectorAll('.tl-list [data-event]').length;
      assert.ok(dom.document.querySelector('[data-earlier]'), 'earlier events are still hidden');
      dom.window.scrollY = 4000;
      dom.window.dispatch('scroll');
      const b = dom.document.querySelector('[data-earlier]');
      dom.window.scrollY = Math.max(0, b.getBoundingClientRect().top + dom.window.scrollY - 10);
      dom.window.dispatch('scroll');
      assert.ok(shown() !== s2, 'the scroll up drew the place again');
      assert.ok(dom.document.querySelectorAll('.tl-list [data-event]').length > n2);
      assert.deepEqual(errors, [], 'no redraw failed');
    } finally {
      console.error = ce;
    }
  } finally {
    dom.restore();
  }
});

test('RoundButton: a tap on the round Now brings the list\'s Now line to the centre (FixedCentre)', async () => {
  const at = addressOf(place('project', { project: REPO }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?now=${Date.now()}`);
    const { centreY } = await import('../../src/lib/tl-map.js');
    const events = Array.from({ length: 30 }, (_, k) => ev(k + 1));
    const world = { projects: [REPO], pages: { [REPO]: { events, levels: levelsOf(events), files: PLAN, sessions: [], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    dom.document.body.append(createTimeline(null, { fresh: true }).view(at, world).node);
    const line = dom.document.querySelector('[data-row="now"]');
    const off = () => { const r = line.getBoundingClientRect(); return r.top + r.height / 2 - centreY(dom.window, dom.document); };
    assert.ok(off() > 100, 'the Now line is below the centre');
    dom.document.querySelector('.tl-round').click();
    assert.ok(Math.abs(off()) <= 1, `the Now line's middle is at the pointer, not ${off()} from it`);
  } finally {
    dom.restore();
  }
});

test('Design 2: Escape closes the sessions sheet, as its close mark does', async () => {
  const sheetAt = addressOf(place('project', { project: REPO, sheet: { kind: 'sessions', id: 'session_A' } }));
  const dom = installDom(sheetAt);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?esc=${Date.now()}`);
    const S = { session: 'session_A', role: 'Chief of Staff', started_at: '2026-12-10T15:00:00Z', ended_at: null, doing: 'x', name: NR, projects: [REPO], handover_needed: NR };
    const world = { projects: [REPO], hasSheet: () => true, pages: { [REPO]: { events: [ev(1)], levels: [], files: {}, sessions: [S], runsActive: [] } },
      home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(sheetAt, world).node);
    assert.ok(dom.document.querySelector('.tl-sheet'), 'the sheet is open');
    const other = dom.document.dispatch('keydown', { key: 'a' });
    assert.ok(other && dom.location.hash === sheetAt, 'another key does nothing');
    const went = dom.document.dispatch('keydown', { key: 'Escape' });
    assert.equal(went, false, 'Escape is taken');
    assert.equal(`#${dom.location.hash.replace(/^#/, '')}`, addressOf(place('project', { project: REPO })));
  } finally {
    dom.restore();
  }
});

// ---------- N3, N5, N6 ----------
const C = (sha, date, parents = []) => ({ sha, parents: parents.map((s) => ({ sha: s })), commit: { message: 'm', author: { name: 'a', date }, committer: { date } } });
test('N3: reachedMainOf reports what it needs where no main line is read, or no merge the read holds brings a commit within it; never its own time there', () => {
  const a = 'a'.repeat(40); const b = 'b'.repeat(40); const m = 'c'.repeat(40); const x = 'd'.repeat(40); const old = 'e'.repeat(40);
  const p = { main: m, commits: [C(m, '2026-12-03T00:00:00Z', [b, x]), C(b, '2026-12-02T00:00:00Z', [a]), C(a, '2026-12-01T00:00:00Z'), C(x, '2026-12-02T12:00:00Z', [a])] };
  const at = reachedMainOf(p);
  assert.equal(at(C(b, '2026-12-02T00:00:00Z')), '2026-12-02T00:00:00Z', 'on the main line: its own time');
  assert.equal(at(C(x, '2026-12-02T12:00:00Z')), '2026-12-03T00:00:00Z', 'a branch\'s commit: the merge that brought it');
  assert.equal(at(C(old, '2026-11-01T00:00:00Z')), '2026-11-01T00:00:00Z', 'older than the main line read: its own time, as the locked case S020-J4-sd-missing-card has it (reported)');
  assert.equal(reachedMainOf({ main: null, commits: [] })(C(x, '2026-12-02T12:00:00Z')), null, 'no main line read: needed');
  assert.equal(at(C('f'.repeat(40), '2026-12-02T18:00:00Z')), null, 'no merge the read holds brings it: needed');
});

test('N5: a deployments list or a statuses list read as one full page needs the rest, never dated from the first page alone', () => {
  const RUN = { id: 111, run_attempt: 1, head_sha: 'abc', run_started_at: '2026-12-01T10:00:00Z' };
  const D = { id: 4, sha: 'abc', created_at: '2026-12-01T10:30:00Z' };
  const st = { 4: [{ state: 'waiting', created_at: '2026-12-01T10:30:02Z', target_url: 'https://github.com/o/r/actions/runs/111/job/1' }] };
  assert.equal(deployDue(RUN, [D], st).due, '2026-12-01T10:30:02Z');
  assert.deepEqual(deployDue(RUN, [D], st, new Set(['abc'])).needs, ['the deployments of abc past the first 100']);
  assert.deepEqual(deployDue(RUN, [D], st, new Set(['4'])).needs, ["deployment 4's statuses past the first 100"]);
});

test('N6, AC12: a merged pull request with no Milestone line feeds the milestones of the spec its merge commit\'s Spec: trailer names', () => {
  const spec = '# Spec S-007 — A thing\n\nwork-type: feature   design_id: P-001   milestones: M2\n';
  const mc = 'm'.repeat(40);
  const r = readTimeline({ now: NOW, projects: [{ project: REPO, main: mc, files: { 'specs/S-007.md': spec },
    commits: [{ sha: mc, parents: [{ sha: 'a'.repeat(40) }, { sha: 'b'.repeat(40) }], commit: { message: 'Merge\n\nSpec: S-007', author: { name: 'o', date: NOW }, committer: { date: NOW } } }],
    pulls: [{ number: 9, title: 'T', body: 'No line here', merged_at: NOW, created_at: NOW, merge_commit_sha: mc, head: { ref: 'x' } },
      { number: 10, title: 'U', body: 'Milestone: M1', merged_at: NOW, created_at: NOW, merge_commit_sha: mc, head: { ref: 'y' } },
      { number: 11, title: 'V', body: 'open', merged_at: null, created_at: NOW, head: { ref: 'z' } }] }] });
  const pr = (n) => r.events.find((e) => e.kind === 'pull request' && e.source.endsWith(`/pull/${n}`));
  assert.deepEqual(pr(9).milestones, ['M2']);
  assert.deepEqual(pr(10).milestones, ['M1'], 'its own line comes first');
  assert.equal(pr(11).milestones, NR, 'an open one has no merge commit');
});

// ---------- B2: the reads, through the function ----------
const key = await makeKey('kid-1');
const SD = CONFIG.projects.find((p) => p.model === 'v3');
const jwt = await signJwt(key, goodClaims());
const fn = (kind, body, f) => handle({ request: request(`/api/${kind}`, { jwt, body }), env: ENV }, kind, { fetch: f, now: () => T0 });
const H = 'a'.repeat(40);
const commitsPage = (from, k) => Array.from({ length: k }, (_, i) => ({ sha: (from + i).toString(16).padStart(40, '0'), url: 'x', node_id: 'n', html_url: 'h',
  parents: [{ sha: (from + i + 1).toString(16).padStart(40, '0'), url: 'p' }], author: { login: 'l' }, committer: { login: 'l' },
  commit: { message: `c ${from + i}`, author: { name: 'builder', email: 'e', date: '2026-12-01T00:00:00Z' }, committer: { name: 'n', email: 'e', date: '2026-12-01T00:00:00Z' }, tree: { sha: 't' } } }));

test('B2, S-025 J2: the blob call\'s page part reads the commit list\'s pages at a head, cut to the reader\'s fields, and the branches by the fixed query, each 1 of the 25', async () => {
  _resetKeyCache();
  const u = urlsFor(SD);
  let posted = null;
  const f = fakeFetch([certsRoute([key]),
    (url) => (url === u.mainCommits(H) ? { body: JSON.stringify(commitsPage(1, 100)), headers: { Link: `<${u.mainCommits(H)}&page=2>; rel="next", <${u.mainCommits(H)}&page=2>; rel="last"` } } : undefined),
    (url) => (url === `${u.mainCommits(H)}&page=2` ? { body: JSON.stringify(commitsPage(101, 3)) } : undefined),
    (url, init) => {
      if (url !== 'https://api.github.com/graphql') return undefined;
      posted = JSON.parse(init.body);
      return { body: JSON.stringify({ data: { repository: { refs: { pageInfo: { hasNextPage: true, endCursor: 'Y3Vy' },
        nodes: [{ name: 'build/builder/x', target: { oid: 'b'.repeat(40), message: 'Work\n\nAgent-Session: s1', committedDate: '2026-12-02T00:00:00Z', author: { name: 'builder', date: '2026-12-02T00:00:00Z' }, parents: { nodes: [{ oid: H }] } } }] } } } }) };
    },
  ]);
  const page = [{ k: 'list', sha: H, page: 1 }, { k: 'list', sha: H, page: 2 }, { k: 'branches', after: null }];
  const res = await fn('blobs', { project: SD.name, blobs: [], history: [], page }, f);
  assert.equal(res.status, 200);
  const j = await res.json();
  assert.equal(j.cost.github, 3);
  assert.equal(j.page[0].ok, true);
  assert.equal(j.page[0].last, 2, 'the list\'s last page, from its Link');
  assert.equal(j.page[0].commits.length, 100);
  assert.deepEqual(Object.keys(j.page[0].commits[0]).sort(), ['commit', 'parents', 'sha']);
  assert.deepEqual(Object.keys(j.page[0].commits[0].commit).sort(), ['author', 'committer', 'message'], 'no tree or login is sent on');
  assert.equal(j.page[0].commits[0].commit.author.email, undefined, 'an address other than an agent\'s is never sent on');
  assert.equal(j.page[1].commits.length, 3);
  assert.equal(j.page[2].next, 'Y3Vy');
  assert.equal(j.page[2].list[0].commit.sha, 'b'.repeat(40));
  assert.equal(posted.variables.after, null);
  assert.ok(/refs\(refPrefix: "refs\/heads\/"/.test(posted.query));
  // the budget counts each item; a malformed item or a bad cursor is refused
  assert.equal((await fn('blobs', { project: SD.name, blobs: Array.from({ length: 24 }, (_, i) => i.toString(16).padStart(40, 'f')), history: [], page: page.slice(0, 2) }, f)).status, 400);
  assert.equal((await fn('blobs', { project: SD.name, blobs: [], history: [], page: [{ k: 'branches', after: 'a b' }] }, f)).status, 400);
  assert.equal((await fn('blobs', { project: SD.name, blobs: [], history: [], page: [{ k: 'list', sha: 'nope', page: 1 }] }, f)).status, 400);
  assert.equal((await fn('blobs', { project: SD.name, blobs: [], history: [], page: [{ k: 'history', path: '../x', sha: H, page: 1 }] }, f)).status, 400);
});

// join-test: S-020/J15
test('J15: the poll reads the runs at work, one conditional request a status, last; null when it would take the call past 30', async () => {
  const u = urlsFor(SD);
  const runs = { queued: [{ id: 1, name: 'ci', status: 'queued' }], in_progress: [], waiting: [{ id: 2, name: 'deploy', status: 'waiting' }] };
  const calls = [];
  const f = async (url, init = {}) => {
    calls.push(url);
    for (const st of ['queued', 'in_progress', 'waiting']) {
      if (url === u.activeRuns(st)) {
        if ((init.headers || {})['If-None-Match'] === `"${st}"`) return response({ status: 304, headers: { ETag: `"${st}"` } });
        return response({ body: JSON.stringify({ total_count: runs[st].length, workflow_runs: runs[st] }), headers: { ETag: `"${st}"` } });
      }
    }
    if (url === u.branch) return response({ body: JSON.stringify({ commit: { sha: H, commit: { tree: { sha: 'b'.repeat(40) }, committer: { date: NOW } } } }) });
    if (url.startsWith(u.pulls)) return response({ body: '[]' });
    if (url.includes('/actions/runs?head_sha=')) return response({ body: '{"total_count":0,"workflow_runs":[]}' });
    if (url.includes('/git/trees/')) return response({ body: '{"sha":"x","tree":[],"truncated":false}' });
    return response({ status: 404 });
  };
  const r = await pollProject({ project: SD, head: null, etags: {}, active: { etags: {} } }, { token: 't', fetch: f, now: () => T0 });
  assert.equal(r.state, 'ok');
  assert.equal(JSON.parse(r.active.runs.queued).workflow_runs[0].name, 'ci');
  assert.equal(r.active.etags.waiting, '"waiting"');
  const again = await pollProject({ project: SD, head: null, etags: {}, active: { etags: r.active.etags } }, { token: 't', fetch: f, now: () => T0 });
  assert.deepEqual(again.active.runs, { queued: null, in_progress: null, waiting: null }, 'a 304 answers null: the page keeps its last');
  assert.ok(again.githubRequests <= 30);
  // a malformed part is never refused: it reads nothing
  _resetKeyCache();
  const certs = certsRoute([key]);
  const withCerts = async (url, init) => (certs(String(url)) ? response(certs(String(url))) : f(url, init));
  const res = await fn('poll', { project: SD.name, head: null, etags: {}, active: { etags: { nope: 'x' } } }, withCerts);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).active, null);
});

// ---------- B2: the desk keeps them and the page draws from them ----------
test('B2, N4: a shown page\'s reads fill world.pages; a missing card\'s status file is on the main line once the read shows it there', async () => {
  const clock = fakeClock(Date.parse(NOW));
  const mainList = [C(H, '2026-12-10T17:00:00Z', ['c'.repeat(40)]), C('c'.repeat(40), '2026-12-09T00:00:00Z', [])]
    .map((c) => ({ ...c, commit: { ...c.commit, message: 'A commit\n\nAgent-Session: session_X' } }));
  const bodies = [];
  const call = async (path, body) => {
    bodies.push({ path, body });
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: NOW,
        head: body.head ? null : { sha: H, treeSha: 'b'.repeat(40), committedAt: '2026-12-10T17:00:00Z' }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree: [] }),
        ...(body.active ? { active: { runs: { queued: JSON.stringify({ workflow_runs: [{ id: 5, name: 'ci', status: 'queued', run_started_at: '2026-12-10T17:30:00Z' }] }), in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    // S-025 J2: the page's part, one answer an item
    const pageAnswer = (it) => (it.k === 'list' ? { ok: true, last: 1, commits: it.page === 1 ? mainList : [] }
      : it.k === 'branches' ? { ok: true, next: null, list: [{ name: 'build/builder/x', commit: C('d'.repeat(40), '2026-12-10T16:00:00Z', [H]) }] }
        : it.k === 'tree' ? { ok: true, truncated: false, blobs: [] } : { ok: false, status: 404 });
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', blobs: {}, history: {}, compare: {},
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  const config = { ...CONFIG, projects: [SD] };
  const desk = createDesk({ config, call, clock, store: createStore(null), isVisible: () => true, onChange: () => {}, j11: true });
  desk.start();
  await clock.runUntil(Date.parse(NOW) + 1000);
  assert.ok(!bodies.some((b) => b.body.page || b.body.active), 'nothing of the page is read before the page is shown');
  assert.equal(desk.pageReads(SD.name).done, false);
  const { deskWorld } = await import('../../src/public/timeline.js');
  const built = [{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }];
  let w = deskWorld(built, desk, Date.parse(NOW));
  assert.equal(w.pages[SD.repo].events, null, 'unread: Checking');
  w.shown(SD.repo);
  await clock.runUntil(Date.parse(NOW) + 5000);
  assert.ok(bodies.some((b) => Array.isArray(b.body.page) && b.body.page.some((it) => it.k === 'list' && it.sha === H)), 'the commit list is read at the head');
  assert.ok(bodies.some((b) => b.body.active), 'the runs at work ride the poll');
  const pr = desk.pageReads(SD.name);
  assert.equal(pr.done, true, 'every part is read');
  assert.equal(pr.commits.size, 2);
  assert.equal(pr.more, false, 'the whole list is read: nothing earlier to load');
  assert.equal(pr.active.length, 1);
  w = deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, Date.parse(NOW));
  const pg = w.pages[SD.repo];
  assert.ok(Array.isArray(pg.events) && pg.events.some((e) => e.kind === 'commit' && e.source.endsWith(H)), 'the main line\'s commits are events');
  assert.ok(pg.events.some((e) => e.kind === 'branch' && e.id.endsWith('/branch/build/builder/x') && e.title === 'm'), 'the open branch is an event, titled by its head commit (S-025 AC2)');
  assert.deepEqual(pg.runsActive.map((r) => r.name), ['ci']);
  assert.deepEqual(pg.sessions, [], 'no session file in the tree: the session lines are read, none');
  desk.stop();
});

test('N5: the deployments reads are clamped to the room left in the call\'s 25', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../../src/lib/scheduler.js', import.meta.url), 'utf8');
  assert.match(src, /const dp = \{ deployments: dp0\.deployments\.slice\(0, Math\.max\(0, left\)\) \};/);
  assert.match(src, /dp\.deploymentStatuses = dp0\.deploymentStatuses\.slice\(0, Math\.max\(0, left\)\);/);
});
