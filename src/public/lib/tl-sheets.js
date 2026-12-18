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
//    "Can't be undone"; for the three kinds S-019 adds, one line in the desk's own words and Open on GitHub its one action;
//  - the handover card (SessionItem's handover): its outlook and marks, its title, Got done, You ruled, Still open,
//    Next starts with and It took, Read the handover and Open in Claude;
//  - the record reader: the kind in small caps, the plain title, the file; the opening paragraph first, then sections;
//    Open on GitHub at the foot, at the version read. It shows a file the desk has already read; any other is a short
//    reader with its kind, name and file, saying so (no new kind of read);
//  - the Words sheet (Glossary): who does the work, the words, the codes, as v56 draws it (B3, B4).

import { addressOf, place, repoName } from './tl-address.js';
import { clockWords, TZ } from './tl-home.js';

export const NR = 'not recorded';
const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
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

export const SHEET_WORDS = {
  close: 'Close',
  records: 'Records',
  links: 'Its links',
  openGitHub: 'Open on GitHub',
  openClaude: 'Open in Claude',
  readHandover: 'Read the handover',
  cantUndo: 'Can’t be undone',
  recommended: 'Recommended',
  checks: 'Automatic checks',
  notRead: 'The desk has not read this file, so it is not shown here. It is one tap away on GitHub.',
  noOpening: 'This record opens with no plain paragraph; its first lines are shown first.',
  noLongerKept: 'no longer kept',
  wordsKind: 'Words and who does the work',
  wordsTitle: 'What the words mean',
};

// ---------- the key: the desk's one word for each kind, and the line on what each kind is ----------
// The kinds the list draws (J1's `kind`), each with the key's word (PlainTitle; the card map's glossary words: a spec
// review, never a plan review).
export const KIND_WORDS = { commit: 'Commit', merge: 'Merge', 'pull request': 'Pull request', check: 'Check run', deploy: 'Deploy',
  'session start': 'Session starts', handover: 'Handover', question: 'Question', answer: 'Answer', gate: 'Gate',
  stop: 'Stop card', decision: 'Decision', review: 'Spec review', research: 'Research', ruling: 'Your ruling', other: 'Record' };
// The three kinds S-019 adds, in the desk's own words (src/lib/waiting.js:9-11; AC57, "The three kinds S-019 adds").
export const KIND_LINES = { hold: 'A held loop', merge: 'A merge to do by hand', 'missing card': 'A card that went missing' };
const THREE = Object.keys(KIND_LINES);

/** The key's word for an event's kind (its own `kind_name` first). */
export function kindWord(e) {
  if (e && str(e.kind_name) && e.kind_name !== NR) return e.kind_name;
  const k = e && e.kind;
  return KIND_WORDS[k] || (k ? k[0].toUpperCase() + k.slice(1) : 'Record');
}
const titleOf = (e) => (e.plain_title && e.plain_title !== NR ? e.plain_title : e.title);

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
  // a file: path, then optional `:lines`, `#anchor`, `@<the version read>`
  const at = s.lastIndexOf('@');
  const version = at > 0 && /^[0-9a-f]{7,40}$/.test(s.slice(at + 1)) ? s.slice(at + 1) : null;
  const path = (version ? s.slice(0, at) : s).replace(/#.*$/, '').replace(/:\d+(-\d+)?$/, '');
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
  if (/^reviews\/.*\/plan\.md$/.test(p)) return 'Spec review record';
  if (/^reviews\//.test(p)) return 'Review record';
  if (/^queue\//.test(p)) return 'Card';
  if (/^decisions\/questions\//.test(p)) return 'Your ruling';
  if (/^decisions\/.*-notes\.md$/.test(p)) return 'The Chief of Staff’s notes';
  if (/^decisions\//.test(p)) return 'Your answer';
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
  add(e.source, str(titleOf(e)) && titleOf(e) !== NR ? titleOf(e) : null);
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
 * where a pull request stands behind it. No tag otherwise (the owner's own commit). { tag, session, href }.
 */
export function sessionLinkOf(e) {
  if (isRun(e)) return { tag: 'Run', session: NR, href: str(e.source) && /^https:/.test(e.source) ? e.source : null };
  const id = e.session && e.session !== NR && str(e.session.id) ? e.session.id : null;
  if (id) return { tag: 'Claude', session: id, href: claudeUrl(id) };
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
/** What a session took, as its records hold it: its context share; tokens only where recorded (J16). */
export function tookOf(s) {
  if (!s) return NR;
  const parts = [];
  const c = pct(s.context_share);
  if (c) parts.push(`context ${c}`);
  if (typeof s.tokens === 'number') parts.push(`${s.tokens.toLocaleString('en-US')} tokens`);
  const helpers = list(s.helpers).filter((h) => h && h.reported && typeof h.reported.tokens === 'number');
  if (helpers.length) parts.push(`${helpers.length} helper${helpers.length === 1 ? '' : 's'}, ${helpers.reduce((a, h) => a + h.reported.tokens, 0).toLocaleString('en-US')} tokens`);
  return c ? parts.join(' · ') : NR;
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
/**
 * A record file read into the reader's parts: { title, opening, openingIsSummary, sections: [{ heading, lines }] }.
 * Its first `# ` heading is its title; its "What this means for you" or first paragraph its opening; each `## ` a section.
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
  // the opening paragraph: "What this means for you" (AGENTS.md §4) or "In plain words", else the lines before the first section
  const i = sections.findIndex((x) => x.heading && /^(What this means for you|In plain words|The ask)\b/i.test(x.heading));
  let opening = null;
  let openingIsSummary = false;
  if (i >= 0 && sections[i].lines.length) { opening = sections[i].lines.join(' '); sections.splice(i, 1); }
  else if (sections.length && sections[0].heading == null && sections[0].lines.length) { opening = sections[0].lines.join(' '); sections.shift(); }
  else {
    const first = sections.find((x) => x.lines.length);
    if (first) { opening = first.lines[0]; openingIsSummary = true; }
  }
  return { title, opening, openingIsSummary, sections };
}

/**
 * RecordReader on a file: `text` the file as the desk read it (null: not read, a short reader), `version` the version
 * read, `back` { href, label } where it came from. Returns the reader's node.
 */
export function readerNode({ project, path, text, version = null, back }) {
  const ghUrl = `https://github.com/${project}/blob/${version || 'main'}/${String(path).split('/').map(enc).join('/')}`;
  const kind = fileWords(path);
  // ‹ back names where it came from; Escape does the same (the page's Escape closes `.tl-sheet .tl-sheet-close`)
  const head = [n('a', { class: 'tl-sheet-close tl-rd-back', href: back.href, 'data-k': 'tl-reader-back' }, icon('back'), back.label)];
  if (typeof text !== 'string') {
    return n('article', { class: 'tl-sheet tl-reader', role: 'dialog', 'aria-label': kind, 'data-k': 'tl-reader', 'data-path': path }, head,
      n('p', { class: 'kd' }, icon('doc', 'dm'), kind),
      n('h2', {}, repoName(path)), n('p', { class: 'fl' }, code(path)),
      n('p', { class: 'op' }, SHEET_WORDS.notRead),
      n('p', { class: 'ft' }, n('a', { class: 'tl-ink', href: ghUrl, target: '_blank', rel: 'noopener' }, icon('ext'), SHEET_WORDS.openGitHub)));
  }
  const r = readRecord(text);
  return n('article', { class: 'tl-sheet tl-reader', role: 'dialog', 'aria-label': r.title || kind, 'data-k': 'tl-reader', 'data-path': path }, head,
    n('p', { class: 'kd' }, icon('doc', 'dm'), kind),
    n('h2', {}, r.title || repoName(path)),
    n('p', { class: 'fl' }, code(path), version ? [' · ', code(version.slice(0, 7))] : null),
    r.opening ? n('p', { class: 'op' }, r.opening) : null,
    r.openingIsSummary ? n('p', { class: 'nt' }, SHEET_WORDS.noOpening) : null,
    r.sections.map((s) => n('section', { class: 'sc' }, s.heading ? n('h3', {}, s.heading) : null, s.lines.map((l) => n('p', {}, l)))),
    n('p', { class: 'ft' }, n('a', { class: 'tl-ink', href: ghUrl, target: '_blank', rel: 'noopener', 'data-k': 'tl-reader-github' }, icon('ext'), SHEET_WORDS.openGitHub)));
}

// ---------- the sheet's frame (BottomSheet) ----------
function sheetFrame(label, closeHref, body, k) {
  return n('section', { class: 'tl-sheet tl-ks', role: 'dialog', 'aria-modal': 'true', 'aria-label': label, 'data-k': k },
    n('i', { class: 'grab', 'aria-hidden': 'true' }),
    n('a', { class: 'tl-sheet-close', href: closeHref, 'aria-label': SHEET_WORDS.close, 'data-k': 'tl-sheet-close' }, icon('close')),
    body);
}

/** Records (RecordReader's rows): one row per record, plain title first and file in grey, a chevron. */
function recordRows(rows, label = SHEET_WORDS.records) {
  if (!rows.length) return null;
  return [n('h3', {}, label), n('ul', { class: 'tl-recs', 'data-k': 'tl-records' }, rows.map((r) => n('li', {},
    n('a', { href: r.opens, ...(/^https?:/.test(r.opens) ? { target: '_blank', rel: 'noopener' } : {}), 'data-record': r.file },
      n('span', { class: 't' }, r.title), n('span', { class: 'f' }, code(r.file), r.note ? ` · ${r.note}` : null), icon('chev', 'cv')))))];
}

// ---------- an event's sheet (KindSheet; AC13) ----------
/**
 * An event's sheet: `ctx` is { now, tz, closeHref, sessions (J16), runName(id) -> the workflow's name, pullHead(n) ->
 * GitHub's head branch }. Returns { node, records, tag, session, places }.
 */
export function eventSheet(e, ctx) {
  const tz = ctx.tz || TZ;
  const records = recordsOf(e);
  const links = linksOf(e, records);
  const link = sessionLinkOf(e);
  const s = link.tag === 'Claude' ? list(ctx.sessions).find((x) => x && x.session === link.session) : null;
  const places = { title: titleOf(e), outcome: e.outcome == null ? NR : e.outcome, session: link.session, milestone: Array.isArray(e.milestones) ? e.milestones.join(', ') : e.milestones ?? NR };
  const parts = [];
  // SessionLink: the tag and its bubble
  if (link.tag) {
    const bubble = link.tag === 'Claude' ? (s ? tookOf(s) : NR) : NR;
    places['session bubble'] = bubble;
    parts.push(n('div', { class: 'tl-slink', 'data-k': 'tl-session-link' },
      n('span', { class: `tl-stag${link.tag === 'Claude' ? ' claude' : ''}` }, link.tag === 'Claude' ? n('i', { class: 'd', 'aria-hidden': 'true' }) : null,
        link.tag === 'Claude' && s ? sessionTagOf(s, tz) : link.tag),
      n('p', { class: 'bb' }, link.tag === 'Claude'
        ? [n('b', {}, s ? (sessionNameOf(s) !== NR ? s.name : sessionTagOf(s, tz)) : 'The session behind it'), ' ', code(link.session),
          s && str(s.doing) && s.doing !== NR ? n('span', { class: 'sl' }, n('b', {}, 'Set out to:'), ' ', s.doing) : null,
          n('span', { class: 'sl' }, `It took: ${bubble}`)]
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
    const st = String(e.state || '').toLowerCase();
    parts.push(n('h3', {}, SHEET_WORDS.checks), n('ul', { class: 'tl-checks', 'data-k': 'tl-checklist' },
      n('li', { class: st === 'failed' ? 'bad' : st === 'passed' || st === 'done' ? 'ok' : 'wait' }, n('i', { class: 'd', 'aria-hidden': 'true' }),
        n('span', { class: 't' }, n('b', {}, name), ' ', n('span', { class: 'w' }, e.state_word || NR)), code(id ? `run ${id}` : null))));
  }
  // a pull request's branch, as GitHub gives it (T16)
  const pr = pullOf(e);
  if (e.kind === 'pull request' || (pr && e.kind === 'merge')) {
    const head = pr && typeof ctx.pullHead === 'function' ? ctx.pullHead(Number(pr[1])) : null;
    places['pull branch'] = str(head) || NR;
    parts.push(n('p', { class: 'by' }, 'Its branch: ', head ? code(head) : NR));
  }
  const t = Date.parse(e.occurred_at !== NR ? e.occurred_at : e.recorded_at);
  const node = sheetFrame(`${kindWord(e)}: ${titleOf(e)}`, ctx.closeHref, [
    n('p', { class: 'kd' }, kindWord(e)),
    n('h2', {}, titleOf(e), e.number ? [' ', code(e.number)] : null),
    n('p', { class: 'by' }, [e.state_word || NR, Number.isFinite(t) ? clockWords(t, ctx.now, tz) : null].filter(Boolean).join(' · ')),
    e.outcome && e.outcome !== NR ? n('p', { class: 'oc' }, e.outcome) : null,
    parts,
    recordRows(links, SHEET_WORDS.links),
    recordRows(records),
  ], 'tl-event-sheet');
  return { node, records, tag: link.tag, session: link.session, places };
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

/** The session's end-line snapshot as J16 gives it (batch 1, S3): { outlook, marks, idea, … } or null. */
function snapshotOf(s) {
  const sn = s && Array.isArray(s.snapshot) ? s.snapshot[0] : s && s.snapshot && typeof s.snapshot === 'object' ? s.snapshot : null;
  if (!sn || !OUTLOOKS.includes(sn.outlook)) return null;
  return sn;
}

/** The handover card: `ctx` as eventSheet's, plus `files` (the record files the desk has read). */
export function handoverCard(e, ctx) {
  const tz = ctx.tz || TZ;
  const ref = refOf(e.project, e.source);
  const path = ref ? ref.path : null;
  const text = path && ctx.files ? ctx.files[path] : null;
  const sid = e.session && e.session !== NR ? e.session.id : null;
  const s = sid ? list(ctx.sessions).find((x) => x && x.session === sid) : null;
  const sn = snapshotOf(s);
  const places = {};
  for (const [k, h] of HEADS) places[k] = firstUnder(text, h) || NR;
  places.outlook = sn ? sn.outlook : NR;
  places.marks = sn && Array.isArray(sn.marks) && sn.marks.every((x) => MARKS.includes(x)) ? (sn.marks.length ? sn.marks.join(', ') : NR) : NR;
  places['outlook mark'] = sn ? sn.outlook : null;
  places['it took'] = s ? tookOf(s) : NR;
  places['read the handover'] = path ? readerAddress(e.project, path) : NR;
  const part = (/-(\d+)\.md$/.exec(String(path)) || [])[1] || null;
  const decoded = sn ? [['The idea', sn.idea], ['Established', sn.established], ['Left open', sn.left_open], ['Next', sn.next], ['Heading', sn.heading]]
    .filter(([, v]) => str(v)).map(([k, v]) => n('p', { class: 'ln' }, n('b', {}, `${k}:`), ' ', v)) : [];
  const t = Date.parse(e.occurred_at !== NR ? e.occurred_at : e.recorded_at);
  const node = sheetFrame(`Handover: ${titleOf(e)}`, ctx.closeHref, [
    n('p', { class: 'kd' }, `Handover${Number.isFinite(t) ? ` · ${clockWords(t, ctx.now, tz)}` : ''}${s ? ` · ${sessionNameOf(s) !== NR ? s.name : sessionTagOf(s, tz)}` : ''}`),
    n('div', { class: 'tl-ho', 'data-k': 'tl-handover' },
      sn ? n('p', { class: 'om' }, n('span', { class: 'tl-om' }, sn.outlook), list(sn.marks).filter((x) => MARKS.includes(x)).map((x) => n('span', { class: `tl-omk${x === 'Process fault' ? ' bad' : x === 'Late' ? ' wait' : ''}` }, x))) : null,
      n('h2', {}, titleOf(e), part ? [' ', code(`part ${part}`)] : null),
      decoded,
      HEADS.map(([k, h]) => n('p', { class: 'ln' }, n('b', {}, `${h}:`), ' ', places[k])),
      n('p', { class: 'ln' }, n('b', {}, 'It took:'), ' ', places['it took']),
      n('p', { class: 'acts' },
        path ? n('a', { class: 'tl-ink', href: places['read the handover'], 'data-k': 'tl-read-handover' }, SHEET_WORDS.readHandover) : null,
        sid ? n('a', { class: 'tl-textbtn', href: claudeUrl(sid), target: '_blank', rel: 'noopener' }, SHEET_WORDS.openClaude) : null)),
    recordRows(recordsOf(e)),
  ], 'tl-handover-sheet');
  return { node, places };
}

// ---------- a waiting step's card (DecodedCard; AC57) ----------
/** The record a J4 entry waits on (its card file, question, or status file), or null. */
export function recordPathOf(entry) {
  const id = String(entry && entry.id);
  if (entry.kind === 'question') return `questions/${id.replace(/^question:/, '')}.md`;
  if (entry.kind === 'missing card') return `status/${id.replace(/^status:/, '')}.toml`;
  if (['card', 'gate', 'hold', 'merge'].includes(entry.kind)) return `queue/${id}.md`;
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

/** Each choice the record offers: { key, label, brings, asks, cost, cant_be_undone, recommended } (a card's `## 4. Options`, a question's OPTIONS:). */
export function choicesOf(text) {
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
      if (/^##\s/.test(l)) break;
      const m = /^-\s+(.*?)`([^`]+)`\)?\s+—\s+(.*)$/.exec(l);
      if (!m) continue;
      const label = m[1].replace(/\($/, '').trim();
      out.push({ key: m[2], label: label || m[2], ...parts(m[3]), cant_be_undone: /\bclosed \(|Can[’']t be undone/.test(m[3]), recommended: false, picked: false });
    }
  }
  const q = t.indexOf('OPTIONS:');
  if (q >= 0) {
    for (const m of t.slice(q).matchAll(/^\s+([A-Z])\. (.+)$/gm)) {
      const [label, rest = ''] = m[2].split(/\s+—\s+/);
      out.push({ key: m[1], label: label.trim(), ...parts(rest), cant_be_undone: /Can[’']t be undone/.test(rest), recommended: false, picked: false });
    }
    const rec = /^RECOMMENDATION:\s*([A-Z])\b/m.exec(t);
    if (rec) for (const c of out) c.recommended = c.key === rec[1];
  }
  return out;
}

/**
 * DecodedCard's parts for a waiting step (AC57): each from its record or "not recorded"; `kind_line` for the three
 * kinds S-019 adds (null for the six); `actions` the card's actions by their words.
 */
export function decodedCard(entry, text) {
  const pw = plainWordsOf(text);
  const v = (k) => (pw && str(pw[k]) ? pw[k] : NR);
  const ol = pw && str(pw.Outlook) ? pw.Outlook.split(',').map((x) => x.trim()) : [];
  const outlook = ol.length && OUTLOOKS.includes(ol[0]) ? ol[0] : NR;
  const marks = outlook !== NR ? ol.slice(1).filter((x) => MARKS.includes(x)) : [];
  const three = THREE.includes(entry.kind);
  const choices = three ? [] : choicesOf(text);
  const rec = /RECOMMENDATION:[^\n]*?Sure:\s*([^.\n]+)\.(?:\s*Would change it:\s*([^\n]+?)\.?\s*$)?/m.exec(String(text || ''));
  const sure = pw && rec ? rec[1].trim() : NR;
  const would = pw && rec && rec[2] ? rec[2].trim() : NR;
  // the choices' parts are the batch 1 record's: with no `## In plain words` block they read "not recorded" (T13, T23)
  if (!pw) for (const c of choices) Object.assign(c, { brings: NR, asks: NR, cost: NR });
  return {
    parts: { idea: v('The idea'), established: v('Established'), not_yet: v('Left open'), sure, would_change: would, next: v('Next'), heading: v('Heading'),
      outlook, marks, choices, kind_line: three ? KIND_LINES[entry.kind] : null },
    actions: three ? [SHEET_WORDS.openGitHub] : [...choices.map((c) => c.label), SHEET_WORDS.openGitHub],
  };
}

/**
 * A waiting step's sheet (its own kind's, and the wait sheet): `entry` J4's, `ctx` { now, tz, closeHref, files, url }.
 * Returns { node, places, card }.
 */
export function waitSheet(entry, ctx) {
  const path = recordPathOf(entry);
  const text = path && ctx.files ? ctx.files[path] : null;
  const card = decodedCard(entry, text);
  const p = card.parts;
  const places = { idea: p.idea, established: p.established, 'left open': p.not_yet, next: p.next, heading: p.heading, outlook: p.outlook,
    marks: p.marks.length ? p.marks.join(', ') : NR, 'outlook mark': p.outlook !== NR ? p.outlook : null, 'step cost': NR, challenged: null,
    sure: p.sure, 'would change it': p.would_change, 'your answer brings': NR };
  if (entry.name === 'Failure card') places['wording failed'] = NR;
  if (entry.kind === 'gate') places['gate gauge'] = 'empty ring';
  for (const c of p.choices) {
    places[`choice ${c.key}`] = c.label;
    places[`choice brings ${c.key}`] = c.brings;
    places[`choice asks ${c.key}`] = c.asks;
    places[`choice cost ${c.key}`] = c.cost;
  }
  const gh = path ? `https://github.com/${entry.project}/blob/main/${path}` : ctx.url || `https://github.com/${entry.project}`;
  const line = (k, v) => n('p', { class: 'ln' }, n('b', {}, `${k}:`), ' ', v);
  const node = sheetFrame(`${entry.name}: ${entry.title || entry.name}`, ctx.closeHref, [
    // a word the Words sheet explains is drawn with a dotted underline and opens it (Glossary)
    n('p', { class: 'kd' }, GLOSSED.has(entry.name) ? n('a', { class: 'tl-dot', href: '#/t/words' }, entry.name) : entry.name, ' ', code(entry.id)),
    p.kind_line ? n('p', { class: 'kl' }, p.kind_line) : null,
    n('h2', {}, entry.title || entry.name),
    p.outlook !== NR ? n('p', { class: 'om' }, n('span', { class: 'tl-om' }, p.outlook), p.marks.map((x) => n('span', { class: `tl-omk${x === 'Process fault' ? ' bad' : x === 'Late' ? ' wait' : ''}` }, x))) : null,
    n('div', { class: 'tl-dc', 'data-k': 'tl-decoded' },
      line('The idea', p.idea), line('Established', p.established), line('Not yet', p.not_yet),
      p.choices.length ? [n('h3', {}, 'Your choices'), n('ul', { class: 'tl-choices', 'data-k': 'tl-choices' }, p.choices.map((c) => n('li', { class: c.recommended ? 'rec' : null, 'data-choice': c.key },
        n('p', { class: 'cl' }, n('b', {}, c.label), c.recommended ? n('span', { class: 'tl-ktag' }, SHEET_WORDS.recommended) : null,
          c.cant_be_undone ? n('span', { class: 'tl-irr' }, SHEET_WORDS.cantUndo) : null),
        n('p', { class: 'ck' }, code(c.key)),
        line('Brings', c.brings), line('Asks of you', c.asks))))] : null,
      p.choices.length ? [line('How sure', p.sure), line('Would change it', p.would_change)] : null,
      line('Next', p.next), line('Heading', p.heading), line('What it took', NR)),
    n('p', { class: 'acts' }, n('a', { class: 'tl-ink', href: gh, target: '_blank', rel: 'noopener', 'data-k': 'tl-open-github' }, icon('ext'), SHEET_WORDS.openGitHub)),
    path ? recordRows([{ title: fileWords(path), file: path, opens: readerAddress(entry.project, path), note: null }]) : null,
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
    ['Main', 'The project’s finished line, where merged work lands.']]],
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
    GLOSSARY.map(([head, entries]) => [n('h3', {}, head), n('dl', { class: 'tl-gl-list' }, entries.map(([w, d]) => n('div', { 'data-entry': w, class: entry === w ? 'hit' : null },
      n('dt', {}, w), n('dd', {}, d))))]))];
}

// ---------- what the page hands the sheets (src/public/timeline.js deskWorld) ----------
/**
 * From a project's reads: the workflow's name for a run id (the check pages read for J4), GitHub's head branch for a
 * pull request (J12's kept list), and the version the page read (the main line's head). Nothing is read for them.
 */
export function pageExtras(repo, snap, pr) {
  const names = new Map();
  for (const raw of list(snap && snap.checkPages)) {
    try {
      const v = JSON.parse(raw);
      for (const r of list(v && v.workflow_runs)) if (r && r.id != null && str(r.name)) names.set(String(r.id), r.name);
    } catch {
      // a page that can't be parsed names no run: its check reads "The workflow run"
    }
  }
  const heads = new Map(list(snap && snap.pulls && snap.pulls.list).filter((x) => x && Number.isInteger(x.number) && str(x.head)).map((x) => [x.number, x.head]));
  return { runName: (id) => names.get(String(id)) || null, pullHead: (k) => heads.get(k) || null,
    version: pr && typeof pr.head === 'string' ? pr.head : pr && pr.head && typeof pr.head.sha === 'string' ? pr.head.sha : null };
}
