// S-020 (M7): what the live desk did not show of what the devices hold or could read (the Reviewer's list of gaps, 4 on).
// Each case goes through the real desk (createDesk, deskWorld), never the checks' adapter. The commits, pull requests and
// files are made up, in GitHub's shapes, unless a test says otherwise.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lineMerges, mergesOf, pullOfMessage } from '../../src/lib/pullcommits.js';
import { pageExtras } from '../../src/lib/tl-sheets.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { memoryPageStore } from '../../src/lib/store.js';
import { pageItemOf } from '../../src/lib/api.js';
import { readBlobs } from '../../src/lib/github.js';
import { response } from './helpers.mjs';
import { readFileSync } from 'node:fs';
import { installDom } from './fake-dom.mjs';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { toHtml } from '../../src/lib/tl-shell.js';
import { liveDesk, commit, pullNode, eventOf, shaOf, projectOf } from './live-desk-fixture.mjs';

const NR = 'not recorded';
const SD = 'Service-Desk';
const OM = 'Personal-Org-Operating-Model';
const urlOf = (name, kind, x) => `https://github.com/${projectOf(name).repo}/${kind}/${x}`;
const trailer = (id, spec = null) => `\n\nAgent-Session: ${id}${spec ? `\nSpec: ${spec}` : ''}`;

// main: root - m1 (merges b1, b2 by the builder) - m2 (merges c1, which had m1 merged into it) - top
const line = () => {
  const c = {
    root: commit('root', [], { by: 'shumpmaster', at: '2026-12-01T08:00:00Z' }),
    b1: commit('b1', ['root'], { message: `First part${trailer('session_AAA', 'S-020')}`, at: '2026-12-01T09:00:00Z' }),
    b2: commit('b2', ['b1'], { message: `Second part${trailer('session_BBB/builder-10', 'S-020')}`, at: '2026-12-01T10:00:00Z' }),
    m1: commit('m1', ['root', 'b2'], { message: 'One (#1)\n\nMilestone: M7', by: 'shumpmaster', at: '2026-12-01T12:00:00Z' }),
    c0: commit('c0', ['root'], { message: `Third${trailer('session_CCC')}`, by: 'orchestrator', at: '2026-12-01T11:00:00Z' }),
    c1: commit('c1', ['c0', 'm1'], { message: `Main joined${trailer('session_CCC')}`, by: 'orchestrator', at: '2026-12-01T13:00:00Z' }),
    m2: commit('m2', ['m1', 'c1'], { message: 'Merge pull request #2 from shumpmaster/claude/two\n\nTwo\n\nMore words', by: 'shumpmaster', at: '2026-12-01T14:00:00Z' }),
    top: commit('top', ['m2'], { message: 'A direct commit (#9)', by: 'shumpmaster', at: '2026-12-01T15:00:00Z' }),
  };
  return { c, commits: ['top', 'm2', 'c1', 'm1', 'c0', 'b2', 'b1', 'root'].map((k) => c[k]) };
};

test('S-020 AC1: the merges on main\'s first-parent line, each with its head and the commits its first parent does not reach', () => {
  const { commits } = line();
  const names = new Map(['root', 'b1', 'b2', 'm1', 'c0', 'c1', 'm2', 'top'].map((k) => [shaOf(k), k]));
  const of = (cs) => cs.map((c) => names.get(c.sha));
  const got = lineMerges(commits, shaOf('top'));
  assert.deepEqual(got.map((m) => [of([m.merge])[0], of([m.head])[0], of(m.brought)]), [['m1', 'b2', ['b1', 'b2']], ['m2', 'c1', ['c0', 'c1']]]);
  // where the commits held do not reach the first one, only the head is named
  assert.deepEqual(lineMerges(commits.filter((c) => c.sha !== shaOf('root')), shaOf('top')).map((m) => of(m.brought)), [['b2'], ['c1']]);
  assert.deepEqual(lineMerges([], shaOf('top')), []);
});

test('S-020 AC1, AC2: on the live desk a merged pull request names who, its session, its head commit and its commits, from the commits held, with no read of its own', async () => {
  const { commits } = line();
  const pulls = [pullNode(1, { title: 'One', merge: 'm1' }), pullNode(2, { title: 'Two', merge: 'm2', head: 'claude/two', created: '2026-12-01T11:30:00Z' })];
  const d = liveDesk({ [SD]: { commits, pulls: () => pulls } });
  await d.open(SD);
  const ev = d.events(SD);
  const one = eventOf(ev, 'pull request', 1);
  assert.equal(one.who, 'builder');
  assert.equal(one.session.id, 'session_AAA', 'S-036 AC3: of its newest commit when it was opened, not of its last');
  assert.deepEqual(one.links, [urlOf(SD, 'commit', shaOf('b2'))]);
  assert.equal(one.reconstructed, true);
  assert.deepEqual(one.supported_by, [urlOf(SD, 'commit', shaOf('b1'))]);
  const two = eventOf(ev, 'pull request', 2);
  assert.deepEqual([two.who, two.session.id], ['orchestrator', 'session_CCC']);
  const pullsOf = (k) => eventOf(ev, 'commit', shaOf(k)).links;
  assert.deepEqual([pullsOf('b1'), pullsOf('b2'), pullsOf('c0'), pullsOf('top')], [[urlOf(SD, 'pull', 1)], [urlOf(SD, 'pull', 1)], [urlOf(SD, 'pull', 2)], []]);
  // the branch seen only through its pull request takes its agent and session too
  assert.equal(eventOf(ev, 'branch', 'claude/two').who, 'orchestrator');
  // the same requests as before: the pull requests, the commit list, the branches, and nothing for a pull request
  assert.deepEqual(d.asked.filter((x) => !/ poll$/.test(x)), [`${SD} pulls first`, `${SD} page-list ${shaOf('top')}`, `${SD} page-branches`]);
  assert.match(d.drawn(SD, { kind: 'event', id: one.id }), /builder/i);
  d.stop();
});

test('S-020 AC2: the pull request a merge commit names, in each form GitHub writes, and none where it names none', () => {
  assert.deepEqual(pullOfMessage('The desk opens faster (#71)\r\n\r\n## What this means for you\r\nFaster.\r\n'), { number: 71, title: 'The desk opens faster', ref: null, body: '## What this means for you\nFaster.' });
  assert.deepEqual(pullOfMessage('Merge pull request #41 from shumpmaster/build/builder/m1\n\nM1 fix-forward (N1)\n\nMore'), { number: 41, title: 'M1 fix-forward (N1)', ref: 'build/builder/m1', body: 'More' });
  assert.deepEqual(pullOfMessage('Merge pull request #43 from shumpmaster/x'), { number: 43, title: null, ref: 'x', body: '' });
  assert.deepEqual(pullOfMessage('Merge pull request #5: S-005 and S-006'), { number: 5, title: 'S-005 and S-006', ref: null, body: '' });
  for (const m of ['Merge item/Q-011 into main', 'Fix #12', 'See (#12) for more', '(#4)', '']) assert.equal(pullOfMessage(m), null, m);
});

test('S-020 AC2: a project whose pull requests the desk never reads shows its merged ones from their merge commits, marked reconstructed; an open one stays as GitHub gives it', async () => {
  const { commits } = line();
  const open = [{ number: 3, title: 'Three', state: 'open', created_at: '2026-12-02T09:00:00Z', body: '', head: { ref: 'claude/three', sha: 'e'.repeat(40), repo: { full_name: 'x' } }, base: { ref: 'main', repo: { default_branch: 'main' } } }];
  const d = liveDesk({ [OM]: { commits, open: () => open } });
  await d.open(OM);
  const ev = d.events(OM);
  const one = eventOf(ev, 'pull request', 1);
  assert.deepEqual([one.title, one.state_word, one.who, one.session.id, one.milestones], ['One', 'Merged', 'builder', 'session_BBB', ['M7']]);
  assert.equal(one.reconstructed, true);
  assert.deepEqual(one.supported_by, [urlOf(OM, 'commit', shaOf('m1')), urlOf(OM, 'commit', shaOf('b2'))], 'it names what it rests on');
  assert.deepEqual([one.occurred_at, one.recorded_at, one.outcome, one.plain_title], [NR, '2026-12-01T12:00:00Z', NR, NR], 'when it was opened is in no record');
  assert.equal(eventOf(ev, 'pull request', 2).title, 'Two');
  assert.equal(eventOf(ev, 'branch', 'claude/two').reconstructed, true);
  assert.deepEqual([eventOf(ev, 'pull request', 3).title, eventOf(ev, 'pull request', 3).reconstructed], ['Three', false]);
  assert.equal(ev.filter((e) => e.kind === 'pull request').length, 3, 'a direct commit whose title ends (#9) is no pull request');
  // the merges keep their own rows, now naming their pull requests
  assert.deepEqual(eventOf(ev, 'merge', shaOf('m1')).links, [urlOf(OM, 'pull', 1)]);
  assert.match(d.drawn(OM), /reconstructed/);
  assert.deepEqual(d.asked.filter((x) => !/ poll$/.test(x)), [`${OM} page-list ${shaOf('top')}`, `${OM} page-branches`], 'no read is added');
  d.stop();
});

test('S-020 AC2: two merges that name one pull request make one row, resting on both, with none of the fields they disagree on', async () => {
  const c = [commit('z2', ['z1', 'y2'], { message: 'Merge pull request #28 from shumpmaster/b', at: '2026-12-01T12:00:00Z' }), commit('z1', ['r', 'y1'], { message: 'Merge pull request #28 from shumpmaster/a\n\nA title', at: '2026-12-01T11:00:00Z' }),
    commit('y2', ['r'], { at: '2026-12-01T10:30:00Z' }), commit('y1', ['r'], { at: '2026-12-01T10:00:00Z' }), commit('r', [], { at: '2026-12-01T09:00:00Z' })];
  const d = liveDesk({ [OM]: { commits: c } });
  await d.open(OM);
  const rows = d.events(OM).filter((e) => e.kind === 'pull request');
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].title, rows[0].who, rows[0].recorded_at, rows[0].supported_by], [NR, NR, '2026-12-01T12:00:00Z', [urlOf(OM, 'commit', shaOf('z1')), urlOf(OM, 'commit', shaOf('z2'))]]);
  d.stop();
});

test('S-020 AC2, S-001 J12: past the newest 300 a merged pull request is drawn from its merge commit, one J12 reads by its own row, never both; while the read is not whole there is none', async () => {
  // 302 pull requests, each merged by a commit of its own
  const commits = [commit('r0', [], { at: '2026-11-01T00:00:00Z' })];
  const nodes = [];
  const time = (n) => new Date(Date.parse('2026-11-02T00:00:00Z') + n * 60_000).toISOString().replace('.000', '');
  for (let n = 1; n <= 302; n += 1) {
    const before = n === 1 ? 'r0' : `M${n - 1}`;
    commits.unshift(commit(`H${n}`, [before], { at: time(n) }));
    commits.unshift(commit(`M${n}`, [before, `H${n}`], { message: `From the merge ${n} (#${n})`, by: 'shumpmaster', at: time(n) }));
    nodes.unshift(pullNode(n, { title: `From J12 ${n}`, merge: `M${n}`, created: time(n), merged: time(n) }));
  }
  const rowsOf = (d) => d.events(SD).filter((e) => e.kind === 'pull request');
  const part = (i) => Object.assign(nodes.slice(i, i + 100), { hasNext: i + 100 < nodes.length });
  const cut = liveDesk({ [SD]: { commits, pulls: (after) => (after ? 'fails' : part(0)) } }); // its second page fails
  await cut.open(SD);
  assert.ok(rowsOf(cut).length > 0 && rowsOf(cut).every((e) => e.title.startsWith('From J12')), 'the read stopped before its end: what it did not reach is not read, never reconstructed');
  cut.stop();
  let step = 0;
  const d = liveDesk({ [SD]: { commits, pulls: () => { step += 100; return part(step - 100); } } });
  await d.open(SD, 8);
  const got = rowsOf(d);
  assert.equal(got.length, 302);
  assert.equal(new Set(got.map((x) => x.id)).size, 302, 'none doubled');
  assert.deepEqual(got.filter((x) => x.title.startsWith('From the merge')).map((x) => x.title).sort(), ['From the merge 1', 'From the merge 2']);
  assert.ok(got.filter((x) => x.title.startsWith('From the merge')).every((x) => x.reconstructed === true));
  assert.equal(d.asked.filter((x) => / pulls /.test(x)).length, 3, 'S-001\'s cap is not lifted: three pages');
  d.stop();
});

test('S-020 AC16, S-020:553: a failed read of the pull requests says so on the page in one line, the list drawn under it, and the line goes once they are read', async () => {
  const { commits } = line();
  let answer = 'fails';
  const d = liveDesk({ [SD]: { commits, pulls: () => answer } });
  await d.open(SD);
  const said = /Can’t read [^.]*pull requests since 12:0\d pm, so some may not show here\./;
  assert.match(d.drawn(SD), said);
  assert.equal(d.html(SD).split('data-k="tl-page-pulls-cant"').length, 2, 'once');
  assert.deepEqual(d.world().pages[projectOf(SD).repo].unread, { plan: false, records: false, branches: false }, 'the page is not held back');
  assert.ok(d.events(SD).length > 0 && d.events(SD).every((e) => e.kind !== 'pull request'));
  const since = said.exec(d.drawn(SD))[0];
  await d.minutes(7); // the next try fails too: still since the first
  assert.equal(d.asked.filter((x) => / pulls /.test(x)).length, 2);
  assert.ok(d.drawn(SD).includes(since));
  answer = [pullNode(1, { title: 'One', merge: 'm1' })];
  await d.minutes(12);
  assert.doesNotMatch(d.drawn(SD), /Can’t read/);
  assert.equal(eventOf(d.events(SD), 'pull request', 1).title, 'One');
  d.stop();
});

test('S-020 AC16, S-020:553: when only a later page of the pull requests fails, the first page\'s rows are drawn and the page still says some may not show', async () => {
  const { commits } = line();
  let second = 'fails';
  const d = liveDesk({ [SD]: { commits, pulls: (after) => (after ? second : Object.assign([pullNode(2, { title: 'Two', merge: 'm2' })], { hasNext: true })) } });
  await d.open(SD);
  const drawn = d.drawn(SD);
  assert.equal(eventOf(d.events(SD), 'pull request', 2).title, 'Two');
  assert.equal(eventOf(d.events(SD), 'pull request', 1), undefined, 'not read, so no row and no "not recorded"');
  assert.match(drawn, /Can’t read [^.]*pull requests since 12:0\d pm, so some may not show here\./);
  second = [pullNode(1, { title: 'One', merge: 'm1' })];
  await d.minutes(20);
  assert.doesNotMatch(d.drawn(SD), /Can’t read/);
  assert.equal(eventOf(d.events(SD), 'pull request', 1).title, 'One');
  d.stop();
});

test('S-020 AC9: home\'s strip draws the merges of every project whose list the device holds, ends where that read ends, and draws no empty strip for a project not opened here', async () => {
  const { commits } = line();
  const repos = { [SD]: { commits, pulls: () => [] }, [OM]: { commits } };
  const row = (d, name) => { const h = toHtml(d.home()); const i = h.indexOf(`data-k="tl-project-${projectOf(name).repo}"`); assert.ok(i > 0, `${name}'s row`); return h.slice(i, h.indexOf('</a>', i)); };
  const lineEnd = (h) => Number(/class="ln" x1="4" x2="([\d.]+)"/.exec(h)[1]);
  const d = liveDesk(repos);
  await d.open(null);
  for (const p of [SD, OM]) assert.doesNotMatch(row(d, p), /tl-strip/, 'no list held, nothing waiting: no strip that would read as two quiet weeks');
  await d.open(SD);
  assert.equal(row(d, SD).split('class="ev merge"').length, 4, 'its three merges');
  assert.equal(lineEnd(row(d, SD)), 252, 'read to now');
  assert.doesNotMatch(row(d, OM), /tl-strip/);
  assert.match(row(d, SD), /last moved/, 'the age stays the desk\'s own');
  d.stop();
  // a later opening, three days on: the kept list's dots, the line short of now
  const later = liveDesk(repos, { start: '2026-12-13T18:00:00Z', local: d.local, pageStore: d.pageStore });
  await later.open(null);
  assert.equal(row(later, SD).split('class="ev merge"').length, 4);
  assert.ok(lineEnd(row(later, SD)) < 200, 'the days since the kept read are not drawn as quiet');
  later.stop();
});

test('S-020 AC9: a wait on a project not opened here keeps its stretch on the strip, with no line behind it', () => {
  const p = { project: projectOf(SD).repo, read: { ok: '2026-12-10T18:00:00Z', failed: null }, events: [], strip: null, phase: null };
  const wait = { id: 'x', project: p.project, kind: 'gate', name: 'Launch gate', title: 'T', due_at: '2026-12-09T18:00:00Z', rank: 1 };
  const h = toHtml(homeNode(homeModel({ now: '2026-12-10T18:00:00Z', projects: [p], waiting: [wait] })));
  assert.match(h, /class="tl-strip"/);
  assert.match(h, /class="w"/);
  assert.doesNotMatch(h, /class="ln"/);
});

const LATER = '# Later work, not milestones yet\n- Ask or jot box (W1) · one box on the desk to ask · from: decisions/questions/P-001-trial-view-notes-2.md:164\n';
test('S-020 AC52, AC55: Ahead\'s "Not milestones yet" draws intake/later-work.md on the live page: its text is read once for each device and text, beside the desk\'s own read of it', async () => {
  const { commits } = line();
  const path = 'intake/later-work.md';
  const blob = shaOf(`blob ${LATER}`);
  const of = (d) => d.asked.filter((x) => x.includes(path) || x.includes(blob));
  const repos = { [SD]: { commits, files: { [path]: LATER }, pulls: () => [] } };
  const d = liveDesk(repos);
  await d.open(SD);
  const text = d.drawn(SD);
  assert.match(text, /Not milestones yet/);
  assert.match(text, /Ask or jot box/);
  assert.deepEqual(of(d), [`${SD} blob ${blob}`], 'the desk\'s own read of it, shared: no request more, and never its history');
  d.stop();
  const kept = d.pageStore.dump();
  const same = liveDesk(repos, { local: d.local, pageStore: memoryPageStore(kept), start: '2026-12-10T19:00:00Z' });
  await same.open(SD);
  assert.deepEqual(of(same), [], 'a later open reads nothing of it');
  assert.match(same.drawn(SD), /Ask or jot box/);
  same.stop();
  // a device whose read was kept before the desk read this file
  const old = structuredClone(kept);
  let cut = 0;
  for (const v of Object.values(old)) if (v && v.files && v.files[path]) { delete v.files[path]; delete v.texts[blob]; cut += 1; }
  assert.equal(cut, 1);
  const again = liveDesk(repos, { local: d.local, pageStore: memoryPageStore(old), start: '2026-12-10T19:00:00Z' });
  await again.open(SD);
  assert.deepEqual(of(again), [`${SD} page-blob ${blob}`]);
  assert.match(again.drawn(SD), /Ask or jot box/);
  again.stop();
});

// P-009 runs, then waits on a card (on a branch merged at w1m), and its status file is rewritten while it waits (w2);
// the card's file is not on main
const STATUS = (state, sessions) => `item = "P-009"\nkind = "project"\nstate = "${state}"\nstage = "spec"\ntier = "standard"\n${state === 'waiting-owner' ? 'gate = "stop"\ncard = 1\n' : ''}sessions = ${sessions}\nupdated = "2026-12-01T09:00:00Z"\n`;
const missing = () => {
  const at = (h) => ({ at: `2026-12-0${h}:00:00Z` });
  const c = { r: commit('sr', [], at('1T08')), s0: commit('s0', ['sr'], at('1T09')), w1: commit('w1', ['s0'], at('2T10')), w1m: commit('w1m', ['s0', 'w1'], { ...at('2T12'), message: 'Waits (#1)' }),
    w2: commit('w2', ['w1m'], at('3T09')), end: commit('end', ['w2'], at('4T09')) };
  const path = 'status/P-009.toml';
  return { path, c, commits: ['end', 'w2', 'w1m', 'w1', 's0', 'r'].map((k) => c[k]), files: { [path]: STATUS('waiting-owner', 3) }, histories: { [path]: [c.w2, c.w1, c.s0] },
    at: { [shaOf('w1m')]: { [path]: STATUS('waiting-owner', 2) }, [shaOf('s0')]: { [path]: STATUS('running', 1) } }, pulls: () => [] };
};

test('S-023 AC2, AC3: a missing card whose status file changed more than once is dated from the file\'s history, read in a further call only while the card is missing; nothing else that waits is held back', async () => {
  const m = missing();
  const d = liveDesk({ [SD]: m });
  await d.open(null);
  const model = homeModel(d.world().home);
  const e = model.rows.find((x) => x.id === 'status:P-009');
  assert.ok(e, `the wait is on the list: ${JSON.stringify(model.projects.map((p) => p.state))}`);
  assert.equal(e.due_at, '2026-12-02T12:00:00Z', 'when the merge brought the wait to main, not the later rewrite');
  const own = () => d.asked.filter((x) => /page-(history status|fileAt)/.test(x));
  assert.deepEqual(own(), [`${SD} page-history ${m.path}`, `${SD} page-fileAt ${m.path}`, `${SD} page-fileAt ${m.path}`], 'one history and two versions');
  await d.minutes(5);
  assert.equal(own().length, 3, 'once');
  d.stop();
  // no card missing: nothing of it is asked
  const card = { ...m, files: { [m.path]: STATUS('running', 3) } };
  const q = liveDesk({ [SD]: card });
  await q.open(null);
  assert.deepEqual(q.asked.filter((x) => /page-|status/.test(x)), []);
  q.stop();
});

test('S-023 AC3, S-020 AC16: a missing card\'s history that cannot be read is "Can\'t read", never "Checking" for good, and is tried again', async () => {
  const m = missing();
  let down = true;
  const d = liveDesk({ [SD]: { ...m, fails: (it) => down && it.k === 'fileAt' } });
  await d.open(null, 1);
  assert.equal(homeModel(d.world().home).projects[0].state, 'checking');
  await d.minutes(5);
  const p = homeModel(d.world().home).projects[0];
  assert.equal(p.state, 'cant');
  assert.equal(p.keptAt, '2026-12-10T18:00:00.000Z', 'since the first that failed');
  down = false;
  await d.minutes(2);
  const after = homeModel(d.world().home);
  assert.equal(after.projects[0].state, 'ok');
  assert.equal(after.rows[0].due_at, '2026-12-02T12:00:00Z');
  d.stop();
});

test('S-023 AC3: the function reads a status file at a commit, and no other path, for a missing card', async () => {
  const at = shaOf('w1m');
  assert.deepEqual(pageItemOf({ k: 'fileAt', path: 'status/P-009.toml', ref: at }), { k: 'fileAt', path: 'status/P-009.toml', ref: at });
  for (const path of ['status/../x.toml', 'src/config/projects.json', 'status/P-009.toml.bak']) assert.equal(pageItemOf({ k: 'fileAt', path, ref: at }), null, path);
  assert.equal(pageItemOf({ k: 'fileAt', path: 'status/P-009.toml', ref: 'main' }), null);
  // S-036: a record whose name holds a space is asked for as any other; never one that begins or ends with one
  assert.deepEqual(['library/facts/F a b.md', ' a.md', 'a.md ', 'a/../b c.md', 'a\nb.md'].map((path) => pageItemOf({ k: 'history', path, sha: at, page: 1 }) !== null), [true, false, false, false, false]);
  const seen = [];
  const fetchOf = async (url) => { seen.push(String(url)); return /\/commits\?/.test(url) ? response({ body: JSON.stringify([commit('w2', ['w1m'])]) }) : response({ body: 'state = "running"\n' }); };
  const r = await readBlobs({ project: projectOf(SD), blobs: [], history: [], compare: [], page: [{ k: 'fileAt', path: 'status/P-009.toml', ref: at }, { k: 'history', path: 'status/P-009.toml', sha: at, page: 1 }] },
    { token: 't', fetch: fetchOf, now: () => Date.parse('2026-12-10T18:00:00Z') });
  assert.deepEqual(r.page[0], { ok: true, text: 'state = "running"\n' });
  assert.deepEqual(r.page[1].commits.map((c) => [c.sha, c.parents]), [[shaOf('w2'), [{ sha: at }]]]);
  assert.equal(seen.length, 2, 'one request each');
  assert.ok(seen.some((u) => u.endsWith(`/contents/status/P-009.toml?ref=${at}`)));
});

const CASE_PATH = 'docs/gates/P-009/build-gate-1-case.md';
const VIEW_PATH = 'reviews/P-009/_build-gate-1-critic.md';
const Q_PATH = 'questions/Q-033-approve-s041.md';
const recorded = () => {
  const c = { r: commit('gr', [], { at: '2026-12-01T08:00:00Z' }), v: commit('gv', ['gr'], { at: '2026-12-02T08:00:00Z' }) };
  const files = { [CASE_PATH]: '# The case for building\n\nWhat the gate asks, in one paragraph.\n\n## Costs\n\nNone.\n',
    [VIEW_PATH]: '# The Critic on the case\n\nVerdict: PASS\n', [Q_PATH]: '# Approve it?\n\nAn old question, in its words.\n' };
  return { commits: [c.v, c.r], files, histories: Object.fromEntries(Object.keys(files).map((p) => [p, [c.v]])), pulls: () => [] };
};

test('S-020 AC13: a gate\'s case is named among its event\'s records and opens in the desk\'s reader, read when it is opened and not before, once', async () => {
  const r = recorded();
  const d = liveDesk({ [SD]: r });
  await d.open(SD);
  const view = d.events(SD).find((e) => e.id.endsWith(VIEW_PATH));
  assert.ok(view, 'the Critic\'s view is in the list');
  assert.ok(view.links.some((x) => x.startsWith(CASE_PATH)), `its case among its records: ${view.links}`);
  const caseBlob = `blob ${shaOf(`blob ${r.files[CASE_PATH]}`)}`;
  const reads = () => d.asked.filter((x) => x.includes(caseBlob.slice(5))).length;
  assert.equal(reads(), 0, 'not read before it is opened');
  const first = d.reader(SD, CASE_PATH);
  assert.match(first, /Checking Service-Desk…/);
  assert.doesNotMatch(first, /has not read/);
  await d.minutes(0);
  await new Promise((f) => { setImmediate(f); });
  assert.match(d.reader(SD, CASE_PATH), /The case for building.*What the gate asks, in one paragraph\..*Costs.*None\./s);
  await d.minutes(5);
  d.reader(SD, null);
  d.reader(SD, CASE_PATH);
  await d.minutes(2);
  assert.equal(reads(), 1, 'one request, once in an opening');
  assert.match(d.reader(SD, 'src/desk.js'), /has not read this file/, 'any other file is not read');
  await d.minutes(2);
  assert.equal(d.asked.filter((x) => /src\/desk/.test(x)).length, 0);
  d.stop();
});

test('S-020 AC13, AC16: an old question file opens in the reader; one GitHub does not answer says so, and is read once it does', async () => {
  const r = recorded();
  const d = liveDesk({ [OM]: r });
  await d.open(OM);
  assert.match(d.reader(OM, Q_PATH), /Checking Personal-Org-Operating-Model…|An old question/);
  await d.minutes(1);
  assert.match(d.reader(OM, Q_PATH), /An old question, in its words\./);
  d.stop();
  let down = true;
  const f = liveDesk({ [SD]: { ...r, fails: (it) => down && it.k === 'deskBlob' && it.sha === shaOf(`blob ${r.files[CASE_PATH]}`) } });
  await f.open(SD);
  f.reader(SD, CASE_PATH);
  await f.minutes(1);
  assert.match(f.reader(SD, CASE_PATH), /Checking Service-Desk…/);
  await f.minutes(5);
  assert.match(f.reader(SD, CASE_PATH), /can’t read this file right now/);
  down = false;
  await f.minutes(2);
  assert.match(f.reader(SD, CASE_PATH), /What the gate asks/);
  f.stop();
});

test('S-020 AC4: the timeline\'s key has its two rows, the seven GitHub kinds then the four of the records, each with its own mark and name, and opens the Words sheet in one tap; with no word yet of the checks and deploys it says none (S-036 AC5)', async () => {
  const { commits } = line();
  const d = liveDesk({ [SD]: { commits, pulls: () => [] } });
  await d.open(SD);
  const html = d.html(SD);
  const key = html.slice(html.indexOf('data-k="tl-key"'));
  assert.equal((html.match(/data-k="tl-key"/g) || []).length, 1);
  assert.match(key, /<a[^>]*href="#\/t\/words"/);
  const rows = key.split('data-k="tl-key-row"').slice(1).map((r) => [...r.matchAll(/data-kind="([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual(rows, [['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy'], ['gate', 'decision', 'research', 'stop']]);
  const marks = key.split('data-kind="').slice(1).map((k) => k.slice(k.indexOf('<svg'), k.indexOf('</svg>')));
  assert.equal(new Set(marks).size, 11, 'eleven different marks');
  assert.doesNotMatch(d.drawn(SD), /Checks and deploys/);
  // where the events it explains end: after At work now, above Ahead, in the list's own column
  const at = (k) => html.indexOf(`data-k="${k}"`);
  assert.ok(at('tl-list') < at('tl-at-work') && at('tl-at-work') < at('tl-key') && at('tl-key') < at('tl-ahead'), 'after At work now, above Ahead');
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  // measured in a browser: the seven end at 333 of 344 at 360 px, and hold one row to 414
  assert.match(css, /a\.tl-keylink \{[^}]*font: 400 11px\/14px/);
  assert.match(css, /\.tl-key \.kr \{[^}]*gap: 6px clamp\(4px,/);
  d.stop();
});

test('S-020 AC55: a pull request opened since the last read and then merged is never drawn as closed: the read the merge makes due says it is merged', async () => {
  const { commits } = line();
  const rest = { number: 3, title: 'Three', body: '', state: 'open', draft: false, created_at: '2026-12-10T12:00:00Z', merged_at: null, html_url: urlOf(SD, 'pull', 3), head: { ref: 'b3', sha: shaOf('t1') }, base: { ref: 'main', repo: { default_branch: 'main' } } };
  let [open, pulls] = [[], []];
  const repo = { commits, pulls: () => pulls, open: () => open };
  const d = liveDesk({ [SD]: repo });
  await d.open(SD);
  open = [rest];
  await d.minutes(2);
  assert.equal(eventOf(d.events(SD), 'pull request', 3).state_word, 'open');
  open = [];
  repo.commits = [commit('m3', ['top', 't1'], { message: 'Three (#3)', by: 'shumpmaster', at: '2026-12-10T18:05:00Z' }), commit('t1', ['top'], { at: '2026-12-10T12:00:00Z' }), ...commits];
  pulls = 'fails';
  await d.minutes(3);
  assert.notEqual(eventOf(d.events(SD), 'pull request', 3).state_word, 'closed', 'main moved as it left, so the desk cannot tell yet');
  assert.match(d.drawn(SD), /Can’t read [^.]*pull requests/);
  pulls = [pullNode(3, { title: 'Three', merge: 'm3', merged: '2026-12-10T18:05:00Z' })];
  await d.minutes(12);
  assert.equal(eventOf(d.events(SD), 'pull request', 3).state_word, 'Merged');
  d.stop();
});

// one pull request read as open while the page is shown, then gone from the open list as `gone(repo)` changes main
const restOf = (number, headSha, base = 'main') => ({ number, title: `Number ${number}`, body: '', state: 'open', draft: false, created_at: '2026-12-10T12:00:00Z', merged_at: null, html_url: `https://github.com/x/y/pull/${number}`,
  head: { ref: `b${number}`, sha: headSha }, base: { ref: base, repo: { default_branch: 'main' } } });
const ways = {
  merged: ['Merged', [commit('m3', ['top', 't1'], { message: 'Three (#3)', at: '2026-12-10T18:05:00Z' }), commit('t1', ['top'], { at: '2026-12-10T12:00:00Z' })]],
  'merged, its commit naming no number': ['Merged', [commit('m3x', ['top', 't1'], { message: 'Three', at: '2026-12-10T18:05:00Z' }), commit('t1', ['top'], { at: '2026-12-10T12:00:00Z' })]],
  'merged, named by two merges': ['Merged', [commit('m3b', ['m3a', 'u2'], { message: 'Again (#3)', at: '2026-12-10T18:06:00Z' }), commit('u2', ['m3a']), commit('m3a', ['top', 'u1'], { message: 'Three (#3)', at: '2026-12-10T18:05:00Z' }), commit('u1', ['top'])]],
  squashed: ['Merged', [commit('sq', ['top'], { message: 'Three (#3)', at: '2026-12-10T18:05:00Z' })]],
  closed: ['closed', []],
};
for (const name of [OM, SD]) {
  for (const [how, [word, added]] of Object.entries(ways)) {
    test(`S-020 AC2, AC55: in ${name}, a pull request ${how} while the desk is open is drawn "${word}", in one row, and never stays "open"`, async () => {
      const { commits } = line();
      let open = [restOf(3, shaOf('t1'))];
      // where J12 reads (v3), its read after the merge fails: what the desk holds says it
      let pulls = [];
      const repo = { commits, pulls: () => pulls, open: () => open };
      const d = liveDesk({ [name]: repo });
      await d.open(name);
      const rows = () => d.events(name).filter((e) => e.kind === 'pull request' && e.id.endsWith('/3'));
      assert.deepEqual(rows().map((e) => e.state_word), ['open']);
      open = [];
      repo.commits = [...added, ...commits];
      pulls = 'fails';
      await d.minutes(4);
      assert.deepEqual(rows().map((e) => e.state_word), [word]);
      assert.equal(rows()[0].title, 'Number 3', 'the words read while it was open');
      assert.equal(rows()[0].occurred_at, '2026-12-10T12:00:00Z');
      assert.equal(rows()[0].reconstructed, word === 'Merged');
      if (how === 'merged') assert.deepEqual(d.events(name).find((e) => e.kind === 'merge' && e.id.endsWith(shaOf('m3'))).links, [urlOf(name, 'pull', 3)], 'its merge row links to it');
      // reopened is only possible for one closed unmerged
      if (how === 'closed') { open = [restOf(3, shaOf('t1'))]; await d.minutes(2); assert.deepEqual(rows().map((e) => e.state_word), ['open']); }
      d.stop();
      // the next opening makes no second row
      const next = liveDesk({ [name]: repo }, { start: '2026-12-10T20:00:00Z', local: d.local, pageStore: d.pageStore });
      await next.open(name);
      assert.ok(next.events(name).filter((e) => e.kind === 'pull request' && e.id.endsWith('/3')).length <= 1);
      next.stop();
    });
  }
}

test('S-020 AC2: in a project whose pull requests are never read, one still open that a held merge commit names is one row, "open"', async () => {
  const { commits } = line();
  const d = liveDesk({ [OM]: { commits, open: () => [restOf(1, shaOf('b2'))] } });
  await d.open(OM);
  assert.deepEqual(d.events(OM).filter((e) => e.kind === 'pull request').map((e) => [e.id.split('/').pop(), e.state_word]).sort(), [['1', 'open'], ['2', 'Merged']]);
  d.stop();
});

test('S-020 AC55: one that left the open list as main moved, with nothing held that says it merged, is no longer "open": its state is not recorded', async () => {
  const { commits } = line();
  let open = [restOf(3, shaOf('t1'))];
  const repo = { commits, open: () => open };
  const d = liveDesk({ [OM]: repo });
  await d.open(OM);
  open = [];
  repo.commits = [commit('other', ['top'], { message: 'Another change', at: '2026-12-10T18:05:00Z' }), ...commits];
  await d.minutes(4);
  assert.equal(eventOf(d.events(OM), 'pull request', 3).state_word, NR);
  d.stop();
});

test('S-020 AC55: a pull request the kept list holds as open, closed while the desk was shut, reads closed at the next opening', async () => {
  const { commits } = line();
  let open = [restOf(3, shaOf('t1'))];
  const repo = { commits, pulls: () => [pullNode(3, { title: 'Number 3' })], open: () => open };
  const d = liveDesk({ [SD]: repo });
  await d.open(SD);
  d.stop();
  open = [];
  const next = liveDesk({ [SD]: repo }, { start: '2026-12-10T19:00:00Z', local: d.local, pageStore: d.pageStore });
  await next.open(SD, 1);
  assert.equal(eventOf(next.events(SD), 'pull request', 3).state_word, 'open', 'as last read until the next poll says main stood still');
  await next.minutes(4);
  assert.equal(eventOf(next.events(SD), 'pull request', 3).state_word, 'closed');
  assert.equal(next.asked.filter((x) => / pulls /.test(x)).length, 0, 'no read more');
  next.stop();
});

test('S-020 AC4, AC53 (DOM): the Words sheet opened from the key closes back to the page it was opened from, never home', async () => {
  const { commits } = line();
  const d = liveDesk({ [SD]: { commits, pulls: () => [] } });
  await d.open(SD);
  const at = addressOf(place('project', { project: projectOf(SD).repo }));
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?key=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, d.world()).node);
    const key = dom.document.querySelector('[data-k="tl-key-open"]');
    dom.document.dispatch('click', { target: key });
    dom.location.hash = key.getAttribute('href').replace(/^#/, '');
    dom.document.querySelector('section.tl').replaceWith(tl.view(dom.location.hash, d.world()).node);
    assert.ok(dom.document.querySelector('[data-k="tl-words"]'), 'Words is open');
    assert.equal(dom.document.querySelector('.tl-gl .tl-sheet-close').getAttribute('href'), at);
  } finally {
    dom.restore();
    d.stop();
  }
});

test('S-036 AC5: with no small file held, a pull request\'s sheet says its checks are not read yet, open or merged', async () => {
  const { commits } = line();
  for (const name of [OM, SD]) {
    const d = liveDesk({ [name]: { commits, pulls: () => [pullNode(1, { title: 'One', merge: 'm1' })], open: () => [restOf(5, shaOf('z'))] } });
    await d.open(name);
    for (const n of [1, 5]) {
      const said = d.drawn(name, { kind: 'event', id: eventOf(d.events(name), 'pull request', n).id });
      assert.match(said, /Its checks are not read yet\./, `${name} #${n}`);
      assert.doesNotMatch(said, /one by one/);
    }
    d.stop();
  }
  assert.equal(pageExtras('x/y', { checkPages: null }, null).pullChecks(5), null, 'the first read of the runs is still to come');
});

// #4 is built on #3's commits (t1) and merges; its merge commit names #4
const stacked = [commit('m4', ['top', 'v1'], { message: 'Four (#4)', at: '2026-12-10T18:20:00Z' }), commit('v1', ['t1']), commit('t1', ['top'], { at: '2026-12-10T12:00:00Z' })];
for (const name of [OM, SD]) {
  test(`S-020 AC55: in ${name}, a pull request closed unmerged stays closed when a later one built on its commits merges; closed at that same moment, it is never "Merged"`, async () => {
    for (const same of [false, true]) {
      const { commits } = line();
      let open = [restOf(3, shaOf('t1')), restOf(4, shaOf('v1'))];
      let pulls = [];
      const repo = { commits, pulls: () => pulls, open: () => open };
      const d = liveDesk({ [name]: repo });
      await d.open(name);
      const word = (n) => d.events(name).filter((e) => e.kind === 'pull request' && e.id.endsWith(`/${n}`)).map((e) => e.state_word);
      if (!same) { open = [restOf(4, shaOf('v1'))]; await d.minutes(4); assert.deepEqual(word(3), ['closed']); }
      open = [];
      repo.commits = [...stacked, ...commits];
      pulls = 'fails'; // in v3 the read that would say fails: what the desk holds says it
      await d.minutes(4);
      assert.deepEqual(word(4), ['Merged']);
      // the desk cannot tell a close from a merge there: v2.5 has no read to come, v3 waits for its own
      assert.deepEqual(word(3), [!same ? 'closed' : name === OM ? NR : 'open']);
      if (name === SD) {
        pulls = [pullNode(4, { title: 'Four', merge: 'm4', merged: '2026-12-10T18:20:00Z' }), { ...pullNode(3, { title: 'Three' }), state: 'CLOSED' }];
        await d.minutes(12);
        assert.deepEqual([word(3), word(4)], [['closed'], ['Merged']]);
      }
      d.stop();
    }
  });
}

test('S-020 AC55: two pull requests with one head commit, merged by a commit that names neither: which merged is not recorded; a closed one that main\'s own commit names is merged', () => {
  const c = [commit('mx', ['r0', 'h'], { message: 'Joined', at: '2026-12-02T00:00:00Z' }), commit('h', ['r0']), commit('r0', [])];
  const x = { number: 3, headSha: shaOf('h'), createdAt: '2026-12-01T00:00:00Z' };
  const of = (cs, pulls) => { const { named, byHead } = mergesOf(cs, cs[0].sha, lineMerges(cs, cs[0].sha), pulls)(x); return [named.length, byHead.length]; };
  assert.deepEqual(of(c, [x]), [0, 1]);
  assert.deepEqual(of(c, [x, { ...x, number: 4 }]), [0, 0]);
  assert.deepEqual(of([commit('sq3', ['r0'], { message: 'Three (#3)', at: '2026-12-02T00:00:00Z' }), c[2]], [x]), [1, 0]);
});

test('S-020 AC55: a pull request the desk confirmed closed stays closed even when a merge that names no number later joins exactly its commits', async () => {
  const { commits } = line();
  let open = [restOf(3, shaOf('t1'))];
  const repo = { commits, open: () => open };
  const d = liveDesk({ [OM]: repo });
  await d.open(OM);
  open = [];
  await d.minutes(4);
  repo.commits = [commit('mz', ['top', 't1'], { message: 'By hand', at: '2026-12-10T18:20:00Z' }), commit('t1', ['top']), ...commits];
  await d.minutes(4);
  assert.equal(eventOf(d.events(OM), 'pull request', 3).state_word, 'closed');
  d.stop();
});
