// The page's rows and a step that no longer waits (S-020 M7; docs/briefs/P-005-m7-rows-builder.md). The Builder's own
// tests. Every record here is MADE UP, but for the locked case of the last test but one.
//  - ShortCard on the list (AC55, T11): each row says what its event changed, or "not recorded"; an event's address opens
//    on its row, however far back, with the step rolled into another shown there;
//  - PlainTitle's line (AC55, T12, T16): what the project is for, what a sprint is, and a sprint's branch;
//  - J13, AC24, AC48: a step no longer waiting opens its sheet as done, or as no longer on the list, with its record.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageModel, pageNode, pagePlaces, drawnRows, overlayOf, hasStep, NR } from '../../src/lib/tl-page.js';
import { aboutSheet, purposeOf } from '../../src/lib/tl-ahead.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { resolvePlace, addressOf, place } from '../../src/lib/tl-address.js';
import { numberEvents } from '../../src/lib/eventnumbers.js';
import { deskWorld } from '../../src/public/timeline.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const iso = (t) => new Date(t).toISOString().replace('.000Z', 'Z');
const ev = (k, over = {}) => ({
  id: `${REPO}/commit/${String(k).padStart(40, '0')}`, project: REPO, kind: 'commit', kind_name: null, title: `Commit ${k}`, plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'builder', on_behalf_of: null, writer: 'agent builder',
  occurred_at: iso(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000), recorded_at: iso(Date.parse('2026-12-01T12:00:00Z') + k * 1800_000),
  offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: `https://github.com/${REPO}/commit/${k}`,
  links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const PLAN = { 'docs/projects/P-001.md': '# P-001\n\npurpose: One place to see what waits on me.\n\n## 3. The plan\n- The first thing (M1) · done when it is · phase: Build · sprints: PR #10, PR #11\n\n## 4. Next\n' };
const NOPLAN = { 'docs/projects/P-001.md': PLAN['docs/projects/P-001.md'].replace(/purpose:.*\n/, '') };
const SPRINTS = [10, 11].map((k) => ({ code: `PR #${k}`, milestone: 'M1', pull: String(k), holds: (e) => e.links.some((l) => l.endsWith(`/pull/${k}`)) }));
const model = (events, over = {}) => {
  const levels = [];
  numberEvents(events, () => over.files || PLAN, () => SPRINTS, levels);
  return pageModel({ now: NOW, project: REPO, events, levels, files: PLAN, sessions: [], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], ...over });
};
const all = (node, pred, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) all(c, pred, out);
  return out;
};
const rowOf = (m, id) => all(pageNode(m), (x) => x.attrs['data-event'] === id)[0];
const lineOf = (row) => all(row, (x) => /^oc\b/.test(x.attrs.class || '')).map(textOf);

test('ShortCard on the list: each row says under its title what its event changed, as its record gives it, else "What it changed: not recorded"', () => {
  const events = [ev(1), ev(2, { outcome: 'The desk now opens on the newest work.' })];
  const m = model(events);
  assert.deepEqual(lineOf(rowOf(m, events[0].id)), [`What it changed: ${NR}`]);
  assert.deepEqual(lineOf(rowOf(m, events[1].id)), ['The desk now opens on the newest work.']);
  const row = rowOf(m, events[1].id);
  const parts = all(row, (x) => /^(t|oc|st)\b/.test(x.attrs.class || '')).map((x) => x.attrs.class.split(' ')[0]);
  assert.deepEqual(parts, ['t', 'oc'], 'right after the title; a plain state is on the small line (EventWeight v37)');
  const p = pagePlaces(m);
  assert.equal(p[`row outcome ${events[0].id}`], NR);
  assert.equal(p[`row outcome ${events[1].id}`], 'The desk now opens on the newest work.');
});

test('the places name only the rows drawn: none for a row under a closed fold or before the window', () => {
  const events = Array.from({ length: 50 }, (_, k) => ev(k + 1));
  const m = model(events);
  const named = Object.keys(pagePlaces(m)).filter((k) => k.startsWith('row outcome ')).map((k) => k.slice(12));
  assert.deepEqual(named, drawnRows(m).filter((r) => r.item === 'event').map((r) => r.event));
  assert.equal(named.length, 20);
});

test('J13: an event\'s address draws its row however far back it is, as its ShortCard: its title and what it changed', () => {
  const events = Array.from({ length: 50 }, (_, k) => ev(k + 1, k === 1 ? { plain_title: 'The desk reads faster', outcome: 'A page opens in two seconds.' } : {}));
  const m = model(events, { event: events[1].id });
  const row = rowOf(m, events[1].id);
  assert.ok(row, 'the row the address names is drawn');
  assert.ok(textOf(row).includes('The desk reads faster') && textOf(row).includes('A page opens in two seconds.'));
  const p = pagePlaces(m);
  assert.equal(p['short card title'], 'The desk reads faster');
  assert.equal(p['short card outcome'], 'A page opens in two seconds.');
  assert.ok(!('short card title' in pagePlaces(model(events))), 'no address at an event: no short card');
});

test('an address at a step rolled into another opens the row that holds it, unfolded, with what the step changed', () => {
  const top = ev(2);
  const events = [ev(1, { rolls_into: top.id, title: 'The small step', outcome: 'It fixed a word.' }), top];
  const m = model(events, { event: events[0].id });
  const line = (mm) => all(rowOf(mm, top.id), (x) => x.attrs['data-roll'] === top.id)[0];
  assert.equal(line(m).attrs['aria-expanded'], 'true');
  assert.ok(textOf(rowOf(m, events[0].id)).includes('It fixed a word.'));
  assert.equal(pagePlaces(m)['short card outcome'], 'It fixed a word.');
  assert.equal(line(model(events)).attrs['aria-expanded'], 'false', 'folded without the address');
});

test('the project\'s line: its one plan\'s `purpose:` at the head of the list and in About, "not recorded" with none, the template\'s own, or several plans', () => {
  const line = (m) => textOf(all(pageNode(m), (x) => x.attrs['data-k'] === 'tl-project-line')[0]);
  const m = model([ev(1)]);
  assert.equal(line(m), 'Desk: One place to see what waits on me.');
  assert.equal(pagePlaces(m)['project line'], 'One place to see what waits on me.');
  assert.ok(textOf(aboutSheet(m).node).includes('One place to see what waits on me.'), 'About says the same');
  const none = model([ev(1)], { files: NOPLAN });
  assert.equal(line(none), `Desk, what it is for: ${NR}`);
  assert.equal(pagePlaces(none)['project line'], NR);
  assert.equal(purposeOf({ 'docs/projects/P-001.md': '# P-001\n\npurpose: <one sentence>\n\n## 1. x\n' }), null);
  assert.equal(purposeOf({ ...PLAN, 'docs/projects/P-002.md': '# P-002\n' }), null, 'no record says which plan is the project\'s');
  // the portfolio keeps no list; its line is still said. Nothing is said while the list is unread
  const pf = pageModel({ now: NOW, project: 'acme/portfolio', events: null, levels: [], files: {}, sessions: [], runsActive: null, lists: false, read: { ok: NOW, failed: null }, waiting: [] });
  assert.equal(line(pf), `portfolio, what it is for: ${NR}`);
  const unread = model([], { events: null, sessions: null });
  assert.equal(all(pageNode(unread), (x) => x.attrs['data-k'] === 'tl-project-line').length, 0);
  assert.ok(!('project line' in pagePlaces(unread)));
});

test('a sprint\'s heading says what it is ("not recorded") and its branch as GitHub gives it; a branch still being read is not called "not recorded"', () => {
  const events = [10, 11].map((k) => ev(k, { milestones: ['M1'], links: [`https://github.com/${REPO}/pull/${k}`] }));
  const over = { view: { open: 'all' }, pullHead: (k) => (k === 10 ? 'orch/first' : null) };
  const heads = (m) => all(pageNode(m), (x) => /\bsprint\b/.test(x.attrs.class || '') && x.attrs['data-row']).map((x) => textOf(x.children[0]));
  const m = model(events, over);
  const h = heads(m);
  assert.equal(h.length, 2);
  assert.ok(h[0].includes(`What it is: ${NR}`) && h[0].includes('Its branch: orch/first'), h[0]);
  assert.ok(h[1].includes(`Its branch: ${NR}`), h[1]);
  const nums = drawnRows(m).filter((r) => r.item === 'sprint').map((r) => r.number);
  const p = pagePlaces(m);
  assert.deepEqual(nums.map((x) => [p[`sprint line ${x}`], p[`sprint branch ${x}`]]), [[NR, 'orch/first'], [NR, NR]]);
  const reading = heads(model(events, { ...over, unreadParts: { records: true } }));
  assert.ok(reading[0].includes('Its branch: orch/first') && !reading[1].includes('Its branch'), reading[1]);
});

// ---------- a step that no longer waits ----------
const Q = 'question:P-001-colour';
const ANSWER = 'decisions/questions/P-001-colour.md';
const ANSWERED = { ...PLAN, [ANSWER]: 'Ruling: B, the blue one\n\nQuestion, as put: "Which colour?"\n' };
const sheet = (kind, id, over = {}) => model([ev(1)], { files: ANSWERED, sheet: { kind, id }, ...over });

test('J13, AC24: an answered question\'s address opens its sheet as answered, with its answer record; a gate\'s and a card\'s too', () => {
  for (const kind of ['question', 'wait']) {
    const m = sheet(kind, Q);
    const ov = overlayOf(m);
    assert.ok(ov, kind);
    const t = textOf(pageNode(m));
    assert.ok(t.includes('Which colour?') && t.includes('Answered') && t.includes('so it no longer waits on you.') && t.includes('B, the blue one'), t);
    assert.deepEqual(ov.records.map((r) => r.file), [ANSWER]);
    assert.ok(toHtml(pageNode(m)).includes('role="dialog"'));
  }
  const files = { ...PLAN, 'queue/P-001-stop-2.md': '# P-001 stop-2: What next?\n', 'decisions/P-001/stop-2.md': 'Decision: carry on\n' };
  const ov = overlayOf(sheet('card', 'P-001-stop-2', { files }));
  assert.deepEqual(ov.records.map((r) => r.file), ['decisions/P-001/stop-2.md', 'queue/P-001-stop-2.md']);
  assert.ok(textOf(ov.node).includes('Answered') && textOf(ov.node).includes('carry on'));
});

test('AC24: a step off the list with no answer on record is "No longer on the list", never "answered"; a merged pull request is said to be merged', () => {
  const t = textOf(overlayOf(sheet('question', Q, { files: { ...PLAN, 'questions/P-001-colour.md': '# Ruling needed: Which colour?\n' } })).node);
  assert.ok(t.includes('No longer on the list') && t.includes('No answer to it is on record.') && t.includes('Which colour?') && !/Answered/.test(t), t);
  const pull = ev(1, { title: 'Add the map', state_word: 'Merged', source: `https://github.com/${REPO}/pull/7` });
  const pr = textOf(overlayOf(model([pull], { sheet: { kind: 'pull request', id: 'pr:7' } })).node);
  assert.ok(pr.includes('No longer on the list') && pr.includes('It is merged.') && pr.includes('Add the map') && !/Answered/.test(pr), pr);
});

test('nothing is said of a step while the list of what waits is not known, or while it still waits; one no record holds has no sheet', () => {
  const open = { files: { ...PLAN, 'questions/P-001-colour.md': '# Ruling needed: Which colour?\n' } };
  assert.equal(overlayOf(sheet('question', Q, { ...open, unfinished: true })), null, 'its list is still being read');
  assert.ok(overlayOf(sheet('question', Q, { unfinished: true })), 'its answer on main settles it');
  assert.equal(overlayOf(sheet('question', Q, { read: { ok: null, failed: null } })), null);
  assert.equal(overlayOf(sheet('question', 'question:P-001-none')), null);
  const waiting = [{ id: Q, project: REPO, kind: 'question', name: 'Question', title: 'Which colour?', due_at: NOW, holds_up: NR }];
  assert.ok(!textOf(overlayOf(sheet('question', Q, { waiting })).node).includes('no longer'), 'its own sheet, as it waits');
  // while the desk can't read the project, the sheet says as of when
  const old = textOf(overlayOf(sheet('question', 'question:P-001-colour', { read: { ok: '2026-12-10T15:00:00Z', failed: '2026-12-10T17:00:00Z', failing: true } })).node);
  assert.ok(/no longer waits on you/.test(old), old);
});

test('AC48: hasStep tells a step the records hold from one they do not, and does not tell while only unread events could', () => {
  const ctx = { project: REPO, paths: new Set([ANSWER]), files: {}, events: [ev(1, { source: `https://github.com/${REPO}/pull/7` })] };
  assert.equal(hasStep('question', Q, ctx), true);
  assert.equal(hasStep('question', 'question:P-001-none', ctx), false);
  assert.equal(hasStep('card', Q, ctx), false, 'another kind\'s id is no card');
  assert.equal(hasStep('pull request', 'pr:7', ctx), true);
  assert.equal(hasStep('pull request', 'pr:8', ctx), false);
  assert.equal(hasStep('pull request', 'pr:8', { ...ctx, events: null }), null);
  assert.equal(hasStep('milestone', 'M1', ctx), null);
});

test('the page\'s own world: an answered question\'s address keeps its sheet; a made-up one opens the project with AC48\'s line; nothing is said before the first read', () => {
  const at = Date.parse(NOW);
  const states = { Desk: { lastSuccessAt: at - 60000, failure: null } };
  const desk = { states: new Map(Object.entries(states)), openedAt: at, portfolio: () => null };
  const built = [{ project: { name: 'Desk', repo: REPO, model: 'v3' }, model: { flagged: [] }, snap: { tree: new Map([[ANSWER, {}]]), records: new Map(), history: new Map(), headAt: NOW } }];
  const adr = (id) => addressOf(place('project', { project: REPO, sheet: { kind: 'question', id } }));
  const w = deskWorld(built, desk, at);
  const kept = resolvePlace(adr(Q), w);
  assert.deepEqual([kept.address, kept.notFound], [adr(Q), null]);
  const lost = resolvePlace(adr('question:P-001-none'), w);
  assert.equal(lost.place.sheet, null);
  assert.match(lost.notFound, /^Can.t find that question/);
  states.Desk.lastSuccessAt = null;
  const early = resolvePlace(adr('question:P-001-none'), deskWorld(built, { ...desk, states: new Map(Object.entries(states)) }, at));
  assert.equal(early.address, adr('question:P-001-none'));
});

// The locked check's own case, through the checks' adapter; the locked test itself stops on a case entry with no id before
// it reaches the desk, so its rules for each question that left the list are held here.
test('J13 on the locked case S018-D3-J4-sd-2026-11-17-answered: each question that left the list keeps its sheet, says it is answered and shows its record', () => {
  const c = JSON.parse(readFileSync(new URL('../acceptance/S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-17-answered.json', import.meta.url), 'utf8'));
  const gone = c.expect_waiting.filter((x) => x.present === false && x.match.id).map((x) => x.match.id);
  assert.deepEqual(gone, ['question:P-005-s012-pr-counted', 'question:P-005-s012-pr-return']);
  const dir = mkdtempSync(join(tmpdir(), 's020-rows-'));
  try {
    for (const id of gone) {
      const address = `#/t/p/${encodeURIComponent(c.projects[0].project)}/s/question/${encodeURIComponent(id)}`;
      writeFileSync(join(dir, 'case.json'), JSON.stringify({ ...c, kind: 'view', address }));
      const run = spawnSync(process.execPath, ['tests/desk/S-018/adapter.mjs', join(dir, 'case.json'), join(dir, 'out.json')], { cwd: ROOT, encoding: 'utf8' });
      assert.equal(run.status, 0, run.stderr);
      const out = JSON.parse(readFileSync(join(dir, 'out.json'), 'utf8'));
      const r = out.result || out;
      assert.equal(r.address, address);
      assert.deepEqual(r.sheet, { kind: 'question', id });
      assert.match(r.text, /\b(answered|no longer waits)\b/i);
      assert.ok(r.records.some((x) => x.file === `decisions/questions/${id.slice(9)}.md`), JSON.stringify(r.records));
      assert.ok(!r.waiting.some((x) => x.id === id));
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the lines are styled in the timeline\'s own type and ink', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  assert.match(css, /\.tl-ev \.oc[^{]*\{[^}]*400 13px\/18px[^}]*var\(--text-2\)[^}]*overflow-wrap: anywhere/);
  assert.match(css, /\.tl-what \{[^}]*400 13px\/18px[^}]*var\(--text-2\)[^}]*overflow-wrap: anywhere/);
});
