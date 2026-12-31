// The event reader (spec S-020, J1 :551-705, J16 :720; AC1 to AC8, AC47). Pure: it is handed, per
// connected project, the records a read got and which it did not get, and hands on J1's list of events
// and J16's list of sessions. It fetches nothing and reads no clock: the moment of the read is handed in
// (`now`), and the same records always give the same list.
//
// Its parts: GitHub's own kinds (events.js), each project's own record files (recordevents.js), the
// session lines and handovers (sessionevents.js), and the numbers (eventnumbers.js).

import { readGithubEvents } from './events.js';
import { readRecordEvents } from './recordevents.js';
import { readSessions } from './sessionevents.js';
import { readReviewRounds } from './reviewrounds.js';
import { numberThrough } from './eventnumbers.js';
import { workLine, madePulls, rollOf, onMain, broughtBy } from './pullcommits.js';
import { makeDoor } from './door.js';

const shaOf = (e) => e.id.slice(e.id.lastIndexOf('/') + 1);

/** `{ events, sessions }` for a read: `input` is `{ now, projects: [ … ] }` as J1's read hands it. Each project has a door of its own. */
export function readTimeline(input, options = {}) {
  const parts = ((input && input.projects) || []).map((p) => readParts(makeDoor(p).door, input, options));
  return { events: ['github', 'records', 'reviews', 'sessionEvents'].flatMap((k) => parts.flatMap((x) => x[k])), sessions: parts.flatMap((x) => x.sessions) };
}
/**
 * The same for the one project behind a door already made (door.js), whose book then has each step's notes. `input` is only
 * `{ now }`: the reader is never handed a record.
 */
export function readProject(door, input, options = {}) {
  const x = readParts(door, input, options);
  return { events: [...x.github, ...x.records, ...x.reviews, ...x.sessionEvents], sessions: x.sessions };
}

/** What each part of the reader makes, every step rolled up and numbered. */
function readParts(door, input, options) {
  workLine(door); madePulls(door);
  const github = readGithubEvents(door, options);
  const records = readRecordEvents(door, input, options);
  const { events: sessionEvents, sessions } = readSessions(door, input, options);
  const reviews = readReviewRounds(door);
  const events = [...github, ...records, ...reviews, ...sessionEvents];
  for (const e of events) if (e.kind === 'commit') door.on(e, () => rollCommit(door, e));
  if (Array.isArray(options.offMain)) for (const e of events) if (e.kind === 'merge' && door.on(e, () => offMain(door, shaOf(e)))) options.offMain.push(e.id);
  numberThrough(door, events, options.levels);
  return { github, records, reviews, sessionEvents, sessions };
}

/** EventWeight ("a merge to main"): whether a merge on main's own line brought this one in, so that it went into another branch. */
const offMain = (door, sha) => Boolean(broughtBy(door, sha));

/**
 * What a commit rolls into, each rule after the one before (asked for one commit): the first step of table rule (x) it dates (specs/S-020.md:581); else the merge or the hand-back that brought
 * it (RolledUp, S-020 AC4); else, where main doesn't hold it, the open branch it is of (S-036 AC5):
 * the one that stands at it, none where two do; else, of those whose own commits hold it, the one whose head is the fewest
 * commits on, the first by name where two are alike.
 */
function rollCommit(door, e) {
  const sha = shaOf(e);
  const x = door.ask(`rx ${sha}`, 'step')[0];
  if (x) { door.took(x); e.rolls_into = x.id; return; }
  const to = rollOf(door, sha);
  const m = to && door.stepOf(`${door.project}/merge/${to}`);
  if (m) { e.rolls_into = m.id; return; }
  const at = door.ask(`bh ${sha}`, 'b');
  const near = at.length ? at : door.ask(`bc ${sha}`, 'b').map((b) => ({ name: b.name, n: b.commits.length - b.commits.findLastIndex((c) => c.sha === sha) })).sort((a, b) => a.n - b.n || (a.name < b.name ? -1 : 1)).slice(0, 1);
  // the fourth silent miss: whether main holds it is asked by its own key, and never walked past
  const b = near.length === 1 && !onMain(door, sha) ? door.stepOf(`${door.project}/branch/${near[0].name}`) : null;
  if (b) e.rolls_into = b.id;
}
