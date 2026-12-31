// S-020 (M7; AC55, J17, AC12; S-020:553): a pull request's own words on the live desk. What the desk keeps of a body is
// what the event reader takes from it, and the live path (the scheduler, deskWorld, pageOf, pageNode) gives each pull
// request the title, outcome and milestone the checks' adapter gives the same record. The pull requests are real ones, as
// the locked cases hold GitHub's answers, unless a test says made up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createDesk } from '../../src/lib/scheduler.js';
import { createStore, memoryPageStore } from '../../src/lib/store.js';
import { bodyWords, bodyOfWords, PULLS_KEY, OLD_PULLS_KEYS } from '../../src/lib/pulls.js';
import { T11_TAKEN } from '../../src/lib/events.js';
import { readGithubEvents } from './s038-raw.mjs';
import { homeModel } from '../../src/lib/tl-home.js';
import { pageNode } from '../../src/lib/tl-page.js';
import { toHtml, textOf } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { deskWorld, pageOf } from '../../src/public/timeline.js';
import { run } from './S-018/adapter.mjs';
import { answerOf } from './j12-fixture.mjs';
import { CONFIG, POOM, fakeClock } from './helpers.mjs';

const CASES = new URL('../acceptance/', import.meta.url);
const caseOf = (rel) => JSON.parse(readFileSync(new URL(rel, CASES), 'utf8'));
const SD = CONFIG.projects.find((p) => p.name === 'Service-Desk');
const T11 = caseOf('S-018/cases/d2/S018-D2-t11-forms.json').projects.find((p) => p.project === SD.repo);
const NOW = '2026-12-10T18:00:00Z';
const NR = 'not recorded';
const sha = (k) => k.toString(16).padStart(40, '0');

/** Every pull request with a body in the locked cases, once each. */
function realPulls() {
  const out = new Map();
  for (const d of readdirSync(CASES)) {
    const dir = new URL(`${d}/cases/`, CASES);
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir, { recursive: true })) {
      if (!String(f).endsWith('.json')) continue;
      const c = JSON.parse(readFileSync(new URL(String(f), dir), 'utf8'));
      for (const p of Array.isArray(c.projects) ? c.projects : []) for (const x of Array.isArray(p.pulls) ? p.pulls : []) if (x && x.body) out.set(`${p.project} ${x.number} ${x.body}`, { project: p.project, p, x });
    }
  }
  return [...out.values()];
}

/** A pull request in J12's GraphQL form, from GitHub's REST record of it. */
const nodeOf = (x) => ({ number: x.number, title: x.title, body: x.body, state: x.merged_at ? 'MERGED' : String(x.state).toUpperCase(), createdAt: x.created_at, mergedAt: x.merged_at || null,
  closedAt: x.closed_at || null, headRefName: x.head.ref, mergeCommit: x.merged_at ? { oid: x.merge_commit_sha, message: x.title, author: { name: 'shumpmaster' } } : null,
  changedFiles: 2, files: { nodes: [] }, commits: { nodes: [] } });

/** The real scheduler over a made-up GitHub: `pulls(after)` J12's nodes (`hasNext`: a page follows; null: the read is held back; 'fails'), `open()` GitHub's open list, `commits` main's, newest first. */
function live({ pulls, open = () => [], commits, local = new Map(), pageStore = memoryPageStore({}), start = NOW }) {
  const clock = fakeClock(Date.parse(start));
  const HEAD = commits[0].sha;
  const none = '{"workflow_runs":[]}';
  const asked = [];
  let hold = null;
  const call = async (path, body) => {
    const ok = (json) => ({ ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: new Date(clock.now()).toISOString(), ...json } });
    if (path === '/api/poll') {
      return ok({ head: body.head ? null : { sha: HEAD, treeSha: 'b'.repeat(40), committedAt: NOW }, etags: {}, pulls: [JSON.stringify(open())], pullUrls: ['u'], pullNext: [false],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree: [] }),
        ...(body.active ? { active: { runs: { queued: none, in_progress: none, waiting: none }, etags: {} } } : {}) });
    }
    let raw = null;
    if (body.pulls) {
      asked.push(body.pulls);
      const { after } = body.pulls;
      if (pulls(after) === null) await new Promise((r) => { hold = r; });
      const list = pulls(after);
      raw = list === 'fails' ? null : answerOf(list, { hasNext: list.hasNext === true });
    }
    const item = (it) => (it.k === 'list' ? { ok: true, last: 1, commits } : it.k === 'branches' ? { ok: true, next: null, list: [] }
      : it.k === 'tree' ? { ok: true, truncated: false, blobs: [] } : { ok: false, status: 404 });
    return ok({ history: {}, compare: {}, blobs: {}, ...(body.pulls ? { pulls: raw } : {}), ...(Array.isArray(body.page) ? { page: body.page.map(item) } : {}) });
  };
  const storage = { getItem: (k) => (local.has(k) ? local.get(k) : null), setItem: (k, v) => local.set(k, String(v)), removeItem: (k) => local.delete(k) };
  const store = createStore(storage);
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store, pullsStore: store, pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  const world = () => deskWorld([{ project: SD, model: desk.model(SD.name), snap: desk.snapshot(SD.name) }], desk, clock.now());
  const page = (event = null, w = world()) => pageOf(place('project', { project: SD.repo, ...(event ? { sheet: { kind: 'event', id: event } } : {}) }), w, homeModel(w.home), { open: 'all', closed: new Set(), pages: 9, reach: null });
  const minutes = (m) => clock.runUntil(clock.now() + m * 60_000);
  const events = (w = world()) => w.pages[SD.repo].events;
  return { desk, clock, world, page, minutes, events, asked, local, pageStore, start: async (m = 2) => { desk.start(); desk.wantPage(SD.name); await minutes(m); }, release: async () => { if (hold) hold(); hold = null; await minutes(2); },
    stop: () => { desk.keepPages(); desk.stop(); } };
}

const pullOf = (events, n) => (events || []).find((e) => e.kind === 'pull request' && e.id.endsWith(`/${n}`));

test('J17, AC55, AC12: the parts kept of a body give the event reader what the whole body gives, for every real pull request the locked cases hold and for awkward bodies', () => {
  const real = realPulls();
  assert.ok(real.length >= 8 && real.filter(({ x }) => /^## Purpose/m.test(x.body)).length >= 6, 'real bodies, some in the new form');
  const made = ['', 'Nothing of the form', '## Purpose', '## Purpose\r\n\r\nWindows line ends.\r\n\r\n## What this means for you\r\n\r\nIt opens faster.\r\nAnd more.\r\n\r\nMilestone: M7, M8\r\n',
    '## What this means for you\nMilestone: M1\nIt opens faster.\n\nMilestone: M2\n\n## Purpose\nOne.', '## What this means for you\n\n \nA line.\n\n## Purpose\n\n## Next\n', 'Milestone: \n\n## Purpose\n\nx',
    '## What this means for you\n\nNo purpose section here.\n\nMilestone: none (a rough estimate)\n\nhttps://claude.ai/code/session_ABC and https://claude.ai/code/session_DEF']
    .map((body, i) => ({ project: SD.repo, p: T11, x: { ...T11.pulls[0], number: 9000 + i, body } }));
  for (const { project, p, x } of [...real, ...made]) {
    const ev = (body) => readGithubEvents({ projects: [{ ...p, project, pulls: [{ ...x, body }] }] });
    assert.deepEqual(ev(bodyOfWords(bodyWords(x.body))), ev(x.body), `#${x.number}`);
  }
});

test('S-001 J12, S-020 AC55: of a body only the reader\'s parts are kept, and the opening paragraph only where an outcome is taken from it', () => {
  const body = (purpose) => `## What this means for you\n\nThe desk opens faster.\n\nMilestone: M7\n\n## Context\n- A fact (source: X)\n\n## Changes\nREST OF THE BODY\n${purpose}\nhttps://claude.ai/code/session_ABC`;
  assert.deepEqual(bodyWords(body('\n## Purpose\n\nMake **opening** quick,\nevery day.\n\nMORE')), { milestone: 'M7', session: 'session_ABC', purpose: 'Make **opening** quick, every day.', opening: 'The desk opens faster.' });
  assert.deepEqual(bodyWords(body('')), { milestone: 'M7', session: 'session_ABC' });
  assert.equal(bodyWords(''), null);
  assert.equal(bodyWords('No heading').purpose, undefined);
});

test('AC55, AC12, J17: the live desk and the adapter give the same real pull requests the same title, outcome, milestone and session, and the page draws them', async () => {
  const pulls = T11.pulls;
  const d = live({ pulls: () => pulls.map(nodeOf), commits: T11.commits });
  await d.start(5);
  const adapter = run({ kind: 'read', now: NOW, projects: [{ project: SD.repo, main: T11.commits[0].sha, commits: T11.commits, branches: [], pulls, files: {} }] }).events;
  const w = d.world();
  assert.deepEqual(w.pages[SD.repo].unread, { plan: false, records: false, branches: false });
  let drawn = 0;
  for (const x of pulls) {
    const [mine, theirs] = [pullOf(d.events(w), x.number), pullOf(adapter, x.number)];
    for (const k of ['title', 'plain_title', 'outcome', 'milestones', 'session', 'who', 'state_word', 'occurred_at', 'source']) assert.deepEqual(mine[k], theirs[k], `#${x.number} ${k}`);
    if (Date.parse(x.created_at) < Date.parse(T11_TAKEN['Service-Desk'])) continue; // older than the form: no plain title or outcome (T11)
    drawn += 1;
    assert.notEqual(mine.outcome, NR, `#${x.number}: its outcome`);
    assert.notEqual(mine.plain_title, NR, `#${x.number}: its plain title`);
    const text = textOf(pageNode(d.page(mine.id, w)));
    assert.ok(text.includes(mine.outcome), `#${x.number}: the page draws its outcome`);
    // what a sprint's "What it is" line takes (T12): the kept `## Purpose`, in the body the reader is handed
    const purpose = d.desk.snapshot(SD.name).pulls.list.find((y) => y.number === x.number).words.purpose;
    assert.ok(purpose && x.body.replace(/\s+/g, ' ').includes(`## Purpose ${purpose}`), `#${x.number}: its purpose`);
  }
  assert.equal(drawn, 2, '#494 and #497');
  assert.ok(pulls.some((x) => pullOf(d.events(w), x.number).milestones !== NR), 'a milestone from a body');
  d.stop();
});

test('S-001 J12, S-020:553: a device that kept its list without the words reads it again, and until then says "Checking", never "not recorded", of a pull request', async () => {
  const nodes = T11.pulls.map(nodeOf);
  const d = live({ pulls: () => nodes, commits: T11.commits });
  await d.start(5);
  assert.ok(d.events().length > 0, 'the page drawn, its list built and kept');
  d.stop();
  const first = d.asked.length;
  // the device as it was before: the pull requests under the last key, with no words, and the list built from them
  const old = JSON.parse(d.local.get(PULLS_KEY));
  for (const x of old[SD.name].pulls) delete x.words;
  d.local.delete(PULLS_KEY);
  d.local.set('desk-pulls-v4', JSON.stringify(old));
  assert.equal(OLD_PULLS_KEYS.at(-1), 'desk-pulls-v4');
  const page = d.pageStore.dump();
  let changed = 0;
  for (const v of Object.values(page)) {
    if (!v || !v.built) continue;
    changed += 1;
    v.built.form = 1;
    for (const e of v.built.value.events) if (e.kind === 'pull request') Object.assign(e, { plain_title: NR, outcome: NR, milestones: NR });
  }
  assert.equal(changed, 1, 'the page kept its built list');
  let held = true;
  const again = live({ pulls: () => (held ? null : nodes), commits: T11.commits, local: d.local, pageStore: memoryPageStore(page), start: '2026-12-10T19:00:00Z' });
  await again.start(3);
  assert.equal(again.local.has('desk-pulls-v4'), false, 'the old list is removed');
  let w = again.world();
  assert.ok((again.events(w) || []).every((e) => e.kind !== 'pull request'), 'no pull request row says "not recorded" for words not read');
  assert.equal(w.pages[SD.repo].unread.records, true, 'the page is being read');
  assert.match(textOf(pageNode(again.page(null, w))), /Checking/);
  held = false;
  await again.release();
  w = again.world();
  for (const n of [494, 497]) assert.notEqual(pullOf(again.events(w), n).outcome, NR, `#${n}`);
  assert.equal(w.pages[SD.repo].unread.records, false);
  assert.equal(again.asked.length, first, 'the same reads a new device makes, of the same kind');
  again.stop();
});

test('S-020:553: a first open and a later one say "Checking" while a page of the pull requests is still to come, the rest of the list read', async () => {
  const nodes = T11.pulls.map(nodeOf);
  let held = true;
  const answer = (after) => (after == null ? Object.assign(nodes.slice(0, 1), { hasNext: true }) : held ? null : nodes.slice(1));
  const d = live({ pulls: answer, commits: T11.commits });
  await d.start(5);
  assert.equal(d.desk.pageReads(SD.name).done, true, 'the list\'s other parts are read');
  assert.equal(d.events(), null, 'a first open: no list yet');
  held = false;
  await d.release();
  assert.equal(d.world().pages[SD.repo].unread.records, false);
  assert.ok(pullOf(d.events(), 497));
  d.stop();
  // a later open whose pull requests are read again from the start: the kept reads drawn, and the page being read
  held = true;
  d.local.delete(PULLS_KEY);
  const again = live({ pulls: answer, commits: T11.commits, local: d.local, pageStore: d.pageStore, start: '2026-12-10T19:00:00Z' });
  await again.start(5);
  assert.equal(again.desk.pageReads(SD.name).done, true);
  const w = again.world();
  assert.ok(again.events(w).length > 0);
  assert.equal(w.pages[SD.repo].unread.records, true);
  assert.match(textOf(pageNode(again.page(null, w))), /Checking/);
  again.stop();
});

test('S-020:553, S-025: a read of the pull requests that fails does not hold the page, no pull request row is made up for it, and the page says they can\'t be read', async () => {
  let answer = null;
  const d = live({ pulls: () => answer, commits: T11.commits });
  await d.start(3);
  assert.equal(d.events(), null);
  answer = 'fails';
  await d.release();
  const w = d.world();
  assert.deepEqual(w.pages[SD.repo].unread, { plan: false, records: false, branches: false }, 'S-025: the list\'s own parts are read');
  assert.ok(d.events(w).length > 0);
  assert.ok(d.events(w).every((e) => e.kind !== 'pull request'));
  assert.match(textOf(pageNode(d.page(null, w))), /Can’t read [^.]*pull requests since [^,]+, so some may not show here\./, 'AC16: never silently');
  d.stop();
});

test('S-020 AC16, S-027: a phone with its own list whose kept pull requests are lost draws no list without them while they are still to come; refused, it shows main\'s new steps and says so', async () => {
  const one = live({ pulls: () => T11.pulls.map(nodeOf), commits: T11.commits });
  await one.start(5);
  const held = one.events().map((e) => e.id).sort();
  assert.ok(T11.pulls.every((x) => pullOf(one.events(), x.number)));
  one.stop();

  const [head] = T11.commits;
  const later = { ...head, sha: 'c'.repeat(40), parents: [{ sha: head.sha }], commit: { ...head.commit, message: 'A new step on main' } };
  let answer = null;
  const d = live({ pulls: () => answer, commits: [later, ...T11.commits], pageStore: one.pageStore, start: '2026-12-10T19:00:00Z' });
  await d.start(3);
  assert.deepEqual(d.events().map((e) => e.id).sort(), held, 'still to come: the list as it was, whole');
  assert.match(textOf(pageNode(d.page())), /Checking/);
  answer = 'fails';
  await d.release();
  const w = d.world();
  assert.ok(d.events(w).some((e) => e.id.endsWith(later.sha)), 'the new step');
  assert.match(textOf(pageNode(d.page(null, w))), /Can’t read [^.]*pull requests since [^,]+, so some may not show here\./);
  answer = T11.pulls.map(nodeOf);
  await d.minutes(65);
  assert.ok(T11.pulls.every((x) => pullOf(d.events(), x.number)), 'back once GitHub answers');
  assert.ok(d.events().some((e) => e.id.endsWith(later.sha)));
  d.stop();
});

test('S-001 J12: an open pull request\'s title and words come from GitHub\'s open list on each poll, one opened since the last read among them; its text is drawn as text (made up)', async () => {
  const rest = (number, title, body) => ({ number, title, body, state: 'open', draft: false, created_at: '2026-12-10T12:00:00Z', merged_at: null, html_url: `https://github.com/${SD.repo}/pull/${number}`,
    head: { ref: `b${number}`, sha: sha(number) }, base: { ref: 'main', repo: { default_branch: 'main' } } });
  const body = (s) => `## What this means for you\n\n${s}\n\nMilestone: M7\n\n## Purpose\n\n${s}\n`;
  const one = rest(901, 'Open faster', body('The desk opens faster.'));
  let list = [one];
  const d = live({ pulls: () => [nodeOf(one)], open: () => list, commits: T11.commits });
  await d.start(5);
  assert.equal(pullOf(d.events(), 901).outcome, 'The desk opens faster.');
  const reads = d.asked.length;
  const evil = 'It shows <img src=x onerror=alert(1)> plainly.';
  list = [rest(901, 'Open at once', body(evil)), rest(902, 'A new one', body('It is new.')), { ...rest(903, 'Into another branch', body('Not on main.')), base: { ref: 'item/x', repo: { default_branch: 'main' } } }];
  await d.minutes(2);
  const w = d.world();
  assert.deepEqual([pullOf(d.events(w), 901).plain_title, pullOf(d.events(w), 901).outcome], ['Open at once', evil], 'edited since');
  assert.deepEqual([pullOf(d.events(w), 902).outcome, pullOf(d.events(w), 902).milestones], ['It is new.', ['M7']], 'opened since');
  // S-020:553, AC55: its branch too, on its sheet and for the map
  const fresh = d.page(pullOf(d.events(w), 902).id, w);
  assert.match(textOf(pageNode(fresh)), /Its branch: b902/);
  assert.equal(fresh.pullHead(902), 'b902');
  assert.equal(pullOf(d.events(w), 903), undefined, 'J12\'s: into the default branch');
  const html = toHtml(pageNode(d.page(pullOf(d.events(w), 901).id, w)));
  assert.ok(html.includes('It shows &lt;img') && !html.includes('<img src=x'), 'drawn as text');
  assert.equal(d.asked.length, reads, 'no read more');
  d.stop();
});

test('S-020 AC55: a pull request opened since the last read and then closed unmerged stays on the page, as closed (made up)', async () => {
  const rest = (number, title) => ({ number, title, body: `## What this means for you\n\nWhat ${number} does.\n\nMilestone: M7\n\n## Purpose\n\nx\n`, state: 'open', draft: false, created_at: '2026-12-10T12:00:00Z', merged_at: null, html_url: `https://github.com/${SD.repo}/pull/${number}`,
    head: { ref: `b${number}`, sha: sha(number) }, base: { ref: 'main', repo: { default_branch: 'main' } } });
  const one = rest(901, 'Kept open');
  let list = [one];
  const d = live({ pulls: () => [nodeOf(one)], open: () => list, commits: T11.commits });
  await d.start(5);
  const reads = d.asked.length;
  list = [one, rest(902, 'A short life'), rest(904, 'To another branch')];
  await d.minutes(2);
  assert.equal(pullOf(d.events(), 902).state_word, 'open');
  list = [{ ...rest(904, 'To another branch'), base: { ref: 'item/x', repo: { default_branch: 'main' } } }];
  await d.minutes(3);
  const w = d.world();
  const gone = pullOf(d.events(w), 902);
  assert.ok(gone, 'still on the page');
  assert.deepEqual([gone.state_word, gone.plain_title, gone.outcome], ['closed', 'A short life', 'What 902 does.']);
  assert.match(textOf(pageNode(d.page(gone.id, w))), /Its branch: b902/);
  assert.equal(pullOf(d.events(w), 901).state_word, 'closed', 'one the last read held as open too');
  assert.equal(pullOf(d.events(w), 904), undefined, 'moved to another base: no longer into main');
  list = [rest(902, 'A short life')];
  await d.minutes(3);
  assert.equal(pullOf(d.events(), 902).state_word, 'open', 'opened again');
  assert.equal(d.asked.length, reads, 'no read more');
  d.stop();
});

test('J12: a project whose pull requests the desk never reads that way (model v2.5) is never held as "Checking" for them', () => {
  const at = (p) => createDesk({ config: { ...CONFIG, projects: [p] }, call: async () => ({}), clock: fakeClock(Date.parse(NOW)), store: createStore(null), isVisible: () => true, j11: true }).snapshot(p.name).pulls.unread;
  assert.notEqual(POOM.model, 'v3');
  assert.deepEqual([at(SD), at(POOM)], [true, false]);
});
