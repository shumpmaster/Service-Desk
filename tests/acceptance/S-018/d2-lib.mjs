// S-018 locked checks, part 2 (the timeline, D2; M7): helpers for the d2- test files. Check author,
// written from specs/S-018.md (frozen 2026-12-03) before any work exists. Stdlib only; not a test file.
//
// Part 2 extends part 1's adapter contract (README.md, "The adapter contract") and changes nothing in
// it: it adds one case kind, "view", fixed in d2-README.md ("The view kind"). The adapter is the same
// one, run the same way (s018-lib.mjs runCase):
//   node tests/desk/S-018/adapter.mjs <case file> <output file>
// A "view" case is a part 1 "read" case (its `now` and `projects`) plus the place the owner opens and
// the device and feed around it; its result is what that place draws.

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, HERE, runCase, readEvents, NR, instant, eventFormErrors, loadCases } from './s018-lib.mjs';

export { NR, instant, loadCases };

// ---------- the case files ----------
export function loadD2(name) {
  const file = path.join('tests/acceptance/S-018/cases/d2', name + '.json');
  return { file, data: JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8')) };
}
// Part 1's cases, read as records for part 2's places (never changed here).
export function part1Cases(sub) { return loadCases(sub); }

// ---------- the reader, through part 1's "read" kind ----------
export function readOf(caseData, tag = 'read') {
  const c = { ...caseData, kind: 'read', case: `${caseData.case}~${tag}` };
  delete c.address; delete c.do; delete c.device; delete c.feed;
  return readEvents(c);
}

// ---------- the "view" kind ----------
export const SCREENS = ['home', 'needs', 'project', 'bell', 'more', 'words'];
export const ITEMS = ['phase', 'milestone', 'sprint', 'event', 'session start', 'handover', 'earlier', 'now', 'at work', 'ahead'];
export const MARKS = ['reconstructed', 'no longer kept', 'from a kept copy', 'recorded at', 'time not recorded', 'new'];

let serial = 0;
// Runs a view of a case: `place` is { address, do, device, feed }; returns the result, checked for form.
export function view(caseData, place = {}) {
  serial += 1;
  const c = { ...caseData, kind: 'view', case: `${caseData.case}~view${serial}` };
  for (const k of ['address', 'do', 'device', 'feed']) if (place[k] !== undefined) c[k] = place[k];
  if (c.address === undefined) c.address = '#/';
  if (c.device === undefined) c.device = { last_look: null };
  const r = runCase(c);
  const errs = viewFormErrors(r);
  if (errs.length) throw new Error(`case ${caseData.case} at ${c.address}: view result out of the form d2-README.md fixes:\n  ${errs.join('\n  ')}`);
  return r;
}

const isStr = (v) => typeof v === 'string';
export function viewFormErrors(r) {
  const v = [];
  if (!isStr(r.address) || !r.address.startsWith('#/')) v.push(`address ${JSON.stringify(r.address)} is not a J13 fragment ("#/…")`);
  if (!SCREENS.includes(r.screen)) v.push(`screen ${JSON.stringify(r.screen)} is not one of ${SCREENS.join(', ')}`);
  if (!(r.project === null || isStr(r.project))) v.push('project is not a string or null');
  if (!(r.sheet === null || (r.sheet && isStr(r.sheet.kind) && isStr(r.sheet.id)))) v.push('sheet is not { kind, id } or null');
  if (!(r.reader === null || isStr(r.reader))) v.push('reader is not a record path or null');
  if (!(r.not_found === null || (isStr(r.not_found) && r.not_found.trim()))) v.push('not_found is not one line or null');
  if (!isStr(r.text)) v.push('text is not a string');
  if (!isStr(r.html)) v.push('html is not a string');
  if (!Array.isArray(r.codes) || !r.codes.every(isStr)) v.push('codes is not a list of strings');
  if (!Array.isArray(r.controls) || !r.controls.every((x) => x && isStr(x.label) && isStr(x.role))) v.push('controls is not a list of { label, role }');
  if (!Array.isArray(r.waiting) || !r.waiting.every((x) => x && isStr(x.id) && isStr(x.kind) && isStr(x.name))) v.push('waiting is not a list of { id, kind, name }');
  if (!Array.isArray(r.events) || !r.events.every((e) => eventFormErrors(e).length === 0)) v.push('events is not a list of J1 event records in J1\'s form');
  if (!Array.isArray(r.rows)) v.push('rows is not a list');
  else r.rows.forEach((x, i) => {
    if (!x || !ITEMS.includes(x.item)) v.push(`rows[${i}].item ${JSON.stringify(x && x.item)} is not one of ${ITEMS.join(', ')}`);
    else {
      if (!(x.event === null || isStr(x.event))) v.push(`rows[${i}].event is not an event id or null`);
      if (!(x.number === null || isStr(x.number))) v.push(`rows[${i}].number is not a string or null`);
      if (!isStr(x.title)) v.push(`rows[${i}].title is not a string`);
      if (!Array.isArray(x.marks) || !x.marks.every((m) => MARKS.includes(m))) v.push(`rows[${i}].marks ${JSON.stringify(x.marks)} not a list of ${MARKS.join(', ')}`);
      if (!Array.isArray(x.rolled_up)) v.push(`rows[${i}].rolled_up is not a list`);
      if (x.item === 'event') for (const f of ['kind', 'state_word', 'writer', 'time']) if (!isStr(x[f])) v.push(`rows[${i}].${f} is not a string`);
    }
  });
  if (!(r.centre === null || isStr(r.centre))) v.push('centre is not an event id or null');
  if (!(r.records === null || (Array.isArray(r.records) && r.records.every((x) => x && isStr(x.title) && isStr(x.file) && isStr(x.opens))))) v.push('records is not a list of { title, file, opens } or null');
  if (!(r.session_tag === null || ['Claude', 'Run', 'PR'].includes(r.session_tag))) v.push('session_tag is not Claude, Run, PR or null');
  if (!(r.session === null || isStr(r.session))) v.push('session is not a session id, "not recorded" or null');
  if (!(r.at_work === null || (r.at_work && isStr(r.at_work.project) && Array.isArray(r.at_work.runs) && Array.isArray(r.at_work.sessions) &&
    (r.at_work.pipeline === null || r.at_work.pipeline === 'unknown')))) v.push('at_work is not J15\'s { project, runs, sessions, pipeline } or null');
  if (!(r.bell && typeof r.bell.dot === 'boolean' && isStr(r.bell.label) && r.bell.counts && typeof r.bell.counts === 'object')) v.push('bell is not { dot, label, counts }');
  if (!(r.last_look === null || isStr(r.last_look))) v.push('last_look is not an RFC 3339 string or null');
  return v;
}

// ---------- reading what a place draws ----------
// The place's plain words: its text with every code (drawn in grey, PlainTitle) taken out.
export function plainWords(r) {
  let t = r.text;
  for (const c of [...r.codes].sort((a, b) => b.length - a.length)) if (c) t = t.split(c).join(' ');
  return t;
}
// The desk's own words on a place: its plain words with every record's own text taken out (each
// event's `title` and `kind_name`, each record row's title), which AC55 has the desk show as the record
// holds it until the batch 1 record for T11 exists (d2-README open point D2-8).
export function deskWords(r) {
  let t = plainWords(r);
  const own = [...r.events.flatMap((e) => [e.title, e.kind_name]), ...(r.records || []).map((x) => x.title)].filter(Boolean);
  for (const x of own.sort((a, b) => b.length - a.length)) t = t.split(x).join(' ');
  return t;
}
// Apostrophes and ellipses compared alike (the design sets ’ and …).
export function flat(s) { return String(s).replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/\s+/g, ' '); }
export function has(r, words) { return flat(r.text).includes(flat(words)); }

// A moment's clock time in Chicago, as hour and minute, in 12- and 24-hour forms (AC14, AC15, AC16).
export function chicagoClock(t) {
  const d = new Date(instant(t));
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', hour12: false })
    .formatToParts(d).map((p) => [p.type, p.value]));
  const h24 = Number(parts.hour) % 24;
  const mm = parts.minute;
  const h12 = ((h24 + 11) % 12) + 1;
  return [`${h12}:${mm}`, `${String(h24).padStart(2, '0')}:${mm}`, `${h24}:${mm}`];
}
export function holdsClock(text, t) { return chicagoClock(t).some((c) => new RegExp(`(^|[^0-9])${c}([^0-9]|$)`).test(text)); }

// A project's address (J13): its `project` value as J1 gives it, percent-encoded.
export const enc = encodeURIComponent;
export function projectAddress(project) { return `#/p/${enc(project)}`; }
export function eventAddress(e) { return `#/p/${enc(e.project)}/e/${enc(e.id)}`; }
export function sheetAddress(e, kind = 'event', id = e.id) { return `#/p/${enc(e.project)}/s/${enc(kind)}/${enc(id)}`; }

// An event's place in time (J3): occurred_at, else recorded_at, else none.
export function when(e) {
  if (e.occurred_at !== NR) return instant(e.occurred_at);
  if (e.recorded_at !== NR) return instant(e.recorded_at);
  return NaN;
}
export const minutes = (a, b) => (instant(b) - instant(a)) / 60000;
export function iso(ms) { return new Date(ms).toISOString().replace(/\.000Z$/, 'Z'); }
export { HERE, ROOT };
