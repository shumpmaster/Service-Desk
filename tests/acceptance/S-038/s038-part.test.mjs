// join-test: S-038/J2
// S-038 AC3 ("all steps stay grey … with anything newer still unread"): the newest steps are confirmed, a branch's among them.
// Then main and that branch move. At the next check GitHub compares main, and answers 502 once for the branches, for a later
// page of them, or for the pull requests. Until the desk has read that part, at its next check, no step may stand as checked,
// and none may ever stand otherwise than the full reading has it (The bounds, "Wrong: 0"). Faults are planted in the reading,
// cleaned of what the desk did wrong, and the judge must find each. Check author, from specs/S-038.md (frozen 2026-12-27), written blind to the build.
import { test, describe, after } from 'node:test';
import { close } from './s038-desk.mjs';
import { asks, next, unreadPart } from './s038-part.mjs';

after(close);
const PARTS = {
  'the branches': { part: (e) => asks(e, 'refs/heads/') && !next(e) },
  'a later page of the branches': { many: true, part: (e) => asks(e, 'refs/heads/') && next(e) },
  'the pull requests': { part: (e) => asks(e, 'pullRequests(') && !next(e) },
};
describe('S-038, a part of what is newer not read', { concurrency: 1 }, () => {
  for (const [name, c] of Object.entries(PARTS)) test(`S-038 AC3, The bounds: main and a branch move, and GitHub answers 502 once for ${name}: every step is grey until that is read, and none is ever confirmed wrongly`, { timeout: 900000 }, async (t) => { await unreadPart(t, c); });
});
