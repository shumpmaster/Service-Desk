// S-023: a copy of tests/acceptance/S-020/d2-lib.mjs (locked, unchanged) with only the one line specs/S-023.md:84
// (item 8) asks for: `view` carries a place's `opened_at` (the moment the desk opened on this device, AC14a) to the
// adapter, as it carries `address`, `do`, `device`, `feed` and `next_reads`. A project's optional `kept` (its
// `read_at.ok` is a read kept on the device from an earlier open) rides in the case's `projects`, which `view`
// already hands over whole. Both are optional; absent, each means today's behaviour (README.md, "The view kind,
// S-023's additions"). Its import of s018-lib.mjs names S-018's file, which stands. S-018's standing test files and
// S-020's own test files import this copy in place of theirs (s023-hooks.mjs). The lines below the next one are
// S-020's file, line for line, but for that one (s023-ledger.test.mjs holds that).
// ---- tests/acceptance/S-020/d2-lib.mjs ----
// S-020: a copy of tests/acceptance/S-018/d2-lib.mjs (locked, unchanged) with only the lines
// specs/S-020.md:772 changes: :39 and :66, the default address `#/` -> `#/t/` (the timeline's home, J13), and
// :184-186, projectAddress, eventAddress and sheetAddress building `#/t/p/…` (J13); :77 stands (every J13
// address still starts `#/`). Its import of s018-lib.mjs (:13) names S-018's file, which stands (:803).
// S-018's standing test files import this copy in place of their own (s020-hooks.mjs). The lines below the
// next one are S-018's file, line for line (s020-ledger.test.mjs holds that).
// ---- tests/acceptance/S-018/d2-lib.mjs ----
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
import { ROOT, HERE, runCase, readEvents, NR, instant, eventFormErrors, loadCases } from '../S-018/s018-lib.mjs';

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
  delete c.address; delete c.do; delete c.device; delete c.feed; delete c.next_reads;
  return readEvents(c);
}

// A project as the desk writes it (brief 2f): J1 gives `project` as `<repo>`, and a desk may write
// "Service-Desk" or "shumpmaster/Service-Desk" (d2-README D2-2). The checks never hold a case file's
// project name against the desk's output: they take the desk's own name for it (from its events, or for
// a case that hands events to the screens, from the view's events), matched by repository name.
export const repoName = (p) => String(p).split('/').pop();
export const sameRepo = (a, b) => repoName(a) === repoName(b);
export function deskProject(caseData, project) {
  const evs = Array.isArray(caseData.events) ? view(caseData, { address: '#/t/' }).events || [] : readOf(caseData, 'project');
  const e = evs.find((x) => x && sameRepo(x.project, project));
  if (!e) throw new Error(`case ${caseData.case}: the desk gave no event for the project ${repoName(project)}, so its own name for it is not known`);
  return e.project;
}
// The desk's own key for a project in a map it returns (the bell's counts), matched by repository name.
export const deskKey = (map, project) => Object.keys(map || {}).find((k) => sameRepo(k, project));

// The whole result of part 1's "read" kind (events and J16's sessions), events checked for form.
export function runRead(caseData, tag = 'read') {
  readOf(caseData, tag);
  const c = { ...caseData, kind: 'read', case: `${caseData.case}~${tag}` };
  delete c.address; delete c.do; delete c.device; delete c.feed; delete c.next_reads;
  return runCase(c);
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
  for (const k of ['address', 'do', 'device', 'feed', 'next_reads', 'opened_at']) if (place[k] !== undefined) c[k] = place[k];
  if (c.address === undefined) c.address = '#/t/';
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
  else r.waiting.forEach((x, i) => {
    if ('as_of' in x && !(x.as_of === null || isStr(x.as_of))) v.push(`waiting[${i}].as_of is not an RFC 3339 string or null`);
    if ('holds_up' in x && !isStr(x.holds_up)) v.push(`waiting[${i}].holds_up is not the words drawn`);
  });
  if ('places' in r && !(r.places && typeof r.places === 'object' && Object.values(r.places).every((x) => x === null || isStr(x)))) v.push('places is not { "<place>": "<words drawn>" | null }');
  if ('typed' in r && !(r.typed === null || isStr(r.typed))) v.push('typed is not the words in the place\'s field or null');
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
      if ('code' in x && !(x.code === null || isStr(x.code))) v.push(`rows[${i}].code is not the code drawn in grey or null`);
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

// ---------- part 3's J4 list, through its "waiting-list" kind (d3-README.md; J4 line 421) ----------
// Part 2 reads J4's own `kind` and `name` for AC53's comparison; it calls the kind part 3 fixed, on
// part 3's real cases copied into cases/d2/from-d3/ (unchanged), and checks only the fields it reads.
export function j4Of(caseData) {
  const c = { ...caseData, kind: 'waiting-list', case: `${caseData.case}~j4` };
  const r = runCase(c);
  if (!Array.isArray(r.waiting) || !r.waiting.every((x) => x && isStr(x.id) && isStr(x.project) && isStr(x.kind) && isStr(x.name))) {
    throw new Error(`case ${caseData.case}: the waiting-list result's \`waiting\` is not a list of J4 entries with id, project, kind and name (d3-README.md)`);
  }
  return r.waiting;
}

// A world with something waiting (C2-B, C2-D): Personal-Org-Operating-Model's tree at 2981b9d, a side-branch
// commit that was never a main tree (part 3's own note, open point d3-5), with Q-033 and no answer file
// (part 3's S018-D3-J4-po-q033-open), beside Model-Lab's and the portfolio's main head
// commits (S018-D2-four-projects; both older than the moment). Records real; only put side by side.
export function waitingWorld() {
  const q = loadD2('from-d3/S018-D3-J4-po-q033-open').data;
  const four = loadD2('S018-D2-four-projects').data;
  const others = four.projects.filter((p) => /\/(Model-Lab|portfolio)$/.test(p.project));
  return { ...q, kind: 'view', case: 'S018-D2-waiting-world', projects: [...q.projects, ...JSON.parse(JSON.stringify(others))],
    sources: [...q.sources, ...four.sources.filter((s) => /\/(Model-Lab|portfolio)$/.test(s.repo))] };
}

// ---------- the per-place map (AC55; d2-README "The view kind, extended in round 2") ----------
export function place(r, name) {
  if (!r.places || typeof r.places !== 'object') throw new Error(`${r.address}: the view result has no \`places\` map (d2-README, AC55's places)`);
  if (!(name in r.places)) throw new Error(`${r.address}: \`places\` does not give the place "${name}"`);
  return r.places[name];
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
export function projectAddress(project) { return `#/t/p/${enc(project)}`; }
export function eventAddress(e) { return `#/t/p/${enc(e.project)}/e/${enc(e.id)}`; }
export function sheetAddress(e, kind = 'event', id = e.id) { return `#/t/p/${enc(e.project)}/s/${enc(kind)}/${enc(id)}`; }

// An event's place in time (J3): occurred_at, else recorded_at, else none.
export function when(e) {
  if (e.occurred_at !== NR) return instant(e.occurred_at);
  if (e.recorded_at !== NR) return instant(e.recorded_at);
  return NaN;
}
export const minutes = (a, b) => (instant(b) - instant(a)) / 60000;
export function iso(ms) { return new Date(ms).toISOString().replace(/\.000Z$/, 'Z'); }
export { HERE, ROOT };
