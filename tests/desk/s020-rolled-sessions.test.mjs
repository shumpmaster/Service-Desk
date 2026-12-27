// Sessions and handovers in a project's list, and its commits rolled up (S-020 AC4, AC50, AC51; J1, J14, J16;
// docs/design/library/components/RolledUp and SessionItem). The Builder's own tests; every record here is MADE UP.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readTimeline } from '../../src/lib/eventreader.js';
import { pageModel, pageNode, drawnRows } from '../../src/lib/tl-page.js';
import { rolledWords } from '../../src/lib/tl-sheets.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { bellModel, newSteps } from '../../src/lib/tl-bell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { handBackOf } from '../../src/lib/pullcommits.js';
import { commit, liveDesk, projectOf, pullNode, shaOf } from './live-desk-fixture.mjs';
import { installDom } from './fake-dom.mjs';
import { BLOB_CACHE_KEY } from '../../src/lib/scheduler.js';

const SD = 'Service-Desk';
const REPO = projectOf(SD).repo;
const NOW = '2026-12-10T18:00:00Z';
const S = { ended: 'session_01Ended', open: 'session_01Open', bare: 'session_01Bare', own: 'session_01Own', now: 'session_01Now' };
const by = (id, subject) => `${subject}\n\nAgent-Session: ${id}`;
const lines = (id, start, end, extra = {}) => `${[{ event: 'start', session: id, time: start, doing: `Work of ${id.slice(11)}`, ...extra }, ...(end ? [{ event: 'end', session: id, time: end, usage: {}, ...(extra.project ? { project: extra.project, handover_required: { reason: 'One review is open' } } : {}) }] : [])].map((x) => JSON.stringify(x)).join('\n')}\n`;
const at = (h) => `2026-12-08T${String(h).padStart(2, '0')}:00:00Z`;

// main: r, then a merged pull request (p1..p3 with a hand-back of a build branch, b1 and b2, inside it), then a direct commit
const C = [
  commit('direct', ['pull'], { at: at(15) }),
  commit('pull', ['r', 'p3'], { at: at(14), message: 'Merge pull request #7 from o/orch/x\n\nThe pull' }),
  commit('p3', ['back'], { at: at(13), message: by(S.ended, 'File the ruling') }),
  commit('back', ['p1', 'b2'], { at: at(12), message: 'Merge build/builder/S-020-x: the piece' }),
  commit('b2', ['b1'], { at: at(11), message: by(S.open, 'File another ruling') }),
  commit('b1', ['r'], { at: at(10), message: by(S.bare, 'Tidy') }),
  commit('p1', ['r'], { at: at(9) }),
  commit('r', [], { at: at(1), message: 'First' }),
];
const byName = (n) => C.find((c) => c.sha === shaOf(n));
const HO = { ended: 'docs/handoff/2026-12-08-chief-of-staff-1.md', none: 'docs/handoff/2026-12-08-chief-of-staff-p005-2.md', lost: 'docs/handoff/2026-12-08-chief-of-staff-3.md' };
const hoText = (id) => `# The handoff\n\nWritten by the Chief of Staff (${id}) at the end.\n\n## Got done\n\n- Two rulings filed.\n\n## Still open\n\n- One review.\n`;
const FILES = {
  [`sessions/chief-of-staff/${S.ended}.jsonl`]: lines(S.ended, at(8), at(16)),
  [`sessions/chief-of-staff/${S.open}.jsonl`]: lines(S.open, at(8), null),
  [`sessions/chief-of-staff/${S.bare}.jsonl`]: lines(S.bare, at(8), at(16)),
  [`sessions/chief-of-staff/${S.own}.jsonl`]: lines(S.own, at(8), at(17), { project: ['P-005'], name: 'The own one' }),
  [`sessions/chief-of-staff/${S.now}.jsonl`]: lines(S.now, at(8), null, { project: ['P-005'] }),
  [HO.ended]: hoText(S.ended), [HO.none]: hoText('session_01Nobody'), [HO.lost]: hoText('session_01Nobody'),
  'decisions/P-005-build-1.md': '# One\n', 'decisions/P-005-build-2.md': '# Two\n',
};
const REPO_ = { commits: C, files: FILES, pulls: () => [pullNode(7, { title: 'The pull', merge: 'pull' })],
  histories: { 'decisions/P-005-build-1.md': [byName('p3')], 'decisions/P-005-build-2.md': [byName('b2')], [HO.ended]: [byName('direct')], [HO.none]: [byName('direct')], [HO.lost]: [byName('direct')] } };
const id = (kind, x) => `${REPO}/${kind}/${x}`;
const cid = (n) => id('commit', shaOf(n));

async function live() {
  const d = liveDesk({ [SD]: REPO_ });
  await d.open(SD, 8);
  return d;
}

test('AC51: on the live desk an ended session is placed by the commits that added its records, marked reconstructed; so is one with no end recorded, silent for a day (S-036 AC1), and none is at work; one whose own line records its project is placed by that', async () => {
  const d = await live();
  try {
    const m = d.page(SD);
    const start = (s) => m.events.find((e) => e.id === id('session start', s));
    assert.equal(start(S.ended).reconstructed, true);
    assert.deepEqual(start(S.ended).supported_by, [`https://github.com/${REPO}/commit/${shaOf('p3')}`]);
    assert.equal(start(S.ended).piece, 'P-005');
    assert.equal(start(S.open).reconstructed, true);
    assert.equal(start(S.open).state_word, 'No end recorded');
    const drawn = drawnRows(m).filter((r) => r.item === 'session start').map((r) => r.event).sort();
    assert.deepEqual(drawn, [S.ended, S.own, S.open, S.now].map((s) => id('session start', s)).sort());
    assert.equal(start(S.own).reconstructed, false, 'its own record says it: nothing is reconstructed');
    assert.equal(start(S.own).piece, 'P-005');
    assert.deepEqual(m.sessions.find((s) => s.session === S.own).handover_needed, { reason: 'One review is open' }, 'the later keys are read as written (J17)');
    assert.deepEqual(m.atWork.sessions, [], 'none is named at work');
    const sheet = d.html(SD, { kind: 'sessions', id: S.ended });
    assert.equal(sheet.includes('Handover needed: One review is open'), true, 'its flag with why');
    assert.equal((sheet.match(/class="tl-ses( on)?"/g) || []).length, 4);
  } finally { d.stop(); }
});

test('AC51, J16: a handover stands in the list as the full card where its session is placed, or, named by no session\'s lines, where its path names the item; otherwise in none', async () => {
  const d = await live();
  try {
    const rows = drawnRows(d.page(SD)).filter((r) => r.item === 'handover').map((r) => r.event).sort();
    assert.deepEqual(rows, [id('handover', HO.ended), id('handover', HO.none)].sort());
    const html = d.html(SD);
    const card = html.slice(html.indexOf(`data-k="tl-ho ${id('handover', HO.ended)}"`));
    const text = card.slice(0, card.indexOf('What it changed')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    for (const w of ['The handoff', 'Got done: Two rulings filed.', 'You ruled: not recorded', 'Still open: One review.', 'Next starts with: not recorded', 'It took:', 'Read the handover', 'Open in Claude']) assert.equal(text.includes(w), true, w);
  } finally { d.stop(); }
});

test('AC4, J1: a pull request\'s commits roll into its merge, a build branch\'s into the merge that handed them back, and a commit no merge brought keeps its row', async () => {
  const d = await live();
  try {
    const ev = new Map(d.events(SD).map((e) => [e.id, e]));
    const into = (n) => ev.get(cid(n)).rolls_into;
    assert.equal(into('p1'), id('merge', shaOf('pull')));
    assert.equal(into('p3'), id('merge', shaOf('pull')));
    assert.equal(into('b1'), id('merge', shaOf('back')));
    assert.equal(into('b2'), id('merge', shaOf('back')));
    assert.equal(into('direct'), null);
    assert.equal(into('r'), null);
    assert.equal(ev.get(id('merge', shaOf('back'))).rolls_into, null, 'a merge keeps its own row (L-0107)');
    const rows = drawnRows(d.page(SD));
    assert.deepEqual(rows.find((r) => r.event === id('merge', shaOf('pull'))).rolled_up.sort(), [cid('p1'), cid('p3')].sort());
    assert.equal(rows.some((r) => r.event === cid('p1')), false, 'a rolled commit leaves the list');
    assert.equal(ev.get(cid('p1')).number !== null, true, 'and keeps a number of its own');
    // its station stays on the branch map
    assert.equal(d.page(SD).mm.base.stations.some((s) => s.e.id === cid('p1')), true);
  } finally { d.stop(); }
});

test('AC4: a commit two pull requests name rolls into neither, and where the commits held do not reach a first commit nothing is guessed', () => {
  const read = (over) => readTimeline({ now: NOW, projects: [{ project: REPO, main: shaOf('pull'), commits: C, files: {}, branches: [], branch_commits: {}, runs: [], files_at: {}, ...over }] }).events;
  const pr = (n, merge) => ({ number: n, title: `P${n}`, state: 'merged', merged_at: at(14), created_at: at(2), merge_commit_sha: merge, head: { ref: 'x' }, html_url: `https://github.com/${REPO}/pull/${n}` });
  const two = read({ pulls: [pr(7, shaOf('pull')), pr(8, shaOf('back'))], pull_commits: { 7: [byName('direct')], 8: [byName('direct')] } });
  assert.equal(two.find((e) => e.id === cid('direct')).rolls_into, null);
  assert.equal(two.find((e) => e.id === cid('p1')).rolls_into, id('merge', shaOf('pull')), 'the merge\'s own message names its pull request');
  const cut = read({ commits: C.filter((c) => c.sha !== shaOf('r')), pulls: [], pull_commits: {} });
  assert.deepEqual(cut.filter((e) => e.kind === 'commit' && e.rolls_into).map((e) => e.id), [cid('p3')], 'the head the merge itself names, and no other');
  assert.equal(handBackOf('Merge build/builder/S-1: x'), 'build/builder/S-1');
  assert.equal(handBackOf("Merge branch 'build/definer/S-2' into orch/x"), 'build/definer/S-2');
  assert.equal(handBackOf('Merge item/Q-1 into build/source-checker/Q-1'), null);
});

test('J14: a new rolled commit counts in the step it rolls into, once', async () => {
  const d = await live();
  try {
    const steps = newSteps(d.events(SD), at(9)).get(REPO);
    const s = steps.get(id('merge', shaOf('pull')));
    assert.equal(s.rolled.length, 1, 'p3 came after the look, p1 at it');
    assert.equal(steps.has(cid('p3')), false);
    assert.equal(textOf(pageNode(d.page(SD))).includes('2 changes'), true);
  } finally { d.stop(); }
});

const ev = (kind, title, over = {}) => ({ kind, title, plain_title: 'not recorded', state: 'done', ...over });
test('RolledUp: the line\'s words are its README\'s', () => {
  assert.equal(rolledWords([ev('commit', 'Six fixes, one still blocked')]), '1 change: Six fixes, one still blocked');
  assert.equal(rolledWords([ev('commit', 'a'), ev('commit', 'b')]), '2 changes');
  assert.equal(rolledWords([ev('check', 'a', { state: 'passed' })]), 'checks passed');
  assert.equal(rolledWords([ev('commit', 'a'), ev('commit', 'b'), ev('check', 'a', { state: 'passed' })]), '2 changes · checks passed');
  assert.equal(rolledWords([ev('check', 'a', { state: 'passed' }), ev('check', 'b', { state: 'failed' })]), '1 of 2 checks passed');
});

test('RolledUp: Show brings the rolled rows back in place, a page at a time, each opening its own sheet; the choice holds as the list redraws and over a reload; Hide folds them', async () => {
  const mk = (kind, k, over = {}) => ({ id: `${REPO}/${kind}/${k}`, project: REPO, kind, kind_name: null, title: `${kind} ${k}`, plain_title: 'not recorded', outcome: 'not recorded', state: 'done', state_word: 'Done',
    who: 'not recorded', on_behalf_of: null, writer: 'GitHub', occurred_at: new Date(Date.parse(at(1)) + k * 60_000).toISOString(), recorded_at: 'not recorded', offset_known: true, piece: 'not recorded', milestones: 'not recorded', session: 'not recorded',
    number: String(5 + k), source: `https://github.com/${REPO}/commit/${k}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
  const host = mk('merge', 60);
  const events = [...Array.from({ length: 50 }, (_, k) => mk('commit', k, { rolls_into: host.id })), host];
  const page = { events, levels: [], files: {}, sessions: [], runsActive: [] };
  const world = { projects: [REPO], pages: { [REPO]: page }, home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [], feed: null } };
  const dom = installDom(addressOf(place('project', { project: REPO })));
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?roll=${Date.now()}`);
    const store = memoryStore();
    store.remove = () => {};
    let tl = createTimeline(store, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world).node);
    const q = (s) => dom.document.querySelector(s);
    const rolled = () => dom.document.querySelectorAll('.tl-rolls [data-event]').length;
    const words = () => q('[data-roll]').textContent;
    assert.equal(rolled(), 0);
    assert.equal(words(), '50 changesShow');
    q('[data-roll]').click();
    assert.equal(rolled(), 20);
    assert.equal(words(), '50 changesHide');
    assert.equal(q('.tl-rolls [data-event] a').getAttribute('href'), addressOf(place('project', { project: REPO, sheet: { kind: 'event', id: `${REPO}/commit/30` } })));
    assert.equal(q('[data-roll-more]').textContent, 'Show 30 more steps');
    q('[data-roll-more]').click();
    assert.equal(rolled(), 40);
    const draw = () => q('section.tl').replaceWith(tl.view(dom.location.hash, world).node);
    draw();
    assert.equal(rolled(), 40, 'kept as the list redraws');
    tl = createTimeline(store, { fresh: false });
    draw();
    assert.equal(rolled(), 40, 'and over a reload');
    q('[data-roll]').click();
    assert.equal(rolled(), 0);
    draw();
    assert.equal(rolled(), 0, 'and hidden stays hidden');
  } finally { dom.restore(); }
  // each brought back wears its own weight and its kind's icon (EventWeight); a pull request that waits on the owner is
  // never inside the line: its row stays, whatever it would roll into (AC8)
  const pr = mk('pull request', 51, { rolls_into: host.id, state: 'other', state_word: 'open', source: `https://github.com/${REPO}/pull/51` });
  const with_ = pageModel({ now: NOW, project: REPO, events: [...events, pr], levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, projects: [],
    waiting: [{ id: 'pr:51', project: REPO, kind: 'pull request', name: 'Pull request', title: 'x' }], view: { rolls: new Map([[host.id, 1]]) } });
  const drawn = toHtml(pageNode(with_));
  assert.equal((drawn.match(/class="tl-ev rolled routine"/g) || []).length, 20);
  assert.equal(drawn.includes(`class="tl-ev turn c-wait cd cd1 cdn cdw" data-row="56" data-event="${pr.id}"`), true);
  assert.equal(/50 changes/.test(drawn), true, 'and it is not counted there');
  // an address naming a rolled commit draws the page of rows around it, at the pointer, never the whole branch
  const deep = pageModel({ now: NOW, project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [], event: `${REPO}/commit/5` });
  const html = toHtml(pageNode(deep));
  assert.equal((html.match(/class="tl-ev rolled/g) || []).length, 35, 'fifteen around it (from the branch\'s first) and the newest twenty');
  assert.equal(/class="tl-ev rolled routine is-centre" data-row="10"/.test(html), true);
  assert.equal((html.match(/is-centre/g) || []).length, 1);
  assert.equal(html.includes('Show 15 more steps'), true);
  // and its host's own sheet lists every step under Rolled up
  const sheet = toHtml(pageNode(pageModel({ now: NOW, project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], projects: [], sheet: { kind: 'event', id: host.id } })));
  const part = sheet.slice(sheet.indexOf('data-k="tl-rolled-part"'));
  assert.equal((part.slice(0, part.indexOf('</section>')).match(/<li>/g) || []).length, 50);
});

test('S-001 J6, AC51: a device whose kept records hold the session files as the desk before parsed them, without their lines as written, reads them again and places every session', async () => {
  const local = new Map();
  const visit = async () => {
    const d = liveDesk({ [SD]: REPO_ }, { local });
    await d.open(SD, 8);
    const drawn = drawnRows(d.page(SD)).filter((r) => r.item === 'session start').map((r) => r.event).sort();
    d.stop();
    return drawn;
  };
  const both = [S.ended, S.own, S.open, S.now].map((s) => id('session start', s)).sort(); // S-036 AC1: those with no end recorded too
  assert.deepEqual(await visit(), both);
  // the same device as the desk of the first merge left it
  const was = JSON.parse(local.get(BLOB_CACHE_KEY));
  const held = Object.values(was).filter((v) => v && Array.isArray(v.written));
  assert.equal(held.length > 0, true);
  for (const v of held) delete v.written;
  local.delete(BLOB_CACHE_KEY);
  local.set('desk-blobs-v9', JSON.stringify(was));
  assert.deepEqual(await visit(), both);
  assert.equal(local.has('desk-blobs-v9'), false, 'the old records are dropped, not left to fill storage');
});

test('RolledUp: a shown row has the key every event row has, its own, so a redraw keeps it and the focus on it', async () => {
  const d = await live();
  try {
    const m = d.page(SD);
    const host = id('merge', shaOf('pull'));
    m.rolls = new Map([[host, 1]]);
    const keys = [];
    const walk = (x) => { if (!x || typeof x === 'string') return; if (/\brolled\b/.test((x.attrs || {}).class || '')) keys.push(x.attrs['data-k']); (x.children || []).forEach(walk); };
    walk(pageNode(m));
    assert.deepEqual(keys.sort(), [`tl-ev ${cid('p1')}`, `tl-ev ${cid('p3')}`].sort());
  } finally { d.stop(); }
});

test('AC4, EventWeight: a merge on main is a turning point; one into another branch takes the middle weight', async () => {
  const d = await live();
  const html = d.html(SD);
  d.stop();
  const cls = (n) => (new RegExp(`class="(tl-ev[^"]*)"[^>]*data-event="${id('merge', shaOf(n))}"`).exec(html) || [])[1];
  assert.match(cls('pull'), /^tl-ev turn\b/);
  assert.match(cls('back'), /^tl-ev(?! turn| routine)/);
  const offMain = [];
  readTimeline({ now: NOW, projects: [{ project: REPO, main: shaOf('direct'), commits: C, files: {} }] }, { offMain });
  assert.deepEqual(offMain, [id('merge', shaOf('back'))]);
  const unknown = [];
  readTimeline({ now: NOW, projects: [{ project: REPO, commits: C, files: {} }] }, { offMain: unknown });
  assert.deepEqual(unknown, [], 'with no main line read, nothing says where a merge went');
});

// ---------- the bell and the list hold the same (AC50) ----------
const HOPEN = 'docs/handoff/2026-12-08-chief-of-staff-4.md';
test('AC50, AC51, S-025 AC8: a session still open: its handover stands in the list and the bell, reconstructed from its commits; its start too, once it has been silent for a day (S-036 AC1); every entry of the bell has its row', async () => {
  const d = liveDesk({ [SD]: { ...REPO_, files: { ...FILES, [HOPEN]: hoText(S.open) }, histories: { ...REPO_.histories, [HOPEN]: [byName('direct')] } } });
  await d.open(SD, 8);
  try {
    const w = d.world();
    const m = d.page(SD, null, w);
    const drawn = new Set(drawnRows(m).flatMap((r) => [r.event, ...(r.rolled_up || [])]).filter(Boolean));
    const ho = m.events.find((e) => e.id === id('handover', HOPEN));
    assert.equal(ho.reconstructed, true);
    assert.deepEqual(ho.supported_by, [`https://github.com/${REPO}/commit/${shaOf('b2')}`]);
    const pg = w.pages[REPO];
    const b = bellModel({ now: NOW, looks: { [REPO]: '2026-12-01T00:00:00Z' }, projects: [{ project: REPO, events: pg.events, sessions: pg.sessions, listAt: pg.listAt }] });
    const steps = b.groups[0].entries.map((x) => x.id);
    assert.equal(steps.includes(ho.id) && drawn.has(ho.id), true, 'the handover is in both');
    assert.equal(steps.includes(id('session start', S.open)) && drawn.has(id('session start', S.open)), true, 'the open start in both');
    assert.equal(steps.includes(id('session start', S.ended)) && drawn.has(id('session start', S.ended)), true);
    assert.deepEqual(steps.filter((x) => !drawn.has(x)), []);
    assert.equal(b.counts[REPO], steps.length);
  } finally { d.stop(); }
});

test('AC4: an open branch and its head commit are told once, the commit rolled into the branch\'s row; one two branches stand at rolls into neither; once the branch merges, the commit belongs to the merge alone', async () => {
  const tip = commit('tip', ['tip0'], { at: at(16), message: 'Draw the step' });
  const both = commit('both', ['direct'], { at: at(16), message: 'Two names' });
  const branch = (name, c) => ({ name, commit: c });
  const d = liveDesk({ [SD]: { ...REPO_, branches: [branch('orch/one', tip), branch('orch/a', both), branch('orch/b', both), branch('orch/old', byName('direct'))] } });
  await d.open(SD, 8);
  try {
    const rows = drawnRows(d.page(SD)).filter((r) => r.event);
    const row = rows.find((r) => r.event === id('branch', 'orch/one'));
    assert.deepEqual(row.rolled_up, [cid('tip')]);
    assert.equal(rows.some((r) => r.event === cid('tip')), false);
    assert.equal(d.html(SD).includes('1 change: Draw the step'), true);
    const ev = new Map(d.events(SD).map((e) => [e.id, e]));
    assert.equal(ev.get(cid('both')).rolls_into, null);
    assert.equal(ev.get(cid('direct')).rolls_into, null, 'a commit main holds is no branch\'s to tell');
  } finally { d.stop(); }
  // merged by a pull request, its branch still listed
  const merge = commit('merge8', ['direct', 'tip'], { at: at(17), message: 'Draw it (#8)' });
  const p = { project: REPO, main: merge.sha, files: {}, commits: [merge, tip, commit('tip0', ['direct'], { at: at(15) }), ...C], branches: [branch('orch/one', tip)] };
  const events = readTimeline({ now: NOW, projects: [p] }).events;
  assert.equal(events.find((e) => e.id === cid('tip')).rolls_into, id('merge', shaOf('merge8')));
});
