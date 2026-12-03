// join-test: S-018/J8
// J8 — a lasting copy -> the event reader (specs/S-018.md line 425; AC7). "Only if the owner approves
// the records change that writes copies (plan line 180)... A test marked `join-test: S-018/J8` covers it
// once copies are approved." No such change is approved when these checks were locked (3 December
// 2026), so no copy exists in any connected project and the reader must never show one (AC7's first
// sentence alone; held for every part-1 case by s018-ac1-8-event-record.test.mjs, AC7). The copy's path,
// schedule and cost are the records change's to set, so the real-on-real copy test cannot be written
// before that change exists: README open point 6. What is locked now:
//  (1) J8's field list, as frozen, so a revision of J8 (line 425: "If it adopts other fields, J8 is
//      revised before the reader uses copies") is seen here;
//  (2) the copy test itself, skipped until the change is approved; it is then written by a new spec's
//      checks, real copies on one side and the reader on the other.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { specText } from './s018-lib.mjs';

const FIELDS = ['run_id', 'run_attempt', 'workflow', 'head_sha', 'conclusion', 'status', 'actor', 'triggering_actor',
  'started_at', 'completed_at', 'html_url'];

test('J8: the frozen field list of a lasting copy is the one this check holds', () => {
  const line = specText().split('\n').find((l) => l.startsWith('- **J8 —**'));
  assert.ok(line, 'J8 line not found in specs/S-018.md');
  const m = /`\{ (.*?) \}`/.exec(line);
  assert.ok(m, 'J8 names no field list');
  const got = [...m[1].matchAll(/"([a-z_]+)"/g)].map((x) => x[1]);
  assert.deepEqual(got, FIELDS, 'J8\'s fields changed: J8 was revised; the copy test is to be written from the revision');
});

test('J8: an event read from a lasting copy is marked "from a kept copy"', { skip: 'not yet: no lasting copy exists and its path is unset. The owner approved the daily copying job (decisions/questions/P-005-copying-job.md, Ruling A, 13 November 2026), to be adopted through the operating model; until that records change sets the path and writes a copy, there is nothing to read (J8 line 425; plan line 180), and AC7\'s first sentence applies alone, held in s018-ac1-8-event-record.test.mjs. Whether Ruling A is J8\'s approval is the owner\'s question (README open point 6).' }, () => {});
