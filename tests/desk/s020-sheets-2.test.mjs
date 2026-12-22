// S-020, M7's piece 12, round 2: the review's findings, each held by a test (src/lib/tl-sheets.js, tl-page.js,
// sessionevents.js, tl-home.js; src/public/timeline.js's DOM path). The records are the locked cases' own (the session
// lines of batch 1 on a real session, the AC57 cards with their batch 1 blocks), read here as the desk reads them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodedCard, recordPathOf, gateCaseOf, choicesOf, readRecord, readerNode, eventSheet, handoverCard, handoverOf, waitSheet, kindWord, fileWords,
  KIND_WHAT, KIND_WORDS, tookOf, itTookOf, wordsNode, readerAddress, NR } from '../../src/lib/tl-sheets.js';
import { readSessions } from '../../src/lib/sessionevents.js';
import { readTimeline } from '../../src/lib/eventreader.js';
import { pageModel, overlayOf, pagePlaces } from '../../src/lib/tl-page.js';
import { homeModel, homeNode } from '../../src/lib/tl-home.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const json = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const CASES = 'tests/acceptance/S-018/cases';
const j4case = (name) => json(`${CASES}/d3-j4/${name}.json`);
// an AC57 card case's records: its J4 case's files with the case's overlay written in
function cardFiles(name) {
  const c = json(`${CASES}/d3-ac57b/${name}.json`);
  const files = { ...j4case(c.records_from).projects[0].files, ...(c.overlay || {}) };
  return { c, files };
}
const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const SHA = 'f'.repeat(40);
const ev = (over = {}) => ({ id: `${REPO}/commit/${SHA}`, project: REPO, kind: 'commit', kind_name: null, title: 'A change', plain_title: NR,
  outcome: NR, state: 'done', state_word: 'Done', who: 'chief-of-staff', on_behalf_of: null, writer: 'agent chief-of-staff',
  occurred_at: '2026-12-10T12:00:00Z', recorded_at: '2026-12-10T12:00:00Z', offset_known: true, piece: NR, milestones: NR,
  session: NR, number: null, source: `https://github.com/${REPO}/commit/${SHA}`, links: [], reconstructed: false,
  supported_by: [], kept: 'kept', waits_on_owner: false, follows: [], rolls_into: null, ...over });
const ctx = (over = {}) => ({ now: NOW, closeHref: addressOf(place('project', { project: REPO })), sessions: [], files: {}, ...over });

// ---------- 1, 2, 4: AC57's decoded card from its batch 1 record ----------
test('AC57 (1): a gate\'s plain parts are its gate case\'s (the file its card names), its choices its card\'s, none of "Also accepted, as before"', () => {
  const { c, files } = cardFiles('S018-D3-AC57B-gate');
  assert.equal(gateCaseOf(files['queue/P-005-dor-3.md']), 'docs/gates/P-005/design-gate-2-case.md');
  const card = decodedCard({ id: 'P-005-dor-3', kind: 'gate', project: 'shumpmaster/Service-Desk' }, files['queue/P-005-dor-3.md'], files);
  for (const [k, w] of [['idea', c.expect.idea], ['established', c.expect.established], ['not_yet', c.expect.not_yet], ['next', c.expect.next], ['heading', c.expect.heading], ['outlook', c.expect.outlook]]) assert.equal(card.parts[k], w, k);
  assert.deepEqual(card.parts.marks, c.expect.marks);
  assert.deepEqual(card.parts.choices.map((x) => x.key), ['proceed', 'hold', 'recycle', 'kill'], 'build, re-aim and stop are accepted words, not choices (11)');
  assert.deepEqual(card.records, ['queue/P-005-dor-3.md', 'docs/gates/P-005/design-gate-2-case.md']);
  // without its case read, nothing is taken from elsewhere
  const bare = decodedCard({ id: 'P-005-dor-3', kind: 'gate' }, files['queue/P-005-dor-3.md'], { 'queue/P-005-dor-3.md': files['queue/P-005-dor-3.md'] });
  assert.equal(bare.parts.idea, NR);
});

test('AC57 (2): a handover\'s card reads its session\'s end-line snapshot; its record is the session\'s lines', () => {
  const c = json(`${CASES}/d3-ac57b/S018-D3-AC57B-handover.json`);
  const files = j4case(c.records_from).projects[0].files;
  const entry = { id: c.open.id, kind: 'handover', project: 'shumpmaster/Service-Desk' };
  assert.equal(recordPathOf(entry, files), 'sessions/chief-of-staff/session_01QBwHGLXS412hMNmKSFwwvb.jsonl');
  const card = decodedCard(entry, null, files);
  for (const k of ['idea', 'established', 'not_yet', 'next', 'heading', 'outlook']) assert.equal(card.parts[k], c.expect[k], k);
  assert.deepEqual(card.parts.marks, []);
  assert.deepEqual(card.parts.choices, []);
  // a snapshot out of its fixed form is not read in part
  const bad = files[recordPathOf(entry, files)].replace('"outlook": "Plan adjusted"', '"outlook": "Fine"');
  assert.equal(decodedCard(entry, bad, files).parts.idea, NR);
});

test('AC57 (4), AC55 (3): a question\'s choice ends before the parts its record marks, and keeps its whole text where it marks none; the recommendation keeps its full stop', () => {
  const { files } = cardFiles('S018-D3-AC57B-question');
  const text = files['questions/P-005-s012-pr-return.md'];
  const card = decodedCard({ id: 'question:P-005-s012-pr-return', kind: 'question' }, text, files);
  assert.equal(card.parts.would_change, 'a pull request that goes back to draft only to be closed.');
  assert.equal(card.parts.choices[0].label, 'Count each spell as its own wait (A)');
  assert.equal(card.parts.choices[0].brings, 'a notice in one spell never counts for the next.');
  const w = waitSheet({ id: 'question:P-005-s012-pr-return', project: REPO, kind: 'question', name: 'Question', title: 'x' }, ctx({ files }));
  assert.equal(w.places['choice A'], 'Count each spell as its own wait (A)');
  const lis = (x) => (x && x.attrs && x.attrs['data-choice'] === 'A' ? [x] : [(x && x.children) || []].flat(Infinity).flatMap(lis));
  const li = textOf(lis(w.node)[0]);
  for (const part of ['Brings: a notice in one spell never counts for the next.', 'Asks of you: nothing new.', 'Costs: none.']) assert.equal(li.split(part).length, 2, `${part} once`);
  // a question with no batch 1 block: the whole choice, its parts "not recorded"
  const plain = '# Q\n\nOPTIONS:\n  A. Keep it — the current rule stays, with its cost.\n  B. Change it\nRECOMMENDATION: A\n';
  const p = decodedCard({ id: 'question:q', kind: 'question' }, plain).parts;
  assert.deepEqual(p.choices.map((x) => [x.label, x.brings]), [['Keep it — the current rule stays, with its cost.', NR], ['Change it', NR]]);
});

test('AC57 (4), AC55 (3): a choice that wraps onto further-indented lines is read whole, its parts wherever they fall; a line indented as the choice, or less, or after a blank line, is none of it', () => {
  const block = '\n## In plain words\n- The idea: x.\n\nOPTIONS:\n  A. Build it now,\n     from the list — Brings: the tab\n     works. Costs: one\n       round.\n  Group 2, the rest.\n  B. Hide it\n\n     No choice of its own.\nRECOMMENDATION: B\n';
  const c = decodedCard({ id: 'question:q', kind: 'question' }, `# Q\n${block}`).parts.choices;
  assert.deepEqual(c.map((x) => [x.key, x.label, x.words, x.brings, x.cost, x.recommended]), [['A', 'Build it now, from the list', null, 'the tab works.', 'one round.', false], ['B', 'Hide it', null, NR, NR, true]]);
});

test('AC57 (10): a stop card\'s choices: the plain words first, v56\'s for the key where it draws them, the key after in grey', () => {
  const { files } = cardFiles('S018-D3-AC57B-stop');
  const e = { id: 'P-005-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 'The work reached the stop rule' };
  const ch = choicesOf(files['queue/P-005-stop-6.md'], 'card');
  assert.deepEqual(ch.map((c) => [c.key, c.label]), [['re-specify', 'Start a fresh spec, as a strike'], ['criteria-wrong', 'Start a fresh spec'], ['confirm', 'Run one more check'],
    ['re-scope', 'Close this work as it stands, to be redefined'], ['drop', 'Close this work']]);
  const html = toHtml(waitSheet(e, ctx({ files })).node);
  const li = html.slice(html.indexOf('data-choice="criteria-wrong"'));
  assert.ok(li.indexOf('<b>Start a fresh spec</b>') < li.indexOf('<span class="code">criteria-wrong</span>'), 'plain words first, the key after');
  assert.ok(li.includes('The count of failed spec reviews goes back to zero'));
  // a key v56 draws no words for: the record's own label, the key, then the record's own words
  const own = choicesOf('## 4. Options\n- `approve` — one more build round, as before.\n', 'card')[0];
  assert.equal(own.label, null);
  assert.equal(own.words, 'one more build round, as before.');
  const node = waitSheet({ id: 'P-001-failure-5', project: REPO, kind: 'card', name: 'Failure card', title: 't' }, ctx({ files: { 'queue/P-001-failure-5.md': '## 4. Options\n- `approve` — one more build round, as before.\n' } })).node;
  const h = toHtml(node);
  assert.ok(h.indexOf('<span class="code">approve</span>') < h.indexOf('one more build round'), 'the record\'s own words after the key');
});

// ---------- 5: the session lines' batch 1 keys (J16), the handover card, It took ----------
const B1 = json(`${CASES}/d2/S018-D2-session-batch1.json`);
const SID = 'session_01QBwHGKTEFs33uZUc51nZ5x';
const SF = `sessions/chief-of-staff/${SID}.jsonl`;
// join-test: S-020/J16
test('AC51 (5), J16: batch 1\'s keys are read as recorded: name, from_handover, handover_required, context_used, projects, snapshot', () => {
  const s = readSessions(B1).sessions.find((x) => x.session === SID);
  assert.equal(s.name, 'Freezing the timeline spec');
  assert.equal(s.started_from, 'docs/handoff/2026-12-02-chief-of-staff-p005-34.md');
  assert.deepEqual(s.handover_needed, { reason: 'Context reached 91% of the window with work open.' });
  assert.equal(s.context_share, 0.91);
  assert.deepEqual(s.projects.map((x) => x.project), ['P-005']);
  assert.equal(s.handover, 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md');
  assert.equal(s.snapshot[0].outlook, 'On plan');
  const start = readSessions(B1).events.find((e) => e.kind === 'session start');
  assert.equal(start.reconstructed, false, 'placed by its own record');
  assert.equal(start.piece, 'P-005');
});

// join-test: S-020/J17
test('AC51 (5), J17: a key the desk\'s own check refuses is "not recorded", never read in part', () => {
  const data = JSON.parse(JSON.stringify(B1));
  const L = data.projects[0].files[SF].trim().split('\n').map((l) => JSON.parse(l));
  L[0].name = 'Freezing `S-018`';
  L[0].from_handover = '';
  for (const l of L) if ('context_used' in l) l.context_used = 1.7;
  const end = L[L.length - 1];
  end.handover_required = {};
  end.snapshot[0].outlook = 'Fine';
  data.projects[0].files[SF] = `${L.map((l) => JSON.stringify(l)).join('\n')}\n`;
  const s = readSessions(data).sessions.find((x) => x.session === SID);
  for (const k of ['name', 'started_from', 'handover_needed', 'context_share', 'snapshot']) assert.equal(s[k], NR, k);
});

test('AC51 (5): the handover card opens the handover the session wrote, not the one it started from, with its outlook, marks and snapshot', () => {
  const read = readTimeline({ ...B1, kind: 'read' });
  const ho34 = read.events.find((e) => e.kind === 'handover' && e.id.endsWith('-34.md'));
  const r = handoverCard(ho34, ctx({ sessions: read.sessions, files: B1.projects[0].files }));
  assert.equal(r.places['read the handover'], readerAddress(ho34.project, 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md'));
  assert.equal(r.places.outlook, 'On plan');
  assert.equal(r.places.marks, 'Late');
  assert.equal(r.places['outlook mark'], 'On plan');
  const t = textOf(r.node);
  assert.ok(t.includes('S-018 passed its review in round 4') && t.includes('The owner’s freeze ruling on S-018.'), 'the snapshot\'s parts are shown');
  assert.ok(r.places['got done'].startsWith('Watched:'));
  assert.equal(handoverOf(ho34, read.sessions).from, 'docs/handoff/2026-12-02-chief-of-staff-p005-34.md');
});

test('AC51 (5): "It took" gives the time and the tokens where recorded, even with no context share; a session start gives it and its name to pagePlaces', () => {
  const s = { session: 's1', started_at: '2026-12-10T10:00:00Z', ended_at: '2026-12-10T11:25:00Z', context_share: NR, tokens: 120000, helpers: [] };
  assert.equal(tookOf(s), '120,000 tokens');
  assert.equal(itTookOf(s), '1 h 25 min · 120,000 tokens');
  assert.equal(itTookOf({ ...s, tokens: NR }), '1 h 25 min');
  assert.equal(itTookOf({ ...s, ended_at: null, tokens: NR }), NR, 'at work, nothing recorded yet');
  const read = readTimeline({ ...B1, kind: 'read' });
  const start = read.events.find((e) => e.kind === 'session start');
  const m = pageModel({ now: B1.now, project: start.project, events: read.events, levels: [], files: B1.projects[0].files, sessions: read.sessions, runsActive: [],
    read: { ok: B1.now, failed: null }, waiting: [], event: start.id });
  const p = pagePlaces(m);
  assert.equal(p['session item name'], 'Freezing the timeline spec');
  assert.ok(p['it took'].includes('91%') && /\d+ h \d+ min/.test(p['it took']));
});

test('AC51 (5): "Read the handover" opens the reader decoded in the card map\'s parts (RecordReader v54)', () => {
  const read = readTimeline({ ...B1, kind: 'read' });
  const start = read.events.find((e) => e.kind === 'session start');
  const HO = 'docs/handoff/2026-12-03-chief-of-staff-p005-35.md';
  const m = pageModel({ now: B1.now, project: start.project, events: read.events, levels: [], files: B1.projects[0].files, sessions: read.sessions, runsActive: [],
    read: { ok: B1.now, failed: null }, waiting: [], reader: HO });
  const ov = overlayOf(m);
  const t = textOf(ov.node);
  for (const w of ['The idea:', 'Got done:', 'You ruled:', 'Still open:', 'Next starts with:', 'Heading:', 'Outlook: On plan, Late', 'What it took:', 'Open in Claude']) assert.ok(t.includes(w), w);
  assert.ok(t.includes('Written by the Chief of Staff'), 'the top line says who wrote it');
});

// ---------- 6: a pull request's checks ----------
test('AC13 (6): a pull request names its checks from the runs already read on its head; none read, it says so', () => {
  const pr = ev({ kind: 'pull request', id: `${REPO}/pull/12`, source: `https://github.com/${REPO}/pull/12` });
  const named = eventSheet(pr, ctx({ pullChecks: (k) => (k === 12 ? [{ id: 5, name: 'governance', word: 'Failed', tone: 'bad' }] : null) }));
  assert.equal(named.places['checklist governance'], 'governance Failed');
  assert.ok(textOf(named.node).includes('Automatic checks'));
  const none = eventSheet(pr, ctx({ pullChecks: () => null }));
  assert.ok(textOf(none.node).includes('Its checks are not read yet.'));
});

// ---------- 9, 12: the reader ----------
test('RecordReader (9): "What this means for the owner" and the other plain headings open a record; a "Written by" preamble never does', () => {
  assert.equal(readRecord('# T\n\n*Written by the Chief of Staff (s).*\n\n## What this means for the owner\nIt is done.\n\n## Got done\n- x\n').opening, 'It is done.');
  assert.equal(readRecord('# T\n\n## 1. The ask\nRule on it.\n').opening, 'Rule on it.');
  assert.equal(readRecord('# T\n\n## Plain summary for the owner\nShort.\n').opening, 'Short.');
  const pre = readRecord('# T\n\n*Written by the Chief of Staff (s). Follows part 3.*\n\n## Got done\n- x\n');
  assert.equal(pre.openingIsSummary, true, 'a preamble is the summary, with the grey line');
  assert.ok(pre.opening.startsWith('Written by'));
  const node = readerNode({ project: REPO, path: 'docs/handoff/x.md', text: '# T\n\n*Written by the Chief of Staff (s).*\n\n## Got done\n- x\n', back: { href: '#/t/p/x', label: 'Desk' } });
  assert.ok(toHtml(node).includes('class="nt"'), 'the grey line says the summary is shown first');
});

test('RecordReader (12): the top line says who wrote it and when; Open on GitHub opens the record at its own version read', () => {
  const OWN = 'a'.repeat(40);
  const e = ev({ kind: 'review', id: `${REPO}/review/reviews/9/reviewer.md`, source: `reviews/9/reviewer.md@${OWN}`, writer: 'agent reviewer', recorded_at: '2026-12-10T15:30:00Z' });
  const m = pageModel({ now: NOW, project: REPO, events: [e], levels: [], files: { 'reviews/9/reviewer.md': '# Verdict\n\n## What this means for you\nIt passed.\n' }, sessions: [], runsActive: [],
    read: { ok: NOW, failed: null }, waiting: [], reader: 'reviews/9/reviewer.md', version: SHA });
  const ov = overlayOf(m);
  const top = textOf(ov.node);
  assert.ok(top.includes('Written by the reviewer'), top);
  assert.ok(toHtml(ov.node).includes(`https://github.com/${REPO}/blob/${OWN}/reviews/9/reviewer.md`), 'the record\'s own version, not the page\'s head');
  // what opened it: ‹ back names it and returns there
  const back = overlayOf({ ...m, opener: { href: '#/t/p/acme%2FDesk/s/event/x', label: 'Spec review' } });
  const a = toHtml(back.node);
  assert.ok(a.includes('href="#/t/p/acme%2FDesk/s/event/x"') && textOf(back.node).includes('Spec review'));
});

// ---------- 11, 14: the key ----------
test('The key (11, 14): "Check", never "Check run"; decisions/ files are "Decision"; every kind\'s sheet carries its icon, its word and, where the design gives one, its line', () => {
  assert.equal(KIND_WORDS.check, 'Check');
  assert.equal(fileWords('decisions/P-005/stop-6.md'), 'Decision');
  assert.equal(fileWords('decisions/questions/x.md'), 'Your ruling');
  for (const kind of Object.keys(KIND_WORDS)) {
    const r = eventSheet(ev({ kind, id: `${REPO}/${kind}/1` }), ctx());
    const kd = toHtml(r.node);
    assert.ok(/<p class="kd"><svg class="ki"/.test(kd), `${kind}: its icon first`);
    assert.ok(textOf(r.node).includes(kindWord({ kind })), `${kind}: its word`);
    // round 3: a kind the design names only (a commit, a decision, an answer, any other record) draws no line
    assert.equal(kd.includes('<p class="kl">'), !['commit', 'decision', 'answer', 'other', 'merge'].includes(kind), `${kind}: its line, or none`);
  }
  for (const [kind, name] of [['card', 'Stop card'], ['card', 'Readiness card'], ['card', 'Failure card'], ['gate', 'Design gate'], ['question', 'Question'], ['pull request', 'Pull request'], ['deploy', 'Deploy'], ['handover', 'Start the next session']]) {
    const t = textOf(waitSheet({ id: 'x', project: REPO, kind, name, title: 't' }, ctx()).node);
    assert.ok(t.includes(KIND_WHAT[name] || KIND_WHAT[kind]), `${name}: its line`);
  }
});

// ---------- 15: Needs you's answer buttons (round 3: AC21 is in S-020's M7; tests/desk/s020-sheets-3.test.mjs) ----------
test('AC21 (15): a stop card\'s wait sheet carries Needs you\'s answer buttons, one per choice, each a filled-in new-file link', () => {
  const { files } = cardFiles('S018-D3-AC57B-stop');
  const r = waitSheet({ id: 'P-005-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 't' }, ctx({ files }));
  const h = toHtml(r.node);
  const keys = r.card.parts.choices.map((c) => c.key);
  assert.ok(keys.length > 0);
  for (const k of keys) assert.ok(h.includes(`Answer: ${k} ↗`), `${k}: its button`);
  assert.ok(h.includes(`https://github.com/${REPO}/new/main?filename=decisions%2FP-005%2Fstop-6.md`));
});

// ---------- 8: home's ? ----------
test('Home (8): the ? sits on the label\'s row, in its own room, never over the no-check line under it', () => {
  const home = homeModel({ now: NOW, projects: [], waiting: [] });
  const h = toHtml(homeNode(home));
  const row = h.slice(h.indexOf('<div class="tl-hh-top">'));
  assert.ok(row.indexOf('class="lab"') < row.indexOf('class="tl-qbtn"') && row.indexOf('class="tl-qbtn"') < row.indexOf('</div>'), 'the label and the ? share one row');
  const css = fs.readFileSync(path.join(ROOT, 'src/public/timeline.css'), 'utf8');
  const q = /html\.tl-page \.tl a\.tl-qbtn \{([^}]*)\}/.exec(css)[1];
  assert.ok(!/position:\s*absolute/.test(q), 'not placed over the band');
});

// ---------- 7: contrast ----------
test('Contrast (7): no grey word on a sheet or the reader is drawn in text-2; each is text-2-on-field', () => {
  const css = fs.readFileSync(path.join(ROOT, 'src/public/timeline.css'), 'utf8');
  const bad = [];
  for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].trim();
    if (/\.tl-(sheet|reader|recs|slink|gl-list|choices|checks)\b/.test(sel) && /color:\s*var\(--text-2\)/.test(m[2])) bad.push(sel.split('\n').pop());
  }
  assert.deepEqual(bad, []);
  // the two tokens, light and dark (src/public/timeline.css :root and its dark block)
  assert.ok(/--text-2-on-field: #5a5c60/.test(css) && /--text-2-on-field: #98989f/.test(css));
});

// ---------- 13: a dotted word opens Words with its entry lit; closing returns where it came from ----------
test('DOM (13): a dotted word opens Words with its entry lit; its close mark returns to the sheet it came from; a record row\'s reader names the sheet in ‹ back', async () => {
  const STOP = '# Card\n\n## 4. Options\n- `drop` — closed (drop).\n';
  const ENTRY = { id: 'P-001-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 'Stopped', holds_up: NR, due_at: '2026-12-10T10:00:00Z' };
  const at = addressOf(place('project', { project: REPO, sheet: { kind: 'card', id: ENTRY.id } }));
  const world = () => ({ projects: [REPO], hasSheet: () => true, hasEvent: () => true,
    pages: { [REPO]: { events: [], levels: [], files: { 'queue/P-001-stop-6.md': STOP }, sessions: [], runsActive: [] } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: REPO, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [ENTRY], feed: null } });
  const dom = installDom(at);
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?words=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    const draw = () => {
      const old = dom.document.querySelector('section.tl');
      const node = tl.view(dom.location.hash, world()).node;
      if (old) old.replaceWith(node); else dom.document.body.append(node);
    };
    const tap = (el) => { dom.document.dispatch('click', { target: el }); dom.location.hash = el.getAttribute('href').replace(/^#/, ''); draw(); };
    draw();
    tap(dom.document.querySelector('a[data-words-entry]'));
    assert.ok(dom.document.querySelector('[data-k="tl-words"]'), 'Words is open');
    assert.equal(dom.document.querySelector('[data-k="tl-words-hit"]').getAttribute('data-entry'), 'Stop card', 'its entry lit');
    tap(dom.document.querySelector('.tl-gl .tl-sheet-close'));
    assert.equal(`#${dom.location.hash.replace(/^#/, '')}`, at, 'closing returns to the sheet');
    assert.ok(dom.document.querySelector('[data-k="tl-wait-sheet"]'));
    // a record row: the reader's ‹ back names the sheet and returns there
    tap(dom.document.querySelector('.tl-recs a'));
    const back = dom.document.querySelector('[data-k="tl-reader-back"]');
    assert.ok(back.textContent.includes('Stop card'));
    assert.equal(back.getAttribute('href'), at);
  } finally {
    dom.restore();
  }
});
