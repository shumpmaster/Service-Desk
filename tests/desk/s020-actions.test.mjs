// J6, AC21 (S-020): where the buttons the timeline draws lead. The sheets are drawn from real records (the locked J4
// cases' files, read only) and, where marked, from records MADE UP here; the adapter's `action-page` answer for each
// button (tests/desk/S-018/action.mjs) is held to what those sheets draw.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { waitSheet, holdPageOf, pageExtras, NR } from '../../src/lib/tl-sheets.js';
import { overlayOf } from '../../src/lib/tl-page.js';
import { homeModel } from '../../src/lib/tl-home.js';
import { textOf } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { memoryStore } from '../../src/lib/tl-place.js';
import { installDom } from './fake-dom.mjs';
import { actionOf, nodesOf } from './S-018/action.mjs';
import { drawnAt, viewsOf } from './S-018/view.mjs';
import { run } from './S-018/adapter.mjs';

const REPO = 'shumpmaster/Service-Desk';
const NOW = '2026-12-21T15:00:00Z';
const HEAD = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const caseOf = (path) => JSON.parse(readFileSync(new URL(`../acceptance/${path}.json`, import.meta.url), 'utf8'));
/**
 * A locked J4 case, with one commit MADE UP, older than the main line the case holds, that adds the records whose own adding commit the case leaves out (the
 * locked runner reads those from the repository's history, which this suite has not): with none the project would be
 * "Checking" and draw no rows. The records themselves are the case's own.
 */
const whole = (path) => {
  const c = caseOf(path);
  const lacks = run({ ...c, kind: 'waiting-list' }).checking.flatMap((x) => x.needs.flatMap((n) => n.needs)).map((w) => (/^the main-line commit adding (\S+)$/.exec(w) || [])[1]);
  const date = new Date(Math.min(Date.parse(c.now), ...c.projects[0].commits.map((x) => Date.parse(x.commit.committer.date))) - 3 * 3600e3).toISOString();
  const who = { name: 'made up', email: 'made-up@agents.invalid', date };
  c.projects[0].commits.push({ sha: 'c'.repeat(40), commit: { author: who, committer: who, message: 'Made up: the records the case leaves undated' }, parents: [{ sha: 'd'.repeat(40) }],
    files: lacks.map((filename) => ({ filename, status: 'added' })) });
  return c;
};
const href = (tree, k) => nodesOf(tree, (x) => x.attrs['data-k'] === k)[0].attrs.href;
const gh = (tree) => href(tree, 'tl-open-github');
const entry = (id, kind, name) => ({ id, project: REPO, kind, name, title: 't', holds_up: NR, due_at: '2026-12-20T10:00:00Z' });
const newFile = (url) => { const u = new URL(url); return { at: u.origin + u.pathname, file: u.searchParams.get('filename'), first: u.searchParams.get('value').split('\n')[0], value: u.searchParams.get('value') }; };

// ---------- the answers, on the real records ----------
// each step, on the records that held it, with the choices J6's cases press
const REAL = [
  ['S018-D3-J4-sd-2026-11-17', 'question', 'question:P-005-s012-pr-return', { question: 'P-005-s012-pr-return' }, ['A', 'B'], 'decisions/questions/P-005-s012-pr-return.md'],
  ['S018-D3-J4-sd-2026-11-17', 'card', 'P-005-stop-6', { card: 'P-005-stop-6' }, ['criteria-wrong', 're-specify'], 'decisions/P-005/stop-6.md'],
  ['S018-D3-J4-sd-main', 'card', 'P-004-dor-fail-1', { card: 'P-004-dor-fail-1' }, ['resubmit'], 'decisions/P-004/dor-fail-1.md'],
  ['S018-D3-J4-sd-2026-11-12-failure', 'card', 'P-003-failure-15', { card: 'P-003-failure-15' }, ['re-specify'], 'decisions/P-003/failure-15.md'],
  ['S018-D3-J4-sd-2026-11-13', 'gate', 'P-005-dor-3', { card: 'P-005-dor-3' }, ['proceed', 'hold', 'recycle', 'kill'], 'decisions/P-005/dor-3.md'],
];
for (const [name, kind, id, target, choices, file] of REAL) {
  test(`J6, AC21: ${id}'s sheet, on its real records, opens GitHub's new-file page for ${file} with each choice filled in, and the adapter says the same`, () => {
    const c = whole(`S-018/cases/d3-j4/${name}`);
    const tree = drawnAt(c, addressOf(place('project', { project: REPO, sheet: { kind, id } }))).tree;
    for (const choice of choices) {
      const row = nodesOf(tree, (x) => x.attrs['data-choice'] === choice)[0];
      assert.ok(row, `${choice} is offered`);
      const got = newFile(href(row, 'tl-answer'));
      assert.deepEqual([got.at, got.file, got.first], [`https://github.com/${REPO}/new/main`, file, `${kind === 'question' ? 'Ruling' : 'Decision'}: ${choice}`]);
      assert.ok(!/^Proxy:/m.test(got.value), 'never by proxy');
      const button = kind === 'gate' ? choice[0].toUpperCase() + choice.slice(1) : 'Answer';
      // the adapter with the real record handed in: the sheet's own link, whole
      const files = c.projects[0].files;
      assert.equal(actionOf({ button, project: REPO, now: c.now, target: { ...target, choice }, files }).opens, href(row, 'tl-answer'));
      // and as the locked case asks it, with no record: the same page, file and answer line
      const bare = newFile(actionOf({ button, project: REPO, now: c.now, target: { ...target, choice }, files: {} }).opens);
      assert.deepEqual([bare.at, bare.file, bare.first], [got.at, got.file, got.first]);
    }
  });
}

test('J6: a choice the record handed in does not offer has no button, so the adapter answers nothing', () => {
  const files = caseOf('S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-17').projects[0].files;
  assert.equal(actionOf({ button: 'Answer', project: REPO, now: NOW, target: { card: 'P-005-stop-6', choice: 'resubmit' }, files }), null);
});

// ---------- Open on GitHub ----------
// MADE UP runs
const wfRun = (id, n, over = {}) => ({ id, name: 'governance', path: '.github/workflows/governance.yml', run_number: n, head_sha: HEAD, status: 'completed', conclusion: 'failure',
  html_url: `https://github.com/${REPO}/actions/runs/${id}`, ...over });
const HOLD = entry('ci-hold-0123456789ab', 'hold', 'Hold card');
const WORKFLOW = `https://github.com/${REPO}/actions/workflows/governance.yml`;

test('J6: on the page as the desk makes it, a hold card\'s Open on GitHub opens the latest governance run on the head, never an older head\'s or another workflow\'s; with none, the workflow\'s page', async () => {
  const { pageOf } = await import('../../src/public/timeline.js');
  const opened = (runs) => {
    const snap = { head: HEAD, checkPages: runs && [JSON.stringify({ workflow_runs: runs })] };
    const home = homeModel({ now: NOW, projects: [{ project: REPO, url: `https://github.com/${REPO}`, read: { ok: NOW, failed: null }, events: [] }], waiting: [HOLD] });
    const world = { pages: { [REPO]: { events: [], levels: [], files: {}, sessions: [], runsActive: [], ...pageExtras(REPO, snap, null) } } };
    return gh(overlayOf(pageOf(place('project', { project: REPO, sheet: { kind: 'hold', id: HOLD.id } }), world, home, null)).node);
  };
  const runs = [wfRun(11, 3), wfRun(12, 5), wfRun(13, 4), wfRun(14, 9, { head_sha: OLD }), wfRun(15, 8, { path: '.github/workflows/tests.yml', name: 'tests' })];
  assert.equal(opened(runs), `https://github.com/${REPO}/actions/runs/12`);
  assert.equal(opened(runs.slice(3)), WORKFLOW, 'no governance run on the head');
  assert.equal(opened([]), WORKFLOW);
  assert.equal(opened(null), WORKFLOW, 'the runs not read yet');
  assert.equal(holdPageOf(REPO, []), WORKFLOW);
});

test('J6, AC21: Open on GitHub opens the thing that waits: a pull request at its page, a deploy at its run, a merge card and a missing card at their record on main; never just the project', () => {
  const at = (e) => gh(waitSheet(e, { now: NOW, closeHref: '#/t/', files: {}, url: `https://github.com/${REPO}` }).node);
  assert.equal(at(entry('pr:473', 'pull request', 'Pull request')), `https://github.com/${REPO}/pull/473`);
  assert.equal(at(entry('deploy:45202613953/1', 'deploy', 'Deploy')), `https://github.com/${REPO}/actions/runs/45202613953`);
  assert.equal(at(entry('Q-028-merge-by-hand', 'merge', 'Merge by hand')), `https://github.com/${REPO}/blob/main/queue/Q-028-merge-by-hand.md`);
  assert.equal(at(entry('status:P-004', 'missing card', 'Card file not found')), `https://github.com/${REPO}/blob/main/status/P-004.toml`);
  assert.equal(at(entry('P-005-stop-6', 'card', 'Stop card')), `https://github.com/${REPO}/blob/main/queue/P-005-stop-6.md`);
});

// ---------- the other buttons ----------
test('AC21: Try again names the project it reads, and its tap opens the page again, which reads every project now; it opens no page elsewhere', async () => {
  const r = actionOf({ button: 'Try again', project: REPO, now: NOW, target: { project: REPO } });
  assert.deepEqual(r, { opens: null, copy: null, says: null, reads: [REPO] });
  const dom = installDom({ hash: '#/t/' });
  try {
    const { createTimeline } = await import('../../src/public/timeline.js');
    createTimeline(memoryStore({}));
    const b = dom.document.createElement('button');
    b.setAttribute('data-again', REPO);
    dom.document.body.append(b);
    dom.document.dispatch('click', { target: b });
    assert.equal(dom.location.reloads, 1);
  } finally { dom.restore(); }
});

test('J6: a button the timeline does not draw yet (M8\'s) is answered with nothing, so its locked check stays red', () => {
  for (const [button, target] of [['Merge', { pull: 66 }], ['Not yet', { pull: 66 }], ['Approve', { run: 5, attempt: 1 }], ['Hold', { run: 5, attempt: 1 }],
    ['Send your words', { question: 'P-005-x', words: 'Two waits.' }], ['Start the next session', { handover: 'docs/handoff/x.md', session: NR }]]) {
    const r = run({ kind: 'action-page', button, project: REPO, now: NOW, target, files: {} });
    assert.equal(r.not_built, true, button);
    assert.ok(!('opens' in r), button);
  }
});

// ---------- the counts ----------
test('AC18, AC58: the adapter\'s views are read off the places as drawn: the rows, the pills, the badge and the sentence for what waits, and the calm line, 0 and no row for nothing', () => {
  const c = whole('S-018/cases/d3-j4/S018-D3-J4-sd-2026-11-17');
  const v = viewsOf(c);
  assert.ok(v.home.length > 1);
  assert.equal(v.home[0].project, REPO);
  assert.ok([...v.home, ...v.needs].every((x) => x.state === 'waiting on you'), 'each row draws its wait in the waiting colour, J2\'s state (AC20)');
  assert.deepEqual(v.needs, v.home);
  assert.deepEqual([v.badge, v.pills], [v.home.length, { [REPO]: v.home.length }]);
  assert.equal(v.sentence, `${v.home.length} things need you , in 1 project. Start at the top.`);
  const none = viewsOf({ now: NOW, projects: [{ project: REPO, main: HEAD, files: {}, commits: [] }] });
  assert.deepEqual([none.home, none.needs, none.badge, none.pills], [[], [], 0, { [REPO]: 0 }]);
  assert.match(none.sentence, /^Nothing needs you\./);
});
