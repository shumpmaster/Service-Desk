// S-020, M7's piece 12: the sheets, the reader, the checks list, the session views, the key and Words (AC13, AC51,
// AC53, AC57), through src/lib/tl-sheets.js and tl-page.js, and through src/public/timeline.js's DOM path for each sheet:
// it opens at its address, Escape closes it, and so do its close mark and its scrim (a link back to the place under it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { recordsOf, linksOf, sessionLinkOf, eventSheet, handoverCard, waitSheet, decodedCard, choicesOf, plainWordsOf, readRecord, readerNode,
  readerAddress, wordsNode, GLOSSARY, sessionPlaces, firstUnder, KIND_LINES, pageExtras, NR } from '../../src/lib/tl-sheets.js';
import { pageModel, pageNode, overlayOf, pagePlaces } from '../../src/lib/tl-page.js';
import { homeModel, homeNode, panelNodes } from '../../src/lib/tl-home.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const SHA = 'f'.repeat(40);
const ev = (over = {}) => ({ id: `${REPO}/commit/${SHA}`, project: REPO, kind: 'commit', kind_name: null, title: 'P-001: the brief, resubmitted', plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'chief-of-staff', on_behalf_of: null, writer: 'agent chief-of-staff',
  occurred_at: '2026-12-10T12:00:00Z', recorded_at: '2026-12-10T12:00:00Z', offset_known: true, piece: NR, milestones: NR,
  session: { id: 'session_A', from: 'trailer' }, number: '5', source: `https://github.com/${REPO}/commit/${SHA}`, links: [], reconstructed: false,
  supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const ctx = (over = {}) => ({ now: NOW, closeHref: addressOf(place('project', { project: REPO })), sessions: [], files: {}, ...over });
const flat = (s) => String(s).replace(/\s+/g, ' ');

// ---------- AC13: records, links, the session tag, the checks list ----------
test('AC13: an agent\'s commit: one record row per record, plain title first and its code in grey, opening GitHub; the tag reads Claude with the trailer\'s session', () => {
  const e = ev({ links: [`https://github.com/${REPO}/pull/12`] });
  const r = eventSheet(e, ctx());
  assert.equal(r.tag, 'Claude');
  assert.equal(r.session, 'session_A');
  assert.deepEqual(r.records.map((x) => [x.title, x.file, x.opens]), [[e.title, `commit ${SHA.slice(0, 7)}`, e.source]]);
  assert.deepEqual(linksOf(e).map((x) => x.opens), [`https://github.com/${REPO}/pull/12`], 'the pull request it names is offered as a link');
  const html = toHtml(r.node);
  assert.ok(html.includes(`<span class="code">commit ${SHA.slice(0, 7)}</span>`), 'the file (the commit) in grey');
  assert.ok(html.includes('https://claude.ai/code/session_A'), 'Open in Claude opens the session');
  assert.ok(textOf(r.node).includes('Records'));
});

test('AC13: a file record opens in the desk\'s reader at #/t/p/<repo>/r/<path>, its file in grey; its supporting records follow it', () => {
  const e = ev({ kind: 'review', id: `${REPO}/review/reviews/9/reviewer.md`, source: `reviews/9/reviewer.md@${SHA}`, title: NR,
    supported_by: [`https://github.com/${REPO}/commit/${SHA}`, `reviews/9/reviewer.md@${SHA}`] });
  const rows = recordsOf(e);
  assert.equal(rows[0].file, 'reviews/9/reviewer.md');
  assert.equal(rows[0].opens, `#/t/p/${encodeURIComponent(REPO)}/r/${encodeURIComponent('reviews/9/reviewer.md')}`);
  assert.equal(rows[0].title, 'Review record', 'a record with no title is named by its kind');
  assert.equal(rows.length, 2, 'each record once');
  assert.equal(readerAddress(REPO, 'reviews/9/reviewer.md'), rows[0].opens);
});

// join-test: S-020/J17
test('AC13, J17 (T3, T19): a pipeline run reads Run, its session "not recorded" (never one matched by time), and its check named with its own word', () => {
  const e = ev({ kind: 'check', id: `${REPO}/check/77`, source: `https://github.com/${REPO}/actions/runs/77`, state: 'failed', state_word: 'Failed' });
  const r = eventSheet(e, ctx({ runName: (id) => (id === '77' ? 'governance' : null) }));
  assert.equal(r.tag, 'Run');
  assert.equal(r.session, NR);
  assert.equal(r.places['run tokens'], NR);
  assert.equal(r.places['checklist governance'], 'governance Failed');
  assert.ok(!/Passed/.test(r.places['checklist governance']));
  assert.ok(toHtml(r.node).includes('data-k="tl-checklist"'));
});

test('AC13: a pull request with no session behind it reads PR, its branch GitHub\'s; the owner\'s own commit carries no tag', () => {
  const pr = ev({ kind: 'pull request', id: `${REPO}/pull/12`, source: `https://github.com/${REPO}/pull/12`, session: NR });
  const r = eventSheet(pr, ctx({ pullHead: (k) => (k === 12 ? 'build/builder/x' : null) }));
  assert.equal(r.tag, 'PR');
  assert.equal(r.places['pull branch'], 'build/builder/x');
  assert.deepEqual(sessionLinkOf(ev({ session: NR })), { tag: null, session: null, href: null });
});

test('AC13: a record GitHub no longer keeps says so in place of its page', () => {
  const rows = recordsOf(ev({ kept: 'no longer kept' }));
  assert.equal(rows[0].note, 'no longer kept');
});

// ---------- RecordReader ----------
test('RecordReader: the plain title, the file, the opening paragraph first, then sections; Open on GitHub at the version read', () => {
  const text = '# Handoff, part 35\n\n*Written by the Chief of Staff.*\n\n## What this means for you\nThe spec is frozen.\n\n## Got done\n- the freeze\n';
  const r = readRecord(text);
  assert.equal(r.title, 'Handoff, part 35');
  assert.equal(r.opening, 'The spec is frozen.');
  assert.ok(r.sections.some((s) => s.heading === 'Got done' && s.lines[0] === 'the freeze'));
  const node = readerNode({ project: REPO, path: 'docs/handoff/x-35.md', text, version: SHA, back: { href: '#/t/p/x', label: 'Desk' } });
  const t = textOf(node);
  assert.ok(t.indexOf('The spec is frozen.') < t.indexOf('Got done'), 'the opening paragraph first');
  assert.ok(toHtml(node).includes(`https://github.com/${REPO}/blob/${SHA}/docs/handoff/x-35.md`));
  const short = readerNode({ project: REPO, path: 'docs/gates/a.md', text: null, back: { href: '#/t/p/x', label: 'Desk' } });
  assert.ok(textOf(short).includes('Gate case') && textOf(short).includes('has not read this file'), 'a file not read: a short reader that says so');
});

// ---------- AC51: the handover card, SessionList and the start item ----------
const HO = 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md';
const hoText = '# Handoff, part 35\n\n## What this means for you\nFrozen.\n\n## Got done\n- **S-018** frozen\n\n## You ruled\n- A\n\n## Still open\n- M7\n\n## Next starts with\n- the build\n';
test('AC51: the handover card reads Got done, You ruled, Still open and Next starts with from the handoff, Read the handover opens the reader, Open in Claude the session', () => {
  const e = ev({ kind: 'handover', id: `${REPO}/handover/${HO}`, source: `${HO}@${SHA}`, title: 'Handoff, part 35' });
  const r = handoverCard(e, ctx({ files: { [HO]: hoText } }));
  assert.equal(r.places['got done'], 'S-018 frozen');
  assert.equal(r.places['you ruled'], 'A');
  assert.equal(r.places['next starts with'], 'the build');
  assert.equal(r.places['read the handover'], readerAddress(REPO, HO));
  assert.equal(r.places.outlook, NR, 'no snapshot recorded: no outlook');
  assert.equal(r.places['outlook mark'], null);
  assert.ok(toHtml(r.node).includes('https://claude.ai/code/session_A'));
  const none = handoverCard(e, ctx({ files: { [HO]: '# H\n' } }));
  for (const k of ['got done', 'you ruled', 'still open', 'next starts with']) assert.equal(none.places[k], NR);
  assert.equal(firstUnder(hoText, 'Still open'), 'M7');
});

test('AC51: SessionList\'s places read the session\'s record, "not recorded" where it holds none; a flag only where recorded', () => {
  const s = { session: 'session_A', role: 'Chief of Staff', started_at: '2026-12-02T16:32:15Z', ended_at: null, doing: 'x', name: NR, projects: NR, started_from: NR, handover_needed: NR, context_share: NR, tokens: NR };
  const p = sessionPlaces(s);
  for (const k of ['session name', 'context', 'what it took', 'handover needed', 'started from', 'session project', 'session part']) assert.equal(p[k], NR, k);
  assert.ok(p['session tag'].includes('Chief of Staff') && p['session tag'].includes('2 Dec'));
  assert.equal(p['context meter'], null);
  assert.equal(p['handover flag'], null);
  const b = sessionPlaces({ ...s, name: 'Freezing the spec', context_share: 0.91, handover_needed: { reason: 'context at 91%' }, projects: [{ project: 'P-005' }] });
  assert.equal(b['session name'], 'Freezing the spec');
  assert.ok(b.context.includes('91%') && b['what it took'].includes('91%'));
  assert.equal(b['handover needed'], 'context at 91%');
  assert.equal(b['session project'], 'P-005');
});

test('AC51: a session\'s start item shows its name, Set out to, its id in grey, and opens SessionList on that session', () => {
  const start = ev({ kind: 'session start', id: `${REPO}/session start/session_A`, source: 'sessions/chief-of-staff/session_A.jsonl:1', reconstructed: true, number: null, title: 'Freeze the spec' });
  const S = { session: 'session_A', role: 'Chief of Staff', started_at: '2026-12-10T12:00:00Z', ended_at: null, doing: 'Freeze the spec', name: NR, projects: NR };
  const m = pageModel({ now: NOW, project: REPO, events: [start], levels: [], files: {}, sessions: [S], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], event: start.id });
  const html = toHtml(pageNode(m));
  assert.ok(html.includes(`href="${addressOf(place('project', { project: REPO, sheet: { kind: 'sessions', id: 'session_A' } }))}"`));
  assert.ok(html.includes('<span class="code">session_A</span>'));
  assert.ok(textOf(pageNode(m)).includes('Set out to: Freeze the spec'));
  assert.equal(pagePlaces(m)['session item name'], NR);
  const on = pageModel({ ...m, now: NOW, project: REPO, events: [start], levels: [], files: {}, sessions: [S], runsActive: [], read: { ok: NOW, failed: null }, waiting: [], sheet: { kind: 'sessions', id: 'session_A' } });
  assert.ok(toHtml(overlayOf(on).node).includes('aria-current="true"'), 'SessionList opens on that session');
});

// ---------- AC57: the decoded card ----------
const STOP = '# Decision card\n\n## In plain words\n- The idea: Get past the stop.\n- Established: Triage found the cause.\n- Left open: Which rule.\n- Next: A new spec.\n- Heading: A spec that passes.\n- Outlook: Plan adjusted, Process fault\n\n## 4. Options\n- Write a new spec (`re-specify`) — Brings: a fresh spec. Asks of you: one more review. Costs: a strike.\n- `confirm` — one focused check.\n- `re-scope` — closed (re-scope).\n- Close the work (`drop`) — Brings: an end. Asks of you: giving it up. Costs: none. Can\'t be undone.\n\n## 5. Recommendation\n';
test('AC57: a card\'s parts from its `## In plain words` block and its options; every closing choice carries "Can\'t be undone"; none picked', () => {
  const c = decodedCard({ id: 'P-001-stop-6', kind: 'card', name: 'Stop card' }, STOP);
  assert.equal(c.parts.idea, 'Get past the stop.');
  assert.equal(c.parts.not_yet, 'Which rule.');
  assert.equal(c.parts.outlook, 'Plan adjusted');
  assert.deepEqual(c.parts.marks, ['Process fault']);
  assert.deepEqual(c.parts.choices.map((x) => [x.key, x.cant_be_undone]), [['re-specify', false], ['confirm', false], ['re-scope', true], ['drop', true]]);
  assert.equal(c.parts.choices[0].brings, 'a fresh spec.');
  assert.equal(c.parts.choices[0].asks, 'one more review.');
  assert.ok(c.parts.choices.every((x) => x.picked === false));
  const bare = decodedCard({ id: 'P-001-stop-6', kind: 'card', name: 'Stop card' }, STOP.replace(/## In plain words[^#]*/, ''));
  for (const k of ['idea', 'established', 'not_yet', 'sure', 'next', 'heading', 'outlook']) assert.equal(bare.parts[k], NR, k);
  assert.deepEqual(bare.parts.marks, []);
  assert.ok(bare.parts.choices.every((x) => x.brings === NR && x.asks === NR), 'with no batch 1 record, a choice\'s parts are not recorded');
});

test('AC57: a question\'s options and its recommendation, marked and never picked; how sure and what would change it from the record', () => {
  const q = '# Ruling\n\n## In plain words\n- The idea: x.\n- Outlook: On plan\n\nOPTIONS:\n  A. One wait (A) — Brings: a. Asks of you: b. Costs: none.\n  B. Two waits (B) — Brings: c. Asks of you: d. Costs: none.\nRECOMMENDATION: A. Because. Sure: high. Would change it: a draft closed.\n';
  const c = decodedCard({ id: 'question:x', kind: 'question', name: 'Question' }, q);
  assert.deepEqual(c.parts.choices.map((x) => [x.key, x.recommended, x.picked]), [['A', true, false], ['B', false, false]]);
  assert.equal(c.parts.sure, 'high');
  assert.equal(c.parts.would_change, 'a draft closed.', 'its full stop kept, as the record gives it');
  assert.deepEqual(choicesOf('').length, 0);
  assert.equal(plainWordsOf('# x\n'), null);
});

test('AC57: the three kinds S-019 adds: one line in the desk\'s own words, no choice, Open on GitHub their one action', () => {
  for (const kind of ['hold', 'merge', 'missing card']) {
    const c = decodedCard({ id: 'x', kind, name: 'x' }, '## 4. Options\n- `drop` — closed (drop).\n');
    assert.equal(c.parts.kind_line, KIND_LINES[kind]);
    assert.deepEqual(c.parts.choices, []);
    assert.deepEqual(c.actions, ['Open on GitHub']);
  }
});

// ---------- AC53: one kind and one name; the Words sheet ----------
const ENTRY = { id: 'P-001-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 'The work reached the stop rule', holds_up: NR, due_at: '2026-12-10T10:00:00Z' };
test('AC53: a waiting step\'s own sheet and its wait sheet carry J4\'s name, the same as home\'s row draws', () => {
  const m = pageModel({ now: NOW, project: REPO, events: [], levels: [], files: { 'queue/P-001-stop-6.md': STOP }, sessions: [], runsActive: [], read: { ok: NOW, failed: null },
    waiting: [ENTRY], sheet: { kind: 'card', id: ENTRY.id } });
  const ov = overlayOf(m);
  assert.equal(ov.kind, 'wait');
  assert.ok(textOf(ov.node).startsWith('Stop card'), 'the sheet leads with J4\'s name');
  const w = overlayOf({ ...m, sheet: { kind: 'wait', id: ENTRY.id } });
  assert.ok(textOf(w.node).includes('Stop card'));
  assert.equal(textOf(overlayOf({ ...m, sheet: { kind: 'gate', id: ENTRY.id } }).node), textOf(ov.node), 'an address with the wrong kind opens the step\'s own sheet, never nothing');
  const home = homeModel({ now: NOW, projects: [{ project: REPO, read: { ok: NOW, failed: null }, events: [], phase: null }], waiting: [ENTRY] });
  assert.ok(textOf({ tag: 'section', attrs: {}, children: panelNodes(home) }).includes('Stop card'));
  assert.equal(ov.places['choice drop'], 'Close this work', 'v56\'s plain words for the key (PWANS)');
});

test('AC53: the Words sheet says the workers are AI and names each role once, by the card map\'s names; home\'s ? opens it', () => {
  const t = textOf({ tag: 'div', attrs: {}, children: wordsNode({ closeHref: '#/t/' }) });
  assert.ok(/AI assistant \(a Claude session\), not a person/.test(t));
  for (const role of ['Chief of Staff', 'Scheduler', 'Spec writer', 'Test writer', 'Builder', 'The reviewer', 'The Critic', 'Triage', 'Researcher', 'Source checker', 'User stand-in']) assert.ok(t.includes(role), role);
  for (const bad of [/\bPlan reviewer\b/, /\bplan review\b/i, /\bDefiner\b/, /\buser representative\b/i]) assert.ok(!bad.test(t), String(bad));
  for (const w of ['Strike', 'Tests', 'Automatic checks', 'Stop card']) assert.ok(GLOSSARY[1][1].some(([k]) => k === w), w);
  const home = homeModel({ now: NOW, projects: [], waiting: [] });
  assert.ok(toHtml(homeNode(home)).includes('href="#/t/words"'));
});

test('pageExtras: the run\'s workflow name, the pull request\'s head and the version read come from what the page already read', () => {
  const run = (id, name, sha, status, conclusion) => ({ id, name, path: `.github/workflows/${name}.yml`, run_number: id, head_sha: sha, status, conclusion });
  const H = 'a'.repeat(40);
  const x = pageExtras(REPO, { checkPages: [JSON.stringify({ workflow_runs: [run(7, 'governance', SHA, 'completed', 'failure'), run(9, 'tests', H, 'in_progress', null), run(10, 'governance', H, 'completed', 'success')] }), 'not json'],
    pulls: { list: [{ number: 3, head: 'b' }] }, pullPages: [JSON.stringify([{ number: 3, head: { ref: 'b', sha: H } }, { number: 4, head: { ref: 'c', sha: 'c'.repeat(40) } }])] }, { head: SHA });
  assert.equal(x.runName(7), 'governance');
  assert.equal(x.runName(8), null);
  assert.equal(x.pullHead(3), 'b');
  assert.equal(x.version, SHA);
  // a pull request's checks: the runs already read on its head commit, matched by sha; none of them on it, false
  assert.deepEqual(x.pullChecks(3).map((r) => [r.name, r.word]), [['tests', 'Running'], ['governance', 'Passed']]);
  assert.equal(x.pullChecks(4), false);
  // a run held for approval, in a project whose deploys need the owner and in one whose do not
  const held = { checkPages: [JSON.stringify({ workflow_runs: [run(11, 'desk-deploy', H, 'waiting', null)] })], pullPages: [JSON.stringify([{ number: 3, head: { ref: 'b', sha: H } }])] };
  assert.deepEqual(['shumpmaster/Service-Desk', 'shumpmaster/Model-Lab'].map((r) => pageExtras(r, held, null).pullChecks(3).map((c) => c.word)), [['Waiting on you'], ['Queued']]);
  assert.equal(x.pullChecks(5), false);
});

// ---------- the DOM path: each sheet opens, and Escape, its close mark and its scrim close it ----------
const S = { session: 'session_A', role: 'Chief of Staff', started_at: '2026-12-10T12:00:00Z', ended_at: null, doing: 'x', name: NR, projects: [REPO], handover_needed: NR };
const HOE = ev({ kind: 'handover', id: `${REPO}/handover/${HO}`, source: `${HO}@${SHA}`, title: 'Handoff, part 35' });
const world = () => ({ projects: [REPO], hasSheet: () => true, hasEvent: () => true,
  pages: { [REPO]: { events: [ev(), HOE], levels: [], files: { [HO]: hoText, 'queue/P-001-stop-6.md': STOP }, sessions: [S], runsActive: [] } },
  home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [ENTRY], feed: null } });
const PAGE = addressOf(place('project', { project: REPO }));
const SHEETS = [
  ['an event\'s sheet', addressOf(place('project', { project: REPO, sheet: { kind: 'event', id: ev().id } })), 'tl-event-sheet', PAGE],
  ['the handover card', addressOf(place('project', { project: REPO, sheet: { kind: 'handover', id: HOE.id } })), 'tl-handover-sheet', PAGE],
  ['a stop card\'s own sheet', addressOf(place('project', { project: REPO, sheet: { kind: 'card', id: ENTRY.id } })), 'tl-wait-sheet', PAGE],
  ['its wait sheet', addressOf(place('project', { project: REPO, sheet: { kind: 'wait', id: ENTRY.id } })), 'tl-wait-sheet', PAGE],
  ['SessionList', addressOf(place('project', { project: REPO, sheet: { kind: 'sessions', id: 'session_A' } })), 'tl-sessions', PAGE],
  ['the reader', readerAddress(REPO, HO), 'tl-reader', PAGE],
  ['the Words sheet', '#/t/words', 'tl-words', '#/t/'],
];
// the browser's own part: a tap on a link that is not taken goes to its address
const follow = (dom, el) => {
  const ok = dom.document.dispatch('click', { target: el });
  if (ok !== false && el.getAttribute('href')) dom.location.hash = el.getAttribute('href').replace(/^#/, '');
};
for (const [what, at, k, back] of SHEETS) {
  test(`DOM: ${what} opens at its address; Escape, its close mark${k === 'tl-reader' ? ' (‹ back)' : ' and its scrim'} close it`, async () => {
    const dom = installDom(at);
    try {
      const { createTimeline } = await import(`../../src/public/timeline.js?sh=${encodeURIComponent(k)}${Date.now()}`);
      const tl = createTimeline(null, { fresh: true });
      const draw = () => {
        const old = dom.document.querySelector('section.tl');
        const node = tl.view(dom.location.hash, world()).node;
        if (old) old.replaceWith(node); else dom.document.body.append(node);
      };
      draw();
      assert.ok(dom.document.querySelector(`[data-k="${k}"]`), `${what} is drawn`);
      // Escape
      const went = dom.document.dispatch('keydown', { key: 'Escape' });
      assert.equal(went, false, 'Escape is taken');
      assert.equal(`#${dom.location.hash.replace(/^#/, '')}`, back);
      draw();
      assert.ok(dom.document.querySelector(`[data-k="${k}"]`) === null, 'closed');
      // the close mark, and the scrim
      for (const sel of k === 'tl-reader' ? ['.tl-sheet-close'] : ['.tl-sheet-close', '.tl-scrim']) {
        dom.location.hash = at.replace(/^#/, '');
        draw();
        const el = dom.document.querySelector(sel);
        assert.ok(el, `${sel} is drawn`);
        follow(dom, el);
        assert.equal(`#${dom.location.hash.replace(/^#/, '')}`, back, `${sel} closes it`);
        draw();
        assert.ok(dom.document.querySelector(`[data-k="${k}"]`) === null, `closed by ${sel}`);
      }
    } finally {
      dom.restore();
    }
  });
}
