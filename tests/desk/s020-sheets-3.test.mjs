// S-020, M7's piece 12, round 3: the sheets drawn solid (the owner's answer, decisions/questions/P-005-sheet-contrast.md),
// Process fault's tag, the "what it is" lines taken only from the design, CheckList's words through J2, Needs you's
// answer buttons on the wait sheets (AC21), the reader's dated preamble, a stop card's re-scope and stop words, and the
// code shown as written. src/lib/tl-sheets.js, src/public/timeline.css, src/public/timeline.js's DOM path.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KIND_WHAT, KIND_LINES, GLOSSARY, CHOICE_WORDS, kindWhat, runRow, readRecord, readerNode, waitSheet, eventSheet, answersOf, answerTarget, choicesOf, NR }
  from '../../src/lib/tl-sheets.js';
import { answerPlan, newFileUrl, COPY_WORDS, V25_RULING_NOTE } from '../../src/lib/links.js';
import { boxPlan } from '../../src/lib/sandbox.js';
import { stateWord } from '../../src/lib/states.js';
import { KINDS } from '../../src/lib/waiting.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';
import { installDom } from './fake-dom.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CSS = fs.readFileSync(path.join(ROOT, 'src/public/timeline.css'), 'utf8');
const REPO = 'acme/Desk';
const NOW = '2026-12-10T18:00:00Z';
const ctx = (over = {}) => ({ now: NOW, closeHref: addressOf(place('project', { project: REPO })), sessions: [], files: {}, ...over });
const V3 = { name: 'Desk', repo: REPO, defaultBranch: 'main', model: 'v3', contentPrefill: true, contentParam: 'value', webCommitsToDefault: true };

// ---------- the tokens, light and dark, as the stylesheet holds them ----------
const blocks = [...CSS.matchAll(/html\.tl-page, \.tl \{([^}]*)\}/g)].map((m) => m[1]);
const tok = (b) => Object.fromEntries([...b.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6,8})/g)].map((m) => [m[1], m[2]]));
const LIGHT = tok(blocks[0]);
const DARK = { ...LIGHT, ...tok(blocks[1]) };
const rgb = (h) => [1, 3, 5, 7].map((i) => (h.length > i ? parseInt(h.slice(i, i + 2), 16) : 255));
const over = (fg, bg) => { const a = fg[3] / 255; return [0, 1, 2].map((i) => fg[i] * a + bg[i] * (1 - a)).concat(255); };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
/** A text token's contrast on a stack of grounds (the first solid), in one theme. */
function ratio(T, text, ...grounds) {
  let bg = rgb(T[grounds[0]]);
  assert.equal(bg[3], 255, `${grounds[0]} is solid`);
  for (const g of grounds.slice(1)) bg = over(rgb(T[g]), bg);
  const [x, y] = [lum(over(rgb(T[text]), bg)), lum(bg)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const rule = (sel) => {
  const m = [...CSS.matchAll(/([^{}]+)\{([^}]*)\}/g)].find((x) => x[1].trim().split('\n').pop().trim() === sel);
  return m ? m[2] : null;
};

// ---------- 1: every sheet on a solid ground ----------
test('Round 3 (1): every sheet draws on a solid ground (surface), no glass, and every word on it is 4.5:1 or better in light and dark', () => {
  const sheet = rule('.tl-sheet');
  assert.ok(sheet, 'the sheet rule');
  assert.ok(/background: var\(--surface\);/.test(sheet), 'surface, an existing token');
  assert.ok(!/surface-sheet|backdrop-filter/.test(sheet), 'nothing behind it shows through');
  for (const T of [LIGHT, DARK]) assert.equal(rgb(T.surface)[3], 255, 'surface is solid in both themes');
  const reader = rule('.tl-sheet.tl-reader');
  assert.ok(/background: var\(--ground\);/.test(reader) && /backdrop-filter: none/.test(reader), 'the reader on the ground, solid');
  assert.ok(!/holds on the glass/.test(CSS), 'the false comments are gone');
  const pairs = [
    ['text-1', 'surface'], ['text-2-on-field', 'surface'], ['text-1', 'surface', 'fill'], ['text-2-on-field', 'surface', 'fill'],
    ['text-1-soft', 'surface', 'fill'], ['text-1', 'surface', 'accent-tint'], ['text-1-soft', 'surface', 'accent-tint'], ['text-1', 'surface', 'fill-selected'],
    ['status-wait-tag', 'surface', 'status-wait-tag-bg'], ['status-ok-tag', 'surface', 'status-ok-tag-bg'], ['status-bad-tag', 'surface', 'status-bad-tag-bg'],
    ['status-wait-tag', 'surface', 'fill', 'status-wait-tag-bg'], ['on-grey', 'surface', 'button-grey'], ['on-grey', 'surface', 'fill', 'button-grey'],
    ['ink-button-text', 'ink-button'], ['accent-text', 'surface'], ['accent-text', 'surface', 'fill'], ['text-2', 'surface'],
    ['text-1', 'ground'], ['text-2-on-field', 'ground'], ['accent-text', 'ground'], ['text-1', 'ground', 'fill'], ['text-2-on-field', 'ground', 'fill'], ['accent-text', 'ground', 'fill'],
  ];
  for (const [name, T] of [['light', LIGHT], ['dark', DARK]]) {
    for (const [t, ...g] of pairs) assert.ok(ratio(T, t, ...g) >= 4.5, `${name}: ${t} on ${g.join(' > ')} is ${ratio(T, t, ...g).toFixed(2)}`);
  }
});

// ---------- 2: Process fault ----------
test('Round 3 (2): "Process fault" is 4.5:1 or better on its tag ground in both themes, on the sheet and in the handover card', () => {
  const bad = rule('.tl-omk.bad');
  assert.ok(/color: var\(--status-bad-tag\)/.test(bad));
  // its wash laid on the sheet's surface wherever it sits, so the handover card's fill does not show through it
  assert.ok(/background: linear-gradient\(var\(--status-bad-tag-bg\), var\(--status-bad-tag-bg\)\), var\(--surface\);/.test(bad));
  for (const T of [LIGHT, DARK]) {
    assert.ok(ratio(T, 'status-bad-tag', 'surface', 'status-bad-tag-bg') >= 4.5);
    assert.ok(ratio(T, 'status-bad-tag', 'surface', 'fill', 'surface', 'status-bad-tag-bg') >= 4.5);
  }
  // without the surface under it, dark falls short on fill: the reason for the rule
  assert.ok(ratio(DARK, 'status-bad-tag', 'surface', 'fill', 'status-bad-tag-bg') < 4.5);
});

// ---------- 3: the "what it is" lines ----------
test('Round 3 (3): the "what it is" lines are the design\'s words only; commit, decision, answer and any other record have none', () => {
  const v56 = fs.readFileSync(path.join(ROOT, 'docs/design/mockups/timeline-v56-craft.html'), 'utf8');
  const cards = fs.readFileSync(path.join(ROOT, 'docs/design/cards/README.md'), 'utf8');
  const gl = new Map(GLOSSARY.flatMap(([, es]) => es));
  assert.equal(KIND_WHAT['Failure card'], 'What a failure card is: the work could not go on.');
  assert.ok(/A failure card; stall; usage limit: The work could not go on/.test(cards), 'the card map\'s words');
  for (const k of ['commit', 'decision', 'answer', 'other']) {
    assert.equal(KIND_WHAT[k], undefined);
    assert.equal(kindWhat(k), null);
  }
  assert.equal(KIND_WHAT.ruling, 'Your ruling on a question, as recorded.', 'the ruling line kept');
  assert.equal(KIND_WHAT.branch, gl.get('Branch'), 'a branch event: the Glossary\'s "Branch" (round 4)');
  assert.equal(KIND_WHAT.merge, undefined, 'a merge: the Glossary has no merge entry (round 4)');
  assert.equal(KIND_WHAT.research, gl.get('Researcher'));
  assert.equal(KIND_WHAT['Spec review'], gl.get('Spec review, round'));
  assert.equal(KIND_WHAT.review, gl.get('Review'));
  // the three kinds S-019 adds: its words, and nothing after them
  for (const [k, w] of [['hold', KINDS.hold], ['missing card', KINDS['missing-card']]]) assert.equal(kindWhat(k).toLowerCase(), w);
  assert.equal(kindWhat('merge', 'Merge by hand').toLowerCase(), KINDS.merge);
  assert.deepEqual(KIND_LINES, { hold: 'A held loop', merge: 'A merge to do by hand', 'missing card': 'A card that went missing' });
  // every line left is the design's: v56's .pw-what lines or the Words sheet's, or the card map's for a failure card
  for (const [k, w] of Object.entries(KIND_WHAT)) {
    if (Object.values(KIND_LINES).includes(w) || k === 'Failure card' || k === 'ruling') continue;
    const body = w.replace(/^What an? [\w ]+ is: /, '');
    assert.ok(v56.includes(w) || v56.includes(body) || [...gl.values()].some((d) => d.startsWith(body.replace(/\.$/, ''))), `${k}: "${w}" is the design's`);
  }
  // an event of a kind with no line draws no line; one with a line draws it
  const ev = (kind) => ({ id: `${REPO}/${kind}/1`, project: REPO, kind, title: 't', plain_title: NR, outcome: NR, state_word: 'Done', occurred_at: NOW, recorded_at: NOW, source: null, links: [], supported_by: [], session: NR });
  assert.ok(!toHtml(eventSheet(ev('commit'), ctx()).node).includes('class="kl"'));
  assert.ok(textOf(eventSheet(ev('branch'), ctx()).node).includes(gl.get('Branch')));
  assert.ok(!toHtml(eventSheet(ev('merge'), ctx()).node).includes('class="kl"'), 'a merge event: no line (round 4)');
  const fail = textOf(waitSheet({ id: 'P-001-failure-5', project: REPO, kind: 'card', name: 'Failure card', title: 't' }, ctx()).node);
  assert.ok(fail.includes('What a failure card is: the work could not go on.') && !fail.includes('so it waits for you'));
});

// ---------- 4: CheckList's words ----------
test('Round 3 (4): CheckList\'s words are J2\'s through states.js: timed out "Failed", queued and pending "Queued", anything else GitHub\'s own word', () => {
  const row = (status, conclusion = null) => runRow({ id: 1, name: 'tests', status, conclusion });
  assert.deepEqual([row('completed', 'timed_out').word, row('completed', 'timed_out').tone], [stateWord('failed'), 'bad']);
  assert.equal(row('completed', 'timed_out').word, 'Failed');
  assert.equal(row('queued').word, 'Queued');
  assert.equal(row('pending').word, 'Queued');
  assert.equal(row('in_progress').word, 'Running');
  assert.deepEqual([row('completed', 'success').word, row('completed', 'success').tone], ['Passed', 'ok']);
  assert.equal(row('completed', 'failure').word, 'Failed');
  // AC5: amber is for what waits on the owner; a check under way, queued, cancelled, unknown or other is grey
  assert.deepEqual([row('queued'), row('in_progress'), row('completed', 'cancelled'), row('completed'), row('completed', 'neutral')].map((x) => ['bad', 'ok', 'wait'].includes(x.tone)), [false, false, false, false, false]);
  // J2: a run held for approval waits on the owner only where the owner's approval is required
  const held = { id: 1, name: 'desk-deploy', status: 'waiting', conclusion: null };
  assert.deepEqual([runRow(held, true), runRow(held)].map((x) => [x.word, x.tone]), [['Waiting on you', 'wait'], ['Queued', 'moving']]);
  assert.equal(row('completed', 'cancelled').word, 'Cancelled');
  assert.equal(row('completed', 'skipped').word, 'skipped', 'other: GitHub\'s own word');
  assert.equal(row('completed', 'action_required').word, 'action_required');
  for (const w of ['Timed out', 'Waiting', 'Waiting for approval', 'Skipped']) {
    assert.ok(![['completed', 'timed_out'], ['queued'], ['completed', 'action_required'], ['completed', 'skipped']].some(([s, c]) => row(s, c).word === w), `no "${w}"`);
  }
});

// ---------- 5: Needs you's answer buttons on the wait sheets (AC21) ----------
const STOP = '# Stop card\n\n## 4. Options\n- Re-scope (`re-scope`) — close it as it stands.\n- `drop` — closed (drop). Can’t be undone\n';
const GATE = '# Design gate\n\n## 4. Options\n- `proceed` — on.\n- `hold` — wait.\n- `recycle` — back.\n- `kill` — closed (kill).\n';
const QUESTION = 'TITLE: Pick one\nOPTIONS:\n  A. Keep it — as is\n  B. Change it\nRECOMMENDATION: A. Sure: likely.\n';
test('Round 3 (5), AC21: a stop card\'s, a gate\'s and a question\'s wait sheets carry Needs you\'s answer buttons (answerPlan, newFileUrl)', () => {
  const stop = { id: 'P-005-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 't' };
  const s = waitSheet(stop, ctx({ files: { 'queue/P-005-stop-6.md': STOP }, project: V3, linkCap: 6000 }));
  const sh = toHtml(s.node);
  for (const key of ['re-scope', 'drop']) {
    const plan = answerPlan(V3, 6000, { kind: 'card', answerPath: 'decisions/P-005/stop-6.md', options: ['re-scope', 'drop'] }, key, '');
    assert.equal(plan.offer, 'link');
    plan.url = newFileUrl(V3, 'decisions/P-005/stop-6.md', `Decision: ${key}\n\n`); // round 4: Needs you's text (composeAnswer)
    assert.ok(sh.includes(`href="${plan.url.replace(/&/g, '&amp;')}"`), `${key}: its link`);
    assert.ok(sh.includes(`Answer: ${key} ↗`));
  }
  assert.ok(!sh.includes('data-k="tl-copy"'), 'no Copy where the link carries the answer');
  // a gate: Proceed, Hold, Recycle, Kill, never by proxy
  const g = toHtml(waitSheet({ id: 'P-005-dor-2', project: REPO, kind: 'gate', name: 'Design gate', title: 't' }, ctx({ files: { 'queue/P-005-dor-2.md': GATE }, project: V3 })).node);
  for (const w of ['Proceed', 'Hold', 'Recycle', 'Kill']) assert.ok(g.includes(`>${w}</a>`), `${w}`);
  assert.ok(g.includes('filename=decisions%2FP-005%2Fdor-2.md'));
  // a question: "Answer A ↗", its ruling file
  const q = toHtml(waitSheet({ id: 'question:P-005-pick', project: REPO, kind: 'question', name: 'Question', title: 't' }, ctx({ files: { 'questions/P-005-pick.md': QUESTION }, project: V3 })).node);
  assert.ok(q.includes('Answer A ↗') && q.includes('Answer B ↗'));
  assert.ok(q.includes('filename=decisions%2Fquestions%2FP-005-pick.md'));
  // the three kinds S-019 adds and a handover carry none
  for (const kind of ['hold', 'merge', 'missing card']) assert.equal(answerTarget({ id: 'x', kind }, [{ key: 'a' }]), null);
});

test('Round 3 (5), AC17-AC19: past linkCap, or with no prefilled content, each choice carries its own Copy; a v2.5 question\'s answer is text to copy', () => {
  const stop = { id: 'P-005-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 't' };
  const short = waitSheet(stop, ctx({ files: { 'queue/P-005-stop-6.md': STOP }, project: V3, linkCap: 100 }));
  const h = toHtml(short.node);
  assert.equal((h.match(/data-k="tl-copy"/g) || []).length, 2, 'a Copy in each choice');
  assert.ok(h.includes('aria-label="Copy: Answer: drop"'));
  // round 4: Needs you's words for the cause (sandbox.js boxPlan), not links.js's
  const cw = boxPlan(V3, 100, { form: 'card', path: 'decisions/P-005/stop-6.md' }, 'Decision: drop\n\n').words;
  assert.ok(cw && !h.includes(COPY_WORDS) && (h.includes(cw.replace(/'/g, '&#39;')) || h.includes(cw)), 'the words naming the cause, under the choices');
  assert.ok(h.includes('filename=decisions%2FP-005%2Fstop-6.md"'), 'the link fills only the file name');
  const noPrefill = answersOf(stop, choicesOf(STOP, 'card'), { ...V3, contentPrefill: false }, 6000, { 'queue/P-005-stop-6.md': STOP });
  assert.ok([...noPrefill.values()].every((a) => a.plan.copy === `Decision: ${a.label.replace(/^Answer: | ↗$/g, '')}\n\n`));
  const web = toHtml(waitSheet(stop, ctx({ files: { 'queue/P-005-stop-6.md': STOP }, project: { ...V3, webCommitsToDefault: false } })).node);
  assert.ok(web.includes('Create a new branch'), 'J7\'s web-commit message');
  const v25 = toHtml(waitSheet({ id: 'question:P-005-pick', project: REPO, kind: 'question', name: 'Question', title: 't' }, ctx({ files: { 'questions/P-005-pick.md': QUESTION }, project: { ...V3, model: 'v2.5' } })).node);
  assert.ok(!v25.includes('data-k="tl-answer"') && v25.includes('data-copy="Ruling: A'), 'no link: the ruling to copy');
  assert.ok(v25.includes(V25_RULING_NOTE));
});

test('Round 3 (5), DOM: a choice\'s Copy copies its answer; should the copy fail, it says so and its text shows; Escape closes the sheet', async () => {
  // a v2.5 project's question (J7: Personal-Org-Operating-Model): its ruling is text to copy, a Copy in each choice
  const POOM = 'shumpmaster/Personal-Org-Operating-Model';
  const ENTRY = { id: 'question:P-005-pick', project: POOM, kind: 'question', name: 'Question', title: 'Pick one', holds_up: NR, due_at: '2026-12-10T10:00:00Z' };
  const at = addressOf(place('project', { project: POOM, sheet: { kind: 'question', id: ENTRY.id } }));
  const world = () => ({ projects: [POOM], hasSheet: () => true, hasEvent: () => true,
    pages: { [POOM]: { events: [], levels: [], files: { 'questions/P-005-pick.md': QUESTION }, sessions: [], runsActive: [] } },
    home: { now: NOW, openedAt: NOW, projects: [{ project: POOM, url: 'u', read: { ok: NOW, failed: null }, events: [], newest: null, phase: null }], waiting: [ENTRY], feed: null } });
  const dom = installDom(at);
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const copied = [];
  let fail = false;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, writable: true,
    value: { clipboard: { writeText: (t) => (fail ? Promise.reject(new Error('no')) : (copied.push(t), Promise.resolve())) } } });
  try {
    const { createTimeline } = await import(`../../src/public/timeline.js?copy=${Date.now()}`);
    const tl = createTimeline(null, { fresh: true });
    dom.document.body.append(tl.view(dom.location.hash, world()).node);
    assert.ok(dom.document.querySelector('[data-k="tl-wait-sheet"]'), 'the sheet is open');
    const btns = dom.document.querySelectorAll('[data-k="tl-copy"]');
    assert.equal(btns.length, 2, 'a Copy per choice');
    btns[0].click();
    await new Promise((r) => setTimeout(r, 0));
    assert.deepEqual(copied, ['Ruling: A\n']);
    assert.equal(btns[0].textContent, 'Copied');
    fail = true;
    btns[1].click();
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(btns[1].textContent, 'Copy failed: select the text above');
    assert.equal(btns[1].closest('li').querySelector('.tl-cptext').hidden, false, 'its text shows, to select by hand');
    dom.document.dispatch('keydown', { key: 'Escape' });
    assert.ok(!/question/.test(dom.location.hash), 'Escape closes the sheet');
  } finally {
    if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator;
    dom.restore();
  }
});

// ---------- 6: the reader's dated preamble ----------
test('Round 3 (6): "Written <date> by …" is the preamble, the grey summary line, never the opening', () => {
  // the record the brief names (docs/handoff/P-002-brief-notes.md:3)
  const text = fs.readFileSync(path.join(ROOT, 'docs/handoff/P-002-brief-notes.md'), 'utf8');
  const r = readRecord(text);
  assert.equal(r.writer, 'the Chief of Staff');
  assert.equal(r.openingIsSummary, true, 'the summary, with the grey line');
  const withOpening = readRecord('# T\n\n*Written 18 December 2026 by the Chief of Staff (s).*\n\n## What this means for you\nIt is done.\n');
  assert.equal(withOpening.opening, 'It is done.');
  assert.equal(withOpening.writer, 'the Chief of Staff');
  assert.ok(withOpening.preamble[0].startsWith('Written 18 December 2026 by'));
  const h = toHtml(readerNode({ project: REPO, path: 'docs/handoff/P-002-brief-notes.md', text, back: { href: '#/t/p/x', label: 'Desk' } }));
  assert.ok(h.includes('class="nt"'), 'the grey line');
  assert.ok(h.includes('Written by the Chief of Staff'), 'the top line names the writer');
});

// ---------- 7: a stop card's re-scope and stop ----------
test('Round 3 (7): re-scope and stop take the card map glossary\'s words; confirm keeps the record\'s', () => {
  const cards = fs.readFileSync(path.join(ROOT, 'docs/design/cards/README.md'), 'utf8').replace(/'/g, '’');
  assert.ok(cards.includes(`**Re-scope**: ${CHOICE_WORDS['re-scope'][1]}`));
  assert.ok(cards.includes(`**Stop**: ${CHOICE_WORDS.stop[1]}`));
  const ch = choicesOf('## 4. Options\n- `confirm` — one more round of the same check.\n- `re-scope` — the record\'s own.\n- `stop` — the record\'s own.\n', 'card');
  assert.equal(ch[0].words, 'one more round of the same check.');
  assert.equal(ch[1].words, CHOICE_WORDS['re-scope'][1]);
  assert.equal(ch[2].words, CHOICE_WORDS.stop[1]);
});

// ---------- 8: codes as written ----------
test('Round 3 (8): a code on a sheet\'s top line is shown as written; the kind word may stay in capitals', () => {
  assert.ok(/text-transform: uppercase/.test(rule('.tl-sheet .kd')));
  assert.ok(/text-transform: none/.test(rule('.tl-sheet .kd .code')));
  assert.ok(!/text-transform/.test(rule('.tl-sheet .code, .tl-reader .code')));
});
