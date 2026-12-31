// The timeline's sheets, the record reader and the Words sheet (S-020, M7's piece 12: AC13, AC51, AC53, AC57). Pure:
// each gives what it draws as a tree of plain nodes ({ tag, attrs, children } or a string), as tl-shell.js, tl-home.js
// and tl-page.js do, with the words each named place draws (`places`, d2-README's "AC55's places") taken from the same
// values. No DOM, no storage, no network, no clock: the moment is handed in.
//
// What it draws, from the frozen design (docs/design/library/components/: KindSheet, DecodedCard, RecordReader,
// CheckList, SessionLink, SessionItem, SessionName, Glossary, PlainTitle, OutlookMark, BottomSheet;
// docs/design/mockups/timeline-v56-craft.html):
//  - an event's sheet (KindSheet): its kind's word and the line on what it is, its title, its state; its session tag
//    (SessionLink: Claude where a record names the session behind it, else Run for a workflow run, else PR) and the
//    bubble's session; a run's checks each named (CheckList); the links its records give; then Records, one row per
//    record, plain title first and file in grey, each opening the record inside the desk (RecordReader) or, for a
//    GitHub object, on GitHub;
//  - a waiting step's sheet (its own kind's sheet, and the wait sheet): DecodedCard's parts, each from its record (the
//    card's `## In plain words` block, its options, its recommendation) or "not recorded", every closing choice with
//    "Can't be undone", and a question's, a card's and a gate's choices with Needs you's answer buttons (AC21); for the
//    three kinds S-019 adds, one line in the desk's own words and Open on GitHub its one action;
//  - the handover card (SessionItem's handover): its outlook and marks, its title, Got done, You ruled, Still open,
//    Next starts with and It took, Read the handover and Open in Claude;
//  - the record reader: the kind in small caps, the plain title, the file; the opening paragraph first, then sections;
//    Open on GitHub at the foot, at the version read. It shows a file the desk has already read; any other is a short
//    reader with its kind, name and file, saying so (no new kind of read);
//  - the Words sheet (Glossary): who does the work, the words, the codes, as v56 draws it (B3, B4).

import { addressOf, place, repoName } from './tl-address.js';
import { clockWords, showHref, TZ } from './tl-home.js';
import { snapshotOk } from './sessionevents.js';
import { parsePulls, parseWorkflowRuns, parseCardPath, parseCard, parseQuestion, GOVERNANCE_WORKFLOW } from './records.js';
import { runState } from './states.js';
import { answerPlan, V25_RULING_NOTE } from './links.js';
import { v25Ruling } from './sheets.js';
import { answerButtons, answerText } from './board.js';
import { boxPlan, GATE_STANDARD_WORDS } from './sandbox.js';
import { projectConfigOf } from './tl-waiting.js';
import { gateCaseOf } from './j11.js';
import { isOwnerName } from './eventbase.js';
import { OWNER_WORDS, fileOf, handoverOf, isDecision, ownerWordsOf } from './recordwords.js';
import config from './config.js';

export { gateCaseOf };

export const NR = 'not recorded';
/** What a line says while what it is taken from (the pull requests, the sessions, a file's text) is still to come: "not recorded" is said only once no record holds it (AC55). */
export const NOT_YET = 'not read yet';
const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
export { OWNER_WORDS, handoverOf, ownerWordsOf };
const list = (v) => (Array.isArray(v) ? v : []);
const str = (v) => (typeof v === 'string' && v.trim() !== '' ? v : null);
const code = (s) => (s ? n('span', { class: 'code' }, s) : null);
const enc = encodeURIComponent;

const ICONS = {
  close: 'M208.49,191.51a12,12,0,0,1-17,17L128,145,64.49,208.49a12,12,0,0,1-17-17L111,128,47.51,64.49a12,12,0,0,1,17-17L128,111l63.51-63.52a12,12,0,0,1,17,17L145,128Z',
  chev: 'M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z',
  back: 'M168.49,199.51a12,12,0,0,1-17,17l-80-80a12,12,0,0,1,0-17l80-80a12,12,0,0,1,17,17L97,128Z',
  doc: 'M216.49,79.52l-56-56A12,12,0,0,0,152,20H56A20,20,0,0,0,36,40V216a20,20,0,0,0,20,20H200a20,20,0,0,0,20-20V88A12,12,0,0,0,216.49,79.52ZM160,57l23,23H160ZM60,212V44h76V92a12,12,0,0,0,12,12h48V212Z',
  ext: 'M228,104a12,12,0,0,1-24,0V69l-59.51,59.51a12,12,0,0,1-17-17L187,52H152a12,12,0,0,1,0-24h64a12,12,0,0,1,12,12Zm-44,24a12,12,0,0,0-12,12v64H52V84h64a12,12,0,0,0,0-24H48A20,20,0,0,0,28,80V208a20,20,0,0,0,20,20H176a20,20,0,0,0,20-20V140A12,12,0,0,0,184,128Z',
};
const icon = (name, cls = 'i') => n('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: ICONS[name] }));
/** The close icon every sheet's close mark draws (piece 14's own sheets draw it too). */
export const closeIcon = () => icon('close');
// The kinds' own icons, one source for the list, the map and the sheets: Phosphor's, as v56 shows them
// (timeline-v56-craft.html:4492-4493, `V9K`, which replaces the stroked set of its lines 3636-3648; KindRows:
// chat-circle-text, magnifying-glass, hand-palm).
const KIND_PATHS = {
  branch: 'M232,64a32,32,0,1,0-40,31v17a8,8,0,0,1-8,8H96a23.84,23.84,0,0,0-8,1.38V95a32,32,0,1,0-16,0v66a32,32,0,1,0,16,0V144a8,8,0,0,1,8-8h88a24,24,0,0,0,24-24V95A32.06,32.06,0,0,0,232,64ZM64,64A16,16,0,1,1,80,80,16,16,0,0,1,64,64ZM96,192a16,16,0,1,1-16-16A16,16,0,0,1,96,192ZM200,80a16,16,0,1,1,16-16A16,16,0,0,1,200,80Z',
  commit: 'M248,120H183.42a56,56,0,0,0-110.84,0H8a8,8,0,0,0,0,16H72.58a56,56,0,0,0,110.84,0H248a8,8,0,0,0,0-16ZM128,168a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z',
  pr: 'M104,64A32,32,0,1,0,64,95v66a32,32,0,1,0,16,0V95A32.06,32.06,0,0,0,104,64ZM56,64A16,16,0,1,1,72,80,16,16,0,0,1,56,64ZM88,192a16,16,0,1,1-16-16A16,16,0,0,1,88,192Zm120-31V110.63a23.85,23.85,0,0,0-7-17L163.31,56H192a8,8,0,0,0,0-16H144a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31L189.66,105a8,8,0,0,1,2.34,5.66V161a32,32,0,1,0,16,0Zm-8,47a16,16,0,1,1,16-16A16,16,0,0,1,200,208Z',
  check: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm48.24-94.78-64-40A8,8,0,0,0,100,88v80a8,8,0,0,0,12.24,6.78l64-40a8,8,0,0,0,0-13.56ZM116,153.57V102.43L156.91,128Z',
  review: 'M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z',
  merge: 'M208,112a32.05,32.05,0,0,0-30.69,23l-42.21-6a8,8,0,0,1-4.95-2.71L94.43,84.55A32,32,0,1,0,72,87v82a32,32,0,1,0,16,0V101.63l30,35a24,24,0,0,0,14.83,8.14l44,6.28A32,32,0,1,0,208,112ZM64,56A16,16,0,1,1,80,72,16,16,0,0,1,64,56ZM96,200a16,16,0,1,1-16-16A16,16,0,0,1,96,200Zm112-40a16,16,0,1,1,16-16A16,16,0,0,1,208,160Z',
  deploy: 'M223.85,47.12a16,16,0,0,0-15-15c-12.58-.75-44.73.4-71.41,27.07L132.69,64H74.36A15.91,15.91,0,0,0,63,68.68L28.7,103a16,16,0,0,0,9.07,27.16l38.47,5.37,44.21,44.21,5.37,38.49a15.94,15.94,0,0,0,10.78,12.92,16.11,16.11,0,0,0,5.1.83A15.91,15.91,0,0,0,153,227.3L187.32,193A15.91,15.91,0,0,0,192,181.64V123.31l4.77-4.77C223.45,91.86,224.6,59.71,223.85,47.12ZM74.36,80h42.33L77.16,119.52,40,114.34Zm74.41-9.45a76.65,76.65,0,0,1,59.11-22.47,76.46,76.46,0,0,1-22.42,59.16L128,164.68,91.32,128ZM176,181.64,141.67,216l-5.19-37.17L176,139.31Zm-74.16,9.5C97.34,201,82.29,224,40,224a8,8,0,0,1-8-8c0-42.29,23-57.34,32.86-61.85a8,8,0,0,1,6.64,14.56c-6.43,2.93-20.62,12.36-23.12,38.91,26.55-2.5,36-16.69,38.91-23.12a8,8,0,1,1,14.56,6.64Z',
  gate: 'M42.76,50A8,8,0,0,0,40,56V224a8,8,0,0,0,16,0V179.77c26.79-21.16,49.87-9.75,76.45,3.41,16.4,8.11,34.06,16.85,53,16.85,13.93,0,28.54-4.75,43.82-18a8,8,0,0,0,2.76-6V56A8,8,0,0,0,218.76,50c-28,24.23-51.72,12.49-79.21-1.12C111.07,34.76,78.78,18.79,42.76,50ZM216,172.25c-26.79,21.16-49.87,9.74-76.45-3.41-25-12.35-52.81-26.13-83.55-8.4V59.79c26.79-21.16,49.87-9.75,76.45,3.4,25,12.35,52.82,26.13,83.55,8.4Z',
  decision: 'M168,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm-8,24H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm72-8A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z',
  research: 'M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z',
  stop: 'M188,88a27.75,27.75,0,0,0-12,2.71V60a28,28,0,0,0-41.36-24.6A28,28,0,0,0,80,44v6.71A27.75,27.75,0,0,0,68,48,28,28,0,0,0,40,76v76a88,88,0,0,0,176,0V116A28,28,0,0,0,188,88Zm12,64a72,72,0,0,1-144,0V76a12,12,0,0,1,24,0v44a8,8,0,0,0,16,0V44a12,12,0,0,1,24,0v68a8,8,0,0,0,16,0V60a12,12,0,0,1,24,0v68.67A48.08,48.08,0,0,0,120,176a8,8,0,0,0,16,0,32,32,0,0,1,32-32,8,8,0,0,0,8-8V116a12,12,0,0,1,24,0Z',
};
// SessionItem's own marks: a small play mark for a start, an arrow to a bar for a handover (v56 :11356-11357, `SEI`).
const SESSION_MARKS = {
  start: { path: 'M5.5 3.6v8.8L12.4 8z', line: false },
  handover: { path: 'M2.5 8h7.5M7.5 4.8 10.7 8l-3.2 3.2M13.5 3v10', line: true },
};
const KIND_ICON = { branch: 'branch', commit: 'commit', merge: 'merge', 'pull request': 'pr', check: 'check', deploy: 'deploy', review: 'review', gate: 'gate',
  question: 'decision', answer: 'decision', decision: 'decision', ruling: 'decision', research: 'research', stop: 'stop', card: 'stop',
  hold: 'check', 'missing card': 'doc', 'session start': 'start', handover: 'handover' };
/** A kind's icon, wherever the timeline draws one; a J4 `name` where the step has one; a kind outside these, the plain document. */
export function kindIcon(kind, name = null) {
  const key = name === 'Readiness card' ? 'gate' : kind === 'merge' && name ? 'branch' : KIND_ICON[kind] || 'doc';
  const attrs = { class: 'ki', 'aria-hidden': 'true', focusable: 'false' };
  const own = SESSION_MARKS[key];
  // `stroke: none` on the filled ones: the core screens' `.ic` strokes what it holds (sandbox.css), the map's station among them
  if (own) return n('svg', { ...attrs, viewBox: '0 0 16 16', ...(own.line ? { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } : { fill: 'currentColor', stroke: 'none' }) }, n('path', { d: own.path }));
  return n('svg', { ...attrs, viewBox: '0 0 256 256', fill: 'currentColor', stroke: 'none' }, n('path', { d: KIND_PATHS[key] || ICONS[key] }));
}

// ---------- the state's word and tone; who wrote a record, who acted, whose decision it was (AC3, AC5, AC8) ----------
export const STATE_CLASS = { done: 'ok', passed: 'ok', merged: 'ok', answered: 'ok', approved: 'ok', failed: 'bad', stopped: 'bad', 'waiting on you': 'wait', running: 'moving', queued: 'moving' };
/** A check's colour (CheckList, AC5): amber only where it waits on the owner; under way, queued, cancelled, unknown or other are grey. */
const checkTone = (state) => STATE_CLASS[String(state || '').toLowerCase()] || 'q';
/** The desk's name for who wrote a record (the card map's role names, AC53; PlainTitle: the scheduler). */
export function writerWords(w) {
  const s = String(w == null ? NR : w);
  if (s === NR) return NR;
  if (/^the orchestrator$/i.test(s)) return 'the scheduler';
  const a = /^agent (.+)$/i.exec(s);
  if (a) {
    const role = a[1].replace(/-/g, ' ');
    if (/^chief of staff$/i.test(role)) return 'the Chief of Staff';
    if (/^orchestrator$/i.test(role)) return 'the scheduler';
    if (/^definer$/i.test(role)) return 'the spec writer';
    if (/^check author$/i.test(role)) return 'the test writer';
    if (/^critic$/i.test(role)) return 'the Critic';
    return `the ${role}`;
  }
  return s;
}

/** Who acted, in the same words: the owner is "you"; a role by the card map's name; "not recorded" where no record says. */
export function whoWords(who) {
  const s = str(who);
  if (!s || s === NR) return NR;
  if (isOwnerName(s)) return 'you';
  return /^[a-z]+(-[a-z]+)*$/.test(s) ? writerWords(`agent ${s}`) : writerWords(s);
}
/** A sheet's Records part, first line (AC3): who acted, beside who wrote the record; a card still waiting is not decided yet. */
export const recordedBy = (e) => n('p', { class: 'by who', 'data-k': 'tl-recorded-by' }, n('b', {}, isDecision(e) ? 'Decided by:' : 'Done by:'), ` ${isDecision(e) && e.waits_on_owner === true ? 'not decided yet' : whoWords(e.who)}`,
  ' · ', n('b', {}, 'Record written by:'), ` ${writerWords(e.writer)}`);

/**
 * Whose decision it was, by the rule "Who decided" as the reader applied it to the event's `who` and `on_behalf_of`:
 * { words, waits }, or null for a kind that is no decision, unless it waits on the owner (AC8). Never worked out from who wrote the record.
 */
export function ownerMark(e) {
  if (e.waits_on_owner === true) return { words: OWNER_WORDS.waits, waits: true };
  if (!isDecision(e)) return null;
  if (e.on_behalf_of != null && isOwnerName(e.on_behalf_of)) return { words: OWNER_WORDS.proxy, waits: false };
  if (isOwnerName(e.who)) return { words: OWNER_WORDS.yours, waits: false };
  const who = whoWords(e.who);
  return { words: who === NR ? OWNER_WORDS.none : `Decided by ${who}`, waits: false, other: true };
}
const YOU = 'M234.38,210a123.36,123.36,0,0,0-60.78-53.23,76,76,0,1,0-91.2,0A123.36,123.36,0,0,0,21.62,210a12,12,0,1,0,20.77,12c18.12-31.32,50.12-50,85.61-50s67.49,18.69,85.61,50a12,12,0,0,0,20.77-12ZM76,96a52,52,0,1,1,52,52A52.06,52.06,0,0,1,76,96Z';
/** YoursMark: the mark drawn, a quiet tag with the person icon; one that waits in the waiting tag's colours. */
export const ownerMarkNode = (mark, words = mark.words) => n('span', { class: `tl-you${mark.waits ? ' wait' : ''}` },
  mark.other ? null : n('svg', { 'aria-hidden': 'true', focusable: 'false', viewBox: '0 0 256 256', fill: 'currentColor' }, n('path', { d: YOU })), words);
/** The quoted words, under a row's title or in a sheet; `long` (tl-page.js longWords) cuts a long quotation with its button. */
export function ownerWordsNode({ said, words }, long = null) {
  const a = long ? long.attrs : {};
  return [n('p', { ...a, class: `say${a.class ? ` ${a.class}` : ''}` }, said, ' ', n('q', {}, words)), long ? long.more : null];
}

// The key (S-020 AC4; the owner's ruling 2A, decisions/questions/P-005-s015-rulings.md): the seven GitHub kinds, then the four of the records
export const KEY_ROWS = [['branch', 'commit', 'pull request', 'check', 'review', 'merge', 'deploy'], ['gate', 'decision', 'research', 'stop']];
/** The key: its two rows of v56's kind icons, each with its name, one link to the Words sheet; under them `note`, what the list shows of checks and deploys (tl-checks.js keyWords). */
export function keyNode(note = null) {
  const nameOf = (k) => k[0].toUpperCase() + k.slice(1);
  return n('div', { class: 'tl-key', 'data-k': 'tl-key' },
    n('a', { class: 'tl-keylink', href: '#/t/words', 'aria-label': `${KEY_ROWS.flat().map(nameOf).join(', ')}: what the words mean`, 'data-k': 'tl-key-open' },
      KEY_ROWS.map((row) => n('span', { class: 'kr', 'data-k': 'tl-key-row' }, row.map((k) => n('span', { class: 'kk', 'data-kind': k }, kindIcon(k), nameOf(k)))))),
    note ? n('p', { class: 'tl-pstate', 'data-k': 'tl-key-note' }, note) : null);
}

export const SHEET_WORDS = {
  close: 'Close',
  records: 'Records',
  rolled: 'Rolled up',
  links: 'Its links',
  openGitHub: 'Open on GitHub',
  goToIt: 'Go to it',
  openClaude: 'Open in Claude',
  readHandover: 'Read the handover',
  cantUndo: 'Can’t be undone',
  recommended: 'Recommended',
  checks: 'Automatic checks',
  checksNotRead: 'Its checks are not read yet.',
  wordsNotRead: 'If this record quotes what you said, those words are not read yet.',
  stepNotRead: 'The desk has not read this step’s record yet, so its choices are not shown here. Open on GitHub shows them.',
  gateNotRead: 'The desk has not read this gate’s whole record yet, so what it says is not shown here. Open on GitHub shows it.',
  askInRecord: ['This question lists no lettered choices. What it asks is ', 'in its record', ', one tap away.'],
  cantReadFile: 'The desk can’t read this file right now, so it is not shown here. It is one tap away on GitHub.',
  notRead: 'The desk has not read this file, so it is not shown here. It is one tap away on GitHub.',
  noOpening: 'This record opens with no plain paragraph, so its summary is shown first.',
  noLongerKept: 'no longer kept',
  wordsKind: 'Words and who does the work',
  wordsTitle: 'What the words mean',
};

// ---------- the key: the desk's one word for each kind, and the line on what each kind is ----------
// The kinds the list draws (J1's `kind`), each with the key's word (PlainTitle). A review of a spec has a word of its own
// (kindWord, below; the card map's glossary words: a spec review, never a plan review).
export const KIND_WORDS = { commit: 'Commit', merge: 'Merge', 'pull request': 'Pull request', check: 'Check', deploy: 'Deploy',
  'session start': 'Session starts', handover: 'Handover', question: 'Question', answer: 'Answer', gate: 'Gate',
  stop: 'Stop card', decision: 'Decision', review: 'Review', research: 'Research', ruling: 'Your ruling', other: 'Record' };
// The three kinds S-019 adds, in the desk's own words (src/lib/waiting.js:9-11; AC57, "The three kinds S-019 adds").
export const KIND_LINES = { hold: 'A held loop', merge: 'A merge to do by hand', 'missing card': 'A card that went missing' };
const THREE = Object.keys(KIND_LINES);
// The one line on what each kind is, at the top of its sheet (KindSheet v44, "a line on what each kind is at the top").
// Only words the design supplies: v56's own where it draws them (the sheets' .pw-what, :8807-8821, :9380-9401, :9571,
// :10297-10321), else the Words sheet's for the thing (GLOSSARY, below; Glossary), else the card map's (a failure card:
// "The work could not go on", docs/design/cards/README.md:80), and for the three kinds S-019 adds its words
// (src/lib/waiting.js:9-11, KIND_LINES). A kind the design names only (a commit, a decision, an answer, any other
// record) has no line: its sheet draws none.
export const KIND_WHAT = {
  gate: 'A gate is your decision whether a project moves into its next phase.',
  'Stop card': 'What a stop card is: after three failed rounds of a check, work stops and asks you what to do.',
  'Readiness card': 'What a readiness card is: a brief failed its readiness check, so work waits for you to send it back or stop.',
  'Failure card': 'What a failure card is: the work could not go on.',
  question: 'A question: the AI team needs your call before it goes on. Each question has its own answer.',
  deploy: 'A deploy puts a new version live. The desk’s deploys wait for your approval.',
  'pull request': 'A pull request is a set of changes waiting to be merged into a project.',
  handover: 'An AI session works until its conversation is full or its work is handed on. Starting the next one is yours.',
  'session start': 'Each AI session is named after what it set out to do, with the day it began.',
  stop: 'What a stop card is: after three failed rounds of a check, work stops and asks you what to do.',
  check: 'What runs on the builder’s work and on a pull request: the form, the rules, the build and the tests.',
  review: 'One look at a piece of work, as recorded.',
  'Spec review': 'One check of the spec by the reviewer. Each try is a round.',
  research: 'Answers a research question, in a memo with its sources.',
  branch: 'A separate line of work; once merged, it joins the main line.',
  ruling: 'Your ruling on a question, as recorded.',
  hold: KIND_LINES.hold,
  'missing card': KIND_LINES['missing card'],
};
/**
 * The line on what a thing is, by its J4 `name` first (a stop card, a readiness card), then its kind; a merge to do by
 * hand (a merge with a J4 name) S-019's words. null where the design gives the kind no line.
 */
export const kindWhat = (kind, name = null) => (name && KIND_WHAT[name]) || (kind === 'merge' && name ? KIND_LINES.merge : KIND_WHAT[kind]) || null;

/** J1's own title for a review of a spec, never a file's heading (titledByItself). */
const SPEC_TITLE = /^The spec (?:passes|fails) its review(?: a third time)?$/;
/** Where a review's record says by its address alone that it is of a spec: its `plan.md`, a file named for a plan or its confirmation, or a plan's round another record states. */
const SPEC_PLACE = /^reviews\/(?:S-\d{3}\/plan\.md(?:#|$)|[^/]+\/_(?:draft\d+-)?(?:plan|confirmation)-)|#summary-.*-plan-\d+$/;
/** The records J1 titles by their own first heading: a pull request's verdict, a view of a gate's case, Triage's return. */
const titledByItself = (at) => !at.includes('#') && /^(?:reviews\/(?:\d+\/[^_/]|[PQ]-\d{3}\/_(?:design|build|launch)-gate-)|triage\/)/.test(at);
/**
 * Whether a review event is a review of a spec (L-0223), by its own record: its address, or the title J1 gave it. The
 * address does for a step whose record isn't read yet too; a title J1 gave a build's or the tests' review speaks against
 * it. A record that can't tell is no spec review.
 */
export function isSpecReview(e) {
  const at = String((e && e.id) || '').split('/review/').slice(1).join('/review/');
  const title = titledByItself(at) ? '' : String((e && e.title) || '');
  return SPEC_TITLE.test(title) || (SPEC_PLACE.test(at) && !/^The (?:build|tests) /.test(title));
}

/** The key's word for an event's kind (its own `kind_name` first); a review of a spec is a spec review. */
export function kindWord(e) {
  if (e && str(e.kind_name) && e.kind_name !== NR) return e.kind_name;
  const k = e && e.kind;
  if (k === 'review' && isSpecReview(e)) return 'Spec review';
  return KIND_WORDS[k] || (k ? k[0].toUpperCase() + k.slice(1) : 'Record');
}
/** Words of a record without the `**` round some of them, its own mark for bold (S-035 AC6); one in a path (`src/lib/**`, or before a slash) stays. */
export const plainMarks = (v) => (typeof v === 'string' ? v.replace(/(^|[\s(\[“"‘'])\*\*(?=[^\s*/])([^*]*[^\s*/])\*\*(?=$|[\s.,;:!?)\]”"’'—-])/g, '$1$2') : v);
/** The title a step's own record gives it, "not recorded" where it gives none. */
const ownTitle = (e) => plainMarks(str(e.plain_title) && e.plain_title !== NR ? e.plain_title : e.title);
/**
 * A step's title wherever the page draws the step (J3): its plain title, else its own. A review with neither is named from
 * its own record: who gave it and the pull request or spec it is filed under, its round where the file's name says one
 * (S-035 AC6); one filed under neither stays "not recorded".
 */
export function titleOf(e) {
  const t = ownTitle(e);
  const at = e.kind === 'review' && (!str(t) || t === NR) ? /\/review\/reviews\/(\d+|S-\d{3})\/([^#]*)/.exec(e.id) : null;
  if (!at) return t;
  const of = at[1][0] === 'S' ? at[1] : `#${at[1]}`;
  const who = whoWords(e.who);
  const round = /(?:^|[-_])r(?:ound)?-?(\d+)(?![a-z\d])/i.exec(at[2]);
  return `${who === 'you' ? `Your verdict on ${of}` : `Review of ${of}${who === NR ? '' : ` by ${who}`}`}${round ? `, round ${round[1]}` : ''}`;
}

// ---------- records and links (AC13) ----------
const GH = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/(commit|pull|actions\/runs|issues|blob|tree|deployments)\/?([^?#]*)/;

/** A record's reference as one row: { title, file, opens, note, version } ; null for none. */
export function refOf(project, ref, title = null) {
  const s = str(ref);
  if (!s) return null;
  if (/^https?:\/\//.test(s)) {
    const m = GH.exec(s);
    const what = m ? m[2] : null;
    const id = m ? m[3].split('/')[0] : '';
    const words = what === 'commit' ? 'The commit and its changes' : what === 'pull' ? 'The pull request' : what === 'actions/runs' ? 'The workflow run'
      : what === 'deployments' ? 'The deploy' : 'The record on GitHub';
    const file = what === 'commit' ? `commit ${id.slice(0, 7)}` : what === 'pull' ? `PR #${id}` : what === 'actions/runs' ? `run ${id}` : s.replace(/^https:\/\/github\.com\//, '');
    return { title: title || words, file, opens: s, note: 'on GitHub', version: null, path: null };
  }
  const { path, version } = fileOf(s) || {};
  if (!path) return null;
  return { title: title || fileWords(path), file: path, opens: readerAddress(project, path), note: null, version, path };
}

/** The reader's address for a record file (J13: #/t/p/<repo>/r/<record path>). */
export function readerAddress(project, path) {
  return addressOf(place('project', { project, reader: path }));
}

/** A file's kind in plain words, where the record gives no title (RecordReader's "its kind"). */
export function fileWords(path) {
  const p = String(path);
  if (/^docs\/handoff\//.test(p)) return 'Handover';
  if (/^docs\/gates\//.test(p)) return 'Gate case';
  if (/^reviews\/S-\d{3}\/plan\.md$/.test(p)) return 'Spec review record';
  if (/^reviews\//.test(p)) return 'Review record';
  if (/^queue\//.test(p)) return 'Card';
  if (/^decisions\/questions\//.test(p)) return 'Your ruling';
  if (/^decisions\/.*-notes\.md$/.test(p)) return 'The Chief of Staff’s notes';
  if (/^decisions\//.test(p)) return 'Decision';
  if (/^questions\//.test(p)) return 'Question';
  if (/^research\//.test(p)) return 'Research memo';
  if (/^triage\//.test(p)) return 'Triage’s return';
  if (/^specs\//.test(p)) return 'Spec';
  if (/^docs\/projects\//.test(p)) return 'The plan';
  if (/^docs\/design\/mockups\//.test(p)) return 'Design mockup';
  if (/^sessions\//.test(p)) return 'Session lines';
  if (/^dispatch-log\//.test(p)) return 'Dispatch log';
  if (/^status\//.test(p)) return 'Status file';
  return 'Record';
}

/**
 * Every record behind an event, one row each (AC13): its own record first (its title the event's plain title), then
 * the records that support it. A record GitHub no longer keeps says so in place of the page (AC7).
 */
export function recordsOf(e) {
  const out = [];
  const seen = new Set();
  const add = (ref, title) => {
    const r = refOf(e.project, ref, title);
    if (!r || seen.has(r.opens)) return;
    seen.add(r.opens);
    out.push(r);
  };
  add(e.source, str(ownTitle(e)) && ownTitle(e) !== NR ? ownTitle(e) : null);
  for (const s of list(e.supported_by)) add(s);
  if (e.kept === NR || e.kept === SHEET_WORDS.noLongerKept) for (const r of out) if (/^https?:/.test(r.opens)) r.note = SHEET_WORDS.noLongerKept;
  return out;
}

/** The links an event's records give (AC13): each GitHub object or file it names that is not already a record row. */
export function linksOf(e, records = recordsOf(e)) {
  const have = new Set(records.map((r) => r.opens));
  const out = [];
  for (const l of list(e.links)) {
    const r = refOf(e.project, l);
    if (r && !have.has(r.opens)) { have.add(r.opens); out.push(r); }
  }
  return out;
}

// ---------- SessionLink (AC13) ----------
/** A session's page in Claude (its conversation), by its id. */
export const claudeUrl = (id) => `https://claude.ai/code/${enc(id)}`;
const isRun = (e) => e.kind === 'check' || e.kind === 'deploy' || /\/actions\/runs\//.test(String(e.source));
const pullOf = (e) => [e.source, ...list(e.links)].map((x) => /^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/(\d+)/.exec(String(x))).find(Boolean);

/**
 * The event's session tag and its bubble's session: Claude, with the session, where a record names the session behind
 * it (its commit's `Agent-Session:` trailer or the Chief of Staff's session lines); for a pipeline step run on GitHub,
 * Run, and its session "not recorded" until the batch 1 record for T3 exists, never one matched by time; otherwise PR
 * where a pull request stands behind it. A record a headless run wrote (its commit's trailer names `gha-<run>`) is such a
 * step: Run, opening that run's page, which its event names among its links (eventbase.js withRun). No tag otherwise (the
 * owner's own commit). { tag, session, href }.
 */
export function sessionLinkOf(e) {
  if (isRun(e)) return { tag: 'Run', session: NR, href: str(e.source) && /^https:/.test(e.source) ? e.source : null };
  const id = e.session && e.session !== NR && str(e.session.id) ? e.session.id : null;
  if (id) return { tag: 'Claude', session: id, href: claudeUrl(id) };
  const run = e.kind === 'pull request' || e.kind === 'branch' ? null : list(e.links).find((x) => /^https:\/\/github\.com\/[^/]+\/[^/]+\/actions\/runs\/\d+$/.test(String(x)));
  if (run) return { tag: 'Run', session: NR, href: run };
  const pr = pullOf(e);
  if (pr || e.kind === 'pull request' || e.kind === 'merge') return { tag: 'PR', session: NR, href: pr ? pr[0] : null };
  return { tag: null, session: null, href: null };
}

// ---------- sessions (AC51; J16) ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dayWords(t, tz = TZ) {
  const v = typeof t === 'string' ? Date.parse(t) : t;
  if (!Number.isFinite(v)) return null;
  const o = {};
  for (const p of new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'numeric', day: 'numeric' }).formatToParts(new Date(v))) o[p.type] = p.value;
  return `${Number(o.day)} ${MONTHS[Number(o.month) - 1]}`;
}
const pct = (share) => (typeof share === 'number' && Number.isFinite(share) ? `${Math.round(share <= 1 ? share * 100 : share)}%` : null);

/** SessionName: the session's plain name as recorded, else "not recorded" (the record's own name only, AC55). */
export const sessionNameOf = (s) => (s && str(s.name) && s.name !== NR ? s.name : NR);
/** The session's tag (SessionLink v44): its short name and the day it began; with no name, its role and the day. */
export function sessionTagOf(s, tz = TZ) {
  if (!s) return NR;
  const day = dayWords(s.started_at, tz);
  const who = sessionNameOf(s) !== NR ? s.name : str(s.role) && s.role !== NR ? s.role : 'An AI session';
  return day ? `${who} · ${day}` : who;
}
/**
 * What a session took, as its records hold it (J16): its context share and its tokens, each only where recorded, the
 * tokens even where the share is not; its helpers' reported tokens beside them. "not recorded" where neither is.
 */
export function tookOf(s) {
  if (!s) return NR;
  const parts = [];
  const c = pct(s.context_share);
  if (c) parts.push(`context ${c}`);
  if (typeof s.tokens === 'number') parts.push(`${s.tokens.toLocaleString('en-US')} tokens`);
  if (!parts.length) return NR;
  const helpers = list(s.helpers).filter((h) => h && h.reported && typeof h.reported.tokens === 'number');
  if (helpers.length) parts.push(`${helpers.length} helper${helpers.length === 1 ? '' : 's'}, ${helpers.reduce((a, h) => a + h.reported.tokens, 0).toLocaleString('en-US')} tokens`);
  return parts.join(' · ');
}
/**
 * How long a session ran: its sittings added up, each from its start line's time to its end line's, and how many there were
 * where it was opened again (S-036 AC1); null while its last one has no end or a time is missing.
 */
export function spanOf(s) {
  if (!s || !s.ended_at) return null;
  const sat = Array.isArray(s.sittings) && s.sittings.length ? s.sittings : [s];
  const each = sat.map((x) => Date.parse(x.ended_at) - Date.parse(x.started_at));
  if (!each.every((t) => t >= 0)) return null;
  const min = Math.round(each.reduce((a, b) => a + b) / 60000);
  return `${min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`}${sat.length > 1 ? ` · ${sat.length} sittings` : ''}`;
}
/** SessionItem's "It took": the time it ran, then what tookOf gives where recorded; "not recorded" where neither is. */
export function itTookOf(s) {
  if (!s) return NR;
  const t = tookOf(s);
  const span = spanOf(s);
  return [span, t !== NR ? t : null].filter(Boolean).join(' · ') || NR;
}
const flagOf = (s) => (s && s.handover_needed && typeof s.handover_needed === 'object' && str(s.handover_needed.reason) ? s.handover_needed.reason : null);
const projectsWords = (s) => {
  const ps = s && Array.isArray(s.projects) ? s.projects.map((x) => (x && typeof x === 'object' ? x.project : x)).filter((x) => str(x)) : [];
  return ps.length ? ps.join(', ') : NR;
};

/** SessionList's places for one session (AC51, AC55 rows 57-70; J16's object as read). */
export function sessionPlaces(s, tz = TZ) {
  const ctx = pct(s && s.context_share);
  return {
    'session name': sessionNameOf(s),
    'session tag': sessionTagOf(s, tz),
    context: ctx || NR,
    'what it took': tookOf(s),
    'handover needed': flagOf(s) || NR,
    'started from': s && str(s.started_from) && s.started_from !== NR ? s.started_from : NR,
    'session project': projectsWords(s),
    'session part': s && str(s.part) && s.part !== NR ? s.part : NR,
    'context meter': ctx,
    'handover flag': flagOf(s) ? 'Handover needed' : null,
  };
}

// ---------- the reader (RecordReader) ----------
// The plain headings records open with (AGENTS.md §4, "Plain English first"): "What this means for you" and "for the
// owner", "What it means for …", "In plain words", a gate case's "1. The ask", "Plain summary for the owner" and the like.
const OPENING = /^(?:\d+\.\s+)?(?:What (?:this|it) means\b|In plain (?:words|English)\b|Plain (?:English|summary)\b|Summary for the owner\b|For the owner\b|The ask\b)/i;
// A record's preamble line on who wrote it ("*Written by the Chief of Staff (session_…). Follows part 20 …*"), its date
// before "by" or not ("*Written 2026-11-04 by the Chief of Staff (session_…).*", docs/handoff/P-002-brief-notes.md:3).
const WRITTEN_BY = '^Written (?:on )?(?:[\\w,-]+ ){0,4}?by ';
const WRITTEN = new RegExp(WRITTEN_BY);

/**
 * A record file read into the reader's parts: { title, opening, openingIsSummary, preamble, writer, sections }.
 * Its first `# ` heading is its title; its first plain heading's paragraph (OPENING) the opening, else its summary (the
 * lines before its first section, else its first line) with `openingIsSummary`; a "Written by …" preamble is never the
 * opening: it is `preamble`, and `writer` the words it names; each `## ` a section.
 */
export function readRecord(text) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  let title = null;
  const sections = [];
  let cur = { heading: null, lines: [] };
  let fence = false;
  for (const l of lines) {
    if (/^```/.test(l)) { fence = !fence; continue; }
    if (fence) continue;
    const h1 = /^#\s+(.*)$/.exec(l);
    if (h1 && title == null) { title = h1[1].trim(); continue; }
    const h = /^#{2,3}\s+(.*)$/.exec(l);
    if (h) { if (cur.heading != null || cur.lines.length) sections.push(cur); cur = { heading: h[1].trim(), lines: [] }; continue; }
    if (l.trim()) cur.lines.push(l.replace(/^\s*[-*]\s+/, '').replace(/\*\*/g, '').replace(/^\*(.*)\*$/, '$1').trim());
  }
  if (cur.heading != null || cur.lines.length) sections.push(cur);
  // the preamble: the lines before the first section, where they open "Written by …"
  let preamble = null;
  if (sections.length && sections[0].heading == null && sections[0].lines.length && WRITTEN.test(sections[0].lines[0])) preamble = sections.shift().lines;
  const writer = preamble ? ((new RegExp(`${WRITTEN_BY}(.+?)(?:\\s*\\(|[.;,]|$)`).exec(preamble[0]) || [])[1] || null) : null;
  const i = sections.findIndex((x) => x.heading && OPENING.test(x.heading) && x.lines.length);
  let opening = null;
  let openingIsSummary = false;
  if (i >= 0) { opening = sections[i].lines.join(' '); sections.splice(i, 1); }
  else if (sections.length && sections[0].heading == null && sections[0].lines.length) { opening = sections[0].lines.join(' '); sections.shift(); }
  else {
    // no plain paragraph: its summary first (the preamble, else its first line), and a grey line says so
    const first = preamble ? { lines: [preamble.join(' ')] } : sections.find((x) => x.lines.length);
    if (first) { opening = first.lines[0]; openingIsSummary = true; }
    if (preamble) preamble = null;
  }
  return { title, opening, openingIsSummary, preamble, writer, sections };
}

/**
 * RecordReader on a file: `text` the file as the desk read it (null: not read, a short reader), `version` the version
 * read, `rest` the line that says the rest is still to come, `back` { href, label } what opened it, `by` { writer, at } the event that recorded it, where the desk read one
 * (its writer's words and its time), `unlisted` while the list may still bring that event, `now` and `tz` for that time's words. Returns the reader's node.
 */
export function readerNode({ project, path, text, rest = null, state = null, version = null, back, by = null, unlisted = false, now = null, tz = TZ, handover = null }) {
  const ghUrl = `https://github.com/${project}/blob/${version || 'main'}/${String(path).split('/').map(enc).join('/')}`;
  const kind = fileWords(path);
  // ‹ back names what opened it and returns there; Escape does the same (the page's Escape follows `.tl-sheet .tl-sheet-close`)
  const head = [n('a', { class: 'tl-sheet-close tl-rd-back', href: back.href, 'data-k': 'tl-reader-back' }, icon('back'), back.label)];
  if (typeof text !== 'string') {
    return n('article', { class: 'tl-sheet tl-reader', role: 'dialog', 'aria-label': kind, 'data-k': 'tl-reader', 'data-path': path }, head,
      n('p', { class: 'kd' }, icon('doc', 'dm'), kind),
      n('h2', {}, repoName(path)), n('p', { class: 'fl' }, code(path)),
      // the words and the foot are named, here and below, so that a redraw keeps the link and the keyboard's place on it (reviews/628, N1)
      // still to come with the project's other records (S-032 AC4), being read since it was opened (S-020:553), or it can't be
      // read (AC16); else a file the desk does not read
      rest && !state ? rest : n('p', { class: 'op', 'data-k': 'tl-reader-why' }, state === 'reading' ? `Checking ${repoName(project)}…` : state === 'failed' ? SHEET_WORDS.cantReadFile : SHEET_WORDS.notRead),
      n('p', { class: 'ft', 'data-k': 'tl-reader-foot' }, n('a', { class: 'tl-ink', href: ghUrl, target: '_blank', rel: 'noopener', 'data-k': 'tl-reader-github' }, icon('ext'), SHEET_WORDS.openGitHub)));
  }
  const r = readRecord(text);
  // the top line: the file, who wrote it and when (RecordReader), each as its records hold it
  const t = by && by.at ? Date.parse(by.at) : NaN;
  const who = by && str(by.writer) && by.writer !== NR ? by.writer : r.writer ? r.writer : null;
  const top = [code(path), version ? [' · ', code(version.slice(0, 7))] : null,
    ` · ${who ? `Written by ${who}` : `Who wrote it: ${unlisted ? NOT_YET : NR}`}`, Number.isFinite(t) ? `, ${clockWords(t, now, tz)}` : ''];
  return n('article', { class: 'tl-sheet tl-reader', role: 'dialog', 'aria-label': r.title || kind, 'data-k': 'tl-reader', 'data-path': path }, head,
    n('p', { class: 'kd' }, icon('doc', 'dm'), kind),
    n('h2', {}, r.title || repoName(path)),
    n('p', { class: 'fl', 'data-k': 'tl-reader-top' }, top),
    r.opening ? n('p', { class: 'op' }, r.opening) : null,
    r.openingIsSummary ? n('p', { class: 'nt' }, SHEET_WORDS.noOpening) : null,
    r.preamble ? n('p', { class: 'nt pre' }, r.preamble.join(' ')) : null,
    handover ? handoverReaderParts(path, text, handover.session, handover.item, handover.session ? NR : NOT_YET) : null,
    r.sections.map((s) => n('section', { class: 'sc' }, s.heading ? n('h3', {}, s.heading) : null, s.lines.map((l) => n('p', {}, l)))), rest,
    n('p', { class: 'ft', 'data-k': 'tl-reader-foot' }, n('a', { class: 'tl-ink', href: ghUrl, target: '_blank', rel: 'noopener', 'data-k': 'tl-reader-github' }, icon('ext'), SHEET_WORDS.openGitHub)));
}

// ---------- the sheet's frame (BottomSheet) ----------
export function sheetFrame(label, closeHref, body, k) {
  return n('section', { class: 'tl-sheet tl-ks', role: 'dialog', 'aria-modal': 'true', 'aria-label': label, 'data-k': k },
    n('i', { class: 'grab', 'aria-hidden': 'true' }),
    n('a', { class: 'tl-sheet-close', href: closeHref, 'aria-label': SHEET_WORDS.close, 'data-k': 'tl-sheet-close' }, icon('close')),
    body);
}

/** Records (RecordReader's rows): `by` (recordedBy), then one row per record, plain title first and file in grey, a chevron. */
export function recordRows(rows, label = SHEET_WORDS.records, from = null, by = null) {
  if (!rows.length) return by ? [n('h3', {}, label), by] : null;
  // `data-from` names the sheet a row opens the reader from, for the reader's ‹ back (RecordReader)
  return [n('h3', {}, label), by, n('ul', { class: 'tl-recs', 'data-k': 'tl-records' }, rows.map((r) => n('li', {},
    n('a', { href: r.opens, ...(/^https?:/.test(r.opens) ? { target: '_blank', rel: 'noopener' } : { 'data-from': from }), 'data-record': r.file },
      n('span', { class: 't' }, r.title), n('span', { class: 'f' }, code(r.file), r.note ? ` · ${r.note}` : null), icon('chev', 'cv')))))];
}

// ---------- what is still to come (S-038 AC3; AC55) ----------
/** Whether a file's text is not read yet: none is here, and the page's reads take it, or tried and couldn't. */
const textDue = (ctx, path) => Boolean(path) && typeof (ctx.files || {})[path] !== 'string' && typeof ctx.fileState === 'function' && ['coming', 'failed'].includes(ctx.fileState(path));
/** A handover's line, grey while what it says is still to come. */
export const lineClass = (words) => (words === NOT_YET ? 'ln due' : 'ln');
/** Whether the session of a step is still to come: main holds its lines, and the desk hasn't read them. */
const sessionsDue = (e, ctx) => Boolean(ctx.unread && typeof ctx.unread.sessions === 'function' && ctx.unread.sessions(e));
/** A record's words where it holds a quotation: whether a step's record is one the page would quote. */
const ANY_WORDS = '## The owner’s words, verbatim\n\n“…”\n';

// ---------- an event's sheet (KindSheet; AC13) ----------
/**
 * An event's sheet: `ctx` is { now, tz, closeHref, sessions (J16), runName(id) -> the workflow's name, pullHead(n) ->
 * GitHub's head branch, unread: { pulls, sessions(e) } whether those are still to come, for this step }, fileState(path) ->
 * 'coming' while a file's text is }. Returns { node, records, tag, session, places }.
 */
export function eventSheet(e, ctx) {
  const tz = ctx.tz || TZ;
  const records = recordsOf(e);
  const links = linksOf(e, records);
  const link = sessionLinkOf(e);
  const s = link.tag === 'Claude' ? list(ctx.sessions).find((x) => x && x.session === link.session) : null;
  const outcome = e.outcome == null ? NR : plainMarks(e.outcome);
  const places = { title: titleOf(e), outcome, session: link.session, milestone: Array.isArray(e.milestones) ? e.milestones.join(', ') : e.milestones ?? NR };
  const parts = [];
  // SessionLink: the tag and its bubble
  if (link.tag) {
    const none = link.tag === 'Claude' && !s && sessionsDue(e, ctx) ? NOT_YET : NR;
    const bubble = link.tag === 'Claude' && s ? tookOf(s) : none;
    places['session bubble'] = bubble;
    parts.push(n('div', { class: 'tl-slink', 'data-k': 'tl-session-link' },
      n('span', { class: `tl-stag${link.tag === 'Claude' ? ' claude' : ''}` }, link.tag === 'Claude' ? n('i', { class: 'd', 'aria-hidden': 'true' }) : null,
        link.tag === 'Claude' && s ? sessionTagOf(s, tz) : link.tag),
      n('p', { class: 'bb' }, link.tag === 'Claude'
        ? [n('b', {}, s ? (sessionNameOf(s) !== NR ? s.name : sessionTagOf(s, tz)) : 'The session behind it'), ' ', code(link.session),
          s && str(s.doing) && s.doing !== NR ? n('span', { class: 'sl' }, n('b', {}, 'Set out to:'), ' ', s.doing) : null,
          n('span', { class: 'sl' }, `It took: ${s ? itTookOf(s) : none}`)]
        : [`The session that started it: ${NR}.`, link.tag === 'Run' ? ' A run on GitHub is a log, not a conversation.' : '']),
      n('span', { class: 'acts' },
        link.tag === 'Claude' ? n('a', { class: 'tl-ink', href: link.href, target: '_blank', rel: 'noopener' }, SHEET_WORDS.openClaude) : null,
        link.tag !== 'Claude' && link.href ? n('a', { class: 'tl-textbtn', href: link.href, target: '_blank', rel: 'noopener' }, link.tag === 'Run' ? 'Open the run' : 'Open the pull request') : null)));
  }
  if (link.tag === 'Run') places['run tokens'] = NR;
  // CheckList: a run's check, named, with its own word (never "Passed" for a failed run)
  if (isRun(e)) {
    const id = (/\/actions\/runs\/(\d+)/.exec(String(e.source)) || [])[1] || null;
    const name = (id && typeof ctx.runName === 'function' && ctx.runName(id)) || 'The workflow run';
    places[`checklist ${name}`] = `${name} ${e.state_word || NR}`;
    parts.push(n('h3', {}, SHEET_WORDS.checks), n('ul', { class: 'tl-checks', 'data-k': 'tl-checklist' },
      n('li', { class: checkTone(e.state) }, n('i', { class: 'd', 'aria-hidden': 'true' }),
        n('span', { class: 't' }, n('b', {}, name), ' ', n('span', { class: 'w' }, e.state_word || NR)), code(id ? `run ${id}` : null))));
  }
  // a pull request's branch, as GitHub gives it (T16), and its checks (CheckList, v48): each run the page has already
  // read on its head commit, named; none read yet, said so. Nothing is read for them.
  const pr = pullOf(e);
  if (e.kind === 'pull request' || (pr && e.kind === 'merge')) {
    const head = pr && typeof ctx.pullHead === 'function' ? ctx.pullHead(Number(pr[1])) : null;
    const none = ctx.unread && ctx.unread.pulls ? NOT_YET : NR;
    places['pull branch'] = str(head) || none;
    parts.push(n('p', { class: 'by' }, 'Its branch: ', head ? code(head) : none));
    if (e.kind === 'pull request') {
      const runs = pr && typeof ctx.pullChecks === 'function' ? ctx.pullChecks(Number(pr[1])) : null;
      parts.push(n('h3', {}, SHEET_WORDS.checks));
      // S-036 AC5: its checks as the small file has them; with no file held they are not read yet, and read with none to count it says that
      const line = pr && typeof ctx.checkOf === 'function' ? ctx.checkOf(Number(pr[1])) : null;
      if (line) {
        places.checklist = line.word;
        parts.push(n('ul', { class: 'tl-checks', 'data-k': 'tl-checklist' }, n('li', { class: checkTone(line.state) }, n('i', { class: 'd', 'aria-hidden': 'true' }),
          n('span', { class: 't' }, n('b', {}, line.word), ' ', n('span', { class: 'w' }, `as read at ${clockWords(line.at, ctx.now, tz)}`)),
          n('a', { class: 'tl-ink', href: `https://github.com/${e.project}/pull/${pr[1]}/checks`, target: '_blank', rel: 'noopener' }, SHEET_WORDS.openGitHub))));
      } else if (!Array.isArray(runs) || !runs.length) parts.push(n('p', { class: 'by', 'data-k': 'tl-checklist' }, pr && typeof ctx.noChecks === 'function' && ctx.noChecks(Number(pr[1])) || SHEET_WORDS.checksNotRead));
      else {
        parts.push(n('ul', { class: 'tl-checks', 'data-k': 'tl-checklist' }, runs.map((r) => n('li', { class: r.tone }, n('i', { class: 'd', 'aria-hidden': 'true' }),
          n('span', { class: 't' }, n('b', {}, r.name), ' ', n('span', { class: 'w' }, r.word)), code(r.id != null ? `run ${r.id}` : null)))));
        for (const r of runs) places[`checklist ${r.name}`] = `${r.name} ${r.word}`;
      }
    }
  }
  const t = Date.parse(e.occurred_at !== NR ? e.occurred_at : e.recorded_at);
  const you = ownerMark(e);
  const quote = ownerWordsOf(e, ctx.files);
  const unquoted = !quote && isDecision(e) && textDue(ctx, (fileOf(e.source) || {}).path) && Boolean(ownerWordsOf(e, { [fileOf(e.source).path]: ANY_WORDS }));
  const what = kindWhat(e.kind, e.kind === 'review' ? kindWord(e) : null);
  const node = sheetFrame(`${kindWord(e)}: ${titleOf(e)}`, ctx.closeHref, [
    // KindSheet's top: the kind's icon and word, then the one line on what the kind is
    n('p', { class: 'kd' }, kindIcon(e.kind), kindWord(e)),
    what ? n('p', { class: 'kl' }, what) : null,
    n('h2', {}, titleOf(e), e.number ? [' ', code(e.number)] : null),
    n('p', { class: 'by' }, [e.state_word || NR, Number.isFinite(t) ? clockWords(t, ctx.now, tz) : null].filter(Boolean).join(' · '),
      // a gate the owner has still to rule on says so in its own words (YoursMark)
      you ? [' ', ownerMarkNode(you, you.waits && e.kind === 'gate' ? OWNER_WORDS.rule : you.words)] : null),
    quote ? ownerWordsNode(quote) : unquoted ? n('p', { class: 'by', 'data-k': 'tl-words-unread' }, SHEET_WORDS.wordsNotRead) : null,
    outcome && outcome !== NR ? n('p', { class: 'oc' }, outcome) : null,
    parts,
    rolledPart(ctx.rolled, ctx),
    recordRows(links, SHEET_WORDS.links, kindWord(e)),
    recordRows(records, SHEET_WORDS.records, kindWord(e), recordedBy(e)),
  ], 'tl-event-sheet');
  return { node, records, tag: link.tag, session: link.session, places };
}

// ---------- the steps rolled into another (RolledUp; AC4) ----------
/**
 * RolledUp's line for the steps rolled into one, in its README's words: "12 changes", "1 change: <its plain words>",
 * "checks passed", and "12 changes · checks passed" where both are; any other step by its own words, several counted.
 * A step that failed or waits on the owner is said before the rest, "1 failed" (S-028 AC7); the checks stay first and
 * say themselves how many passed.
 */
export function rolledWords(rolled) {
  const xs = list(rolled);
  const changes = xs.filter((e) => e.kind === 'commit');
  const checks = xs.filter((e) => e.kind === 'check');
  const rest = xs.filter((e) => e.kind !== 'commit' && e.kind !== 'check');
  const passed = checks.filter((e) => /^(passed|done)$/i.test(String(e.state)));
  const waits = (e) => e.waits_on_owner === true || /^waiting on you$/i.test(String(e.state));
  const untold = checks.length ? [...changes, ...rest] : xs; // by the checks' own words
  const waiting = xs.filter(waits).length;
  const failed = untold.filter((e) => !waits(e) && /^failed$/i.test(String(e.state))).length;
  const look = [failed ? `${failed} failed` : null, waiting ? `${waiting} waiting on you` : null];
  const passes = checks.length ? (passed.length === checks.length ? 'checks passed' : `${passed.length} of ${checks.length} checks passed`) : null;
  return [...(passes ? [] : look), changes.length ? (changes.length === 1 ? `1 change: ${titleOf(changes[0])}` : `${changes.length} changes`) : null,
    passes, ...(passes ? look : []),
    rest.length ? (rest.length === 1 ? titleOf(rest[0]) : `${rest.length} more steps`) : null].filter(Boolean).join(' · ');
}

/** A sheet's Rolled up part (DecodedCard): the same line, then each step rolled into this one, opening its own sheet. */
function rolledPart(rolled, ctx) {
  if (!list(rolled).length) return null;
  return n('section', { class: 'tl-rollpart', 'data-k': 'tl-rolled-part' }, n('h3', {}, SHEET_WORDS.rolled), n('p', { class: 'by' }, rolledWords(rolled)),
    n('ul', {}, rolled.map((y) => n('li', {}, n('a', { href: addressOf(place('project', { project: y.project, sheet: { kind: 'event', id: y.id } })) }, titleOf(y),
      y.number ? [' ', code(y.number)] : null)))));
}

// ---------- the handover card (SessionItem's handover; AC51) ----------
const HEADS = [['got done', 'Got done'], ['you ruled', 'You ruled'], ['still open', 'Still open'], ['next starts with', 'Next starts with']];
/** A handoff's first line under a heading, or null. */
export function firstUnder(text, heading) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  const i = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (i < 0) return null;
  for (let k = i + 1; k < lines.length && !lines[k].startsWith('## '); k += 1) if (lines[k].trim()) return lines[k].replace(/^[-*\s]+/, '').replace(/\*\*/g, '').trim();
  return null;
}
const OUTLOOKS = ['On plan', 'Plan adjusted', 'Rethinking', 'Ended', 'Can’t say yet', "Can't say yet"];
const MARKS = ['Late', 'Process fault', 'Steps waived'];
const ITEM = /^[PQE]-\d{3,}$/;

/**
 * The end line's snapshot entry for a piece of work (batch 1, S3), as J16 hands it on (`snapshot`, in its fixed form or
 * "not recorded"): the entry for `item` where one names it, else the session's one entry. { outlook, marks, idea, … } or null.
 */
export function snapshotOf(s, item = null) {
  const all = s && Array.isArray(s.snapshot) ? s.snapshot.filter((x) => x && OUTLOOKS.includes(x.outlook)) : [];
  if (!all.length) return null;
  return (item && all.find((x) => x.project === item)) || (all.length === 1 ? all[0] : null);
}


/**
 * The handover card: `ctx` as eventSheet's, plus `files` (the record files the desk has read). `body(words)` gives the card
 * itself, as its sheet and its row in the list draw it (SessionItem: "the full card in the list").
 */
export function handoverCard(e, ctx) {
  const tz = ctx.tz || TZ;
  const { session: s, path } = handoverOf(e, ctx.sessions);
  const text = path && ctx.files ? ctx.files[path] : null;
  const sid = s ? s.session : e.session && e.session !== NR ? e.session.id : null;
  const item = ITEM.test(String(e.piece)) ? e.piece : s && Array.isArray(s.projects) && s.projects.length === 1 ? s.projects[0].project : null;
  const sn = snapshotOf(s, item);
  const places = {};
  const unread = textDue(ctx, path) ? NOT_YET : NR;
  for (const [k, h] of HEADS) places[k] = firstUnder(text, h) || unread;
  places.outlook = sn ? sn.outlook : NR;
  places.marks = sn ? (sn.marks.length ? sn.marks.join(', ') : '') : NR;
  places['outlook mark'] = sn ? sn.outlook : null;
  places['it took'] = s ? itTookOf(s) : sessionsDue(e, ctx) ? NOT_YET : NR;
  places['read the handover'] = path ? readerAddress(e.project, path) : NR;
  const part = (/-(\d+)\.md$/.exec(String(path)) || [])[1] || null;
  const title = (typeof text === 'string' && readRecord(text).title) || titleOf(e);
  const decoded = sn ? [['The idea', sn.idea], ['Established', sn.established], ['Left open', sn.left_open], ['Next', sn.next], ['Heading', sn.heading]]
    .filter(([, v]) => str(v)).map(([k, v]) => n('p', { class: 'ln' }, n('b', {}, `${k}:`), ' ', v)) : [];
  const t = Date.parse(e.occurred_at !== NR ? e.occurred_at : e.recorded_at);
  const rows = recordsOf(e);
  if (path && !rows.some((r) => r.path === path)) rows.unshift({ title: title || fileWords(path), file: path, opens: readerAddress(e.project, path), note: null, version: null, path });
  const name = s ? (sessionNameOf(s) !== NR ? s.name : sessionTagOf(s, tz)) : null;
  const partNode = part ? [' ', code(`part ${part}`)] : null;
  // the card's inside: `head` its title's node, `line(name, words)` one of its lines
  const body = (head, line) => [
    sn ? n('p', { class: 'om' }, n('span', { class: 'tl-om' }, sn.outlook), sn.marks.filter((x) => MARKS.includes(x)).map((x) => n('span', { class: `tl-omk${x === 'Process fault' ? ' bad' : x === 'Late' ? ' wait' : ''}` }, x))) : null,
    head,
    decoded,
    HEADS.map(([k, h]) => line(h, places[k])),
    line('It took', places['it took']),
    n('p', { class: 'acts' },
      path ? n('a', { class: 'tl-ink', href: places['read the handover'], 'data-k': 'tl-read-handover', 'data-from': 'Handover' }, SHEET_WORDS.readHandover) : null,
      sid ? n('a', { class: 'tl-textbtn', href: claudeUrl(sid), target: '_blank', rel: 'noopener' }, SHEET_WORDS.openClaude) : null)];
  const node = sheetFrame(`Handover: ${title}`, ctx.closeHref, [
    n('p', { class: 'kd' }, kindIcon('handover'), `Handover${part ? ` · part ${part}` : ''}${Number.isFinite(t) ? ` · ${clockWords(t, ctx.now, tz)}` : ''}${name ? ` · ${name}` : ''}`),
    n('p', { class: 'kl' }, kindWhat('handover')),
    n('div', { class: 'tl-ho', 'data-k': 'tl-handover' },
      body(n('h2', {}, title, partNode), (h, words) => n('p', { class: lineClass(words) }, n('b', {}, `${h}:`), ' ', words))),
    recordRows(rows, SHEET_WORDS.records, 'Handover', recordedBy(e)),
  ], 'tl-handover-sheet');
  return { node, places, body, title, partNode, name };
}

/**
 * A handover in the reader, decoded in the card map's parts (RecordReader v54): "Handover · part n", its title, its
 * file, who wrote it (the session's plain name), what it means, then the idea, what got done, what you ruled, still
 * open, what the next session starts with, heading, outlook, what it took; Open the session in Claude.
 */
function handoverReaderParts(path, text, s, item, none) {
  const sn = snapshotOf(s, item);
  const rows = [['The idea', sn ? sn.idea : none], ...HEADS.map(([, h]) => [h, firstUnder(text, h) || NR]), ['Heading', sn ? sn.heading : none],
    ['Outlook', sn ? [sn.outlook, ...sn.marks].join(', ') : none], ['What it took', s ? itTookOf(s) : none]];
  return n('section', { class: 'sc tl-ho-rd', 'data-k': 'tl-reader-handover' }, rows.map(([k, v]) => n('p', { class: lineClass(v) }, n('b', {}, `${k}:`), ' ', v)),
    s ? n('p', { class: 'acts' }, n('a', { class: 'tl-textbtn', href: claudeUrl(s.session), target: '_blank', rel: 'noopener' }, SHEET_WORDS.openClaude)) : null);
}

// ---------- a waiting step's card (DecodedCard; AC57) ----------
/**
 * The record a J4 entry waits on (its card file, question, status file, or for a handover its session's lines), or null.
 * `files` (the record files read) finds a handover's session lines wherever its role keeps them.
 */
export function recordPathOf(entry, files = null) {
  const id = String(entry && entry.id);
  if (entry.kind === 'question') return `questions/${id.replace(/^question:/, '')}.md`;
  if (entry.kind === 'missing card') return `status/${id.replace(/^status:/, '')}.toml`;
  if (['card', 'gate', 'hold', 'merge'].includes(entry.kind)) return `queue/${id}.md`;
  if (entry.kind === 'handover') {
    const sid = id.replace(/^handover:/, '');
    const found = files ? Object.keys(files).find((k) => k.startsWith('sessions/') && k.endsWith(`/${sid}.jsonl`)) : null;
    return found || `sessions/chief-of-staff/${sid}.jsonl`;
  }
  return null;
}

/** The `## In plain words` block (batch 1, T21): its parts by name, or null where the record has none. */
export function plainWordsOf(text) {
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  const i = lines.findIndex((l) => /^##\s+In plain words\s*$/.test(l));
  if (i < 0) return null;
  const out = {};
  for (let k = i + 1; k < lines.length && !/^#/.test(lines[k]); k += 1) {
    const m = /^-\s+(The idea|Established|Left open|Next|Heading|Outlook):\s*(.*)$/.exec(lines[k].trim());
    if (m) out[m[1]] = m[2].trim();
  }
  return out;
}

/** A handover's end-line snapshot from its session's lines (batch 1, S3), in the form J16 reads, as plain-words parts. */
function handoverWordsOf(entry, text, item = null) {
  const sid = String(entry.id).replace(/^handover:/, '');
  const ends = String(text || '').split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter((o) => o && o.event === 'end' && o.session === sid);
  const end = ends[ends.length - 1];
  if (!end || !snapshotOk(end.snapshot)) return null;
  const sn = snapshotOf({ snapshot: end.snapshot }, item);
  if (!sn) return null;
  return { 'The idea': sn.idea, Established: sn.established, 'Left open': sn.left_open, Next: sn.next, Heading: sn.heading, Outlook: [sn.outlook, ...sn.marks].join(', ') };
}

// v56's plain words for a choice, by its key (PWANS, timeline-v56-craft.html:8645-8653: "[plain label, plain consequence];
// the system's key beneath"; a gate's, PWGATE :8654). A consequence v56 writes for one card only (its example's) is not
// taken: re-scope's and stop's are the card map glossary's instead (docs/design/cards/README.md, "Re-scope" and "Stop",
// as DecodedCard adopts them), and confirm keeps the record's own words.
export const CHOICE_WORDS = {
  'criteria-wrong': ['Start a fresh spec', 'The count of failed spec reviews goes back to zero, and it is not a strike.'],
  're-specify': ['Start a fresh spec, as a strike', 'A strike: a mark in the team’s track record that the spec writer’s work was at fault. These records show no other consequence.'],
  confirm: ['Run one more check', null],
  're-scope': ['Close this work as it stands, to be redefined', 'On a stop card: closes the work in the pipeline. In these records the aim then carried on another way (the desk, the card fix); the rules don’t define it further.'],
  drop: ['Close this work', 'The work ends.'],
  // a failure card's two of its own, which v56 does not draw: the plain words are this desk's, the line after them the record's own
  retry: ['Try again from where the work stopped', null],
  rebuild: ['Send it back to be built again', null],
  resubmit: ['Send the brief back to be fixed', 'It is fixed and goes to its readiness check again.'],
  stop: ['Stop this project', 'Ends a project on a readiness card.'],
};
export const GATE_WORDS = { proceed: 'Go on into the next phase', hold: 'Wait: the case is updated and read again', recycle: 'Send it back to an earlier phase', kill: 'End the project' };
const plainOf = (s) => String(s || '').replace(/`/g, '').trim();
const partsEnd = /\s+(?:Brings|Asks of you|Costs):|\s*Can[’']t be undone/;

/** A question's lettered lines, [, letter, words], each with the lines after it that are indented further, which continue it. */
function wrappedChoices(block) {
  const out = [];
  let at = null; // the indent of the choice being read
  for (const l of block.split('\n')) {
    const m = /^(\s+)([A-Z])\. (.+)$/.exec(l);
    const indent = /^\s*/.exec(l)[0].length;
    if (m) { at = m[1].length; out.push([l, m[2], m[3].trim()]); }
    else if (at !== null && l.trim() && indent > at) out[out.length - 1][2] += ` ${l.trim()}`;
    else at = null;
  }
  return out;
}

/**
 * Each choice the record offers: { key, label, words, own, brings, asks, cost, cant_be_undone, recommended, picked }
 * (a card's `## 4. Options` up to "Also accepted, as before", a question's OPTIONS:). `label` is the plain words shown
 * first: v56's for the key where it draws them, else the record's own label. A question's ends before the parts its
 * record marks (Brings, Asks of you, Costs), each a line of its own, at its first " — ", what lies between in `words`; the
 * recommended one drops "(Recommended)", which its tag says; with no such parts it is the whole choice as the record gives
 * it. `words` the plain line after it, `own` the record's own words for the choice, `undone` what the record adds to
 * "Can't be undone".
 */
export function choicesOf(text, kind = null) {
  const t = String(text || '').replace(/\r\n?/g, '\n');
  const out = [];
  const parts = (rest) => {
    const g = (k) => { const m = new RegExp(`${k}:\\s*([^]*?)(?=\\s+(?:Brings|Asks of you|Costs):|\\s+Can[’']t be undone|$)`).exec(rest); return m ? m[1].trim() : NR; };
    return { brings: /Brings:/.test(rest) ? g('Brings') : NR, asks: /Asks of you:/.test(rest) ? g('Asks of you') : NR, cost: /Costs:/.test(rest) ? g('Costs') : NR };
  };
  const a = t.search(/^##\s+4\.\s+Options\s*$/m);
  if (a >= 0) {
    const sec = t.slice(a).split('\n').slice(1);
    for (const l of sec) {
      if (/^##\s/.test(l) || /^Also accepted\b/.test(l)) break; // the words still accepted are no choice offered (AC57)
      const m = /^-\s+(.*?)`([^`]+)`\)?\s+—\s+(.*)$/.exec(l);
      if (!m) continue;
      const key = m[2];
      const ownLabel = m[1].replace(/\($/, '').trim();
      const rest = m[3];
      const own = plainOf(rest.split(partsEnd)[0]);
      const design = kind === 'gate' ? (GATE_WORDS[key] ? [GATE_WORDS[key], null] : null) : CHOICE_WORDS[key] || null;
      out.push({ key, label: design ? design[0] : ownLabel || null, words: design && design[1] ? design[1] : own || null, own: ownLabel ? `${ownLabel} — ${own}` : own,
        designed: Boolean(design), ...parts(rest), cant_be_undone: /\bclosed \(|Can[’']t be undone/.test(rest), recommended: false, picked: false });
    }
  }
  const q = t.indexOf('OPTIONS:');
  if (q >= 0) {
    const rec = /^RECOMMENDATION:\s*([A-Z])\b/m.exec(t);
    for (const m of wrappedChoices(t.slice(q))) {
      // the whole choice as the record gives it, " — " and what follows included (AC55, T13)
      const whole = m[2].trim();
      const recommended = Boolean(rec) && rec[1] === m[1];
      let label = whole;
      let words = null;
      if (/\s(?:Brings|Asks of you|Costs):/.test(whole)) {
        const head = whole.split(partsEnd)[0].replace(/\s+—$/, '');
        const [first, ...more] = (recommended ? head.replace(/\s*\(Recommended\)/i, '') : head).split(/\s+—\s+/);
        label = first;
        words = more.join(' — ') || null;
      }
      const undone = /Can[’']t be undone(?!\.?(?:\s|$)(?:\s*(?:Brings|Asks of you|Costs):|\s*$))(?:(?!\s(?:Brings|Asks of you|Costs):)[^])*/.exec(whole);
      const cut = label !== whole;
      out.push({ key: m[1], label, words, own: whole, designed: false, ...parts(whole), cant_be_undone: /Can[’']t be undone/.test(whole), undone: cut && undone && /undone\W*\w/.test(undone[0]) ? undone[0].trim() : null, recommended, picked: false });
    }
  }
  return out;
}

/**
 * DecodedCard's parts for a waiting step (AC57): each from its record or "not recorded"; `kind_line` for the three
 * kinds S-019 adds (null for the six); `actions` the card's actions by their words. `text` the record it waits on,
 * `files` the record files read: a gate's plain parts are its gate case's (the file its card names), a handover's its
 * session's end-line snapshot.
 */
export function decodedCard(entry, text, files = null) {
  const path = recordPathOf(entry, files);
  const own = typeof text === 'string' ? text : files && path ? files[path] : null;
  const caseFile = entry.kind === 'gate' ? gateCaseOf(own) : null;
  const caseText = caseFile && files ? files[caseFile] : null;
  const pw = entry.kind === 'handover' ? handoverWordsOf(entry, own, entry.item || null) : plainWordsOf(caseText) || plainWordsOf(own);
  const v = (k) => (pw && str(pw[k]) ? pw[k] : NR);
  const ol = pw && str(pw.Outlook) ? pw.Outlook.split(',').map((x) => x.trim()) : [];
  const outlook = ol.length && OUTLOOKS.includes(ol[0]) ? ol[0] : NR;
  const marks = outlook !== NR ? ol.slice(1).filter((x) => MARKS.includes(x)) : [];
  const three = THREE.includes(entry.kind);
  const choices = three || entry.kind === 'handover' ? [] : entry.kind === 'gate' ? gateRulings(choicesOf(own, 'gate')) : choicesOf(own, entry.kind);
  // the recommendation's `Sure:` and `Would change it:`, as the record gives them (its full stop kept)
  const rec = /RECOMMENDATION:[^\n]*?Sure:\s*([^.\n]+)\.(?:\s*Would change it:\s*([^\n]+?)\s*$)?/m.exec(String(own || ''));
  const sure = pw && rec ? rec[1].trim() : NR;
  const would = pw && rec && rec[2] ? rec[2].trim() : NR;
  // the choices' parts are the batch 1 record's: with no `## In plain words` block they read "not recorded" (T13, T23)
  if (!pw) for (const c of choices) {
    Object.assign(c, { brings: NR, asks: NR, cost: NR });
    // and a question's choice is then its whole text, so nothing the record says is lost
    if (entry.kind === 'question') Object.assign(c, { label: c.own, words: null, undone: null });
  }
  return {
    parts: { idea: v('The idea'), established: v('Established'), not_yet: v('Left open'), sure, would_change: would, next: v('Next'), heading: v('Heading'),
      outlook, marks, choices, kind_line: three ? KIND_LINES[entry.kind] : null },
    actions: three ? [SHEET_WORDS.openGitHub] : [...choices.map((c) => c.label || c.key), SHEET_WORDS.openGitHub],
    records: [path, caseFile].filter(Boolean),
  };
}

// ---------- the answer buttons (AC21; KindSheet v51: Needs you's) ----------
const capWord = (w) => String(w).charAt(0).toUpperCase() + String(w).slice(1);
/**
 * A gate's choices: the four standard rulings Needs you offers on a gate (sandbox.js GATE_STANDARD_WORDS, board.js
 * answerButtons), each as the card's `## 4. Options` gives it where it does, else in the design's words (GATE_WORDS) with
 * its parts "not recorded"; then any other word the card lists.
 */
function gateRulings(choices) {
  const own = new Map(choices.map((c) => [c.key, c]));
  const std = GATE_STANDARD_WORDS.map((w) => own.get(w) || { key: w, label: GATE_WORDS[w], words: null, own: null, designed: true,
    brings: NR, asks: NR, cost: NR, cant_be_undone: w === 'kill', recommended: false, picked: false });
  return [...std, ...choices.filter((c) => !GATE_STANDARD_WORDS.includes(c.key))];
}
/**
 * The waiting thing as Needs you holds it (src/lib/model.js's flagged item, the `f` board.js answerButtons takes): a
 * question's { name, title, parsed }, a card's or a gate's parseCardPath parts with its parsed record, from the record
 * the desk has already read (`files`); null for any other kind. No read of its own.
 */
export function needsYouItem(entry, files = null) {
  const path = recordPathOf(entry, files);
  const text = files && path && typeof files[path] === 'string' ? files[path] : null;
  if (entry.kind === 'question') {
    const name = String(entry.id).replace(/^question:/, '');
    const parsed = text != null ? { text, ...parseQuestion(text, name) } : null;
    return { kind: 'question', question: { name, path, title: parsed ? parsed.title : name, parsed } };
  }
  if (entry.kind !== 'card' && entry.kind !== 'gate') return null;
  const card = path ? parseCardPath(path) : null;
  return card ? { kind: 'card', card: { ...card, parsed: text != null ? { text, ...parseCard(text) } : null } } : null;
}
/** What a waiting step's choices answer (answerPlan's target), kept for a v2.5 question's text to copy (AC19); null for any other kind. */
export function answerTarget(entry, choices) {
  const options = list(choices).map((c) => c.key);
  if (!options.length) return null;
  if (entry.kind === 'question') return { kind: 'question', name: String(entry.id).replace(/^question:/, ''), options, answered: null };
  if (entry.kind !== 'card' && entry.kind !== 'gate') return null;
  const c = parseCardPath(`queue/${entry.id}.md`);
  return c ? { kind: 'card', answerPath: c.answerPath, options, answered: null } : null;
}
/**
 * Each choice's answer, exactly as Needs you's buttons give it (AC21, AC17-AC19; src/lib/board.js answerButtons): its
 * text from sandbox.js composeAnswer (a gate's Hold with its `Reason:` line, Recycle with `Into:` and `Reason:`, a
 * question's `Milestone:` line and "Question, as put" / "Options, as put"), its link and copy-cause words from boxPlan,
 * its label Needs you's. { key → { label, plan, text } }; a question Needs you answers with one button (numbered, or a
 * file it can't split) under the key null. A choice Needs you's own list leaves out takes the same answerText and boxPlan.
 * A v2.5 project's question is text to copy (AC19, answerPlan), as today. `files` the records the desk has read.
 */
export function answersOf(entry, choices, project = projectConfigOf(entry.project), linkCap = config.linkCap, files = null) {
  const out = new Map();
  const f = needsYouItem(entry, files);
  if (!f || !project) return out;
  if (f.kind === 'question' && project.model !== 'v3') {
    const target = answerTarget(entry, choices);
    for (const c of target ? choices : []) {
      const plan = answerPlan(project, linkCap, target, c.key, '');
      if (plan.offer === 'copy') out.set(c.key, { label: 'Answer', plan, text: plan.copy });
    }
    // no lettered choice: one ruling to copy, as today's desk gives (public/sandbox.js "Copy the answer")
    if (!list(choices).length && f.question.parsed) {
      const text = v25Ruling('');
      out.set(null, { label: 'Answer', plan: { offer: 'copy', copy: text, words: V25_RULING_NOTE }, text });
    }
    return out;
  }
  const buttons = answerButtons(project, f, linkCap, '');
  const gate = f.kind === 'card' && entry.kind === 'gate';
  for (const c of list(choices)) {
    const b = buttons.find((x) => x.value === c.key);
    if (b) { out.set(c.key, { label: b.label, plan: b.plan, text: b.text }); continue; }
    if (f.kind !== 'card') continue;
    const a = answerText(f, c.key, '');
    const plan = boxPlan(project, linkCap, { form: 'card', path: a.path }, a.text);
    out.set(c.key, { label: gate ? capWord(c.key) : `Answer: ${c.key} ↗`, plan, text: a.text });
  }
  const one = buttons.length === 1 && buttons[0].value === null && buttons[0].plan ? buttons[0] : null;
  if (f.kind === 'question' && one && !out.size) out.set(null, { label: one.label, plan: one.plan, text: one.text });
  return out;
}
/** A choice's buttons: its answer link and, where the link can't carry the answer, its own Copy (sandbox.js choiceCopy). */
function answerButtonsNode(a) {
  if (!a) return null;
  const { label, plan } = a;
  // the text a Copy copies, shown should the copy fail ("Copy failed: select the text above", sandbox.js copyButton)
  const text = plan.copy ? n('pre', { class: 'tl-cptext', hidden: 'hidden' }, plan.copy) : null;
  const copy = plan.copy ? n('button', { type: 'button', class: 'tl-copy', 'data-copy': plan.copy, 'aria-label': `Copy: ${label.replace(/ ↗$/, '')}`, 'data-k': 'tl-copy' }, 'Copy') : null;
  const link = plan.offer === 'link' ? n('a', { class: 'tl-ink tl-ans', href: plan.url, target: '_blank', rel: 'noopener noreferrer', 'data-copy': plan.copy || null, 'data-k': 'tl-answer' }, label) : null;
  return [text, n('p', { class: 'ab' }, link, copy)];
}

/**
 * J6: the page a hold card's Open on GitHub opens, as today's desk opens it (src/lib/board.js holdLink): the latest
 * governance run on the head among `runs` (records.js parseWorkflowRuns), else the governance workflow's page.
 */
export function holdPageOf(repo, runs, head = null) {
  const latest = list(runs).filter((r) => r && r.path === GOVERNANCE_WORKFLOW && (!head || !r.headSha || r.headSha === head))
    .reduce((a, b) => (!a || b.runNumber > a.runNumber ? b : a), null);
  return latest && latest.url ? latest.url : `https://github.com/${repo}/actions/workflows/${GOVERNANCE_WORKFLOW.split('/').pop()}`;
}
/**
 * The page a waiting step's Open on GitHub opens (AC21, J6): a hold card's governance run (`ctx.holdPage`, pageExtras), a
 * pull request's own page, a deploy's run; every other step's record (`path`) on main; with none, the project's page.
 */
function githubPageOf(entry, path, ctx) {
  const repo = `https://github.com/${entry.project}`;
  const id = String(entry.id);
  if (entry.kind === 'hold') return ctx.holdPage || holdPageOf(entry.project, []);
  const pr = entry.kind === 'pull request' ? /^pr:(\d+)$/.exec(id) : null;
  if (pr) return `${repo}/pull/${pr[1]}`;
  const run = entry.kind === 'deploy' ? /^deploy:(\d+)(?:\/|$)/.exec(id) : null;
  if (run) return `${repo}/actions/runs/${run[1]}`;
  return path ? `${repo}/blob/main/${path}` : ctx.url || repo;
}

/**
 * A waiting step's sheet (its own kind's, and the wait sheet): `entry` J4's, `ctx` { now, tz, closeHref, files, url,
 * project, linkCap, holdPage }. Returns { node, places, card }. A question's, a card's (stop, readiness, failure) and a gate's
 * choices carry Needs you's answer buttons (AC21; answersOf): each opens GitHub's new-file page with the answer filled
 * in, with Copy where the link can't carry it; the desk writes nothing.
 */
export function waitSheet(entry, ctx) {
  const card = decodedCard(entry, null, ctx.files || {});
  const p = card.parts;
  const answers = answersOf(entry, p.choices, ctx.project || projectConfigOf(entry.project), ctx.linkCap || config.linkCap, ctx.files || {});
  // a card or a question whose own record the desk does not hold: said plainly, never one Answer with nothing to choose from
  // (a gate's parts are its case's too: null in `files` where main holds it and the desk has not read it yet)
  const unread = ['question', 'card', 'gate'].includes(entry.kind) && (typeof (ctx.files || {})[card.records[0]] !== 'string' || (ctx.files || {})[card.records[1]] === null);
  if (unread) answers.delete(null);
  const plans = [...answers.values()].map((a) => a.plan);
  const warning = (plans.find((x) => x.warning) || {}).warning || null;
  const cause = (plans.find((x) => x.copy && x.words) || {}).words || null;
  const places = { idea: p.idea, established: p.established, 'left open': p.not_yet, next: p.next, heading: p.heading, outlook: p.outlook,
    marks: p.marks.length ? p.marks.join(', ') : NR, 'outlook mark': p.outlook !== NR ? p.outlook : null, 'step cost': NR, challenged: null,
    sure: p.sure, 'would change it': p.would_change, 'your answer brings': NR };
  if (entry.name === 'Failure card') places['wording failed'] = NR;
  if (entry.kind === 'gate') places['gate gauge'] = 'empty ring';
  // "not recorded" means no record holds it (AC55): of a record not read yet, those lines are left out
  if (unread) for (const k of ['idea', 'established', 'left open', 'next', 'heading', 'outlook', 'marks', 'step cost', 'sure', 'would change it']) places[k] = null;
  for (const c of p.choices) {
    places[`choice ${c.key}`] = c.label ? [c.label, entry.kind === 'question' ? c.words : null].filter(Boolean).join(' — ') : c.own || c.key;
    places[`choice brings ${c.key}`] = c.brings;
    places[`choice asks ${c.key}`] = c.asks;
    places[`choice cost ${c.key}`] = c.cost;
  }
  const path = card.records[0] || null;
  const gh = githubPageOf(entry, path, ctx);
  const line = (k, v) => n('p', { class: 'ln' }, n('b', {}, `${k}:`), ' ', v);
  const name = entry.name || kindWord({ kind: entry.kind });
  // a choice: its plain words first, the key after in grey (PlainTitle; v56 PWANS): v56's words where it draws them, else
  // the record's own label, then the key, then the record's own words
  const choiceNode = (c) => n('li', { class: c.recommended ? 'rec' : null, 'data-choice': c.key },
    n('p', { class: 'cl' }, c.label ? n('b', {}, c.label) : null, c.designed ? null : code(c.key),
      c.recommended ? n('span', { class: 'tl-ktag' }, SHEET_WORDS.recommended) : null,
      c.cant_be_undone ? n('span', { class: 'tl-irr' }, SHEET_WORDS.cantUndo) : null),
    c.words && c.words !== c.label ? n('p', { class: 'cw' }, c.words) : null,
    c.designed ? n('p', { class: 'ck' }, code(c.key)) : null,
    unread ? null : [line('Brings', c.brings), line('Asks of you', c.asks), c.cost !== NR ? line('Costs', c.cost) : null],
    c.undone ? n('p', { class: 'ln' }, c.undone) : null,
    answerButtonsNode(answers.get(c.key)));
  const rows = card.records.map((f) => ({ title: fileWords(f), file: f, opens: readerAddress(entry.project, f), note: null }));
  const node = sheetFrame(`${name}: ${entry.title || name}`, ctx.closeHref, [
    // KindSheet's top: the kind's icon and its one name (J4's), dotted where the Words sheet explains it (Glossary)
    n('p', { class: 'kd' }, kindIcon(entry.kind, entry.name), GLOSSED.has(name)
      ? n('a', { class: 'tl-dot', href: '#/t/words', 'data-words-entry': name }, name) : name, ' ', code(entry.id)),
    p.kind_line || kindWhat(entry.kind, entry.name) ? n('p', { class: 'kl' }, p.kind_line || kindWhat(entry.kind, entry.name)) : null,
    n('h2', {}, entry.title || name),
    p.outlook !== NR ? n('p', { class: 'om' }, n('span', { class: 'tl-om' }, p.outlook), p.marks.map((x) => n('span', { class: `tl-omk${x === 'Process fault' ? ' bad' : x === 'Late' ? ' wait' : ''}` }, x))) : null,
    n('div', { class: 'tl-dc', 'data-k': 'tl-decoded' },
      unread ? null : [line('The idea', p.idea), line('Established', p.established), line('Not yet', p.not_yet)],
      p.choices.length ? [n('h3', {}, 'Your choices'), warning ? n('p', { class: 'by', role: 'note' }, warning) : null,
        n('ul', { class: 'tl-choices', 'data-k': 'tl-choices' }, p.choices.map(choiceNode))] : null,
      unread ? n('p', { class: 'by', 'data-k': 'tl-step-unread' }, entry.kind === 'gate' ? SHEET_WORDS.gateNotRead : SHEET_WORDS.stepNotRead) : null,
      entry.kind === 'question' && !unread && !p.choices.length ? n('p', { class: 'by', 'data-k': 'tl-ask-in-record' }, SHEET_WORDS.askInRecord[0],
        n('a', { class: 'tl-dot', href: readerAddress(entry.project, path) }, SHEET_WORDS.askInRecord[1]), SHEET_WORDS.askInRecord[2]) : null,
      answers.has(null) ? [warning && !p.choices.length ? n('p', { class: 'by', role: 'note' }, warning) : null,
        // Needs you's one Answer button, in a box of its own so a failed copy shows its text just above it, as a choice's does
        n('div', { class: 'tl-one', 'data-k': 'tl-one' }, answerButtonsNode(answers.get(null)))] : null,
      cause ? n('p', { class: 'by' }, cause) : null,
      unread ? null : [p.choices.length ? [line('How sure', p.sure), line('Would change it', p.would_change)] : null,
        line('Next', p.next), line('Heading', p.heading), line('What it took', NR)]),
    n('p', { class: 'acts' },
      // WaitSheet: closes the sheet and puts the step's row at the pointer; none on a sheet already opened over that place
      ctx.jumped ? null : n('a', { class: 'tl-textbtn', href: showHref(entry), 'data-step': entry.id, 'data-k': 'tl-go-to-it' }, SHEET_WORDS.goToIt),
      n('a', { class: 'tl-ink', href: gh, target: '_blank', rel: 'noopener', 'data-k': 'tl-open-github' }, icon('ext'), SHEET_WORDS.openGitHub)),
    recordRows(rows, SHEET_WORDS.records, name),
  ], 'tl-wait-sheet');
  return { node, places, card };
}

// ---------- the Words sheet (Glossary; AC53) ----------
// As v56 draws it (docs/design/mockups/timeline-v56-craft.html: PWGL at :8664, its v55 rewording at :11921-11934 and
// B3 at :12020-12048), in its order: who does the work, the words, the codes.
export const GLOSSARY = Object.freeze([
  ['Who does the work', [
    ['The workers are AI', 'Everyone named below is an AI assistant (a Claude session), not a person. You make the calls; they do the rest.'],
    ['Chief of Staff', 'Your lead AI assistant. It talks with you and runs the projects.'],
    ['Scheduler (the Orchestrator)', 'The automatic AI process that moves work along and stops to ask you.'],
    ['Spec writer', 'Writes the spec: what done means for a piece of the plan.'],
    ['Test writer', 'Writes the tests before the work: visible locked tests, and hidden ones the builder never sees.'],
    ['Builder', 'Does the work the spec asks for, against those tests.'],
    ['The reviewer', 'Checks the spec, in a spec review. Three failed spec reviews stop the work.'],
    ['The Critic', 'A second opinion that argues against a case.'],
    ['Triage', 'Traces the cause after work stops.'],
    ['Researcher', 'Answers a research question, in a memo with its sources.'],
    ['Source checker', 'Checks a research memo’s sources.'],
    ['User stand-in', 'A simulated user who says at a gate whether the work would be taken up. Not needed where you are the user.'],
    ['Helpers', 'Short AI runs a session starts for one job.'],
    ['Session names', 'Each AI session is named after what it set out to do, with the day it began.'],
    ['Handover needed', 'A session that must pass its work to a new one before it ends: its memory is nearly full, or it is ending with work open.']]],
  ['Words', [
    ['Spec', 'The checkable statement of what done means for part of the plan.'],
    ['New since you looked', 'The dot on the bell: something happened since you last tapped Mark as seen. What waits on you is counted on Needs you instead.'],
    ['Spec review, round', 'One check of the spec by the reviewer. Each try is a round.'],
    ['Review', 'One look at a piece of work, as recorded.'],
    ['Stop card', 'The question you get when work stops: after three failed rounds of a check (Triage first traces why), or when a stage uses up its session budget.'],
    ['Readiness card', 'The question you get when a brief fails its readiness check: resubmit it, or stop.'],
    ['Strike', 'A mark in the team’s track record that the spec writer’s work was at fault. Re-specify gives one; criteria-wrong and checks-wrong don’t. These records show no other consequence.'],
    ['Freeze', 'You approve the spec and it is locked.'],
    ['Gate', 'Your decision whether a project moves into its next phase.'],
    ['Milestone', 'A major achievement within a phase. Its checks say what must be true for it to count as reached.'],
    ['Sprint', 'One reviewed piece of work.'],
    ['Tests', 'Written before the work by the test writer: visible locked tests, and hidden ones the builder never sees. The card word checks-wrong means these.'],
    ['Automatic checks', 'What runs on the builder’s work and on a pull request: the form, the rules, the build and the tests. Not the tests themselves.'],
    ['Branch', 'A separate line of work; once merged, it joins the main line.'],
    ['Pull request (PR)', 'A proposed change to the project; once merged, it is part of it.'],
    ['Main', 'The project’s finished line, where merged work lands.'],
    ['Small dots on the map', 'Steps whose rows are not on the screen just now. A dot turns into its icon when its row is on the screen.']]],
  ['Codes', [
    ['M6, M7, M8', 'A milestone’s own id. Its plain name comes first.'],
    ['S-011', 'A spec’s id.'],
    ['2.2.2.10', 'Where it sits: phase 2, milestone 2, sprint 2, event 10.']]],
]);

const GLOSSED = new Set(GLOSSARY.flatMap(([, es]) => es.map(([w]) => w)));

/** The Words sheet, opened from home's ?, More's Words and a dotted word; `closeHref` where it returns. `entry` the word lit. */
export function wordsNode({ closeHref, entry = null } = {}) {
  // a BottomSheet: it closes on its cross, Escape or a tap outside (the scrim)
  return [n('a', { class: 'tl-scrim', href: closeHref, 'aria-label': 'Close the sheet', tabindex: '-1', 'data-k': 'tl-scrim' }), n('section', { class: 'tl-sheet tl-gl', role: 'dialog', 'aria-modal': 'true', 'aria-label': SHEET_WORDS.wordsTitle, 'data-k': 'tl-words' },
    n('i', { class: 'grab', 'aria-hidden': 'true' }),
    n('a', { class: 'tl-sheet-close', href: closeHref, 'aria-label': SHEET_WORDS.close, 'data-k': 'tl-sheet-close' }, icon('close')),
    n('p', { class: 'kd' }, SHEET_WORDS.wordsKind), n('h2', {}, SHEET_WORDS.wordsTitle),
    // the word a dotted word opened it on is lit (and scrolled to, by the page: src/public/timeline.js)
    GLOSSARY.map(([head, entries]) => [n('h3', {}, head), n('dl', { class: 'tl-gl-list' }, entries.map(([w, d]) => n('div', { 'data-entry': w, class: entry === w ? 'hit' : null, 'data-k': entry === w ? 'tl-words-hit' : null },
      n('dt', {}, w), n('dd', {}, d))))]))];
}

// ---------- what the page hands the sheets (src/public/timeline.js deskWorld) ----------
/**
 * A workflow run as CheckList draws it: { id, name, word, tone }, its state and word J2's (src/lib/states.js runState,
 * stateWord): timed out is failed, "Failed"; queued and pending are "Queued"; anything J2 does not list is other, with
 * GitHub's own word. Never "Passed" for a failed run. `ownerRequired`: a run held for approval waits on the owner (J2).
 */
export function runRow(r, ownerRequired = false) {
  const { state, word } = runState(r, { ownerRequired });
  return { id: r.id, name: str(r.name) || 'The workflow run', word, tone: checkTone(state) };
}

/** Whether a session's own lines are among the files `unreadOf` gives, by its id. They are gone through once, when first asked for: every handover drawn asks. */
export const dueOnce = (unreadOf) => { let due = null; return (sid) => { due = due || new Set(list(unreadOf()).map((path) => path.slice(path.lastIndexOf('/') + 1))); return due.has(`${sid}.jsonl`); }; };

/** The branches of the pull requests the check of the newest steps was told of (scheduler.js `knew`): those among the new records, and those GitHub gave since, which go first. */
export const headsThen = (knew) => new Map([...list(knew && knew.part), ...list(knew && knew.pulls)].filter((p) => p && Number.isInteger(p.number) && str(p.head)).map((p) => [p.number, p.head]));

/**
 * From a project's reads: the workflow's name for a run id (the check pages read for J4), GitHub's head branch for a
 * pull request (`pulls`: those the page draws, GitHub's open list among them), the numbers of the drafts, a pull request's checks (the runs already
 * read on its head commit, matched by sha; false where none of those read is on it, null while the first read is to come), a hold card's
 * page (J6: the latest governance run on the head, already read), and the version the page read (the main line's head).
 * Nothing is read for them.
 */
export function pageExtras(repo, snap, pr, pulls = snap && snap.pulls && snap.pulls.list) {
  const names = new Map();
  const runs = snap && snap.checkPages ? parseWorkflowRuns(snap.checkPages).runs : [];
  for (const r of runs) if (r.id != null && str(r.name)) names.set(String(r.id), r.name);
  const heads = new Map(list(pulls).filter((x) => x && Number.isInteger(x.number) && str(x.head)).map((x) => [x.number, x.head]));
  const open = snap && snap.pullPages ? parsePulls(snap.pullPages).pulls.filter(Boolean) : [];
  const shas = new Map(open.filter((x) => str(x.headSha)).map((x) => [x.number, x.headSha]));
  return { runName: (id) => names.get(String(id)) || null, pullHead: (k) => heads.get(k) || null,
    // the newest commit of an open one, as the desk's last check read it
    openHeads: (k) => shas.get(k) || null,
    // the open ones GitHub calls a draft, whose events say "open" as their state is (S-030 AC3)
    drafts: open.filter((x) => x.draft === true).map((x) => x.number),
    // the runs read are those on main's head commit and the newest, never one pull request's: none of them on its head is no "yet"
    pullChecks: (k) => { if (!snap || !snap.checkPages) return null; const sha = shas.get(k); const on = sha ? runs.filter((r) => r.headSha === sha) : []; return on.length ? on.map((r) => runRow(r, projectConfigOf(repo).deploysNeedOwner === true)) : false; },
    holdPage: holdPageOf(repo, runs, snap && str(snap.head)),
    version: pr && typeof pr.head === 'string' ? pr.head : pr && pr.head && typeof pr.head.sha === 'string' ? pr.head.sha : null };
}
