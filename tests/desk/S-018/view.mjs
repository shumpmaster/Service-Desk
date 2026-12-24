// The adapter's `view` kind (tests/acceptance/S-018/d2-README.md, "The view kind"; tests/acceptance/S-020/README.md,
// "The adapter contract, S-020's additions"), as far as S-020's piece C builds it: the addresses (J13), the kept place
// (AC10, AC48), the shell (the frame, the tab bar and Now, Back, AC48's line, AC9's link to the core home) and S-020's
// `surface`. It answers from the desk's own code: src/lib/eventreader.js (what was read), src/lib/tl-address.js (the
// place an address opens), src/lib/tl-place.js (what the device keeps), src/lib/tl-shell.js (what the shell draws) and,
// for a core address, the page's own parser, src/public/sandbox.js parseRoute.
//
// S-020's piece D adds home (AC9's home, AC14, AC15, AC16, AC18's rows and count, AC54; J7's banners on every page):
// src/lib/tl-home.js draws it from what was read, each project's read (`read_at`), J4's list as home needs it
// (src/lib/tl-waiting.js) and the outside check's record (`feed`); `waiting` is the rows home draws, read off its drawing.
//
// S-020's piece E adds a project's page (AC11, AC12, AC49, J15; S-022 AC1 to AC3's numbers in the drawn rows):
// src/lib/tl-page.js draws it from the project's J1 events, its plan's levels and its session lines; `rows`, `codes`,
// `at_work` and the page's `waiting` are what it draws. Taps "open folds" and "load earlier" open every fold and the
// next page of earlier rows.
//
// S-020's piece 12 adds the sheets (src/lib/tl-sheets.js, through tl-page.js overlayOf): an event's sheet with its
// `records`, `session_tag` and `session` (AC13), a waiting step's own sheet and its wait sheet (DecodedCard, AC57), the
// handover card and SessionList (AC51), the reader, and the Words sheet (AC53); `places` gives the words each named
// place draws (d2-README, "AC55's places") as far as these screens draw them.
//
// S-020's piece 13 adds the bell and the last look (AC50, J14; src/lib/tl-bell.js): the device's last look (`device.last_look`,
// "unwritable" a store that refuses writes), the bell on home and a project's page, its sheet at `#/t/bell` with its entries'
// places, NewMark's count and dots, ProjectLine's count and the welcome; the tap "mark as seen" writes the case's `now`.
//
// Needs you (AC18, AC54) is src/lib/tl-home.js needsNode, home's own rows and count; `waiting` is read off its own drawing.
//
// Not built yet, so given in the contract's form with nothing drawn: More. Those
// fields are named in the result's
// `not_built`, and each check that reads them fails on what they hold, never on the form. The core screens are not
// drawn here either: of a core place the checks read only its address, surface, screen and project.

import { readTimeline } from '../../../src/lib/eventreader.js';
import { resolvePlace, isTimelineAddress, isBareOpen, TL_HOME, repoName, addressOf, place } from '../../../src/lib/tl-address.js';
import { shellTree, toHtml, textOf, controlsOf } from '../../../src/lib/tl-shell.js';
import { homeModel, homeNode, needsNode, bannerNodes, badgeOf, barNode, panelNodes, phaseOfFiles } from '../../../src/lib/tl-home.js';
import { drawnWaiting } from './drawn.mjs';
import { waitingRead } from '../../../src/lib/tl-waiting.js';
import { pageModel, pageNode, drawnRows, overlayOf, pagePlaces, pageLabelPhase } from '../../../src/lib/tl-page.js';
import { wordsNode, runRow, pageExtras } from '../../../src/lib/tl-sheets.js';
import { PLACE_KEY, memoryStore, readKept, keptAt } from '../../../src/lib/tl-place.js';
import { LOOK_KEY, readLook, markSeen, bellModel, homeBell, bellSheetNode, bellPlaces } from '../../../src/lib/tl-bell.js';
import { parseRoute } from '../../../src/public/sandbox.js';

const NOT_BUILT = ['waiting outside home, Needs you and a project\'s page', 'codes outside a project\'s page', 'places outside the sheets, SessionList, a page\'s At work and the bell\'s sheet',
  'the words and controls of More', 'the core screens\' words'];

/**
 * The device's storage for the last look (J14): the case's one `device.last_look`, held for each connected project (one
 * value per project, questions/P-005-bell-mark-seen.md); "unwritable", one that refuses writes.
 */
function lookStore(device, projects) {
  const v = device && device.last_look;
  if (v === 'unwritable') return { usable: false, getJSON: (k, fb) => fb, setJSON: () => false };
  return memoryStore(typeof v === 'string' ? { [LOOK_KEY]: Object.fromEntries(projects.map((p) => [p, v])) } : {});
}
/** The device's last look as the contract gives it: the one moment every project holds, else the latest held, else null. */
const lookOf = (looks) => { const v = Object.values(looks || {}).sort(); return v.length ? v[v.length - 1] : null; };

/** The bell's model for a case (tl-bell.js): every connected project's events as read, against the device's last look. */
function bellOf(c, read, world, look) {
  const projects = world.projects.map((project) => ({ project, events: read.events.filter((e) => e.project === project), sessions: read.sessions }));
  return bellModel({ now: c.now, looks: look.looks, cantKeep: look.cantKeep === true, projects });
}

function readOf(c) {
  if (Array.isArray(c.events)) return { events: c.events, sessions: [], levels: [] };
  const levels = [];
  const r = readTimeline({ ...c, kind: 'read' }, { levels });
  return { events: r.events || [], sessions: r.sessions || [], levels };
}

function worldOf(c, read) {
  const own = new Set(read.events.map((e) => e.project));
  for (const p of c.projects || []) if (p && typeof p.project === 'string' && ![...own].some((x) => repoName(x) === repoName(p.project))) own.add(p.project);
  const hasEvent = (project, id) => read.events.some((e) => e.id === id && e.project === project);
  return {
    projects: [...own],
    hasEvent,
    hasSheet(project, kind, id) {
      if (kind === 'event' || kind === 'handover') return hasEvent(project, id);
      if (kind === 'sessions') return read.sessions.some((s) => s && s.session === id);
      return null; // milestones and J4's steps: the sheets' piece and J4's list tell (not built yet)
    },
  };
}

function corePlace(address, c) {
  const r = parseRoute(address);
  const screen = r.kind === 'home' ? 'home' : r.name ? 'project' : r.kind;
  let project = null;
  if (r.name) {
    const p = (c.projects || []).find((x) => x && repoName(x.project) === repoName(r.name));
    project = p ? p.project : r.name;
  }
  return { surface: 'core', address, screen, project, sheet: null, reader: null, not_found: null, centre: null, tree: null };
}

/**
 * Home's model for a case: each project's read (`read_at`; absent, read successfully at `now`; S-023's `kept`, a read
 * kept on the device from an earlier open), its events, J4's list, the feed, and S-023's `opened_at` (the moment the
 * desk opened on this device, AC14a).
 */
function homeOf(c, read, bell = null) {
  // J4's list as the desk makes it; a project whose list could not be made is "Can't show this project", never quiet,
  // and one whose read does not yet hold a record a due time needs is still being read (S-023 AC3). Any other failure is
  // not caught: it fails the case rather than draw as nothing waiting.
  const { waiting, cantShow, checking } = waitingRead({ now: c.now, projects: c.projects || [] });
  const failedDraw = new Set(cantShow.map((x) => x.project));
  const unfinished = new Set(checking.map((x) => x.project));
  const projects = (c.projects || []).filter((p) => p && typeof p.project === 'string').map((p) => ({
    project: p.project,
    read: p.read_at && typeof p.read_at === 'object' ? { ok: p.read_at.ok ?? null, failed: p.read_at.failed ?? null } : { ok: c.now, failed: null },
    cantShow: failedDraw.has(p.project),
    unfinished: unfinished.has(p.project),
    kept: p.kept === true,
    events: read.events.filter((e) => e.project === p.project),
    // L-0097: home's PhaseSeries takes the phase the project page's own label names (tl-page.js pageLabelPhase)
    phase: pageLabelPhase({ project: p.project, events: read.events, levels: read.levels, files: p.files || {}, sessions: read.sessions }),
  }));
  return homeModel({ now: c.now, openedAt: typeof c.opened_at === 'string' ? c.opened_at : null, projects, waiting, feed: c.feed, bell: bell ? homeBell(bell) : null });
}

/**
 * A project's page for a case (piece 10: AC11, AC12, AC47's rows, AC49, J3, J15): its events, the reader's level rows,
 * its files (its plans' milestones), the sessions, its read (`read_at`), the runs GitHub reported at work (`runs_active`),
 * J4's rows as home has them, and the owner's taps on the page (`view`: the folds opened, the pages loaded).
 */
function pageOf(c, read, home, pl, view, bell = null) {
  const p = (c.projects || []).find((x) => x && typeof x.project === 'string' && repoName(x.project) === repoName(pl.project)) || {};
  const hp = home.projects.find((x) => repoName(x.project) === repoName(pl.project)) || {};
  return pageModel({ now: c.now, project: pl.project, events: read.events, levels: read.levels, files: p.files || {}, sessions: read.sessions,
    read: p.read_at && typeof p.read_at === 'object' ? { ok: p.read_at.ok ?? null, failed: p.read_at.failed ?? null } : { ok: c.now, failed: null },
    unfinished: hp.state === 'checking', cantShow: hp.state === 'error', keptAt: hp.keptAt,
    runsActive: Array.isArray(p.runs_active) ? p.runs_active : [], waiting: home.rows.filter((e) => e.project === pl.project), status: home.status,
    projects: home.projects.map((x) => ({ project: x.project, name: x.name, count: x.waiting.length })), phase: phaseOfFiles(p.files),
    view, event: pl.event, sheet: pl.sheet, reader: pl.reader, version: typeof p.main === 'string' ? p.main : null, bell,
    runName: (id) => { const r = (Array.isArray(p.runs) ? p.runs : []).find((x) => x && String(x.id) === String(id)); return r && r.name ? r.name : null; },
    pullHead: (k) => { const x = (Array.isArray(p.pulls) ? p.pulls : []).find((y) => y && y.number === k); return x && x.head && x.head.ref ? x.head.ref : null; },
    // a pull request's checks: the runs the case's read holds on its head commit (tl-sheets.js pageExtras, as the desk)
    pullChecks: (k) => {
      const x = (Array.isArray(p.pulls) ? p.pulls : []).find((y) => y && y.number === k);
      const sha = x && x.head && x.head.sha;
      const on = sha ? (Array.isArray(p.runs) ? p.runs : []).filter((r) => r && r.head_sha === sha) : [];
      return on.length ? on.map((r) => runRow({ id: r.id, name: r.name, status: r.status, conclusion: r.conclusion })) : null;
    },
    // J6: a hold card's page, from the case's runs as the desk's own page works it out (tl-sheets.js pageExtras)
    holdPage: pageExtras(p.project, { checkPages: [JSON.stringify({ workflow_runs: Array.isArray(p.runs) ? p.runs : [] })], head: p.main }, null).holdPage });
}

function timelinePlace(address, world, home, c, read, view, bell) {
  const r = resolvePlace(address, world);
  const desk = { banners: bannerNodes(home.status), badge: badgeOf(home) };
  const page = r.place.screen === 'project' ? pageOf(c, read, home, r.place, view, bell) : null;
  if (r.place.screen !== 'needs') desk.bar = barNode(home);
  const drawn = shellTree({ place: r.place, notFound: r.notFoundParts, desk }, { home: (pl, banners) => homeNode(home, banners), needs: (pl, banners) => needsNode(home, banners),
    project: page ? (pl, banners) => pageNode(page, banners) : undefined, words: (pl, banners) => [banners, wordsNode({ closeHref: TL_HOME })],
    bell: (pl, banners) => [banners, bellSheetNode(bell, { closeHref: TL_HOME })] });
  // S-028 AC4, AC6: what waits is reached on home and on a project's page by the panel, opened there
  const tree = home.count && ['home', 'project'].includes(r.place.screen) ? { ...drawn, children: [...drawn.children, { tag: 'section', attrs: { class: 'tl-npanel', role: 'dialog', 'data-k': 'tl-npanel' }, children: panelNodes(home) }] } : drawn;
  const waits = ['home', 'needs', 'project'].includes(r.place.screen) ? drawnWaiting(tree, home).filter((x) => !page || x.project === page.project) : [];
  const ov = page ? overlayOf(page) : null;
  return { surface: 'timeline', address: r.address, screen: r.place.screen, project: r.place.project, sheet: r.place.sheet,
    reader: r.place.reader, not_found: r.notFound, centre: r.place.event, tree,
    waiting: waits,
    rows: page ? drawnRows(page) : [], at_work: page ? page.atWork : null, codes: page ? codesOf(tree) : [],
    records: ov && ov.records ? ov.records.map((x) => ({ title: x.title, file: x.file, opens: x.opens })) : null,
    session_tag: ov && ov.kind === 'event' ? ov.tag : null, session: ov && ov.kind === 'event' ? ov.session : null,
    places: page ? { ...pagePlaces(page), ...(ov ? ov.places : {}) } : r.place.screen === 'bell' ? bellPlaces(bell) : {} };
}

/** The strings a place draws as codes, in grey (PlainTitle): every element of the class `code`. */
function codesOf(node, out = []) {
  if (!node || typeof node === 'string') return out;
  if (node.attrs && /(^|\s)code(\s|$)/.test(node.attrs.class || '')) {
    const t = textOf(node).trim();
    if (t && !out.includes(t)) out.push(t);
    return out;
  }
  for (const ch of node.children || []) codesOf(ch, out);
  return out;
}

function find(node, key) {
  if (!node || typeof node === 'string') return null;
  if (node.attrs && node.attrs['data-k'] === key) return node;
  for (const ch of node.children || []) {
    const f = find(ch, key);
    if (f) return f;
  }
  return null;
}

/** The place an address opens for a case's records, drawn once with no taps (action.mjs, viewsOf): timelinePlace's. */
export function drawnAt(c, address, made = madeOf(c)) {
  return timelinePlace(address, made.world, made.home, c, made.read, { open: new Set(), pages: 1 }, made.bell);
}
/** What every place of a case is drawn from: its records as read, the desk's names, the bell and home's model. */
function madeOf(c) {
  const read = readOf(c);
  const world = worldOf(c, read);
  const look = readLook(lookStore(null, world.projects));
  const bell = bellOf(c, read, world, { ...look, cantKeep: !look.writable });
  return { read, world, bell, home: homeOf(c, read, bell) };
}
const every = (node, ok, out = []) => {
  if (!node || typeof node === 'string') return out;
  if (ok(node.attrs || {})) out.push(node);
  for (const ch of node.children || []) every(ch, ok, out);
  return out;
};
/** A drawn node's own words, those hidden from a screen reader too (textOf leaves them out; a badge is one). */
const textAll = (x) => (typeof x === 'string' ? x : (x.children || []).map(textAll).join(''));
const hasClass = (a, k) => String(a.class || '').split(/\s+/).includes(k);

/**
 * `waiting-list`'s `views` (AC18, AC58), each read off the place as drawn, never off the list: the rows home draws and
 * the rows Needs you draws, in their order; the count on each project's pill (TopPills, on its page; 0 where the pill
 * carries none); the count on the Needs you tab's badge; and home's sentence, or its calm line. `core` is not here.
 */
export function viewsOf(c) {
  const made = madeOf(c);
  const home = drawnAt(c, TL_HOME, made).tree;
  const needs = drawnAt(c, '#/t/needs', made).tree;
  const rows = (tree) => every(tree, (a) => hasClass(a, 'tl-prl-row')).map((x) => {
    const [project, ...id] = String(x.attrs['data-k']).replace(/^tl-wait-/, '').split('|');
    // J2's state as the row draws it: its wait in the waiting tag's colour (AC20); a row that draws none has none
    return { project, id: id.join('|'), ...(every(x, (y) => hasClass(y, 'tl-wait') && hasClass(y, 'live')).length ? { state: 'waiting on you' } : {}) };
  });
  const count = (tree, k) => { const b = every(tree, (a) => hasClass(a, k))[0]; return b ? Number(textAll(b)) : 0; };
  const pills = {};
  for (const p of made.world.projects) {
    const pill = every(drawnAt(c, addressOf(place('project', { project: p })), made).tree, (a) => hasClass(a, 'tl-pill') && hasClass(a, 'proj'))[0];
    pills[p] = pill ? count(pill.children.find((x) => x.tag === 'summary'), 'tl-badge') : 0;
  }
  const said = find(home, 'tl-sentence') || find(home, 'tl-calm');
  return { home: rows(home), needs: rows(needs), pills, badge: count(home, 'tl-tbadge'), sentence: said ? textOf(said) : null };
}
export function viewOf(caseData) {
  let c = caseData;
  let read = readOf(c);
  let world = worldOf(c, read);
  const device = c.device && typeof c.device === 'object' ? c.device : { last_look: null };
  // J14: the last look on this device, and the bell read from it
  const looks = lookStore(device, world.projects);
  let look = readLook(looks);
  look = { ...look, cantKeep: !look.writable };
  let bell = bellOf(c, read, world, look);
  let home = homeOf(c, read, bell);
  const store = memoryStore({ [PLACE_KEY]: { address: null, at: {}, typed: device.typed && typeof device.typed === 'object' ? device.typed : {} } });
  // the owner's taps on a project's page (AC11): the folds opened and the pages of earlier events loaded, kept as the
  // desk reads again; opening another place starts it afresh
  let pageView = { open: new Set(), pages: 1 };
  const open = (a) => {
    const address = a == null || isBareOpen(a) ? TL_HOME : String(a);
    return isTimelineAddress(address) ? timelinePlace(address, world, home, c, read, pageView, bell) : corePlace(address, c);
  };
  let at = open(c.address);
  const unbuiltTaps = [];
  const nextReads = Array.isArray(c.next_reads) ? [...c.next_reads] : [];
  for (const tap of Array.isArray(c.do) ? c.do : []) {
    const t = String(tap);
    if (t.startsWith('open ') && t !== 'open folds' && t !== 'open the core home') {
      pageView = { open: new Set(), pages: 1 };
      at = open(t.slice(5));
    } else if (t === 'open folds' && at.screen === 'project' && at.surface === 'timeline') {
      pageView = { ...pageView, open: 'all' };
      at = open(at.address);
    } else if (t === 'load earlier' && at.screen === 'project' && at.surface === 'timeline') {
      pageView = { ...pageView, pages: pageView.pages + 1 };
      at = open(at.address);
    } else if (t === 'reload') at = open(at.address); // the address stays; what the device keeps is read again
    else if (t === 'read') {
      // The desk's next timed read: the records change, the place does not; only the owner closes what they opened.
      c = { ...c, projects: nextReads.length ? nextReads.shift() : c.projects };
      read = readOf(c);
      world = worldOf(c, read);
      bell = bellOf(c, read, world, look);
      home = homeOf(c, read, bell);
      at = open(at.address);
    } else if (t === 'mark as seen') {
      // Mark as seen (J14): the moment pressed, the case's `now`, written to the device; a store that refuses it keeps none
      const r = markSeen(looks, c.now, bell.seen, look.looks);
      look = { looks: r.looks, writable: r.kept, cantKeep: !r.kept };
      bell = bellOf(c, read, world, look);
      home = homeOf(c, read, bell);
      at = open(at.address);
    } else if (t === 'open the core home') {
      const link = at.tree ? find(at.tree, 'tl-core-home') : null;
      if (link) at = open(link.attrs.href);
      else unbuiltTaps.push(t);
    } else unbuiltTaps.push(t);
  }
  const typed = keptAt(readKept(store), at.address).typed;
  return {
    address: at.address,
    surface: at.surface,
    screen: at.screen,
    project: at.project,
    sheet: at.sheet,
    reader: at.reader,
    not_found: at.not_found,
    text: at.tree ? textOf(at.tree) : '',
    html: at.tree ? toHtml(at.tree) : '',
    codes: at.codes || [],
    controls: at.tree ? controlsOf(at.tree).map(({ label, role }) => ({ label, role })) : [],
    waiting: at.waiting || [],
    events: read.events,
    rows: at.rows || [],
    centre: at.centre,
    records: at.records || null,
    session_tag: at.session_tag || null,
    session: at.session || null,
    places: at.places || {},
    at_work: at.at_work || null,
    bell: { dot: bell.dot, label: bell.label, counts: { ...bell.counts } },
    last_look: lookOf(look.looks),
    typed: typed || null,
    not_built: unbuiltTaps.length ? [...NOT_BUILT, ...unbuiltTaps.map((t) => `the tap "${t}"`)] : NOT_BUILT,
  };
}
