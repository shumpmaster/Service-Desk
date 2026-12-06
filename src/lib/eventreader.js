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
import { numberEvents } from './eventnumbers.js';

/** `{ events, sessions }` for a read: `input` is `{ now, projects: [ … ] }` as J1's read hands it. */
export function readTimeline(input, options = {}) {
  const github = readGithubEvents(input, options);
  const records = readRecordEvents(input, options);
  const { events: sessionEvents, sessions } = readSessions(input, options);
  const sofar = [...github, ...records];
  const reviews = readReviewRounds(input, { eventsOf: (project) => sofar.filter((e) => e.project === project) });
  const events = [...sofar, ...reviews, ...sessionEvents];
  const filesByRepo = new Map(((input && input.projects) || []).map((p) => [p.project, p.files || {}]));
  numberEvents(events, (project) => filesByRepo.get(project) || {});
  return { events, sessions };
}
