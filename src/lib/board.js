// The board (spec S-001, AC80; desk mockup v2, frames 1, 2 and 12; J22), the trial view's Waiting
// tab. Pure: from each project's read model, its records as last read, J22's reads and this device's
// marks, what the board shows: three lanes, "Waiting on you", "Kicked back" and "Done · last 24 h",
// each project's cards together under its name, the quiet lines above them, and every count less the
// cards marked done here. No network, no DOM; the page (public/sandbox.js) draws it and keeps the
// marks in local storage (`desk-board-marks-v1`), every read and write wrapped as J5's are. From stage G2 of "After
// the glance audit" (AC91 (f)) the page draws "Kicked back" as a strip above the two other lanes (`strip`).
//
// Marks never change what needs the owner, "Quiet" or what is notified (Terms, "Board"): they live
// on this device only, and only the board's own counts leave a marked card out.

import { flaggedWait, waitKey } from './waiting.js';
import { STEP_NAMES } from './tl-waiting.js';
import { GATE_PHASE, GATE_WORDS } from './j11.js';
import { ruleZero, prStep, judgeFiles, listAt, verdictPath, OWNER, STEP2_NOTE, WHY, ownerCheckAt } from './j22.js';
import { durationText, hhmm, dayKey, dayDateTime } from './timefmt.js';
import { composeAnswer, questionQuestions, boxPlan, VERDICT_START, GATE_STANDARD_WORDS, ownerActions, treeLink } from './sandbox.js';
import { milestoneValue, firstMilestoneLine, blocksLine } from './records.js';
import { canRecord } from './model.js';
import { gateWords, gateTitle, caseWord, defaultLetter } from './sheets.js';
import { SIGNED_OUT_STATE } from './page.js';

export const KICK_BACK_MINUTES = 5; // P-001-board-bounce.md: "after about 5 minutes" (C, a setting to tune)
export const DONE_KEEP_HOURS = 24; // P-001-board-done-keep.md, B
export const MARKS_KEY = 'desk-board-marks-v1';
export const DONE_GROUP_ROWS = 3; // each project's Done group shows its newest three rows, the rest behind "<n> more ›"
export const HOLD_MS = 350; // version 5's press and hold, kept (mockup v2 draws no drag)
export const MOUSE_DRAG_PX = 6;
export const FINGER_SLOP_PX = 8;
export const LANE_MARGIN_PX = 8;

export const LANES = [
  { key: 'wait', title: 'Waiting on you' },
  { key: 'kick', title: 'Kicked back' },
  { key: 'done', title: 'Done · last 24 h' },
];
/**
 * AC91 (f) (after the glance audit, stage G2; P-001-glance-lanes.md, C, with equal widths): the board's model keeps its
 * three lanes, and the page draws two of them side by side, "Waiting on you" and "Done · last 24 h", of equal width, with
 * "Kicked back" as a strip above them (`strip`, below), never a column.
 */
export const BOARD_LANES = ['wait', 'done'];
export const WORDS = Object.freeze({
  empty: 'Nothing here',
  emptyDone: 'Hold a card and drag it here',
  device: 'Your Done marks are kept on this device; other devices show them once GitHub confirms.',
  notKept: 'Done marks not kept on this device',
  confirming: 'Confirming with GitHub',
  quietConfirming: 'Nothing waiting on you · confirming with GitHub',
  agents: 'With the agents',
  recording: 'Being recorded by the automatic job',
  asking: 'Being asked in your session',
  answerRecording: 'Your answer is being recorded',
  nothing: 'Nothing waiting',
  cantCheck: "GitHub couldn't be checked yet",
  // AC91 (f): the strip's quiet line with no kicked-back card, "Kicked back · none" (the ruling's words).
  stripNone: 'none',
  // AC91 (g) (P-001-glance-new.md, A): the word on a card in "Waiting on you" raised since "last looked".
  newCard: 'new',
});

/**
 * AC91 (f): the strip's quiet line with no kicked-back card says "none" only when that is known (AC91 (f)'s words);
 * an unknown is said in words, never as "none" (Part A item 5, as the lanes' empty words are, AC80 and AC89 (a)):
 * with one project shown, its state's words (AC89 (a)'s table: "Nothing here" is "none", "Nothing here when last
 * read" is "none when last read", "Not read yet" and "Can't read" as they are); with every project shown, before any
 * is read "not read yet", and with none readable "can't read"; from G8d's round 3, with none both read and drawn and
 * at least one the desk can't draw, "can't read or show" (everyProjectUnread). `unread`: the board's everyProjectUnread
 * value ('pending' | 'cant' | 'cant-read-or-show' | null); `one`: oneProjectView's result, or null. Returns the words
 * after "Kicked back · ", what an empty "Waiting on you" lane says then, lower-cased, so the strip and the lanes agree.
 */
export function stripEmptyWords({ unread = null, one = null } = {}) {
  const low = (w) => w.charAt(0).toLowerCase() + w.slice(1);
  if (one) {
    if (one.empty === WORDS.empty) return WORDS.stripNone;
    if (one.empty === ONE_WORDS.whenLast) return `${WORDS.stripNone} when last read`;
    return low(one.empty);
  }
  return unread ? low(unreadLaneWords(unread)) : WORDS.stripNone;
}

/**
 * AC80's Part A item 5 and AC91 (f), with every project shown: an empty "Waiting on you" lane's words while what it would
 * hold is unknown (its count not drawn), for everyProjectUnread's value: "Can't read", "Can't read or show" (from G8d's
 * round 3) or "Not read yet". The strip says the same, lower-cased (stripEmptyWords).
 */
export const UNREAD_WORDS = Object.freeze({ pending: 'Not read yet', cant: "Can't read", cantReadOrShow: "Can't read or show" });
export function unreadLaneWords(unread) {
  if (unread === 'cant') return UNREAD_WORDS.cant;
  if (unread === 'cant-read-or-show') return UNREAD_WORDS.cantReadOrShow;
  return UNREAD_WORDS.pending;
}

/**
 * Waiting with every project shown (AC80's Part A item 5; AC91 (f)): whether the lanes' and the strip's emptiness is known,
 * from each shown project's read (`read`: readState's 'ok' | 'cant-read' | 'checking' | null) and whether the desk can draw
 * it (`drawError`, its box's). A project the desk can't draw whose read does not fail is "can't be drawn" (G8d's round 2's
 * "can't show"), so never read and drawn; one whose read fails is "can't be read". In order (from G8d's round 3, the owner's
 * ruling of 2026-10-25, "Ruling: A", decisions/questions/P-001-glance-no-quiet-lanes.md):
 *   any shown project read and drawn: null (known: "Nothing here", its count, "Kicked back · none");
 *   else every one can't be read: 'cant' ("Can't read");
 *   else any read pending (neither working nor failing, the desk drawing what it holds): 'pending' ("Not read yet");
 *   else, each can't be read or can't be drawn and at least one can't be drawn: 'cant-read-or-show' ("Can't read or show").
 * Before round 3 a project the desk can read but can't draw counted as read here (sandbox.js's `view.unread` from the raw
 * read state), so a board with none read and drawn said "Waiting on you 0", "Nothing here" and "Kicked back · none".
 * With no project shown, 'pending', as before.
 */
export function everyProjectUnread(reads = []) {
  const fails = (r) => r.read === 'cant-read';
  const undrawn = (r) => Boolean(r.drawError) && !fails(r);
  if (reads.some((r) => r.read === 'ok' && !undrawn(r))) return null;
  if (reads.length && reads.every(fails)) return 'cant';
  if (!reads.length || reads.some((r) => !undrawn(r) && !fails(r))) return 'pending';
  return 'cant-read-or-show';
}

/**
 * AC91 (f), as amended after G2's reviews (the Reviewer's note 2, the Design reviewer's N3 and Q2): the empty strip's
 * words after "Kicked back", in their two roles. `count`: what stands in the count's place, " · " and "none" (or " · "
 * alone), in --t-mono; `words`: the words that are not a count (" when last read", "not read yet", "can't read"), in
 * --t-label, as "Kicked back" is, since words in mono read as code. The text is stripEmptyWords' unchanged.
 */
export function stripEmptyParts(input = {}) {
  const w = stripEmptyWords(input);
  if (w === WORDS.stripNone) return { count: ` · ${WORDS.stripNone}`, words: '' };
  if (w.startsWith(`${WORDS.stripNone} `)) return { count: ` · ${WORDS.stripNone}`, words: w.slice(WORDS.stripNone.length) };
  return { count: ' · ', words: w };
}

/**
 * AC91 (g) (P-001-glance-new.md, A): whether a card in "Waiting on you" carries "new": raised after AC40's "last
 * looked" on this device. None with no raised time, none in the strip or in Done, and none while the device holds no
 * "last looked" (`reference` null: AC40's markers off). From stage QW1 (AC94: "`isNewCard`, which gives "new" in the
 * lane only today … gives it in the section too"), a question in the "Questions for you" section (`lane` 'section')
 * carries it by the same rule; a kicked-back question there keeps its "Kicked back" kind line, as the strip's card, and
 * the page asks for none.
 */
export function isNewCard(card, lane, reference) {
  if ((lane !== 'wait' && lane !== 'section') || !card || reference == null || !Number.isFinite(reference)) return false;
  const at = card.raisedAt;
  return at != null && Number.isFinite(at) && at > reference;
}

/** The words for a project no read of which has succeeded in this opening, in place of "since HH:MM" (AC91 (c); Home's from G8c, Waiting's, a project's page's and the Pipeline view's from G8d). */
export const IN_OPENING = 'in this opening';

// ---------------------------------------------------------------------------
// The "Questions for you" section (AC94, stage QW1 of "After the questions request"; the owner's "Top of Waiting" and
// "One tap, then commit"; the approved picture, docs/design/builds/m3g-picture/, P-001-m3g-picture.md, A).

/** AC94's words for the section, as AC94 and the approved picture give them. */
export const SECTION_WORDS = Object.freeze({
  title: 'Questions for you',
  // The head's "· <h> being asked in your session" while any held question is there (AC94, "The section's head").
  heldCount: 'being asked in your session',
  // A held question (AC95's "A held question"; the owner's answer 3, "In the section (Recommended)"), under its title.
  heldLine: 'Also asked in your session: answer in one place',
  showChoices: 'Show choices',
  ownWords: 'Add your own words',
  more: 'More about it ›',
  done: 'Done ✓',
  inSheet: 'Answer in its sheet ›',
  choicesInSheet: 'Its choices are in its sheet',
  waitNotRecorded: 'wait not recorded',
  // An empty "Waiting on you" lane while the section holds questions (AC94, "The lanes once the questions leave").
  above: 'your questions are above',
});
/** The first three questions in the section's order show their choices; the rest have "Show choices ›" (P-001-m3g-length, B). */
export const SECTION_CHOICES_SHOWN = 3;

/**
 * AC94 ("The lanes once the questions leave"): what an empty "Waiting on you" lane says. With every project shown, "Nothing
 * here; your questions are above" in place of "Nothing here" while the section holds questions; the words for the unknown
 * (unreadLaneWords) with nothing added. With one project shown (`one`, oneProjectView's result), its state's words (AC89
 * (a)), the section's words added after them only where it holds that project's questions and the words are "Nothing here"
 * (states 3 and 4) or "Nothing here when last read" (state 5); every other word for the unknown ("Not read yet", "Can't
 * read", and G8d's "Can't show", "Can't show when last read" and "Can't read or show") with nothing added.
 * `questions`: whether the section holds any question (counted or held) in the view drawn.
 */
export function waitLaneEmpty({ one = null, unread = null, questions = false } = {}) {
  const add = (w) => (questions ? `${w}; ${SECTION_WORDS.above}` : w);
  if (one) return one.empty === WORDS.empty || one.empty === ONE_WORDS.whenLast ? add(one.empty) : one.empty;
  if (unread) return unreadLaneWords(unread);
  return add(WORDS.empty);
}

/**
 * AC94 ("A project the desk can't read or can't show"; G7b's form, G8c's words): the section's grey line for an entry of
 * boardView's `cantLines` — "<project> not read since HH:MM, its new questions may be missing" (AC89 (a)'s state 5),
 * "<project> not read in this opening, its new questions may be missing" (state 2), or, for a project read but not drawn
 * (G8d's "Can't show"), "<project> not shown, its questions may be missing".
 */
export function sectionMissingWords(c, tz) {
  if (c.show) return `${c.project} not shown, its questions may be missing`;
  return `${c.project} not read${cantSince(c, tz)}, its new questions may be missing`;
}

/**
 * A question held as being asked in a session (AC77; one of the model's `askingRows`, src/lib/model.js, never a card), as
 * the section draws it (AC95's "A held question"; the owner's answer 3): its id the AC73 key a card for it has once its hold
 * ends, its flag a question's, so its answer links are the sheet's (answerButtons); `held` true. It is counted nowhere and
 * has no mark: no "Done ✓".
 */
export function heldCard(project, row, tz, nowMs) {
  const raisedAt = row.raisedAt == null ? null : t(row.raisedAt);
  const p = row.parsed || null;
  const ms = p ? milestoneValue(firstMilestoneLine(p.text)) : null;
  const flag = { kind: 'question', key: `q:${row.name}`, title: `Question: ${row.title}`, link: row.link, raisedAt: row.raisedAt, question: row };
  return { id: waitKey(project.name, 'question', row.path), key: flag.key, project: project.name, kind: 'question', kindWord: KIND_WORDS.question,
    title: row.title, name: row.name, raisedAt: Number.isFinite(raisedAt) ? raisedAt : null, flag, held: true, mark: questionMark(p, Number.isFinite(raisedAt) ? raisedAt : null, tz, nowMs),
    meta: [ms && ms.ids && ms.ids.length ? ms.ids.join(', ') : null].filter(Boolean), step: { id: 'answer', label: 'Answer', opensSheet: true }, buttons: [],
    v25: project.model !== 'v3', why: null, note: null, critic: null, userRep: null };
}

/** AC94: a section question's meta line, its wait in the board's age form, or "wait not recorded" (P-001-m3g-age-double, A). */
export function sectionMeta(card, nowMs) {
  const m = metaText(card, nowMs);
  if (card.raisedAt != null) return m;
  return [m, SECTION_WORDS.waitNotRecorded].filter(Boolean).join(' · ');
}

/**
 * When a project's read began failing, as Waiting, a project's page and the Pipeline view say it (AC91 (c), from G8d; the
 * owner's "Yes, everywhere (Recommended)"): " in this opening" where no read of it has succeeded in this opening
 * (`opening`, from sandbox.js's readInOpening, as Home's places take it), else " since HH:MM" (`since` in `tz`), or
 * nothing with no time held.
 */
export function cantSince({ since = null, opening = false } = {}, tz) {
  if (opening) return ` ${IN_OPENING}`;
  return since != null && Number.isFinite(since) ? ` since ${hhmm(new Date(since), tz)}` : '';
}

/**
 * Waiting's can't-read quiet line (AC80; AC89 (a)), from boardView's `cantRead` entry ({ project, since, opening }):
 * "Can't read <project> since HH:MM", or, from G8d, "Can't read <project> in this opening" for a project no read of which
 * has succeeded in this opening. The line above the lanes with one project shown begins with the same words.
 */
export const quietCantWords = (c, tz) => `Can't read ${c.project}${cantSince(c, tz)}`;

/**
 * From G8d's round 2 (AC80; AC91 (c); the owner's answer of 2026-10-25 to G8d's design review, ""✕ Can't show Bravo"
 * (Recommended)"): the words for a project the desk can read but can't draw (its box's `drawError`, its read not
 * failing), in Waiting's quiet lines and, with it alone shown, above the lanes, in the can't-read line's look; never
 * "Nothing waiting: <project>". No time: its read works.
 */
export const cantShowWords = (project) => `Can't show ${project}`;

/**
 * Waiting's quiet line for an entry of boardView's `cantLines` (AC80; AC89 (a)): "Can't show <project>" for a project the
 * desk can read but can't draw (`show`, from G8d's round 2), else its can't-read words (quietCantWords).
 */
export const quietTroubleWords = (c, tz) => (c.show ? cantShowWords(c.project) : quietCantWords(c, tz));

/**
 * From stage G9c (AC91 (c), "Waiting's quiet lines while a read is on its way or signed out"; the owner's rulings of
 * 2026-10-25, decisions/questions/P-001-glance-waiting-pending.md, "Ruling: A", and P-001-glance-g9c-portfolio.md, "Ruling:
 * B"): Waiting's grey line, with every project shown, for a project whose first read is still on its way (AC89 (a)'s state
 * 1), "Still reading <project>…", <project> as Waiting's red lines name it and "…" the one character "Checking…" ends with;
 * and the portfolio's while its read is on its way (portfolio.js's `portfolioRead` state `pending`).
 */
export const READING_WORDS = Object.freeze({
  project: (project) => `Still reading ${project}…`,
  portfolio: 'Still reading the portfolio…',
});

/**
 * AC89 (a)'s words for Waiting with one project shown, in each of its read states (specs/S-001.md, AC89 (a),
 * the five-state table).
 */
export const ONE_WORDS = Object.freeze({
  checking: 'Checking…',
  notRead: 'Not read in this opening',
  notReadYet: 'Not read yet',
  cantRead: "Can't read",
  cantShow: "Can't show",
  whenLast: 'Nothing here when last read',
  // From G8d's round 3 (AC89 (a)'s state 5; decisions/questions/P-001-glance-cant-show-last-read.md, "Ruling: A"): a project
  // the desk couldn't draw when last read, its read now failing, so "nothing here" is not known.
  cantShowLast: "Can't show when last read",
  countsChecking: 'checking…',
});

/**
 * Waiting with one project shown (AC89 (a); AC80, changed): which of the table's five states the project is in,
 * from main's own read state (`readState`, src/lib/universe.js) and whether a read has succeeded in this opening
 * (`lastSuccessAt`, which the scheduler sets only in this opening), and what each part of the view says:
 *   1. not fresh, no read yet in this opening: "Checking…"; nothing above the lanes; no cards; "Not read yet";
 *   2. can't be read, no read yet: "Not read in this opening"; "Can't read <project> in this opening: <reason>" (from stage G8d,
 *      AC91 (c), the owner's "Yes, everywhere (Recommended)"; "since HH:MM" before it); the cards a read in this opening gave,
 *      if any (AC89 (a), C, locked in G8d: a first read that holds the tree and then fails in its blob phase gives cards with
 *      no read succeeded; one that fails with no tree held gives none); "Can't read";
 *   3. fresh: "checked <age> ago"; the quiet lines with their counts; its cards; "Nothing here";
 *   4. not fresh after a read: "checked <age> ago"; the quiet lines' two counts "checking…"; its last read's cards; "Nothing here";
 *   5. can't be read after a read: "checked <age> ago" from that read; the can't-read line; its last read's cards;
 *      "Nothing here when last read".
 * "HH:MM" is readState's `since` in `tz` (a failure's first time since the last success, or, for the 3-minute cause, the
 * last success in this opening or the opening's start); state 5's line keeps it, and state 2's, a project no read of which
 * has succeeded in this opening, says "in this opening" in its place (G8d). Returns { state, cards (whether the lanes hold
 * the project's cards as its reads in this opening gave them: in state 2 those of a held tree, if any), counts ('read' |
 * 'checking' | null), cant (the line above the lanes, or null), empty (an empty lane's words), unknown (a lane with no
 * count), under(nowMs) }.
 * From G8d's round 2 (AC89 (a); the owner's ""✕ Can't show Bravo" (Recommended)"), `cantShow`: the desk can read the
 * project but can't draw it (its box's `drawError`). Where its read does not fail, it is fresh by the table but with nothing
 * drawn: `cantShow` true, the line above the lanes "Can't show <project>" in place of the quiet lines, no counts (`counts`
 * null, `unknown`, so no small line and no count on a lane), an empty lane "Can't show" (the strip "Kicked back · can't
 * show"), never "Nothing here" or a 0; under the title its own "checked <age> ago", as built, since its read works. One
 * whose read fails is in state 2 or 5 as above, its can't-read words kept. Read so after G8d's round 2 (the Reviewer's N2,
 * settled, C): one whose read neither works nor fails says "Checking…" under the title where no read has succeeded in this
 * opening (state 1) and "checked <age> ago" where one has (state 4), the rest as above.
 * From G8d's round 3 (AC89 (a); the owner's ruling of 2026-10-25, "Ruling: A", decisions/questions/P-001-glance-cant-show-last-read.md):
 * `cantShow` is the box's `drawError` whatever its read, and one whose read fails after a read in this opening (state 5) has
 * an empty lane "Can't show when last read" and the strip "Kicked back · can't show when last read", with no count
 * (`unknown`), never "Nothing here when last read" or a 0; the rest as state 5 has it ("checked <age> ago", its can't-read
 * line above the lanes, never "Can't show <project>" (`cantShow` false in the result), no small line of counts). In state 2
 * it keeps "Can't read".
 */
export function oneProjectView({ name, read, lastSuccessAt, tz, cantShow = false }) {
  const r = read || {};
  const succeeded = lastSuccessAt != null && Number.isFinite(lastSuccessAt);
  const checked = (nowMs) => `checked ${durationText(Math.max(0, nowMs - lastSuccessAt))} ago`;
  if (cantShow && r.read !== 'cant-read') {
    const state = r.read === 'ok' ? 3 : succeeded ? 4 : 1;
    return { state, cantShow: true, cards: false, counts: null, cant: cantShowWords(name), empty: ONE_WORDS.cantShow, unknown: true,
      under: succeeded ? checked : () => ONE_WORDS.checking };
  }
  const cant = r.read === 'cant-read' ? `${quietCantWords({ project: name, since: r.since, opening: !succeeded }, tz)}${r.words ? `: ${r.words}` : ''}` : null;
  if (r.read === 'ok') return { state: 3, cards: true, counts: 'read', cant: null, empty: WORDS.empty, unknown: false, under: checked };
  if (r.read === 'cant-read') {
    if (succeeded && cantShow) return { state: 5, cards: true, counts: null, cant, empty: ONE_WORDS.cantShowLast, unknown: true, under: checked };
    return succeeded ? { state: 5, cards: true, counts: null, cant, empty: ONE_WORDS.whenLast, unknown: false, under: checked }
      : { state: 2, cards: true, counts: null, cant, empty: ONE_WORDS.cantRead, unknown: true, under: () => ONE_WORDS.notRead };
  }
  return succeeded ? { state: 4, cards: true, counts: 'checking', cant: null, empty: WORDS.empty, unknown: false, under: checked }
    : { state: 1, cards: false, counts: null, cant: null, empty: ONE_WORDS.notReadYet, unknown: true, under: () => ONE_WORDS.checking };
}

// --- AC56, changed after MD3 (P-001-audit-reload.md, A): what the owner typed in a sheet's box survives a full reload,
// on this device only, under a key of its own, never sent anywhere. Dropped when the box is emptied, when its item no
// longer waits on the owner and its sheet is closed, or after DRAFT_KEEP_DAYS.
export const DRAFTS_KEY = 'desk-sheet-words-v1';
export const DRAFT_KEEP_DAYS = 7; // C: the spec's "after 7 days"

/** The kept words, as stored ({ v: 1, words: { "<card id>#<box>": { text, at } } }), less any past 7 days or not well formed: a Map. */
export function readDrafts(raw, nowMs) {
  const out = new Map();
  const words = raw && typeof raw === 'object' && raw.v === 1 && raw.words && typeof raw.words === 'object' ? raw.words : {};
  for (const [k, e] of Object.entries(words)) {
    if (!e || typeof e.text !== 'string' || !e.text || !Number.isFinite(e.at)) continue;
    if (nowMs - e.at > DRAFT_KEEP_DAYS * 86400e3) continue;
    out.set(k, { text: e.text, at: e.at });
  }
  return out;
}
/** The record to store for a Map of kept words. */
export const draftsRecord = (map) => ({ v: 1, words: Object.fromEntries(map) });
/** A box's key's card id: the key less its "#<box>". */
export const draftCard = (k) => String(k).slice(0, Math.max(0, String(k).lastIndexOf('#')));

/**
 * The kept words to drop now (AC56, changed): those whose card no longer waits on the owner, judged only for a project
 * read successfully in this drawing (`readOk(project)`), never while that card's sheet is open (`openId`). `present`:
 * the ids of every card, pull request with the agents and held question each project has now. Returns the keys.
 */
export function draftsToDrop(map, { present, readOk, openId }) {
  const out = [];
  for (const k of map.keys()) {
    const id = draftCard(k);
    if (!id || id === openId || present.has(id)) continue;
    if (!readOk(id.split('|')[0])) continue;
    out.push(k);
  }
  return out;
}

/** The board's age form: "35 m", "2 h 53 m" (frame 1). */
export const boardAge = (ms) => durationText(Math.max(0, ms)).replace(/ min\b/, ' m');
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "Wed 13:37" in the owner's time zone (frame 1's settle line). */
export function weekdayTime(ms, tz) {
  const d = new Date(ms);
  let wd = null;
  try {
    wd = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(d);
  } catch {
    wd = WEEKDAYS[d.getUTCDay()];
  }
  return `${wd} ${hhmm(d, tz)}`;
}
/** A Done row's time: "<HH:MM>" today, "yesterday, <HH:MM>" before today, in ownerTimeZone. */
export function doneTime(ms, nowMs, tz) {
  const today = dayKey(new Date(nowMs), tz);
  return dayKey(new Date(ms), tz) === today ? hhmm(new Date(ms), tz) : `yesterday, ${hhmm(new Date(ms), tz)}`;
}

const t = (v) => (v == null ? null : typeof v === 'number' ? v : v instanceof Date ? v.getTime() : Date.parse(v));
// S-020 (AC53): a hold card, a merge card (by its step) and a card that went missing read J4's own names (STEP_NAMES).
const KIND_WORDS = { pr: 'Pull request', question: 'Question', card: 'Decision', deploy: 'Deploy' };
const cap = (s) => String(s).replace(/^./, (c) => c.toUpperCase());

// ---------------------------------------------------------------------------
// One project's cards

/**
 * A question's lock or clock line on its card (AC85): "Can't be undone" or "Settles as <letter> ·
 * <when>". From stage 4 the clock shows only where the sheet says it settles itself (sheets.js's
 * undoLine): reversible, a DEFAULT naming a letter, and a TIMEOUT in hours; a file whose DEFAULT or
 * TIMEOUT is "none" or missing settles nothing, so its card says nothing of it (AC12: the desk must
 * not imply a default). With no raised time, "Settles as <letter>". Given nowMs, a settle time already past while it
 * still waits reads "Was due to settle as <letter> · <when>", <when> a date (AC89 (j)).
 */
export function questionMark(q, raisedAt, tz, nowMs = null) {
  if (!q) return null;
  const rev = String(q.reversibility || '').toLowerCase();
  if (rev.startsWith('irreversible')) return { icon: 'lock', words: "Can't be undone" };
  const letter = defaultLetter(q);
  const hours = q.timeout && /^[0-9]+(\.[0-9]+)?/.exec(String(q.timeout).trim());
  if (!rev.startsWith('reversible') || !letter || !hours) return null;
  if (raisedAt == null) return { icon: 'clock', words: `Settles as ${letter}` };
  const at = raisedAt + Number(hours[0]) * 3600e3;
  // AC89 (j): past its settle time and still waiting, it says so, its time a date ("8 Oct, 05:00"), never a weekday alone.
  if (nowMs != null && at < nowMs) return { icon: 'clock', words: `Was due to settle as ${letter} · ${dayDateTime(at, nowMs, tz)}` };
  return { icon: 'clock', words: `Settles as ${letter} · ${weekdayTime(at, tz)}` };
}

/**
 * The filled-in answer file a board button opens (AC80, AC53): form 'lettered' (one per letter),
 * 'card' (one per option word), 'numbered' or 'fallback' (one button, `Ruling: ` to complete), with
 * the owner's words from the sheet's box where AC53 places them. Returns { text, path, form }.
 */
export function answerText(f, choice, words = '') {
  if (f.kind === 'card') {
    const gateCard = GATE_WORDS.includes(f.card.gate);
    return { form: 'card', path: f.card.answerPath, text: composeAnswer({ kind: 'card', gateCard }, { 1: { choice, words } }).text };
  }
  const q = f.question;
  const p = q.parsed;
  const qs = p ? questionQuestions(p.text, p.title) : null;
  const milestone = p ? firstMilestoneLine(p.text) : null;
  const ctx = { kind: 'question', name: q.name, qs: qs || { form: 'fallback', title: q.title, block: [], questions: [] }, milestone };
  const answers = ctx.qs.form === 'numbered' ? Object.fromEntries(ctx.qs.questions.map((x) => [x.n, { words: (words && words[x.n]) || '' }]))
    : { 1: { choice: choice || '', words: typeof words === 'string' ? words : '' } };
  return { form: ctx.qs.form, path: `decisions/questions/${q.name}.md`, text: composeAnswer(ctx, answers).text };
}

/**
 * The buttons a question's or a card's sheet (and a gate card) offers: one per option (AC80). For a
 * gate card, `opts.caseRec` (its case as J11 read it) names the recommended word: the case's own
 * recommendation from stage 4 (AC85), else the card's (AC52).
 */
export function answerButtons(project, f, linkCap, words = '', opts = {}) {
  const plan = (text, path, form) => boxPlan(project, linkCap, { form: form === 'card' ? 'card' : 'question', path }, text);
  if (f.kind === 'card') {
    const c = f.card;
    const gate = GATE_WORDS.includes(c.gate);
    const listed = c.parsed ? c.parsed.options.map((o) => o.word) : [];
    // S-014 (AC2, AC3): a decision card's mark is its notes' word alone (`cos`, from model.js's decisionStates).
    const recWord = c.cos ? c.cos.word : (gate ? caseWord(opts.caseRec) : null) || recommendedWord(c);
    const wordsList = gate ? [...GATE_STANDARD_WORDS, ...listed.filter((w) => !GATE_STANDARD_WORDS.includes(w))] : listed;
    return wordsList.map((w) => {
      const a = answerText(f, w, words);
      const p = plan(a.text, a.path, 'card');
      return { value: w, label: gate ? cap(w) : `Answer: ${w} ↗`, gate, text: a.text, path: a.path, plan: p, href: p.url, recommended: recWord === w };
    });
  }
  const q = f.question;
  if (project.model !== 'v3') {
    // AC19's route, as today (AC53): a v2.5 project's ruling is text to copy into the owner's session.
    return [{ value: null, label: 'Answer', v25: true }];
  }
  const p = q.parsed;
  const qs = p ? questionQuestions(p.text, p.title) : null;
  if (qs && qs.form === 'lettered') {
    const rec = qs.recLetter;
    return qs.questions[0].choices.map((c) => {
      const a = answerText(f, c.value, words);
      const pl = plan(a.text, a.path, 'question');
      return { value: c.value, label: `Answer ${c.value} ↗`, words: c.text, text: a.text, path: a.path, plan: pl, href: pl.url, recommended: rec === c.value };
    });
  }
  const a = answerText(f, '', words);
  const pl = plan(a.text, a.path, 'question');
  return [{ value: null, label: 'Answer ↗', text: a.text, path: a.path, plan: pl, href: pl.url, recommended: false, form: qs ? qs.form : 'fallback' }];
}

/**
 * The word a card's `## 5.` recommendation names, when it names one of its words. On a gate card the
 * section's quoted views, "The Critic: …" and the user representative's line (model S-024, S-025), are
 * theirs, not the recommendation (AC85: "Recommended" on the case's recommendation), so they are passed over.
 */
function recommendedWord(c) {
  const text = c.parsed && c.parsed.text ? String(c.parsed.text) : '';
  const m = /^## 5\.[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(text);
  if (!m) return null;
  const words = c.parsed.options.map((o) => o.word);
  const gate = GATE_WORDS.includes(c.gate) ? GATE_STANDARD_WORDS : [];
  const all = [...new Set([...words, ...gate])];
  const body = gate.length ? m[1].split('\n').filter((l) => !/^\s*The (Critic|user representative)\b/.test(l)).join('\n') : m[1];
  const first = body.split('\n').find((l) => l.trim()) || '';
  const hit = all.find((w) => new RegExp(`\`${w}\``).test(body)) || all.find((w) => new RegExp(`\\b${w}\\b`, 'i').test(first));
  return hit || null;
}

/** A pull request card's step and its button (J22, AC80's step table). */
function prStepView(project, pr, s, linkCap) {
  const verdictTarget = { form: 'verdict', path: verdictPath(pr.number, OWNER), branch: pr.head || null, fork: !(typeof pr.headRepo === 'string' && pr.headRepo.toLowerCase() === String(project.repo).toLowerCase()) };
  const verdictPlan = boxPlan(project, linkCap, verdictTarget, VERDICT_START);
  if (s.step === 'merge') {
    return { id: 'merge', label: 'Merge ↗', sheetLabel: s.twoStep === 2 ? 'Step 2 of 2: merge' : 'Merge on GitHub', href: pr.url, twoStep: s.twoStep };
  }
  if (s.step === 'verdict') {
    return { id: 'verdict', label: 'Verdict ↗', sheetLabel: 'Step 1 of 2: add your verdict', href: verdictPlan.url, plan: verdictPlan, twoStep: 1 };
  }
  return { id: 'open', label: 'Open ↗', sheetLabel: 'Open on GitHub', href: pr.url, twoStep: 0,
    verdict: s.verdictLink ? { label: 'Add your verdict ↗', href: verdictPlan.url, plan: verdictPlan } : null };
}

/** The governance run that is not green (AC46): the latest on the head, else the workflow's page. */
function holdLink(snap, f, parseRuns) {
  const runs = snap && snap.checkPages && parseRuns ? parseRuns(snap.checkPages).runs.filter((r) => r.path === '.github/workflows/governance.yml') : [];
  const latest = runs.reduce((a, b) => (!a || b.runNumber > a.runNumber ? b : a), null);
  return latest && latest.url ? latest.url : f.hold.actionsLink;
}

/**
 * One project's cards (AC80): every item that needs the owner (the model's `flagged`, as AC52's
 * rows), each with its kind, title, meta, marks and its one step; the pull requests J22's rule 0
 * finds with the agents set apart, never a card. input: { project, model, snap, j22 (desk.j22's
 * ctx), rows (AC52's rows, queueView's), last: Map(number → J22's keep), nowMs, tz, linkCap,
 * parseRuns }. Returns { cards, agents, keep }.
 */
export function projectCards(input) {
  const { project, model, snap, j22, rows, nowMs, tz, linkCap } = input;
  const last = input.last || new Map();
  const cards = [];
  const agents = [];
  const keep = new Map();
  const tree = (snap && snap.tree) || new Map();
  for (const row of rows || []) {
    const f = row.flag;
    const w = flaggedWait(project.name, f);
    const id = w ? w.key : `${project.name}|${f.key}`;
    const raisedAt = row.raisedAt != null ? row.raisedAt : null;
    const base = { id, key: f.key, project: project.name, title: '', raisedAt, flag: f, mark: null, why: null, note: null,
      meta: [], buttons: [], critic: null, userRep: null };
    if (f.kind === 'pr') {
      const pr = f.pr;
      const r0 = j22 ? ruleZero(pr, j22) : { withAgents: false, waits: [] };
      if (r0.withAgents) {
        agents.push({ id, project: project.name, number: pr.number, title: pr.title, link: pr.url, waits: r0.waits, headSha: pr.headSha, flag: f });
        continue;
      }
      const s = j22 ? prStep(pr, j22, last.get(pr.number) || null) : { step: 'open', why: WHY.notKnown, twoStep: 0, keep: null };
      if (s.keep) keep.set(pr.number, s.keep);
      const a = j22 ? judgeFiles(pr, j22) : { state: 'unknown' };
      const cls = a.state === 'known' ? a.cls : s.keep && s.keep.a && s.keep.a.state === 'known' ? s.keep.a.cls : null;
      const step = prStepView(project, pr, s, linkCap);
      const oc = j22 ? ownerCheckAt(pr, j22) : { read: false };
      cards.push({ ...base, kind: 'pr', kindWord: KIND_WORDS.pr, title: pr.title, number: pr.number, headSha: pr.headSha, headRef: pr.head,
        meta: [`#${pr.number}`, cls].filter(Boolean), why: s.why, note: s.note || null, step, buttons: [step],
        check: oc.read ? oc.description : null, reading: s.reading === true, changes: s.changes === true,
        judge: s, link: pr.url });
      continue;
    }
    if (f.kind === 'question') {
      const q = f.question;
      const p = q.parsed;
      const ms = p ? milestoneValue(firstMilestoneLine(p.text)) : null;
      const step = { id: 'answer', label: 'Answer', sheetLabel: null, href: null, opensSheet: true };
      cards.push({ ...base, kind: 'question', kindWord: KIND_WORDS.question, title: q.title, name: q.name,
        meta: [ms && ms.ids && ms.ids.length ? ms.ids.join(', ') : null].filter(Boolean),
        mark: questionMark(p, raisedAt, tz, nowMs), step, buttons: [step], v25: project.model !== 'v3' });
      continue;
    }
    if (f.kind === 'card') {
      const c = f.card;
      const gate = GATE_WORDS.includes(c.gate);
      const title = c.parsed && c.parsed.title ? c.parsed.title : `card ${c.gate}-${c.n}`;
      if (gate) {
        const phase = GATE_PHASE[c.gate];
        const casePath = `docs/gates/${c.item}/${phase}-gate-${c.n}-case.md`;
        const criticPath = `reviews/${c.item}/_${phase}-gate-${c.n}-critic.md`;
        const doc = input.projectDoc || null;
        const caseRec = snap && snap.records ? snap.records.get(casePath) || null : null;
        const buttons = answerButtons(project, f, linkCap, '', { caseRec });
        // AC85 ("On the board"): "Critic: <its word>" and "User rep: <its word>", each from its record.
        const gw = gateWords(c.parsed ? c.parsed.text : '', { criticInTree: tree.has(criticPath), ownerIsUser: doc ? doc.ownerIsUser === true : null });
        // AC91 (h): its title the gate's short title, from the card's own record, as its sheet and Plan's gate row have it.
        cards.push({ ...base, kind: 'gate', kindWord: `Gate · ${cap(phase)}`, title: gateTitle(c), meta: [c.item],
          critic: gw.critic, userRep: gw.user, casePath, criticPath, caseRec, step: { id: 'answer', gate: true }, buttons });
        continue;
      }
      const step = { id: 'answer', label: 'Answer', opensSheet: true };
      cards.push({ ...base, kind: 'card', kindWord: KIND_WORDS.card, title, meta: [c.item], step, buttons: [step] });
      continue;
    }
    if (f.kind === 'deploy') {
      const step = { id: 'approve', label: 'Approve ↗', sheetLabel: 'Approve on GitHub', href: f.link };
      cards.push({ ...base, kind: 'deploy', kindWord: KIND_WORDS.deploy, title: f.deploy.title, meta: [`run ${f.deploy.runNumber}`],
        step, buttons: [step], deploy: f.deploy });
      continue;
    }
    if (f.kind === 'hold') {
      const step = { id: 'open', label: 'Open ↗', sheetLabel: 'Open on GitHub', href: holdLink(snap, f, input.parseRuns) };
      cards.push({ ...base, kind: 'hold', kindWord: STEP_NAMES.hold, title: "The default branch's governance run is not green",
        meta: [f.hold.path.replace(/^queue\//, '')], step, buttons: [step] });
      continue;
    }
    if (f.kind === 'merge') {
      const title = f.merge.step === 'conflict' ? `Merge ${f.merge.item}: a merge conflict` : `Merge ${f.merge.item} by hand`;
      const step = { id: 'open', label: 'Open ↗', sheetLabel: 'Open on GitHub', href: treeLink(project, tree, f.merge.path) || f.link };
      cards.push({ ...base, kind: 'merge', kindWord: STEP_NAMES[f.merge.step], title, meta: [f.merge.item], step, buttons: [step] });
      continue;
    }
    // A card that went missing (Terms): its status file on GitHub.
    const step = { id: 'open', label: 'Open ↗', sheetLabel: 'Open on GitHub', href: f.link };
    cards.push({ ...base, kind: 'missing', kindWord: STEP_NAMES['missing-card'], title: f.title, meta: [], step, buttons: [step] });
  }
  return { cards, agents, keep };
}

/**
 * A waiting item's short name for a project page's waits row (AC89 (c); AC83's "the waiting items' short names";
 * frame 5): from its kind and its own id, never a reworded title (AC9). A pull request "#<n>"; an owner question
 * "question <its file's name>"; a card "<item> <gate>-<n>" (a card that went missing too, from its status file's
 * words); a gate card "the <Phase> gate"; a hold card "a governance hold"; a merge card "a merge of <item>"; a deploy
 * "a deploy, run <n>". Returns its parts, each { text, id } (an id is drawn in Plex Mono, AC48), or null for a card
 * with no such name.
 */
export function shortName(card) {
  const f = card.flag || {};
  const id = (text) => ({ text, id: true });
  const w = (text) => ({ text, id: false });
  switch (card.kind) {
    case 'pr': return [id(`#${card.number}`)];
    case 'question': return [w('question '), id(card.name)];
    case 'card': return f.card ? [id(`${f.card.item} ${f.card.gate}-${f.card.n}`)] : null;
    // After G3's review (AC89 (c), built in G4): "the <Phase> gate for <item>", the item in Plex Mono, so two gate cards
    // at one gate read apart here as on the board and on Plan (AC91 (h)).
    case 'gate': return f.card ? [w(`the ${cap(GATE_PHASE[f.card.gate] || f.card.gate)} gate for `), id(f.card.item)] : null;
    case 'hold': return [w('a governance hold')];
    case 'merge': return f.merge ? [w('a merge of '), id(f.merge.item)] : null;
    case 'deploy': return f.deploy ? [w('a deploy, '), id(`run ${f.deploy.runNumber}`)] : null;
    case 'missing': {
      // Its item from its key (`status:<item>`), its gate and number as its status file gives them (model.js).
      const item = /^status:(.+)$/.exec(String(f.key || ''));
      const m = /: waiting on you: card (.+) \(card file not found\)$/.exec(String(f.title || card.title || ''));
      return item && m ? [id(`${item[1]} ${m[1]}`)] : null;
    }
    default: return null;
  }
}

/**
 * "P-004 and P-005", "P-004, P-005 and P-006": a list as this spec writes it, ", " with " and " before the last and no
 * comma before that "and" (AC89 (c), the Definer's settlings).
 */
const andWords = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/**
 * The waits row's short names for a list of waiting items (AC89 (c)): each its shortName, but a gate's cards are named
 * once (the owner's ruling, decisions/questions/P-001-glance-waits-gates.md, B; built in G5). The gate cards waiting at
 * one gate (one phase's gate, as "the <Phase> gate" names it) take one name, "the <Phase> gate for " and then each item,
 * in the place of the first of them in the row; the others give no name of their own. An item with one card at that
 * gate reads by its item alone ("the Launch gate for P-004 and P-005"); an item with two or more, its item, then ", "
 * and their cases as their short titles give them ("…for P-004, cases 1 and 2"), or, where a card has no case line,
 * its own "<gate>-<n>" ("…for P-004, launch-1 and launch-2"), each card its own part where only some have one ("…, case
 * 1 and launch-2"; "cases" only when every one has a case line). The Definer's settlings (AC89 (c), C): three or more
 * are joined by ", " with " and " before the last; a comma closes an item's cases before the next item ("…, cases 1
 * and 2, and P-005"); the items in the order their first cards stand in the row, one item's cases or numbers rising;
 * the items and each "<gate>-<n>" are ids (Plex Mono), every other part words; and a gate card whose gate or item is
 * not read (no short name) keeps its kind's word and joins no other card. Gate cards at different gates are named
 * apart; a lone gate card at its gate keeps "the <Phase> gate for <item>". The words are built from the cards' kind and
 * their own ids, never their titles' other words.
 * Returns one entry per card, in the cards' order: its name's parts (each { text, id }, as shortName), `false` for a
 * gate card named in an earlier card's place, or null where a card has no such name.
 */
export function shortNames(cards) {
  const gateOf = (c) => (c.kind === 'gate' && c.flag && c.flag.card && c.flag.card.item != null && c.flag.card.gate ? String(c.flag.card.gate) : null);
  const groups = new Map(); // gate → [index]
  cards.forEach((c, i) => {
    const g = gateOf(c);
    if (g == null || !shortName(c)) return;
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(i);
  });
  const out = cards.map((c) => shortName(c));
  for (const [gate, at] of groups) {
    if (at.length < 2) continue;
    const items = [];
    for (const i of at) {
      const item = String(cards[i].flag.card.item);
      let x = items.find((y) => y.item === item);
      if (!x) items.push((x = { item, cards: [] }));
      x.cards.push(cards[i]);
    }
    const parts = [{ text: `the ${cap(GATE_PHASE[gate] || gate)} gate for `, id: false }];
    const word = (text) => {
      const last = parts[parts.length - 1];
      if (last && !last.id) last.text += text;
      else parts.push({ text, id: false });
    };
    items.forEach((x, k) => {
      if (k) word(items[k - 1].cases ? `, ${k === items.length - 1 ? 'and ' : ''}` : k === items.length - 1 ? ' and ' : ', ');
      parts.push({ text: x.item, id: true });
      if (x.cards.length < 2) return;
      x.cases = true;
      const each = x.cards.map((c) => {
        const m = /, case (\d+) · [^·]*$/.exec(String(c.title || ''));
        const n = Number(c.flag.card.n);
        return m ? { n: Number(m[1]), tie: n, text: m[1], isCase: true } : { n, tie: n, text: `${gate}-${c.flag.card.n}`, isCase: false };
      }).sort((a, b) => a.n - b.n || a.tie - b.tie);
      word(', ');
      if (each.every((e) => e.isCase)) {
        word(`cases ${andWords(each.map((e) => e.text))}`);
        return;
      }
      each.forEach((e, j) => {
        if (j) word(j === each.length - 1 ? ' and ' : ', ');
        if (e.isCase) word(`case ${e.text}`);
        else parts.push({ text: e.text, id: true });
      });
    });
    out[at[0]] = parts;
    for (const i of at.slice(1)) out[i] = false;
  }
  return out;
}

/** A card's meta line in Plex Mono: `#148 · R3 · 35 m` (the board's age form), the wait from its raised time. */
export function metaText(card, nowMs) {
  return [...card.meta, card.raisedAt != null ? boardAge(nowMs - card.raisedAt) : null].filter(Boolean).join(' · ');
}

// ---------------------------------------------------------------------------
// Marks: kept on this device under MARKS_KEY, each by its AC73 key, the step it was made on and the
// pull request's head then, with its time.

/** A fresh, empty set of marks. */
export const noMarks = () => ({ v: 1, marks: {} });

/** Marks as read back from storage: anything malformed dropped. */
export function readMarks(raw) {
  const out = noMarks();
  if (!raw || typeof raw !== 'object' || !raw.marks || typeof raw.marks !== 'object') return out;
  for (const [id, m] of Object.entries(raw.marks)) {
    if (!m || typeof m !== 'object' || typeof m.step !== 'string' || !Number.isFinite(m.at) || typeof m.project !== 'string') continue;
    out.marks[id] = { project: m.project, step: m.step, head: typeof m.head === 'string' ? m.head : null, at: m.at,
      title: typeof m.title === 'string' ? m.title : '', kicked: m.kicked && Number.isFinite(m.kicked.at) ? { at: m.kicked.at, reason: String(m.kicked.reason || '') } : null,
      prevKick: m.prevKick && Number.isFinite(m.prevKick.at) ? { at: m.prevKick.at, reason: String(m.prevKick.reason || ''), markAt: m.prevKick.markAt } : null,
      confirmedAt: Number.isFinite(m.confirmedAt) ? m.confirmedAt : null, number: Number.isInteger(m.number) ? m.number : null,
      kind: typeof m.kind === 'string' ? m.kind : null, name: typeof m.name === 'string' ? m.name : null,
      ...(m.kickRead === true ? { kickRead: true } : {}) };
  }
  return out;
}

/**
 * Mark a card done (by dragging it into Done, or "Done ✓"): from "Waiting on you", or again from "Kicked back".
 * `kickRead`: AC89 (l)'s read after a portfolio mark was asked for it (its day's slot taken), kept with the mark so a
 * reload asks it again without another slot (kickReadsDue).
 */
export function markDone(marks, card, nowMs, { kickRead = false } = {}) {
  const prev = marks.marks[card.id];
  const m = { project: card.project, step: card.step && card.step.id ? card.step.id : 'answer', head: card.headSha || null, at: nowMs, title: card.title,
    kicked: null, prevKick: prev && prev.kicked ? { ...prev.kicked, markAt: prev.at, step: prev.step } : null, confirmedAt: null,
    number: card.number != null ? card.number : null, kind: card.kind, name: card.name || null, ...(kickRead ? { kickRead: true } : {}) };
  return { ...marks, marks: { ...marks.marks, [card.id]: m } };
}

/**
 * AC89 (l) (J23, changed; A3): the reads due KICK_BACK_MINUTES after a portfolio Done mark, at most 10 a day on this
 * device, the day running from midnight in `ownerTimeZone`, counted in the device's storage under its own key. Where
 * that storage can't be read or written, no such read is made. Returns whether this mark may have its read (and, if
 * so, has counted it); from the 11th mark of a day, a mark is judged at the 5-minute reads as before.
 */
export const KICK_READS_KEY = 'desk-pf-kick-reads-v1';

/**
 * AC89 (l) (stage 7's review, round 1, B1): at a new opening, the due times of the reads already asked for marks kept on
 * this device (`kickRead`) and still within their KICK_BACK_MINUTES, neither kicked back nor confirmed yet: each is asked
 * again, with no slot more, so a reload between a mark and its read never leaves the mark to the 5-minute reads.
 */
export function kickReadsDue(marks, nowMs) {
  const due = [];
  for (const m of Object.values((marks && marks.marks) || {})) {
    if (m.kickRead !== true || m.kicked || m.confirmedAt != null || !Number.isFinite(m.at)) continue;
    const at = m.at + KICK_BACK_MINUTES * 60e3;
    if (at > nowMs) due.push(at);
  }
  return due.sort((a, b) => a - b);
}
export const KICK_READS_A_DAY = 10;
export function kickReadSlot(store, nowMs, tz) {
  if (!store || !store.usable) return false;
  const day = dayKey(new Date(nowMs), tz);
  let v = null;
  try {
    v = store.getJSON(KICK_READS_KEY, null);
  } catch {
    return false;
  }
  if (!store.usable) return false;
  const n = v && v.day === day && Number.isInteger(v.n) && v.n >= 0 ? v.n : 0;
  if (n >= KICK_READS_A_DAY) return false;
  return store.setJSON(KICK_READS_KEY, { day, n: n + 1 }) === true;
}

/** "Undo": the card returns to the lane it came from ("Kicked back" for a re-mark made there). */
export function undoMark(marks, id) {
  const m = marks.marks[id];
  if (!m) return marks;
  const next = { ...marks.marks };
  if (m.prevKick) next[id] = { ...m, at: m.prevKick.markAt != null ? m.prevKick.markAt : m.at, kicked: { at: m.prevKick.at, reason: m.prevKick.reason }, prevKick: null };
  else delete next[id];
  return { ...marks, marks: next };
}

const REASONS = {
  merge: "GitHub doesn't show it merged yet",
  answerQuestion: 'GitHub shows no answer file, or pull request for one, yet',
  answerCard: 'GitHub shows no answer file yet',
  approve: 'The deploy run is still waiting',
  hold: 'The governance run is still not green',
  merge_card: 'The merge card is still open',
  missing: "The card file still isn't there",
  openPr: 'The pull request is still open as it was',
  // AC87 (stage 6b): a portfolio card is confirmed when its file has left the portfolio's queue (C: the reason's words).
  portfolio: "The card file is still in the portfolio's queue",
};
export const verdictReason = (n) => `GitHub doesn't show reviews/${n}/owner.md on the branch yet`;
export { REASONS };

/**
 * Whether a mark's own step is confirmed from the reads the page already makes (AC80's table), and
 * whether those reads are current. ctx: { project, tree, pulls (open list), files (J20), model,
 * current: Map(id → card) (the cards that need the owner now), agentIds: Set }. Returns
 * { confirmed, current, reason }.
 */
export function confirmMark(id, m, ctx) {
  const parts = id.split('|');
  const kind = parts[1];
  const ref = parts.slice(2).join('|');
  const open = (n) => (ctx.pulls || []).find((p) => p.number === n) || null;
  const card = ctx.current.get(id) || null;
  // Whatever the step, a card is also confirmed once its item no longer needs the owner (merged,
  // closed, answered, approved or gone); going to the agents is not such an end (below).
  const gone = !card && !(ctx.agentIds && ctx.agentIds.has(id)) && !(ctx.heldIds && ctx.heldIds.has(id));
  if (kind === 'pr') {
    const n = Number(ref);
    const pr = open(n);
    if (!pr) return { confirmed: true, current: true, reason: null };
    if (m.step === 'merge') return { confirmed: false, current: true, reason: REASONS.merge };
    if (m.step === 'verdict') {
      const list = listAt(pr, ctx.project, ctx.files);
      if (list.state !== 'read') return { confirmed: false, current: false, reason: WORDS.cantCheck };
      const e = list.f.verdicts ? list.f.verdicts.get(verdictPath(n, OWNER)) : null;
      if (e && e.present) return { confirmed: true, current: true, reason: null };
      return { confirmed: false, current: true, reason: verdictReason(n) };
    }
    return { confirmed: gone, current: true, reason: REASONS.openPr };
  }
  if (gone) return { confirmed: true, current: true, reason: null };
  // AC87: confirmed once the card file has left the portfolio's queue (the portfolio's tree, at each read).
  if (kind === 'portfolio') return ctx.tree.has(ref) ? { confirmed: false, current: true, reason: REASONS.portfolio } : { confirmed: true, current: true, reason: null };
  if (kind === 'question') {
    const name = (/^questions\/([^/]+)\.md$/.exec(ref) || [])[1];
    const v3 = ctx.project.model === 'v3';
    const answered = v3 ? ctx.tree.has(`decisions/questions/${name}.md`) : !ctx.tree.has(ref);
    if (answered) return { confirmed: true, current: true, reason: null };
    if ((ctx.recordingNames || new Set()).has(name)) return { confirmed: true, current: true, reason: null };
    // J20's answers count as current only at each open pull request's current head.
    const unread = (ctx.pulls || []).some((p) => canRecord(p, ctx.project) && listAt(p, ctx.project, ctx.files).state !== 'read' && !(ctx.files && ctx.files.get(p.number) && ctx.files.get(p.number).capped));
    if (unread) return { confirmed: false, current: false, reason: WORDS.cantCheck };
    return { confirmed: false, current: true, reason: REASONS.answerQuestion };
  }
  if (kind === 'card' || kind === 'gate') {
    const p = (/^queue\/(.+)-(.+)-([0-9]+)\.md$/.exec(ref));
    const ans = card && card.flag && card.flag.card ? card.flag.card.answerPath : null;
    if (ans && ctx.tree.has(ans)) return { confirmed: true, current: true, reason: null };
    return { confirmed: false, current: true, reason: p ? REASONS.answerCard : REASONS.answerCard };
  }
  if (kind === 'deploy') return { confirmed: false, current: true, reason: REASONS.approve };
  if (kind === 'hold') return { confirmed: false, current: true, reason: REASONS.hold };
  if (kind === 'merge') return { confirmed: false, current: true, reason: REASONS.merge_card };
  return { confirmed: false, current: true, reason: REASONS.missing };
}

/**
 * Each poll in which a project was read successfully (Terms): first confirm every mark it can, then
 * judge the rest: a mark at least KICK_BACK_MINUTES old whose step is not confirmed moves its card to
 * "Kicked back" with its reason. Also: a marked card gone to the agents leaves Done, its mark dropped;
 * a card whose item needs the owner again under the same key and step leaves Done (the item wins); a
 * mark on an "Open ↗" pull request card whose pull request has a new head leaves Done; and a
 * kicked-back card whose item no longer needs the owner is dropped once confirmed (it shows in Done).
 * Returns the new marks.
 */
export function judgeMarks(marks, project, ctx, nowMs) {
  const next = { ...marks.marks };
  for (const [id, m] of Object.entries(marks.marks)) {
    if (m.project !== project.name) continue;
    const card = ctx.current.get(id) || null;
    if (m.confirmedAt != null) {
      // The item wins: needs the owner again under the same key and step.
      if (card && card.step && card.step.id === m.step) delete next[id];
      else if (nowMs - m.confirmedAt > DONE_KEEP_HOURS * 3600e3 && nowMs - m.at > DONE_KEEP_HOURS * 3600e3) delete next[id];
      continue;
    }
    if (ctx.agentIds && ctx.agentIds.has(id)) {
      delete next[id]; // with the agents: neither confirmed nor kicked back, no ✓ (AC80)
      continue;
    }
    if (m.step === 'open' && /\|pr\|/.test(id) && card && card.headSha && m.head && card.headSha !== m.head) {
      delete next[id]; // the owner looked, the agents pushed, and it still waits
      continue;
    }
    const c = confirmMark(id, m, ctx);
    if (c.confirmed) {
      next[id] = { ...m, kicked: null, prevKick: null, confirmedAt: nowMs };
      continue;
    }
    if (!m.kicked && nowMs - m.at >= KICK_BACK_MINUTES * 60e3) next[id] = { ...m, kicked: { at: nowMs, reason: c.reason }, prevKick: null };
    else if (m.kicked) next[id] = { ...m, kicked: { ...m.kicked, reason: c.reason } };
  }
  return { ...marks, marks: next };
}

// ---------------------------------------------------------------------------
// The lanes

/**
 * The records' Done rows (AC80, "Done keeps the last 24 hours"): AC52's "Done today" items over the
 * last 24 hours (a ruling by the oldest commit of its answer, a card by its decision entry's time)
 * and the pull requests J12's kept list shows merged into the default branch in the last 24 hours,
 * other than an `item/` branch's or the asks-merge job's. Each { id, step, title, at, code, link, kind }.
 */
export function recordDone(project, model, snap, j, nowMs) {
  const out = [];
  const since = nowMs - DONE_KEEP_HOURS * 3600e3;
  let actions = [];
  try {
    actions = project.model === 'v3' ? ownerActions(project, model, snap, j).actions : [];
  } catch {
    actions = [];
  }
  for (const a of actions) {
    if (!(a.at >= since && a.at <= nowMs)) continue;
    if (a.kind === 'ruling') {
      // AC52's row words: a ruling by proxy keeps its " (proxy)" mark.
      out.push({ id: waitKey(project.name, 'question', `questions/${a.code}.md`), step: 'answer', title: `${a.words}${a.proxy === true ? ' (proxy)' : ''}`, at: a.at, code: a.code, link: a.link, kind: 'ruling', clip: a.clip, path: a.path });
    } else {
      const m = /^decisions\/([A-Z]+-[0-9]+)\/(.+)-([0-9]+)\.md$/.exec(a.path || '');
      const cardPath = m ? `queue/${m[1]}-${m[2]}-${m[3]}.md` : a.path;
      const kind = m && GATE_WORDS.includes(m[2]) ? 'gate' : 'card';
      out.push({ id: waitKey(project.name, kind, cardPath), step: 'answer', title: a.words, at: a.at, code: a.code, link: a.link, kind: 'card', path: a.path });
    }
  }
  const kept = snap && snap.pulls && Array.isArray(snap.pulls.list) ? snap.pulls.list : [];
  for (const p of kept) {
    const at = t(p.mergedAt);
    if (at == null || !(at >= since && at <= nowMs)) continue;
    if (typeof p.head === 'string' && /^item\//.test(p.head)) continue;
    if (p.job === true) continue;
    out.push({ id: waitKey(project.name, 'pr', p.number), step: 'merge', title: p.title, at, code: `#${p.number}`, link: `https://github.com/${project.repo}/pull/${p.number}`, kind: 'pr' });
  }
  return out;
}

/** AC52's and AC80's order: the earliest raised first, one with no raised time last, then by id in code-unit order. */
function raisedOrder(a, b) {
  if (a.raisedAt == null && b.raisedAt == null) return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  if (a.raisedAt == null) return 1;
  if (b.raisedAt == null) return -1;
  return a.raisedAt - b.raisedAt || (a.id < b.id ? -1 : 1);
}

// ---------------------------------------------------------------------------
// Each card's place (AC95, stage QW2 of "After the questions request"; the owner's "Blockers first" and answer 1, "One
// order per project (Recommended)"): every card waiting on the owner shows "<k> of <N> waiting", its place in its
// project's published order. QW2 builds the places by age; the blocker parts (a question other cards wait on first) are
// QW3's, with AC96, so until then no card is a blocker and every card takes its place by age.

/** AC95's words for a place. */
export const PLACE_WORDS = Object.freeze({
  // On a line of its own at the card's top, above its kind line (C, (n)).
  line: (k, n) => `${k} of ${n} waiting`,
  // Its accessible text, read first: the line's words with "Place " before them and " on you in <project>" after.
  before: 'Place ',
  after: (project) => ` on you in ${project}`,
  // A held question (AC77; one of the model's `askingRows`, never a card) has no place: its place line says so.
  held: 'Being asked in your session',
  // Its sheet's small line adds the same words after " · " ("Settled from QW2's build", 5).
  heldSheet: 'being asked in your session',
});

/**
 * AC95, "The order of a set of cards", part 2 and 3 (QW2; part 1, the blockers first, is QW3's): the earliest raised first,
 * as AC52 and AC80 order them; every card the records give no raised time (a merge card, a hold card, a deploy waiting for
 * approval, a card that went missing, every portfolio card) after every card with one (C, (e)); ties, in either part, by
 * the card's AC73 key (`id`: `<project>|<kind>|<id>`; a portfolio card's, which has no AC73 key, its own id,
 * portfolio.js's `Portfolio|portfolio|<path>`), compared character by character in code-unit order, never a locale's, so
 * the order is total and two devices reading the same records and marks agree. A kicked-back card is placed by its own
 * raised time, not its kick's (C, (k)).
 */
export function placeOrder(a, b) {
  const ra = a.raisedAt == null || !Number.isFinite(a.raisedAt) ? null : a.raisedAt;
  const rb = b.raisedAt == null || !Number.isFinite(b.raisedAt) ? null : b.raisedAt;
  if (ra != null && rb != null && ra !== rb) return ra - rb;
  if (ra == null && rb != null) return 1;
  if (rb == null && ra != null) return -1;
  const x = String(a.id);
  const y = String(b.id);
  return x < y ? -1 : x > y ? 1 : 0;
}

/**
 * AC95, "One order per project": one project's places (or the portfolio's group's), over every card of it with a place
 * (every card Waiting's badge counts: "Waiting on you" and Kicked back, the section's questions among them; AC81). N is
 * their count. From QW3, given `ties` (blockTies'), the blockers first, by blockerOrder (a blocker: a question with a place
 * that at least one other card with a place waits on, AC96; a held question, which has no place, never is), then every
 * other card by placeOrder. Returns Map(card id → { k, n }), k from 1.
 */
export function placesOf(cards, ties = null) {
  const ids = new Set(cards.map((c) => c.id));
  const holds = new Map();
  if (ties) for (const [id, t] of ties) if (ids.has(id) && !t.held) holds.set(id, t.holds.filter((x) => ids.has(x) && x !== id));
  const blockers = cards.filter((c) => holds.has(c.id) && holds.get(c.id).length);
  const first = blockerOrder(blockers, holds);
  const lead = new Set(first.map((c) => c.id));
  const sorted = [...first, ...cards.filter((c) => !lead.has(c.id)).sort(placeOrder)];
  const n = sorted.length;
  return new Map(sorted.map((c, i) => [c.id, { k: i + 1, n }]));
}

// ---------------------------------------------------------------------------
// The blockers (AC95's blocker parts and AC96, stage QW3 of "After the questions request"; the owner's "Blockers first" and
// answer 2, "The question names them (Recommended)"; readings (l), (m) and (n)): a question other cards wait on comes first in
// its project's order and says which cards wait on it; each card it holds up says "Waits on question <k>".

/** AC95's and AC96's words for the blockers (C, (n); the approved picture's "Answer first" and "Waits on question 1"). */
export const BLOCK_WORDS = Object.freeze({
  // Under a blocker's title (AC95, "What a blocker says"): the held-up cards' places, rising.
  answerFirst: (ks) => (ks.length === 1 ? `Answer first · card ${ks[0]} waits on it` : `Answer first · cards ${andWords(ks.map(String))} wait on it`),
  // Under a held-up card's meta line: the blockers' places, rising ("Waits on questions <k> and <j>" for two).
  waitsOn: (ks) => (ks.length === 1 ? `Waits on question ${ks[0]}` : `Waits on questions ${andWords(ks.map(String))}`),
  // A card a held question holds up (AC95's "A held question": it has no place to name).
  waitsHeld: 'Waits on a question being asked in your session',
  // The blocker's sheet (AC95; AC96's "Shown").
  list: 'Cards waiting on it',
  // The entries that do not count, each in its words (AC96's "What counts"; C, (m)).
  held: (e) => `${e}: being asked in your session`,
  gone: (e) => `${e}: not waiting on you now`,
  bad: (e) => `can't read: ${e}`,
});

/** The kinds a `queue/<file>.md` entry may name (AC96: "a card file's card"): a decision card, a gate's, a hold card, a merge card. */
const QUEUE_KINDS = ['card', 'gate', 'hold', 'merge'];

/**
 * AC96 ("What counts"): which cards each question of one project holds up, from its `Blocks:` line alone (records.js's
 * blocksLine, J2), read from the question's text as last read. `project`: the project's name; `cards`: its cards with a
 * place (every card the badge counts, AC95); `held`: its held questions (heldCard's; AC77's `askingRows` held as being asked
 * in a session). An entry tying the question to a card with a place in the same project (a pull request's card at any step,
 * a card file's card, a question's card) counts; anything else is kept in its words for the sheet: a held question's
 * "<entry>: being asked in your session", "<entry>: not waiting on you now" for an item merged, answered, with the agents,
 * being recorded, marked done on this device or not found, "can't read: <entry>" for an entry in no form; an entry naming
 * the question itself is dropped. Entries repeated count once. Returns Map(question id → { holds: [card ids, in the line's
 * order], words: [{ entry, words }], held }), for each question (counted or held) whose file has the line.
 */
export function blockTies({ project, cards, held = [] }) {
  const ids = new Set(cards.map((c) => c.id));
  const heldPaths = new Set(held.map((q) => (q.flag && q.flag.question ? q.flag.question.path : null)).filter(Boolean));
  const out = new Map();
  for (const q of [...cards.filter((c) => c.kind === 'question'), ...held]) {
    const row = q.flag && q.flag.question ? q.flag.question : null;
    const b = row && row.parsed ? blocksLine(row.parsed.text) : null;
    if (!b) continue;
    const holds = [];
    const words = [];
    const said = new Set();
    const say = (entry, w) => {
      if (said.has(entry)) return;
      said.add(entry);
      words.push({ entry, words: w });
    };
    for (const e of b.entries) {
      if (e.kind === 'bad') { say(e.entry, BLOCK_WORDS.bad(e.entry)); continue; }
      if (e.kind === 'question' && e.path === row.path) continue; // the question itself: dropped
      if (e.kind === 'question' && heldPaths.has(e.path)) { say(e.entry, BLOCK_WORDS.held(e.entry)); continue; }
      const cand = e.kind === 'pr' ? [waitKey(project, 'pr', e.number)] : e.kind === 'question' ? [waitKey(project, 'question', e.path)]
        : QUEUE_KINDS.map((k) => waitKey(project, k, e.path));
      const id = cand.find((x) => ids.has(x));
      if (id == null) say(e.entry, BLOCK_WORDS.gone(e.entry));
      else if (id !== q.id && !holds.includes(id)) holds.push(id);
    }
    out.set(q.id, { holds, words, held: q.held === true });
  }
  return out;
}

/**
 * AC95, "The order of a set of cards", part 1 (QW3; C, (l)): the blockers' order. A blocker is *free* when every blocker it
 * waits on (every blocker whose line names it, `holds`: Map(id → the ids it holds up)) has been placed; while any is left,
 * the earliest raised free one goes next; if none is free, the earliest raised of those left that waits on itself,
 * directly or through others left (a loop), goes next. "Earliest raised" is placeOrder's: no raised time after every one
 * with one, then the tie rule. Returns the blockers in order.
 */
export function blockerOrder(blockers, holds) {
  const left = [...blockers].sort(placeOrder);
  const at = new Set(left.map((b) => b.id));
  // waits.get(x): the blockers x waits on (those whose line holds x up).
  const waits = new Map(left.map((b) => [b.id, new Set()]));
  for (const b of left) for (const x of (holds && holds.get(b.id)) || []) if (at.has(x) && waits.has(x)) waits.get(x).add(b.id);
  const placed = new Set();
  const inLoop = (id) => {
    const seen = new Set();
    const stack = [...waits.get(id)].filter((x) => !placed.has(x));
    while (stack.length) {
      const x = stack.pop();
      if (x === id) return true;
      if (seen.has(x)) continue;
      seen.add(x);
      for (const y of waits.get(x)) if (!placed.has(y)) stack.push(y);
    }
    return false;
  };
  const out = [];
  while (left.length) {
    let i = left.findIndex((b) => [...waits.get(b.id)].every((x) => placed.has(x)));
    if (i < 0) i = left.findIndex((b) => inLoop(b.id));
    if (i < 0) i = 0; // never: with none free, some blocker left is in a loop
    const [b] = left.splice(i, 1);
    placed.add(b.id);
    out.push(b);
  }
  return out;
}

/** AC95: a set of cards with places, in place order (a card with no place, none here, last). */
const byPlace = (a, b) => (a.place ? a.place.k : Infinity) - (b.place ? b.place.k : Infinity);

/**
 * AC95 ("When the order changes"; AC40: "nothing reorders under the owner's thumb"): which board view to draw on Waiting.
 * While a card is held for a drag or a sheet is open over Waiting (`hold`), nothing on Waiting moves: the view drawn last
 * before the hold (`drawn`), when it was drawn for the same screen (`only`); else, with nothing drawn before it (the
 * page opened straight at a sheet), the fresh one. With no hold, the fresh view (`fresh`), whose places are the new ones.
 */
export function heldView({ fresh, drawn = null, hold = false, only = null }) {
  if (!hold || !drawn) return fresh;
  return (drawn.only || null) === (only || null) ? drawn : fresh;
}

/**
 * AC95 ("When the order changes"; "Settled from QW2's build", 3): the board Waiting draws now and the one it holds next.
 * With no hold, the fresh view, held from now on. While a card is held or a sheet is open, the view held for this screen
 * (heldView); and where none is held, a page opened straight at a sheet, the fresh view, held from the first drawing in
 * which the sheet is open on an item the board has (`found`), so that board, the open sheet's place with it, stays until
 * the sheet closes. Before that drawing (the project's first read still on its way, the sheet not yet on its item) nothing
 * is held, so the board's first read is not frozen out. Returns { view, drawn }.
 */
export function heldBoard({ fresh, drawn = null, hold = false, only = null, found = true }) {
  const view = heldView({ fresh, drawn, hold, only });
  if (!hold) return { view, drawn: fresh };
  if (view !== fresh) return { view, drawn };
  return { view, drawn: found ? fresh : null };
}

/**
 * The whole board (AC80): input: { projects: [{ project, cards, agents, read: { ok, cantRead,
 * since, words, opening (from G8d: no read of it has succeeded in this opening), cantShow (from G8d's round 2: the desk can
 * read it but can't draw it) }, recording: [], asking: [], answerRecording: [], recordRows: [], seenRows: [] }] in J7's
 * order, marks, only (a project's name, or null), nowMs, tz }. Returns { lanes: [{ key, title,
 * count, groups: [{ project, rows, more }] }] (from QW1 "Waiting on you" and "Kicked back" hold no question; from QW2 each
 * card with its `place`, { k, n }, in place order), strip (AC91 (f): the kicked-back cards, from QW2 by project in J7's
 * order, the portfolio's last, then in place order, each with its `stripProject`), places (AC95, from QW2: Map(card id →
 * { k, n, project, label }), every counted card's place, for its sheet), blocking (AC95 and AC96, from QW3: Map(question id →
 * { cards: [{ id, k, n, kind, kindWord, title }], words: [{ entry, words }], held }), each question's `Blocks:` line as read, for
 * its sheet's "Cards waiting on it"), questions (AC94, from QW1: the "Questions for you"
 * section, { groups: [{ project, label, rows (its counted questions, each with its `lane`, 'wait' or 'kick'), held (its held
 * questions, heldCard's), count, cards (from QW3: its questions as drawn, its blockers, its held ones, then the rest) }], order
 * (every question as drawn), count, held }); from QW3 each card with a place, and each held question, carries `answerFirst`
 * (the places of the cards it holds up, rising, or null), `waitsOn` (the questions it waits on, [{ id, k }, then { id, held:
 * true }], or null) and `blocker`, counts: Map(project → { waiting,
 * kicked }, the section's questions among them), waits (AC94: "Waiting on you"'s and "Kicked back"'s groups as they were
 * before the questions left them, [{ key, groups }], for Home, a project's page and Plan, which QW1 does not change), badge,
 * quiet, only, of, nothingWaiting, cantRead, cantShow (the names of the projects the desk can read but can't draw, whose
 * reads do not fail), cantLines (the can't-read entries and, from G8d's round 2, the can't-show ones, `show` true, in the
 * board's order: Waiting's red quiet lines), done, pending }. A project that can't be read is never in `cantShow`, and one
 * in `cantShow` is in no "Nothing waiting" line.
 *
 * From stage G9c (AC91 (c), "Waiting's quiet lines while a read is on its way or signed out"; the owner's rulings of
 * 2026-10-25, P-001-glance-waiting-pending.md and -waiting-signed-out.md, each "Ruling: A", with P-001-glance-g9c-several.md,
 * -g9c-alone.md and -g9c-signed-out-all.md, each A, and -g9c-portfolio.md, B), with every project shown only (`only` null),
 * the input also takes `signedOut` (the desk's, J6) and `portfolio` (portfolio.js's `portfolioRead`, { state, problem }, or
 * null with no `portfolio` in J7), and each project's `read` its `onWay` (AC89 (a)'s state 1: no read of it succeeded in
 * this opening and its read not failing, the 3-minute cause and the sign-out's refusal counted as failing). It returns:
 *   - `signedOutLine`: { key, words: page.js's SIGNED_OUT_STATE.text, bad: true } while signed out, else null: the one red
 *     line at the top of the quiet lines;
 *   - `readLines`: the projects' read lines and the portfolio's slot, in order, each { key, words, bad }: the red can't-read
 *     and can't-show lines (cantLines, as built), then "Still reading <project>…" for each project on its way in J7's order
 *     (none for one the desk can't draw, whose can't-show line stands), then the portfolio's slot, "Still reading the
 *     portfolio…" while its read is `pending`, or its red line (its `problem`, J23's words) once it fails. Signed out, every
 *     red line among them goes (the one signed-out line stands in their place) and each "Still reading" line stays until its
 *     read is refused. With one project shown, both are empty: AC89 (a)'s table says both.
 */
export function boardView(input) {
  const { marks, nowMs, tz } = input;
  const only = input.only || null;
  const lanes = { wait: [], kick: [], done: [] };
  // AC94 (QW1): what "Waiting on you" and "Kicked back" held before the questions left them, each project's cards in their
  // order as before, for every count and list that is not changed (Home's briefing, a project's waits row, Plan's gate rows).
  const waits = { wait: [], kick: [] };
  const counts = new Map();
  const counted = new Map(); // project → Set(the model's keys of the cards counted: "Waiting on you" and "Kicked back")
  const quiet = { agents: [], recording: [], asking: [], answerRecording: [] };
  const nothingWaiting = [];
  const cantRead = [];
  const cantShow = [];
  const cantLines = [];
  const section = []; // AC94: the "Questions for you" section's groups, in J7's order
  const reading = [];
  const placeById = new Map(); // AC95: every card's place, by its id, { k, n, project, label }
  const blocking = new Map(); // AC95 and AC96 (QW3): each question's `Blocks:` line read, by its id, for its sheet
  let pendingAny = false;
  for (const p of input.projects) {
    const name = p.project.name;
    const mine = Object.entries(marks.marks).filter(([, m]) => m.project === name);
    const byId = new Map(mine);
    const waitRows = [];
    const kickRows = [];
    const doneRows = [];
    for (const c of p.cards) {
      const m = byId.get(c.id);
      if (m && m.confirmedAt == null && m.kicked) {
        kickRows.push({ ...c, kicked: m.kicked, markAt: m.at, kindWord: 'Kicked back', origKindWord: c.kindWord });
        continue;
      }
      if (m && m.confirmedAt == null) continue; // pending: in Done
      if (m && m.confirmedAt != null && c.step && c.step.id === m.step) continue; // judged at the next poll: the item wins then
      waitRows.push(c);
    }
    // Done: pending marks (a card headed "Confirming with GitHub"), confirmed marks, cards seen to
    // stop needing the owner while open, and the records' rows; one row per AC73 key and step.
    const seenKeys = new Set();
    for (const [id, m] of mine) {
      if (m.confirmedAt == null && m.kicked) continue;
      const k = `${id}#${m.step}`;
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      if (m.confirmedAt == null) {
        const card = p.cards.find((c) => c.id === id) || null;
        doneRows.push({ id, pending: true, title: m.title || (card ? card.title : ''), at: m.at, step: card ? card.step : null, card, mark: m });
        pendingAny = true;
      } else if (nowMs - m.at <= DONE_KEEP_HOURS * 3600e3) {
        // Its small line, as the records' rows have it: a pull request's number, a question's name.
        const pr = m.number != null && m.kind === 'pr';
        const code = pr ? `#${m.number}` : m.kind === 'question' && m.name ? m.name : null;
        const link = pr ? `https://github.com/${p.project.repo}/pull/${m.number}` : null;
        doneRows.push({ id, pending: false, title: m.title, at: m.confirmedAt, mark: m, code, link, kind: pr ? 'pr' : m.kind === 'question' ? 'ruling' : 'card' });
      }
    }
    for (const r of [...(p.seenRows || []), ...(p.recordRows || [])]) {
      const k = `${r.id}#${r.step}`;
      if (seenKeys.has(k) || !(nowMs - r.at <= DONE_KEEP_HOURS * 3600e3)) continue;
      seenKeys.add(k);
      doneRows.push({ ...r, pending: false });
    }
    // Waiting on you: AC52's order (the earliest raised first, one with no raised time last); Kicked
    // back and Done: the newest first, as Home, a project's page and Plan read them (`waits`); from QW2 the board draws its
    // lanes, section and strip in place order (below).
    waitRows.sort(raisedOrder);
    kickRows.sort((a, b) => b.kicked.at - a.kicked.at);
    doneRows.sort((a, b) => (b.pending === a.pending ? b.at - a.at : b.pending ? 1 : -1));
    // Counted as before (AC94: a question in the section "is counted exactly as before"), so the badge is the section's,
    // the strip's and the lane's sum.
    counts.set(name, { waiting: waitRows.length, kicked: kickRows.length, pending: doneRows.filter((r) => r.pending).length });
    counted.set(name, new Set([...waitRows, ...kickRows].map((c) => c.key)));
    // AC95 (stage QW2; the owner's answer 1, "One order per project"): each card the badge counts takes its place in its
    // project's order (the portfolio's group's for a portfolio card), N their count, whatever is shown (with one project
    // shown, each card keeps its place, C, (c)). Done's rows, the quiet lines' items and a held question have none.
    // From QW3 (AC95's blocker parts, AC96): the questions other cards wait on first, by their `Blocks:` lines (blockTies).
    const held0 = (p.asking || []).map((a) => heldCard(p.project, a, tz, nowMs));
    const ties = blockTies({ project: name, cards: [...waitRows, ...kickRows], held: held0 });
    const places = placesOf([...waitRows, ...kickRows], ties);
    // AC95 (QW3; C, (n)): what each card says of the blockers. A question holding up cards with places: "Answer first" and
    // their places, rising (`answerFirst`); a blocker among them (`blocker`, a question with a place, first in the order). A
    // card held up: the places of the questions it waits on, rising, then each held question it waits on (`waitsOn`, each
    // { id, k } or { id, held: true }).
    const answerFirst = new Map();
    const waitsOn = new Map();
    for (const [qid, t] of ties) {
      const ks = t.holds.filter((x) => places.has(x)).map((x) => places.get(x).k).sort((a, b) => a - b);
      if (ks.length) answerFirst.set(qid, ks);
      for (const x of t.holds) {
        if (!places.has(x)) continue;
        if (!waitsOn.has(x)) waitsOn.set(x, []);
        waitsOn.get(x).push(t.held ? { id: qid, held: true } : { id: qid, k: places.get(qid).k });
      }
    }
    for (const w of waitsOn.values()) w.sort((a, b) => (a.held === b.held ? (a.k || 0) - (b.k || 0) || (a.id < b.id ? -1 : 1) : a.held ? 1 : -1));
    const tieParts = (id) => ({ answerFirst: answerFirst.get(id) || null, waitsOn: waitsOn.get(id) || null });
    // Each place with its project's name as the board shows it (the portfolio's group's "Portfolio"), for its accessible text.
    const placed = (c) => ({ ...c, place: places.has(c.id) ? { ...places.get(c.id), label: p.project.label || name } : null, ...tieParts(c.id),
      blocker: places.has(c.id) && answerFirst.has(c.id) });
    // AC94 (stage QW1; C, (a) and (b)): every owner question that would be a card in "Waiting on you" or the Kicked back
    // strip is in the "Questions for you" section instead, a kicked-back one with its kick and reason. From QW2 (AC95) the
    // section and the lanes draw their cards in place order within each project's group. A question held as being asked in
    // a session (AC77) is no card, and shows there too (the owner's answer 3); from QW3 after its project's numbered questions
    // that hold others up and before its other numbered questions, outside its numbers (the owner's "After the blockers
    // (Recommended)", P-001-m3g-held-place, B), saying "Answer first" too when its line names cards with places.
    const isQ = (c) => c.kind === 'question';
    const sectionRows = [...waitRows.filter(isQ).map((c) => ({ ...placed(c), lane: 'wait' })), ...kickRows.filter(isQ).map((c) => ({ ...placed(c), lane: 'kick' }))].sort(byPlace);
    const heldRows = held0.map((c) => ({ ...c, place: null, ...tieParts(c.id), blocker: false }));
    const laneRows = waitRows.filter((c) => !isQ(c)).map(placed).sort(byPlace);
    const stripRows = kickRows.filter((c) => !isQ(c)).map(placed).sort(byPlace);
    for (const [id, pl] of places) placeById.set(id, { ...pl, project: name, label: p.project.label || name });
    // AC95 and AC96 (QW3): each question's sheet lists the cards its line names, "Cards waiting on it", each by its place, kind
    // and title, and the rest of its entries in words (C, (m)), counted or held.
    const cardById = new Map([...waitRows, ...kickRows].map((c) => [c.id, c]));
    for (const [qid, t] of ties) {
      const cards = t.holds.filter((x) => places.has(x)).map((x) => {
        const c = cardById.get(x);
        return { id: x, ...places.get(x), kind: c.kind, kindWord: c.origKindWord || c.kindWord, title: c.title };
      }).sort((a, b) => a.k - b.k);
      blocking.set(qid, { cards, words: t.words, held: t.held });
    }
    // AC87 (stage 6b): the portfolio's group, "Portfolio", after the projects', on the whole board only; it
    // is never a project, so it is in no project's quiet lines ("Nothing waiting", "Can't read <project>").
    const portfolio = p.project.portfolio === true;
    const label = p.project.label || name;
    if (portfolio ? !only : !only || only === name) {
      if (waitRows.length) waits.wait.push({ project: name, label, portfolio, rows: waitRows });
      if (kickRows.length) waits.kick.push({ project: name, label, portfolio, rows: kickRows });
      // `cards`: the group's questions in the order drawn: its blockers, then its held questions, then its other questions.
      if (sectionRows.length || heldRows.length) {
        section.push({ project: name, label, portfolio, rows: sectionRows, held: heldRows, count: sectionRows.length,
          cards: [...sectionRows.filter((c) => c.blocker), ...heldRows, ...sectionRows.filter((c) => !c.blocker)] });
      }
      if (laneRows.length) lanes.wait.push({ project: name, label, portfolio, rows: laneRows });
      if (stripRows.length) lanes.kick.push({ project: name, label, portfolio, rows: stripRows });
      if (doneRows.length) lanes.done.push({ project: name, label, portfolio, rows: doneRows.slice(0, DONE_GROUP_ROWS), more: doneRows.length - DONE_GROUP_ROWS, all: doneRows });
    }
    if (!portfolio && (!only || only === name)) {
      quiet.agents.push(...p.agents);
      quiet.recording.push(...(p.recording || []));
      // AC77, changed by AC94 and AC95 (QW1): a held question shows in the section and leaves the quiet line "Being asked
      // in your session", which then lists none.
      quiet.answerRecording.push(...(p.answerRecording || []));
      if (p.read && p.read.cantRead) {
        const c = { project: name, since: p.read.since, words: p.read.words, opening: Boolean(p.read.opening) };
        cantRead.push(c);
        cantLines.push({ ...c, show: false });
      } else if (p.read && p.read.cantShow) {
        // From G8d's round 2 (AC80; AC91 (c)): read but not drawn, so never "Nothing waiting: <project>", a false all-clear.
        cantShow.push(name);
        cantLines.push({ project: name, show: true });
      } else {
        // From G9c (AC91 (c)): a first read still on its way (AC89 (a)'s state 1), named in a grey line until it answers, with
        // every project shown only (P-001-glance-g9c-alone.md, A).
        if (p.read && p.read.onWay && !only) reading.push(name);
        // AC94: "Nothing waiting: <project>" only with nothing in the section (a held question among it), the strip or the lanes.
        if (p.read && p.read.ok && !waitRows.length && !kickRows.length && !doneRows.length && !heldRows.length) nothingWaiting.push(name);
      }
    }
  }
  const lane = (k) => lanes[k].reduce((n, g) => n + (k === 'done' ? g.all.length : g.rows.length), 0);
  let badge = 0;
  for (const c of counts.values()) badge += c.waiting + c.kicked;
  // AC91 (f), changed by AC95 (stage QW2; C, (p); round 3, the Critic's finding 1): the strip's cards in one row, each
  // naming its project (the strip has no project groups), by project in J7's order, the portfolio's last, and within each
  // project in place order (stripRows'), no longer the newest first; with one project shown, only that project's.
  const strip = [...lanes.kick.filter((g) => !g.portfolio), ...lanes.kick.filter((g) => g.portfolio)]
    .flatMap((g) => g.rows.map((c) => ({ ...c, stripProject: g.label })));
  // AC94: the section's order, the order it draws its questions in (from QW3 each group's blockers, then its held questions,
  // then its other counted questions; "After the blockers"), and its head's counts: q the counted questions, h the held ones.
  const order = section.flatMap((g) => g.cards);
  const questions = { groups: section, order, count: section.reduce((n, g) => n + g.rows.length, 0), held: section.reduce((n, g) => n + g.held.length, 0) };
  const { signedOutLine, readLines } = only ? { signedOutLine: null, readLines: [] }
    : quietReadLines({ cantLines, reading, portfolio: input.portfolio || null, signedOut: Boolean(input.signedOut), tz });
  return {
    lanes: LANES.map((l) => ({ ...l, count: lane(l.key), groups: lanes[l.key] })),
    strip, questions, places: placeById, blocking, waits: [{ key: 'wait', groups: waits.wait }, { key: 'kick', groups: waits.kick }],
    counts, counted, badge, quiet, only, of: input.projects.filter((p) => p.project.portfolio !== true).length, nothingWaiting, cantRead, cantShow, cantLines, pendingAny,
    reading, signedOutLine, readLines,
  };
}

/**
 * Waiting's read lines with every project shown (boardView's `signedOutLine` and `readLines`, above; AC91 (c), from stage
 * G9c). Pure. `cantLines`: boardView's; `reading`: the projects on their way, in J7's order; `portfolio`: { state, problem }
 * or null; `signedOut`: the desk's.
 */
export function quietReadLines({ cantLines = [], reading = [], portfolio = null, signedOut = false, tz }) {
  const readLines = [];
  if (!signedOut) for (const c of cantLines) readLines.push({ key: `ql:${c.show ? 'show' : 'cant'}:${c.project}`, words: quietTroubleWords(c, tz), bad: true });
  for (const name of reading) readLines.push({ key: `ql:reading:${name}`, words: READING_WORDS.project(name), bad: false });
  if (portfolio && portfolio.state === 'pending') readLines.push({ key: 'ql:reading:portfolio', words: READING_WORDS.portfolio, bad: false });
  else if (portfolio && portfolio.problem && !signedOut) readLines.push({ key: 'ql:cant:portfolio', words: portfolio.problem, bad: true });
  return { signedOutLine: signedOut ? { key: 'ql:signed-out', words: SIGNED_OUT_STATE.text, bad: true } : null, readLines };
}

export { STEP2_NOTE };
