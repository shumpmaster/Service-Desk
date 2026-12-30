// S-038 AC3: an old spec already frozen, changed back to a draft and frozen again by commits newer than the list. The new records
// say nothing of the day an old spec was frozen on, and the frozen step the list holds is of the time before: so those commits
// stay grey till the full check. No spec of the three projects has gone that way by 30 December 2026.
// On the Check author's stand-in for a phone and a project (tests/acceptance/S-038/s038-desk.mjs, s038-story.mjs).
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { copy, push, show, story } from '../acceptance/S-038/s038-story.mjs';
import { checkedOf, close, isCut, newest, open, rowsOf, setOf } from '../acceptance/S-038/s038-desk.mjs';

after(close);
test('the newer commits of an old spec frozen again stay grey, and the others don\'t', { timeout: 300000 }, async () => {
  const s = story(); const set = isCut(await setOf(s)); const x = copy(s); const path = 'specs/S-103.md'; const was = show(x, path); const day = /status: frozen +frozen_at: \S+/; assert.match(was, day); const draft = was.replace(day, 'status: draft');
  assert.ok(set.open('list').built.value.events.some((e) => e.id.includes(`/other/${path}@`)), 'the setting: the list holds its frozen step');
  const two = [push(x, 'Change the old spec', { [path]: draft }, { m: 9 }), push(x, 'Freeze it again', { [path]: draft.replace('status: draft', 'status: frozen') }, { m: 8 })];
  const d = await open(x, set, { hold: ['reads'] }); await newest(d); const ok = checkedOf(rowsOf(d)).map((r) => r.id); close();
  assert.ok(ok.length > 20, `${ok.length} steps checked`); assert.deepEqual(ok.filter((id) => two.some((c) => id.endsWith(`/commit/${c}`))), []);
});
