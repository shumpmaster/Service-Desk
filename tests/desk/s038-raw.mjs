// S-038: parts of the reader asked for a read's own form, `{ now, projects: [ … ] }`, each project behind a door of its own
// (src/lib/door.js), for tests of one part alone. The reader itself is handed the door and never the records.
import { makeDoor } from '../../src/lib/door.js';
import * as events from '../../src/lib/events.js';
import * as base from '../../src/lib/eventbase.js';
import * as records from '../../src/lib/recordevents.js';
import * as sessions from '../../src/lib/sessionevents.js';

export const doorOf = (p) => makeDoor(p).door;
export const readGithubEvents = (input, options) => ((input && input.projects) || []).flatMap((p) => events.readGithubEvents(doorOf(p), options));
export const readSessions = (input, options) => { const all = ((input && input.projects) || []).map((p) => sessions.readSessions(doorOf(p), input, options)); return { events: all.flatMap((x) => x.events), sessions: all.flatMap((x) => x.sessions) }; };
/** What the commits say, each question asked in a place of its own. */
export const commitIndex = (p) => { const door = doorOf(p); const idx = base.commitIndex(door); return Object.fromEntries(Object.entries(idx).map(([k, f]) => [k, typeof f === 'function' ? (...a) => door.place(() => f(...a)) : f])); };
export const uptakeIndex = (p) => records.uptakeIndex(doorOf(p));
