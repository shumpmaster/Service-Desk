// The timeline's addresses (S-020: J13, AC48, AC9, AC10). Pure: no DOM, no storage, no network.
//
// Each place on the timeline has one address, a fragment under the timeline's own root `#/t/`:
//   #/t/                                   home
//   #/t/needs  #/t/bell  #/t/more  #/t/words
//   #/t/p/<repo>                           a project's page
//   #/t/p/<repo>/e/<event id>              an event at the pointer (FixedCentre)
//   #/t/p/<repo>/s/<sheet kind>/<id>       a sheet open on an event or a waiting step
//   #/t/p/<repo>/r/<record path>           a record in the reader
// `<event id>` is J1's `id`, `<id>` J4's, each percent-encoded; `<repo>` is J1's `project` written either way the
// owner's ruling allows ("Service-Desk" or "shumpmaster/Service-Desk", decisions/questions/P-005-s018-checks-stop-3.md).
// The core screens keep every address they use today (`#/`, `#/p/<name>`, `#/waiting` and the rest) until M10; the
// page's address parser sends a first part `t` here before its fallback, and no core address begins `#/t`.
// The desk's start address (manifest `/`) and a bare open (no fragment, or an empty one) land on `#/t/` (J13, AC9,
// the owner's answer to open question 35).

export const TL_HOME = '#/t/';
export const CORE_HOME = '#/';

// J13's fourteen sheet kinds.
export const SHEET_KINDS = ['event', 'card', 'question', 'gate', 'pull request', 'deploy', 'handover', 'hold', 'merge',
  'missing card', 'about', 'milestone', 'sessions', 'wait'];
// The screens of the timeline (d2-README's `screen`); Needs you, the bell, More and Words have no project.
export const TL_SCREENS = ['home', 'needs', 'project', 'bell', 'more', 'words'];
const TOP = ['needs', 'bell', 'more', 'words'];

const enc = encodeURIComponent;
const fragmentOf = (hash) => String(hash == null ? '' : hash).replace(/^#/, '');

/** A bare open: no fragment, or an empty one (J13). `location.hash` gives "" for both. */
export function isBareOpen(hash) {
  return fragmentOf(hash) === '';
}

/** Whether an address is the timeline's: its first part is `t` (`#/t`, `#/t/…`), never a core address. */
export function isTimelineAddress(hash) {
  const f = fragmentOf(hash);
  return f === '/t' || f.startsWith('/t/');
}

/** The address a page opened at goes to: a bare open lands on the timeline's home; every other address is kept. */
export function startAddress(hash) {
  return isBareOpen(hash) ? TL_HOME : String(hash);
}

/** A project as a repository name, the part after any "/" (the owner's ruling: either form is the same project). */
export const repoName = (p) => String(p).split('/').pop();

function decode(part) {
  try {
    return { ok: true, value: decodeURIComponent(part) };
  } catch {
    return { ok: false, value: part };
  }
}

/** A place: { screen, project, event, sheet: { kind, id } | null, reader }. */
export function place(screen, extra = {}) {
  return { screen, project: null, event: null, sheet: null, reader: null, ...extra };
}

/**
 * Read a timeline address. Returns { place, unread } where `place` is the place the address names as far as it could
 * be read, and `unread` null or what could not be read in it: { missing: 'project' | 'event' | 'sheet' | 'record' }
 * for a part the address leaves out, or { part } for a part no form has (or one that is not
 * percent-encoded properly), so the nearest readable place opens with one line saying so (AC48). Whether the
 * project, event or step exists in the records read is `resolvePlace`'s, below.
 */
export function parseTimeline(hash, { joinRepo = true } = {}) {
  if (!isTimelineAddress(hash)) return { place: place('home'), unread: { part: String(hash) } };
  const parts = fragmentOf(hash).replace(/^\/t\/?/, '').split('/').filter((s) => s !== '');
  if (parts.length === 0) return { place: place('home'), unread: null };
  const [p0, ...rest] = parts;
  if (TOP.includes(p0)) return { place: place(p0), unread: rest.length ? { part: rest.join('/') } : null };
  if (p0 !== 'p') return { place: place('home'), unread: { part: p0 } };
  if (rest.length === 0) return { place: place('home'), unread: { missing: 'project' } };
  let [rp, ...tail] = rest;
  const r = decode(rp);
  if (!r.ok) return { place: place('home'), unread: { part: rp } };
  let project = r.value;
  // `<repo>` written as owner/repo without encoding its "/": the next part is the repository, not a form letter.
  if (joinRepo && !project.includes('/') && tail.length && !['e', 's', 'r'].includes(tail[0])) {
    const r2 = decode(tail[0]);
    if (!r2.ok) return { place: place('home'), unread: { part: tail[0] } };
    project = `${project}/${r2.value}`;
    tail = tail.slice(1);
  }
  const page = place('project', { project });
  if (tail.length === 0) return { place: page, unread: null };
  const [form, ...more] = tail;
  if (form === 'e') {
    if (more.length === 0) return { place: page, unread: { missing: 'event' } };
    const d = decode(more.join('/'));
    if (!d.ok) return { place: page, unread: { part: more.join('/') } };
    return { place: { ...page, event: d.value }, unread: null };
  }
  if (form === 's') {
    if (more.length < 2) return { place: page, unread: more.length ? { part: more[0] } : { missing: 'sheet' } };
    const k = decode(more[0]);
    const id = decode(more.slice(1).join('/'));
    if (!k.ok || !SHEET_KINDS.includes(k.value)) return { place: page, unread: { part: k.value } };
    if (!id.ok) return { place: page, unread: { part: more.slice(1).join('/') } };
    return { place: { ...page, sheet: { kind: k.value, id: id.value } }, unread: null };
  }
  if (form === 'r') {
    if (more.length === 0) return { place: page, unread: { missing: 'record' } };
    const d = decode(more.join('/'));
    if (!d.ok) return { place: page, unread: { part: more.join('/') } };
    return { place: { ...page, reader: d.value }, unread: null };
  }
  return { place: page, unread: { part: form } };
}

/** The one address of a place (J13), each id percent-encoded. */
export function addressOf(pl) {
  if (!pl || pl.screen === 'home' || !TL_SCREENS.includes(pl.screen)) return TL_HOME;
  if (pl.screen !== 'project') return `#/t/${pl.screen}`;
  const base = `#/t/p/${enc(pl.project)}`;
  if (pl.sheet) return `${base}/s/${enc(pl.sheet.kind)}/${enc(pl.sheet.id)}`;
  if (pl.reader) return `${base}/r/${enc(pl.reader)}`;
  if (pl.event) return `${base}/e/${enc(pl.event)}`;
  return base;
}

/**
 * The one line saying what could not be found (AC48), drawn in ProjectStates' can't-read style: { words, code }, its plain
 * words first and any id after them in grey (PlainTitle's "code in grey"), or null for none. The words are the desk's
 * own: v56 draws the line's place and style, not its words (decisions/questions/P-005-s015-undrawn.md, 3A).
 */
export function notFoundParts(what) {
  switch (what.kind) {
    case 'missing': return { words: `Can’t open that address: it names no ${what.missing}`, code: null };
    case 'unread': return { words: 'Can’t open that address: the desk has no such place', code: what.part };
    case 'project': return { words: `Can’t find ${repoName(what.project)}: it is not a project the desk reads`, code: null };
    case 'event': return { words: 'Can’t find that event in what the desk has read', code: what.id };
    case 'sheet': return { words: `Can’t find that ${what.sheet} in what the desk has read`, code: what.id };
    default: return { words: 'Can’t find that place', code: null };
  }
}

/** The line as one string: its words, then its id after a space (the adapter's `not_found`; the page's screen reader). */
export const lineText = (parts) => (parts ? (parts.code ? `${parts.words} ${parts.code}` : parts.words) : null);
export const notFoundLine = (what) => lineText(notFoundParts(what));

/**
 * Open an address against what the desk has read: the place itself where it exists, else the nearest place that does
 * (the project, or home) with one line saying what could not be found (AC48; J13's awkward cases).
 *
 * `world` is { projects: [<the desk's own project names>], hasEvent(project, id), hasSheet(project, kind, id) }, the
 * last two answering true, false, or null where this build cannot yet tell (that place opens as asked; its own screen
 * says what it holds), and `stepAt(project, id)`, the waiting step whose event an id names, or null. Returns { address,
 * place, notFound, notFoundParts }: the line as one string and as { words, code }; with `step` where a waiting step's
 * event has no row (S-027 AC10).
 */
export function resolvePlace(hash, world) {
  const parsed = parseTimeline(hash);
  const { place: pl, unread } = parsed;
  const done = (p, parts) => ({ address: addressOf(p), place: p, notFound: lineText(parts || null), notFoundParts: parts || null });
  const line = !unread ? null : unread.missing ? notFoundParts({ kind: 'missing', missing: unread.missing }) : notFoundParts({ kind: 'unread', part: unread.part });
  if (pl.screen !== 'project') return done(pl, line);
  const ownOf = (name) => (world.projects || []).find((x) => x === name) || (world.projects || []).find((x) => repoName(x) === repoName(name));
  const own = ownOf(pl.project);
  if (!own) {
    // `<repo>/<part>` with no form letter: the project, with its unknown part, is nearer than home (J13; AC48).
    const alone = parseTimeline(hash, { joinRepo: false });
    const near = alone.place.project !== pl.project ? ownOf(alone.place.project) : null;
    if (near && alone.unread && alone.unread.part) return done(place('project', { project: near }), notFoundParts({ kind: 'unread', part: alone.unread.part }));
    return done(place('home'), notFoundParts({ kind: 'project', project: pl.project }));
  }
  const page = place('project', { project: own });
  if (pl.event != null) {
    if (world.hasEvent && world.hasEvent(own, pl.event) === false) {
      // S-027 AC10: a waiting step's event the whole list does not hold: the page, which says the step has no row
      const step = world.stepAt ? world.stepAt(own, pl.event) : null;
      return step ? { ...done(page, null), step } : done(page, notFoundParts({ kind: 'event', id: pl.event }));
    }
    return done({ ...page, event: pl.event }, line);
  }
  if (pl.sheet) {
    const { kind, id } = pl.sheet;
    const known = kind === 'about' ? repoName(id) === repoName(own) : world.hasSheet ? world.hasSheet(own, kind, id) : null;
    if (known === false) return done(page, notFoundParts({ kind: kind === 'event' || kind === 'handover' ? 'event' : 'sheet', sheet: kind, id }));
    return done({ ...page, sheet: { kind, id: kind === 'about' ? own : id } }, line);
  }
  if (pl.reader) return done({ ...page, reader: pl.reader }, line);
  return done(page, line);
}

/** Back, and the Desk tab, return to the timeline's home, never the core home (AC10). */
export function backOf() {
  return TL_HOME;
}

/** The tabs the shell draws (TabBar: Desk and Needs you), which is lit, and where each goes. */
export function tabsOf(pl) {
  const needs = pl && pl.screen === 'needs';
  return [
    { id: 'desk', label: 'Desk', href: TL_HOME, current: !needs },
    { id: 'needs', label: 'Needs you', href: '#/t/needs', current: needs },
  ];
}
