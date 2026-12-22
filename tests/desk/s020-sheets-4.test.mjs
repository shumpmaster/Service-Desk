// S-020, M7's piece 12, round 4 (the owner's answer "One more short round", decisions/questions/P-005-piece12-stop.md):
// the timeline's wait-sheet answer buttons are Needs you's own (src/lib/board.js answerButtons, sandbox.js composeAnswer
// and boxPlan): the same text, link, copy-cause words and choices; and a branch's sheet has the Glossary's Branch line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { waitSheet, eventSheet, answersOf, decodedCard, KIND_WHAT, kindWhat, GLOSSARY, NR } from '../../src/lib/tl-sheets.js';
import { answerButtons } from '../../src/lib/board.js';
import { GATE_STANDARD_WORDS } from '../../src/lib/sandbox.js';
import { parseCardPath, parseCard, parseQuestion } from '../../src/lib/records.js';
import { textOf, toHtml } from '../../src/lib/tl-shell.js';
import { addressOf, place } from '../../src/lib/tl-address.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const REPO = 'acme/Desk';
const NOW = '2026-12-18T18:00:00Z';
const V3 = { name: 'Desk', repo: REPO, defaultBranch: 'main', model: 'v3', contentPrefill: true, contentParam: 'value', webCommitsToDefault: true };
const ctx = (over = {}) => ({ now: NOW, closeHref: addressOf(place('project', { project: REPO })), sessions: [], files: {}, ...over });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Needs you's flagged item, as src/lib/model.js builds it: a card's path parts with its parsed record; a question's name,
// title and parsed record.
const cardItem = (p, text) => ({ kind: 'card', card: { ...parseCardPath(p), parsed: { text, ...parseCard(text) } } });
const questionItem = (name, text) => {
  const parsed = { text, ...parseQuestion(text, name) };
  return { kind: 'question', question: { name, path: `questions/${name}.md`, title: parsed.title, parsed } };
};

// the repository's own Build gate card (P-003, case 13) and stop card (P-001, card 6)
const GATE_PATH = 'queue/P-003-criteria-13.md';
const GATE = fs.readFileSync(path.join(ROOT, GATE_PATH), 'utf8');
const STOP_PATH = 'queue/P-001-stop-6.md';
const STOP = fs.readFileSync(path.join(ROOT, STOP_PATH), 'utf8');
const QUESTION = '# Ruling needed: Which reads go first\n\nMilestone: M7\n\nWHY: the floor.\nOPTIONS:\n  A. The desk\'s reads first\n  B. The page\'s reads first\nRECOMMENDATION: A. Sure: likely.\n';

/** Each of the timeline's buttons against Needs you's for the same word: text, link, copy text, copy-cause words, label. */
function same(entry, files, f, keys, linkCap = 6000, project = V3) {
  const ch = decodedCard(entry, null, files).parts.choices;
  const ours = answersOf(entry, ch, project, linkCap, files);
  const theirs = answerButtons(project, f, linkCap, '');
  const h = toHtml(waitSheet(entry, ctx({ files, project, linkCap })).node);
  for (const k of keys) {
    const a = ours.get(k);
    const b = theirs.find((x) => x.value === k);
    assert.ok(a && b, `${k}: both offer it`);
    assert.equal(a.text, b.text, `${k}: the same text`);
    assert.equal(a.label, b.label, `${k}: the same label`);
    assert.deepEqual(a.plan, b.plan, `${k}: the same link, copy and words`);
    if (b.plan.url) assert.ok(h.includes(`href="${esc(b.plan.url)}"`), `${k}: the sheet's link is Needs you's`);
    if (b.plan.words) assert.ok(h.includes(esc(b.plan.words).replace(/'/g, '&#39;')) || h.includes(b.plan.words), `${k}: the cause's words`);
  }
  return { ours, theirs, h };
}

test('Round 4 (1): a gate\'s Hold and Recycle are Needs you\'s, with their Into: and Reason: lines; the gate offers the four rulings', () => {
  const entry = { id: 'P-003-criteria-13', project: REPO, kind: 'gate', name: 'Build gate', title: 't' };
  const files = { [GATE_PATH]: GATE };
  const { ours, h } = same(entry, files, cardItem(GATE_PATH, GATE), GATE_STANDARD_WORDS);
  assert.equal(ours.get('hold').text, 'Decision: hold\n\nReason: \n');
  assert.equal(ours.get('recycle').text, 'Decision: recycle\n\nInto: \nReason: \n');
  for (const w of ['Proceed', 'Hold', 'Recycle', 'Kill']) assert.ok(h.includes(`>${w}</a>`), w);
  // a gate card that lists only three of the four still offers Recycle, as Needs you does
  const three = '# Build gate\n\n## 4. Options\n- `proceed` — on.\n- `hold` — wait.\n- `kill` — closed (kill).\n';
  const e2 = { id: 'P-005-criteria-2', project: REPO, kind: 'gate', name: 'Build gate', title: 't' };
  const f2 = { 'queue/P-005-criteria-2.md': three };
  assert.deepEqual(decodedCard(e2, null, f2).parts.choices.map((c) => c.key), GATE_STANDARD_WORDS);
  const r = same(e2, f2, cardItem('queue/P-005-criteria-2.md', three), GATE_STANDARD_WORDS);
  assert.equal(r.ours.get('recycle').text, 'Decision: recycle\n\nInto: \nReason: \n');
  assert.ok(r.h.includes('>Recycle</a>'));
  const rc = decodedCard(e2, null, f2).parts.choices.find((c) => c.key === 'recycle');
  assert.deepEqual([rc.brings, rc.asks], [NR, NR], 'its parts not recorded');
});

test('Round 4 (1): a question\'s answer is Needs you\'s: its Milestone: line, "Question, as put" and "Options, as put"', () => {
  const entry = { id: 'question:P-005-floor', project: REPO, kind: 'question', name: 'Question', title: 't' };
  const files = { 'questions/P-005-floor.md': QUESTION };
  const { ours } = same(entry, files, questionItem('P-005-floor', QUESTION), ['A', 'B']);
  const t = ours.get('A').text;
  assert.ok(t.startsWith('Ruling: A\n\nQuestion: questions/P-005-floor.md\nMilestone: M7\n'), t);
  assert.ok(t.includes('Question, as put: Which reads go first\n') && t.includes('Options, as put:\n  A. The desk\'s reads first\n  B. The page\'s reads first\n'));
});

test('Round 4 (1): a stop card\'s answers are Needs you\'s, and past linkCap its Copy and the cause\'s words are too', () => {
  const entry = { id: 'P-001-stop-6', project: REPO, kind: 'card', name: 'Stop card', title: 't' };
  const files = { [STOP_PATH]: STOP };
  const keys = ['re-specify', 'criteria-wrong', 'confirm', 're-scope', 'drop'];
  const { ours } = same(entry, files, cardItem(STOP_PATH, STOP), keys);
  assert.equal(ours.get('drop').text, 'Decision: drop\n\n');
  const short = same(entry, files, cardItem(STOP_PATH, STOP), keys, 100);
  assert.ok([...short.ours.values()].every((a) => a.plan.copy === a.text), 'each copies Needs you\'s text');
  assert.ok(short.h.includes('data-k="tl-copy"'));
});

test('Round 4 (1): a numbered question gets Needs you\'s one Answer button', () => {
  const NUM = '# Ruling needed: Two things\n\nOPTIONS:\n  1. First thing?\n  2. Second thing?\n';
  const entry = { id: 'question:P-005-two', project: REPO, kind: 'question', name: 'Question', title: 't' };
  const files = { 'questions/P-005-two.md': NUM };
  const ours = answersOf(entry, decodedCard(entry, null, files).parts.choices, V3, 6000, files);
  const [b] = answerButtons(V3, questionItem('P-005-two', NUM), 6000, '');
  assert.equal(ours.get(null).text, b.text);
  assert.deepEqual(ours.get(null).plan, b.plan);
  assert.ok(toHtml(waitSheet(entry, ctx({ files, project: V3 })).node).includes(`href="${esc(b.plan.url)}"`));
});

test('Round 4 (2): a branch\'s sheet has the Glossary\'s Branch line; a merge has none', () => {
  const gl = new Map(GLOSSARY.flatMap(([, es]) => es));
  assert.equal(KIND_WHAT.branch, 'A separate line of work; once merged, it joins the main line.');
  assert.equal(KIND_WHAT.branch, gl.get('Branch'));
  assert.equal(kindWhat('merge'), null);
  const ev = (kind) => ({ id: `${REPO}/${kind}/1`, project: REPO, kind, title: 't', plain_title: NR, outcome: NR, state_word: 'Done', occurred_at: NOW, recorded_at: NOW, source: null, links: [], supported_by: [], session: NR });
  assert.ok(textOf(eventSheet(ev('branch'), ctx()).node).includes(KIND_WHAT.branch));
  assert.ok(!toHtml(eventSheet(ev('merge'), ctx()).node).includes('class="kl"'));
});
