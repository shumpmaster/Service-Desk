// join-test: S-038/J2
// S-038 AC3 ("all steps stay grey … with anything newer still unread"), as in s038-part.test.mjs: after a push GitHub answers 502 once
// for the branches. At that moment the page's worker is lost, and what it knew with it, and a new one starts. Every step is
// grey until the branches are read, and none is ever confirmed wrongly. The worker is lent by s038-lent.mjs, for every opening of
// this file: the page asks once whether one can start. Check author, from specs/S-038.md (frozen 2026-12-27), blind to the build.
import { test, describe, after } from 'node:test';
import { close } from './s038-desk.mjs';
import { asks, next, unreadPart } from './s038-part.mjs';
import { openWorked, truthWorked, stop } from './s038-lent.mjs';

after(() => { close(); stop(); });
const part = (e) => asks(e, 'refs/heads/') && !next(e);
const WAYS = { 'is lost': {}, 'stops without a word': { silent: true }, 'is lost over the work that follows': { atWork: true } };
// GitHub fails for the branches three times, and one push more lands meanwhile: so the new worker builds with the branches unread.
const AGAIN = { fails: 3, again: true };
describe('S-038, a part of what is newer not read, and the worker lost', { concurrency: 1 }, () => {
  for (const [name, lose] of Object.entries(WAYS)) test(`S-038 AC3, The bounds: main and a branch move, GitHub answers 502 once for the branches, and at that moment the page's worker ${name}: every step is grey until they are read, and none is ever confirmed wrongly`, { timeout: 900000 }, async (t) => { await unreadPart(t, { part, lose }, { start: openWorked, full: truthWorked }); });
  test('S-038 AC3, The bounds: the branches unread for three checks and one push more in between, and no worker lost: every step is grey until they are read, and none is ever confirmed wrongly', { timeout: 900000 }, async (t) => { await unreadPart(t, { part, ...AGAIN }, { start: openWorked, full: truthWorked }); });
  for (const [name, lose] of Object.entries(WAYS).slice(0, 2)) test(`S-038 AC3, The bounds: the same, the branches unread for three checks and one push more in between, where the worker ${name} at the first: every step is grey until they are read, and none is ever confirmed wrongly`, { timeout: 900000 }, async (t) => { await unreadPart(t, { part, lose, ...AGAIN }, { start: openWorked, full: truthWorked }); });
});
