// Piece 12 on piece 10's page (S-020 M7; docs/briefs/P-005-S-020-builder-sheets-7.md). The Builder's own tests.
// Every record here is MADE UP.
// With the real desk behind the page, the page's sheets and its reader get every record file the desk's page reads hold
// (`pageReads(name).form()`'s files, as read in this opening or as kept from an earlier one), not the plans alone:
//  - a waiting card's sheet (a readiness card) has "Your choices" and its Answer buttons;
//  - a handover's Got done, You ruled, Still open and Next starts with have their text;
//  - the reader shows a file the desk read, never "The desk has not read this file".
import test from 'node:test';
import assert from 'node:assert/strict';
import { pageModel, overlayOf } from '../../src/lib/tl-page.js';
import { handoverCard, NR } from '../../src/lib/tl-sheets.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { createDesk, pageStoreName } from '../../src/lib/scheduler.js';
import { createStore } from '../../src/lib/store.js';
import { CONFIG, fakeClock } from './helpers.mjs';

const NOW = '2026-12-10T18:00:00Z';
const H = 'a'.repeat(40);
const sha = (k) => k.toString(16).padStart(40, '0');
const C = (s, date, parents = [], message = 'A commit\n\nAgent-Session: session_X') => ({ sha: s, parents: parents.map((p) => ({ sha: p })),
  commit: { message, author: { name: 'builder', date }, committer: { date } } });

const PLAN = '# P-004\n\n## 3. The plan\n- Shape it (M1) · done when it is · phase: Design\n- Build it (M2) · done when it is · phase: Build\n\n## 4. Next\n';
const CARD = 'queue/P-004-dor-fail-1.md';
const CARD_TEXT = '# Decision card — P-004 dor-fail-1\n\nitem: P-004   kind: project   gate: dor-fail   card: 1   route: dor-fail\n'
  + 'answer: write `decisions/P-004/dor-fail-1.md`, first line `Decision: <word>` (one of the words below).\n\n'
  + '## 1. The decision\nThe project failed the definition-of-ready check. Resubmit a revised project document, or stop?\n\n'
  + '## 4. Options\n- `resubmit` — back to the definition-of-ready check (stage 2, the Critic).\n- `stop` — closed (stop).\n\n'
  + '## 5. Recommendation\nResubmit.\n';
const HO = 'docs/handoff/2026-12-09-chief-of-staff-p004-3.md';
const HO_TEXT = '# Handoff, part 3\n\n## What this means for you\nFrozen.\n\n## Got done\n- the freeze\n\n## You ruled\n- A\n\n## Still open\n- M7\n\n## Next starts with\n- the build\n';
const REVIEW = 'reviews/9/reviewer.md';
const REVIEW_TEXT = '# Review 9\n\n*Written by the reviewer (session_R).*\n\nVerdict: PASS\n\nThe sheets read every record file.\n';
const FILES = { 'docs/projects/P-004.md': PLAN, [CARD]: CARD_TEXT, [HO]: HO_TEXT, [REVIEW]: REVIEW_TEXT };

// the desk's function, answering from FILES at one head (as tests/desk/s020-page-3.test.mjs's pageDesk); `silent`, a
// function that never answers (a later open whose reads have not come back)
function deskOf({ pageStore, silent = false }) {
  const clock = fakeClock(Date.parse(NOW));
  const SD = CONFIG.projects.find((p) => p.model === 'v3');
  const tree = Object.keys(FILES).map((path, i) => ({ path, type: 'blob', mode: '100644', sha: sha(1000 + i), size: FILES[path].length }));
  const text = new Map(tree.map((e) => [e.sha, FILES[e.path]]));
  const mainList = [C(H, '2026-12-10T17:00:00Z', [sha(1)]), C(sha(1), '2026-12-09T00:00:00Z', [])];
  const call = async (path, body) => {
    if (silent) return new Promise(() => {});
    if (path === '/api/poll') {
      return { ok: true, status: 200, json: { project: body.project, state: 'ok', reason: null, retryAfter: null, readAt: NOW,
        head: body.head ? null : { sha: H, treeSha: 'b'.repeat(40), committedAt: NOW }, etags: {}, pulls: [], pullUrls: [], pullNext: [],
        checks: [], checkUrls: [], checkNext: [], checksState: 'ok', tree: body.head ? null : JSON.stringify({ sha: 'b'.repeat(40), truncated: false, tree }),
        ...(body.active ? { active: { runs: { queued: '{"workflow_runs":[]}', in_progress: '{"workflow_runs":[]}', waiting: '{"workflow_runs":[]}' }, etags: {} } } : {}) } };
    }
    const pageAnswer = (it) => (it.k === 'list' ? { ok: true, last: 1, commits: mainList }
      : it.k === 'branches' ? { ok: true, next: null, list: [] }
        : it.k === 'tree' ? { ok: true, truncated: false, blobs: tree.map((e) => [e.path, e.sha]) }
          : it.k === 'history' ? { ok: true, last: 1, oldest: mainList[mainList.length - 1] }
            : it.k === 'blob' ? (text.has(it.sha) ? { ok: true, text: text.get(it.sha) } : { ok: false, status: 404 }) : { ok: false, status: 404 });
    // the desk's own history reads (the cards it reads itself): each file added by the list's oldest commit
    const history = Object.fromEntries((body.history || []).map((h) => [typeof h === 'string' ? h : h.path, [JSON.stringify([mainList[mainList.length - 1]])]]));
    return { ok: true, status: 200, json: { project: body.project, state: 'ok', history, compare: {},
      blobs: Object.fromEntries((body.blobs || []).map((s) => [s, text.has(s) ? text.get(s) : null])),
      ...(Array.isArray(body.page) ? { page: body.page.map(pageAnswer) } : {}) } };
  };
  const desk = createDesk({ config: { ...CONFIG, projects: [SD] }, call, clock, store: createStore(null), pageStore, isVisible: () => true, onChange: () => {}, j11: true });
  return { desk, clock, SD };
}

// a device's page store: what it keeps goes through JSON, as on a device
function memoryStore() {
  const kept = new Map();
  return { kept, load: async (name) => (kept.has(name) ? JSON.parse(kept.get(name)) : null), save: async (name, k) => { kept.set(name, JSON.stringify(k)); } };
}

// what the page draws over itself, from the world deskWorld gives it
function sheets(w, repo) {
  const pg = w.pages[repo];
  const base = { now: NOW, project: repo, url: `https://github.com/${repo}`, events: pg.events, levels: pg.levels, files: pg.files, sessions: pg.sessions || [],
    runsActive: [], read: { ok: NOW, failed: null }, unreadParts: pg.unread };
  const ENTRY = { id: 'P-004-dor-fail-1', project: repo, kind: 'card', name: 'Readiness card', title: 'The project failed the definition-of-ready check', holds_up: NR, due_at: '2026-12-10T10:00:00Z' };
  const card = overlayOf(pageModel({ ...base, waiting: [ENTRY], sheet: { kind: 'card', id: ENTRY.id } }));
  const reader = overlayOf(pageModel({ ...base, waiting: [], reader: REVIEW, version: H }));
  const hoEvent = { id: `${repo}/handover/${HO}`, project: repo, kind: 'handover', kind_name: null, title: 'Handoff, part 3', plain_title: NR, outcome: NR,
    state: 'done', state_word: 'Done', who: 'chief-of-staff', on_behalf_of: null, writer: 'agent chief-of-staff', occurred_at: '2026-12-09T12:00:00Z',
    recorded_at: '2026-12-09T12:00:00Z', offset_known: true, piece: NR, milestones: NR, session: { id: 'session_A', from: 'trailer' }, number: null,
    source: `${HO}@${H}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null };
  const ho = handoverCard(hoEvent, { now: NOW, closeHref: '#/t/', sessions: [], files: pg.files, url: base.url });
  return { card, reader, ho };
}

function assertSheets({ card, reader, ho }, when) {
  const h = toHtml(card.node);
  assert.ok(textOf(card.node).includes('Your choices'), `${when}: the readiness card's sheet has its choices`);
  for (const k of ['resubmit', 'stop']) assert.ok(h.includes(`Answer: ${k} ↗`), `${when}: ${k}, its Answer button`);
  assert.equal(ho.places['got done'], 'the freeze', `${when}: the handover's Got done`);
  assert.equal(ho.places['you ruled'], 'A', `${when}: You ruled`);
  assert.equal(ho.places['still open'], 'M7', `${when}: Still open`);
  assert.equal(ho.places['next starts with'], 'the build', `${when}: Next starts with`);
  const t = textOf(reader.node);
  assert.ok(!t.includes('has not read this file'), `${when}: the reader does not say the file is unread`);
  assert.ok(t.includes('The sheets read every record file.'), `${when}: the reader shows the file as read`);
}

test('Piece 12 on the real desk: the sheets and the reader get every record file the page reads hold, on a first open once read and on a later open from the kept read', async () => {
  const { deskWorld } = await import('../../src/public/timeline.js');
  const pageStore = memoryStore();
  // a first open: the page shown, read whole
  const one = deskOf({ pageStore });
  one.desk.start();
  await one.clock.runUntil(Date.parse(NOW) + 1000);
  const world1 = () => deskWorld([{ project: one.SD, model: one.desk.model(one.SD.name), snap: one.desk.snapshot(one.SD.name) }], one.desk, one.clock.now());
  world1().shown(one.SD.repo);
  for (let k = 0; k < 10 && !one.desk.pageReads(one.SD.name).done; k += 1) await one.clock.runUntil(one.clock.now() + 60_000);
  assert.ok(one.desk.pageReads(one.SD.name).done, 'every part of the page is read');
  const w1 = world1();
  assert.deepEqual(w1.pages[one.SD.repo].unread, { plan: false, records: false, branches: false });
  assertSheets(sheets(w1, one.SD.repo), 'first open');
  for (const p of Object.keys(FILES)) assert.equal(w1.pages[one.SD.repo].files[p], FILES[p], `the page's files hold ${p}`);
  assert.equal(world1().pages[one.SD.repo].files, w1.pages[one.SD.repo].files, 'the same files from one drawing to the next while the read brings no change');
  one.desk.keepPages();
  await Promise.resolve();
  one.desk.stop();
  assert.ok(pageStore.kept.has(pageStoreName(one.SD.name)), 'the read is kept on the device');

  // a later open: its reads have not come back; the page is drawn from the kept read, its sheets with it
  const two = deskOf({ pageStore, silent: true });
  two.desk.start();
  await two.clock.runUntil(Date.parse(NOW) + 1000);
  const world2 = () => deskWorld([{ project: two.SD, model: two.desk.model(two.SD.name), snap: two.desk.snapshot(two.SD.name) }], two.desk, two.clock.now());
  world2().shown(two.SD.repo);
  await two.clock.runUntil(two.clock.now() + 1000);
  const pr = two.desk.pageReads(two.SD.name);
  assert.ok(pr.drawable && !pr.done, 'a kept read, drawn until this opening\'s read is whole');
  const w2 = world2();
  assertSheets(sheets(w2, two.SD.repo), 'later open');
  for (const p of Object.keys(FILES)) assert.equal(w2.pages[two.SD.repo].files[p], FILES[p], `the kept read's files hold ${p}`);
  two.desk.stop();
});
