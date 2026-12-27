// Needs you (S-020: AC18, AC20, AC54, AC16, AC10; the owner's "Build it now", decisions/questions/P-005-needs-you.md; the
// library's NeedsTab): its "Waiting on you" is home's own rows, states, order and count, from J4's one list. The
// Builder's own tests; every record here is MADE UP.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from './helpers.mjs';
import { repo } from './fake-desk.mjs';
import { loadOpened } from './opened-helpers.mjs';
import { loadSandbox, byClass, findAll } from './sandbox-helpers.mjs';
import { memStore } from './wa-fixtures.mjs';
import { ranked, NR } from '../../src/lib/tl-waiting.js';
import { homeModel, homeNode, needsNode, panelNodes, bannerNodes, badgeOf } from '../../src/lib/tl-home.js';
import { shellTree, textOf, controlsOf, toHtml } from '../../src/lib/tl-shell.js';
import { place } from '../../src/lib/tl-address.js';
import { PLACE_KEY } from '../../src/lib/tl-place.js';

const NOW = '2026-12-07T17:25:00Z';
const ago = (min) => new Date(Date.parse(NOW) - min * 60000).toISOString();
const SD = 'shumpmaster/Service-Desk';
const ML = 'shumpmaster/Model-Lab';
const PF = 'shumpmaster/portfolio';
const entry = (o) => ({ project: SD, kind: 'question', name: 'Question', title: 'A question', due_at: ago(60), changed_at: ago(60), open_key: 'k', holds_up: NR, ...o });
const projects = (reads) => [SD, ML, PF].map((p, i) => ({ project: p, url: `https://github.com/${p}`, read: { ok: ago(1), failed: null, ...(reads && reads[i]) }, events: [], newest: null, phase: null }));
const draw = (m, screen) => shellTree({ place: place(screen), notFound: null, desk: { banners: bannerNodes(m.status), badge: badgeOf(m) } },
  { home: (pl, b) => homeNode(m, b), needs: (pl, b) => needsNode(m, b) });
const panel = (m) => ({ tag: 'section', attrs: {}, children: panelNodes(m) }); // S-028 AC4
const find = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) find(c, pred, out);
  return out;
};
const rowsOf = (tree) => find(tree, (x) => x.attrs.class === 'tl-prl-row').map(toHtml);
const headingOf = (tree) => find(tree, (x) => x.attrs.class === 'tl-prl-h').map(textOf);
const badges = (tree) => find(tree, (x) => x.attrs.class === 'tl-tbadge').map((x) => x.children.join('')); // hidden from screen readers: the tab's label carries it
const NOTHING = /nothing (needs|waits on) you/i;

// one of each of the nine kinds the timeline's screens draw (AC18's test), in two projects
const nine = () => ranked([
  entry({ id: 'P-005-dor-3', kind: 'gate', name: 'Gate', title: 'Into Design?', holds_up: { phase: 'Design', milestones: [] } }),
  entry({ id: 'P-005-stop-6', kind: 'card', name: 'Stop card', title: 'What next?', holds_up: { phase: null, milestones: ['M6', 'M7'] }, due_at: ago(9 * 1440) }),
  entry({ id: 'question:P-005-q', title: 'Which colour?', holds_up: { phase: null, milestones: ['M7'] }, due_at: ago(103) }),
  entry({ id: 'pr:12', kind: 'pull request', name: 'Pull request', title: 'Merge it?', project: ML }),
  entry({ id: 'deploy:5', kind: 'deploy', name: 'Deploy', title: 'Deploy it?', due_at: ago(5) }),
  entry({ id: 'handover:h', kind: 'handover', name: 'Start the next session', title: 'Go on', due_at: ago(4) }),
  entry({ id: 'ci-hold-a', kind: 'hold', name: 'Hold card', title: 'A held loop', due_at: ago(3) }),
  entry({ id: 'merge-b', kind: 'merge', name: 'Merge card', title: 'Merge by hand', due_at: ago(2) }),
  entry({ id: 'missing-c', kind: 'missing card', name: 'Missing card', title: 'A card went missing', project: ML, due_at: ago(1) }),
]);

// join-test: S-020/J4
test('AC18, AC20: Needs you\'s Waiting on you is the panel\'s rows, the same markup in the same order, and its sentence, heading and badge carry home\'s count', () => {
  const m = homeModel({ now: NOW, projects: projects(), waiting: nine() });
  const home = draw(m, 'home');
  const needs = draw(m, 'needs');
  assert.equal(rowsOf(needs).length, 9);
  assert.deepEqual(rowsOf(needs), rowsOf(panel(m)), 'each row whole: its number, words, state and buttons with where they go');
  assert.deepEqual(headingOf(needs), ['Waiting on you 9'], 'the only section: nothing else of the tab is drawn (M8)');
  assert.deepEqual([badges(needs), badges(home)], [['9'], ['9']]);
  const t = textOf(needs);
  assert.match(t, /^Live · as of 11:24 am This view cannot tell a stopped feed from a quiet one Needs you 9 things wait on you\. Waiting on you 9 Service-Desk Gate/);
  assert.doesNotMatch(t, NOTHING);
  assert.doesNotMatch(t, /answered|example|kicked back|being recorded|AI team/i, 'M8\'s sections are not hinted at');
  assert.ok(controlsOf(needs).some((c) => c.label === 'Needs you, 9 waiting'));
  assert.match(textOf(draw(homeModel({ now: NOW, projects: projects(), waiting: nine().slice(0, 1) }), 'needs')), /Needs you 1 thing waits on you\. Waiting on you 1 /);
});

test('AC54: nothing waits and every project read: "Nothing waits on you.", Waiting on you 0 over one line saying so, no badge, "Needs you, nothing waiting"', () => {
  const m = homeModel({ now: NOW, projects: projects(), waiting: [], feed: { feed: 'desk-notify', state: 'up', since: ago(9) } });
  const needs = draw(m, 'needs');
  assert.equal(textOf(needs), 'Live · as of 11:24 am Needs you Nothing waits on you. Waiting on you 0 Nothing waits on you in Service-Desk, Model-Lab, portfolio. Read 1 min ago, as of 11:24 am.');
  assert.deepEqual([rowsOf(needs), badges(needs)], [[], []]);
  assert.equal(find(needs, (x) => x.tag === 'ol').length, 0, 'no empty list');
  assert.ok(controlsOf(needs).some((c) => c.label === 'Needs you, nothing waiting'));
});

test('AC54: a project not yet read: never "nothing waits", never a 0; "Checking <project>…" in its place, and under the rows that are known', () => {
  const ps = projects([{}, {}, { ok: null }]);
  const none = draw(homeModel({ now: NOW, projects: ps, waiting: [] }), 'needs');
  assert.match(textOf(none), /Needs you Waiting on you Checking portfolio…$/);
  assert.doesNotMatch(textOf(none), NOTHING);
  assert.ok(controlsOf(none).some((c) => c.label === 'Needs you, not known yet'));
  assert.equal(badges(none).length, 0);
  const one = draw(homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ id: 'question:a' })]) }), 'needs');
  assert.match(textOf(one), /1 thing waits on you\. Waiting on you 1 .*Checking portfolio…$/);
  // S-023 AC3: a read that still lacks a record a due time needs is not finished either
  const half = projects();
  half[0].unfinished = true;
  assert.match(textOf(draw(homeModel({ now: NOW, projects: half, waiting: [] }), 'needs')), /Waiting on you Checking Service-Desk…$/);
  // nothing known at all
  assert.doesNotMatch(textOf(draw(homeModel({ now: null, projects: [], waiting: [] }), 'needs')), /nothing| 0/i);
});

test('AC16, AC54: a project that can\'t be read, or can\'t be shown: its rows stay as last read, marked; the sentence says it may hold more; never "nothing waits"', () => {
  const ps = projects([{}, { ok: ago(30), failed: ago(1) }]);
  const m = homeModel({ now: NOW, projects: ps, waiting: ranked([entry({ project: ML, id: 'question:Q-1' }), entry({ id: 'question:Q-2' })]) });
  const needs = draw(m, 'needs');
  assert.deepEqual(rowsOf(needs), rowsOf(panel(m)));
  const t = textOf(needs);
  assert.match(t, /2 things wait on you\. +Model-Lab can’t be read right now, so it may hold more\. Waiting on you 2 /);
  assert.match(t, /As last read, at 10:55 am: the desk can’t read Model-Lab now/);
  assert.match(t, /Model-Lab Can’t read since 10:55 am .*What waits on you there: Unknown while the desk can’t read it\. Try again Open on GitHub$/);
  const none = draw(homeModel({ now: NOW, projects: ps, waiting: [] }), 'needs');
  assert.match(textOf(none), /Needs you Model-Lab can’t be read right now, so it may hold more\. Waiting on you Model-Lab Can’t read since/);
  assert.doesNotMatch(textOf(none), NOTHING);
  assert.ok(controlsOf(none).some((c) => c.label === 'Needs you, not known yet'));
  const shown = projects();
  shown[1].cantShow = true;
  const err = textOf(draw(homeModel({ now: NOW, projects: shown, waiting: [] }), 'needs'));
  assert.match(err, /Model-Lab can’t be shown right now, so it may hold more\. Waiting on you Model-Lab Can’t show this project/);
  assert.doesNotMatch(err, NOTHING);
});

test('AC14, AC15: the Stopped and Late banners are drawn once, above what waits, and the live label says so', () => {
  const m = homeModel({ now: NOW, projects: projects([{ ok: ago(5) }, { ok: ago(6) }, { ok: ago(7) }]), waiting: nine(), feed: { feed: 'desk-notify', state: 'stopped', since: ago(9) } });
  const t = textOf(draw(m, 'needs'));
  assert.match(t, /^Stopped · as of 11:18 am Needs you Stopped since 11:16 am\. .* Late: the last read was 5 minutes ago\. .* 9 things wait on you\./);
  assert.equal(t.split('Stopped since').length, 2);
});

// ---------- on the page ----------
const repos = () => ({ 'Service-Desk': repo({ 'questions/P-005-open.md': '# Ruling needed: pick a colour\n', 'questions/P-005-two.md': '# Ruling needed: pick a size\n' }), 'Personal-Org-Operating-Model': repo({}), 'Model-Lab': repo({}) });
const pageRows = (app) => byClass(app.view, 'tl-prl-row').map((r) => [r.textContent, findAll(r, (e) => e.tag === 'a').map((a) => a.attrs.href)]);

test('the page: Needs you draws what waits from the desk\'s reads, a row opens its sheet, and going back to it finds it at its own address', async () => {
  const app = await loadSandbox({ config: CONFIG, repos: repos(), hash: '#/t/' });
  try {
    await app.advance(1000);
    assert.equal(pageRows(app).length, 0, 'home draws no waiting card (S-028 AC6)');
    assert.equal(byClass(app.view, 'tl-nbar').length, 0, 'nor the bar (S-040 AC1)');
    await app.go('#/t/needs');
    assert.equal(app.loc.hash, '#/t/needs');
    assert.equal(byClass(app.view, 'tl-nbar').length, 0, 'nor does the page that is that list');
    const home = pageRows(app);
    assert.equal(home.length, 2);
    assert.equal(byClass(app.view, 'tl-empty').length, 0, 'no empty frame');
    const href = home[0][1][0];
    await app.go(href);
    assert.equal(app.loc.hash, href);
    const sheet = byClass(app.view, 'tl-sheet');
    assert.equal(sheet.length, 1, 'the row\'s sheet is open');
    assert.match(sheet[0].textContent, /pick a (colour|size)/);
    await app.go('#/t/needs');
    assert.deepEqual(pageRows(app), home, 'Back: the same list');
    assert.equal(byClass(app.view, 'tl-sheet').length, 0);
  } finally {
    app.restore();
  }
});

/** A window that scrolls as a browser's does: no further than the page is long, and heard by its listeners in a later task. */
function scrolling(height = 1400) {
  const w = { app: null, height };
  w.to = (y) => {
    const v = Math.max(0, Math.min(w.height - window.innerHeight, Math.round(y)));
    if (v === window.scrollY) return;
    window.scrollY = v;
    setTimeout(() => { if (w.app) w.app.winEvent('scroll'); }, 0);
  };
  w.win = { scrollTo: (x, y) => w.to(y), scrollBy: (x, y) => w.to(window.scrollY + y) };
  return w;
}

test('AC10, AC48: a reload at #/t/needs keeps the address and the place; Back from a row\'s sheet ends where the owner was, on Needs you and on home', async () => {
  const device = memStore();
  device.setItem(PLACE_KEY, JSON.stringify({ address: '#/t/needs', at: { '#/t/needs': { y: 320 } }, typed: {} }));
  const w = scrolling(740);
  const app = await loadOpened({ config: CONFIG, repos: repos(), hash: '#/t/needs', store: device, navigation: 'reload', win: w.win });
  w.app = app;
  document.querySelector = () => null; // the timeline's own scroll listener looks for a project's list
  // the page is short until its rows are read, and the browser says so: that is not where the owner was
  Object.defineProperty(document.documentElement, 'scrollHeight', { get: () => w.height });
  const keptY = (a) => JSON.parse(device.getItem(PLACE_KEY)).at[a].y;
  try {
    await app.winEvent('scroll');
    await app.advance(250);
    assert.equal(keptY('#/t/needs'), 320, 'kept while the page is too short to hold it');
    w.height = 1400;
    await app.advance(130_000); // the next drawings, with the desk's next read
    assert.equal(app.loc.hash, '#/t/needs');
    assert.equal(byClass(app.view, 'tl-ny').length, 1);
    assert.equal(window.scrollY, 320, 'the reload ends where the owner was');
    let first = null;
    for (const [at, y] of [['#/t/needs', 300], ['#/t/', 410]]) {
      await app.go(at);
      await app.advance(1000);
      w.to(y);
      await app.advance(50); // tapped before the 200 ms the scroll is kept after
      const row = pageRows(app)[0]; // home draws no waiting card (S-028 AC6): its own address is used there
      const sheet = row ? row[1][0] : first;
      first = sheet;
      await app.go(sheet);
      assert.equal(window.scrollY, 0, `${at}: a place not seen before opens at its top`);
      await app.advance(1000);
      assert.equal(keptY(at), y, `${at}: kept as it was left, not as the sheet's place is`);
      await app.go(at);
      assert.equal(window.scrollY, y, `${at}: Back ends where the owner was`);
      await app.advance(1000);
      assert.deepEqual([window.scrollY, keptY(at)], [y, y], `${at}: and stays there`);
    }
    // a core screen opens at its top, as before
    await app.go('#/waiting');
    assert.equal(window.scrollY, 0);
  } finally {
    app.restore();
  }
});

test('RoundButton: Now is drawn on a project\'s page alone, takes a tap there, and is not on home or Needs you (S-020: "No dead control ships")', async () => {
  const app = await loadSandbox({ config: CONFIG, repos: repos(), hash: '#/t/' });
  const now = () => findAll(app.view, (e) => e.tag === 'button' && e.attrs['aria-label'] === 'Go to now');
  try {
    await app.advance(1000);
    assert.equal(now().length, 0, 'home');
    await app.go('#/t/needs');
    assert.equal(now().length, 0, 'Needs you');
    await app.go(`#/t/p/${encodeURIComponent(SD)}`);
    assert.equal(now().length, 1);
    assert.ok(!('disabled' in now()[0].attrs));
  } finally {
    app.restore();
  }
});
