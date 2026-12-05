// S-019 locked check. Check author, written from specs/S-019.md (frozen 2026-12-05 at draft 9, 5631ec2f; item/P-005
// at aeaf4bef) before any work exists. Stdlib only. It supersedes, for S-019, the tests of
// tests/acceptance/S-018/d3-j6-actions.test.mjs that the spec's section "Locked checks whose meaning S-019 changes" changes
// (specs/S-019.md:724): AC24's test (:102-126): the notice opens `#/t/p/<repo>/s/<kind>/<id>`, its pattern at :115, the address only.
// join-test: S-019/J6 (specs/S-019.md:661, which heads the join "J7"; README open point S19-1): below the copy,
// S-019's own checks of the three Open on GitHub pages, for a hold card, a merge card and a card that went missing.
// Below the marker line is S-018's file with only those tests kept, each address written out moved under `#/t/`
// (and `#\/` in a pattern under `#\/t\/`), and its imports of S-018's standing helpers naming S-018's files;
// nothing else differs (s019-ledger.test.mjs holds that). Its import of ./d2-lib.mjs or ./d3-lib.mjs is S-019's copy.
// The tests of the S-018 file not copied here stand and run from tests/acceptance/S-018/ (run.cjs).
// ---- copied from tests/acceptance/S-018/d3-j6-actions.test.mjs ----
// join-test: S-018/J6
// J6 — an action button -> the page where the owner finishes it (specs/S-018.md line 423; D3), with
// AC21 (line 185), AC24 (line 188) and AC22's device lanes (line 186).
// The adapter's kind `action-page` (d3-README.md) is handed a button and its target and returns the page
// it opens (`opens`), the text it copies (`copy`) and what it says (`says`); kind `notice-open` resolves a
// notice's open_key on a read's records; kind `action-lanes` gives the device's Waiting on you, Sent and
// Kicked back lanes and Answered. Every run refuses the network (d3-trap.mjs): the desk writes nothing to
// any repository (AC21). Real-on-real: real questions, cards, a pull request, a run, sessions and handovers
// (cases/d3-j6, each naming its source), and the J4 cases' records.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, waitingOf, clone, sameProject } from './d3-lib.mjs';

const cases = loadCases('d3-j6');
const show = (x) => JSON.stringify(x);

function result(data) {
  const r = runD3(data);
  for (const f of ['opens', 'copy', 'says']) if (!(f in r) || !(r[f] === null || typeof r[f] === 'string')) throw new Error(`case ${data.case}: result.${f} is not a string or null (d3-README.md, kind action-page)`);
  return r;
}
// GitHub's new-file page: https://github.com/<owner>/<repo>/new/<branch>[/<dir>]?filename=<path>[&value=<text>]
function newFile(url, project) {
  let u;
  try { u = new URL(url); } catch { return null; }
  const pre = `/${project}/new/`;
  if (u.origin !== 'https://github.com' || !u.pathname.startsWith(pre)) return null;
  const rest = decodeURIComponent(u.pathname.slice(pre.length)).split('/').slice(1).join('/');
  const fn = u.searchParams.get('filename') || '';
  return { file: [rest, fn].filter(Boolean).join('/'), value: u.searchParams.get('value') };
}
// The handover's start prompt (Words used throughout): the text under `## Start prompt for the next session`
// up to the next heading of the same level or the file's end; with no such heading, the whole file.
function startPrompt(text) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => /^## Start prompt for the next session\s*$/.test(l));
  if (i < 0) return text;
  let j = lines.findIndex((l, k) => k > i && /^## /.test(l));
  if (j < 0) j = lines.length;
  return lines.slice(i + 1, j).join('\n');
}
const squash = (s) => String(s).replace(/\s+/g, ' ').trim();

for (const { file, data } of cases) {
}

// AC21: the desk holds no key that can write, and writes nothing: every action ran with the network refused
// (runD3 fails a case that reaches for it). This test only makes that explicit across every button.

// AC24: a notice opens the desk at the step's address (J13: `#/t/p/<repo>/s/<kind>/<id>`), in its context; a
// step no longer waiting is said to be so.
function noticeOpen(name, from, openKey) {
  const base = caseByName('d3-j4', from);
  return runD3({ case: `S018-D3-AC24-${name}`, kind: 'notice-open', open_key: openKey, now: base.now, projects: base.projects,
    about: `open a notice on ${from}'s records`, spec: ['AC24 line 188', 'J13 line 430'] });
}
test('AC24: a notice for a waiting step opens its sheet\'s address; once the step is answered, the desk says it is no longer waiting', () => {
  const b = caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17');
  const entry = waitingOf(b).waiting.find((e) => e.id === 'P-005-stop-6');
  assert.ok(entry, 'P-005-stop-6 is on case B\'s list');
  const r1 = noticeOpen('waiting', 'S018-D3-J4-sd-2026-11-17', entry.open_key);
  const m = /^#\/t\/p\/(.+)\/s\/([^/]+)\/([^/]+)$/.exec(String(r1.address));
  assert.ok(m, `address ${show(r1.address)} is not #/t/p/<repo>/s/<kind>/<id> (J13)`);
  assert.ok(sameProject(decodeURIComponent(m[1]), entry.project), `address names project ${m[1]}`);
  assert.equal(decodeURIComponent(m[2]), 'card', 'the sheet kind for a stop card');
  assert.equal(decodeURIComponent(m[3]), 'P-005-stop-6');
  assert.equal(r1.waiting, true);
  const r2 = noticeOpen('answered', 'S018-D3-J4-sd-2026-11-18-answered', entry.open_key);
  assert.equal(r2.waiting, false, 'decisions/P-005/stop-6.md is on main at 5a29e1ec');
  assert.ok(typeof r2.says === 'string' && r2.says.length > 0, 'the desk says the step is no longer waiting (AC24)');
  assert.ok(String(r2.address).endsWith('/P-005-stop-6'), 'it still opens the step, shown as done, with its record (AC24)');
});

// AC22's device lanes: Sent, being recorded; Kicked back after about 5 minutes with no record; never back to
// Waiting on you; neither lane changes the waiting list; a landed record joins Answered.
// ---- S-019's own checks: join-test: S-019/J6 (specs/S-019.md:661, :742) ----
// "Since S-019, the three kinds J4 adds each have one action, Open on GitHub, the page today's desk opens for it: a
// hold card, the latest governance run on the head, else its workflow's page (…/actions/workflows/governance.yml);
// a merge card, its card file on main; a card that went missing, its item's status file on main."
// Real-on-real: S-019's cases/j4 (README.md, "S-019's cases"): Service-Desk's main at 40d198f0 with its real hold
// card and the real governance run on that head (46428537474); the same records with that run not got (the
// workflow's page); main at 2730c0ce with the sample merge card on Q-028's real tip; main at 821406df altered so
// P-004's card is missing. The entry is the one the desk's own list gives (J4). `action-page`'s target for these
// kinds is `{ "kind", "id" }` with the case's `projects` (README.md, S-019's additions).
import { case19 } from './s019-lib.mjs';

function openOnGitHub(data, kind, label) {
  const e = waitingOf(data).waiting.find((x) => x.kind === kind);
  assert.ok(e, `${data.case}: J4 lists no ${kind} entry`);
  const r = result({ case: `${data.case}~j6-${label}`, kind: 'action-page', button: 'Open on GitHub', project: e.project, now: data.now,
    target: { kind, id: e.id }, projects: data.projects, about: `Open on GitHub on ${e.id}`, spec: ['J6 specs/S-019.md:661'] });
  return { e, r };
}
const repoOf = (data) => data.projects[0].project;
const blobOn = (url, repo, main, file) => {
  let u;
  try { u = new URL(url); } catch { return false; }
  const m = new RegExp(`^/${repo}/blob/([^/]+)/(.+)$`).exec(u.pathname);
  return u.origin === 'https://github.com' && !!m && (m[1] === 'main' || (m[1].length >= 7 && main.startsWith(m[1]))) && decodeURIComponent(m[2]) === file;
};

test('J6: a hold card\'s Open on GitHub opens the latest governance run on the head, else the governance workflow\'s page', () => {
  const data = case19('j4', 'S019-J4-sd-hold-open');
  const repo = repoOf(data);
  const { r } = openOnGitHub(data, 'hold', 'hold');
  assert.equal(r.opens, `https://github.com/${repo}/actions/runs/46428537474`, 'the latest governance run on 40d198f0, the head');
  const none = clone(data);
  none.case = `${data.case}~no-run`;
  none.projects[0].runs = [];
  none.projects[0].not_got = [...(none.projects[0].not_got || [])];
  const { r: r2 } = openOnGitHub(none, 'hold', 'hold-no-run');
  assert.equal(r2.opens, `https://github.com/${repo}/actions/workflows/governance.yml`, 'with no governance run on the head, the workflow\'s page');
});

test('J6: a merge card\'s Open on GitHub opens its card file on main', () => {
  const data = case19('j4', 'S019-J4-sd-merge-by-hand');
  const { e, r } = openOnGitHub(data, 'merge', 'merge');
  assert.ok(blobOn(r.opens, repoOf(data), data.projects[0].main, `queue/${e.id}.md`), `${show(r.opens)} is not queue/${e.id}.md on main`);
});

test('J6: a card that went missing\'s Open on GitHub opens its item\'s status file on main', () => {
  const data = case19('j4', 'S019-J4-sd-missing-card');
  const { e, r } = openOnGitHub(data, 'missing card', 'missing');
  assert.equal(e.id, 'status:P-004');
  assert.ok(blobOn(r.opens, repoOf(data), data.projects[0].main, 'status/P-004.toml'), `${show(r.opens)} is not status/P-004.toml on main`);
});
