// AC47 — numbers (specs/S-018.md line 161; J1's `number`, line 266; J3, line 420): each level counted
// inside the one above, never reused within one read; the same records always give the same numbers;
// a record that shows up later with an earlier time can move the numbers after it, and nothing else does.
// Real records: cases/d2/S018-D2-history.json (60 commits on Service-Desk's main) and part 1's cases.
// The rows' numbers are checked against the events' in d2-j3-screens.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadD2, part1Cases, readOf, when } from './d2-lib.mjs';

const history = loadD2('S018-D2-history');
const all = [history, ...part1Cases('j1')];
const FORM = /^\d+(\.\d+){0,3}$/;

function numbered(events) { return events.filter((e) => e.number !== null); }

for (const { file, data } of all) {
  test(`AC47 ${data.case}: numbers are "<phase>[.<milestone>[.<sprint>[.<event>]]]" and never reused within one read`, () => {
    const ev = numbered(readOf(data));
    const errs = [];
    const seen = new Map();
    for (const e of ev) {
      if (!FORM.test(e.number)) errs.push(`${e.id}: number ${JSON.stringify(e.number)} is not phase 2, milestone 2.2, sprint 2.2.2, event 2.2.2.10`);
      if (e.number.split('.').some((n) => Number(n) < 1)) errs.push(`${e.id}: number ${e.number} counts from 0`);
      if (seen.has(e.number)) errs.push(`${e.id} and ${seen.get(e.number)} share the number ${e.number}`);
      seen.set(e.number, e.id);
    }
    assert.deepEqual(errs, [], `${file}:\n  ${errs.join('\n  ')}`);
  });
}

test('AC47: the same records always give the same numbers (read twice, and with every list of records handed in reverse order)', () => {
  const errs = [];
  for (const { data } of all) {
    const a = readOf(data, 'n1');
    const b = readOf(data, 'n2');
    const rev = JSON.parse(JSON.stringify(data));
    for (const p of rev.projects) for (const [k, v] of Object.entries(p)) if (Array.isArray(v)) p[k] = [...v].reverse();
    const c = readOf(rev, 'reversed');
    for (const [name, other] of [['a second read', b], ['the records in reverse order', c]]) {
      const m = new Map(other.map((e) => [e.id, e.number]));
      for (const e of a) {
        if (!m.has(e.id)) errs.push(`${data.case}: ${e.id} missing from ${name}`);
        else if (m.get(e.id) !== e.number) errs.push(`${data.case}: ${e.id} is ${e.number}, and ${m.get(e.id)} in ${name}`);
      }
    }
  }
  assert.deepEqual(errs, []);
});

test('AC47: taking away the newest commit changes no other event\'s number (only a record with an earlier time can move the numbers after it)', () => {
  const full = readOf(history.data, 'full');
  const commits = history.data.projects[0].commits;
  const newest = [...commits].sort((x, y) => Date.parse(y.commit.author.date) - Date.parse(x.commit.author.date))[0];
  const less = JSON.parse(JSON.stringify(history.data));
  less.projects[0].commits = less.projects[0].commits.filter((c) => c.sha !== newest.sha);
  const fewer = readOf(less, 'less-newest');
  const m = new Map(fewer.map((e) => [e.id, e.number]));
  const gone = full.filter((e) => String(e.source).includes(newest.sha) || e.id.includes(newest.sha));
  const latest = Math.max(...full.map(when).filter((t) => !Number.isNaN(t)));
  const errs = [];
  for (const e of full) {
    if (gone.includes(e)) continue;
    if (!m.has(e.id)) continue; // an event that only the newest commit stated
    if (when(e) >= latest) continue; // an event at the same moment as the newest
    if (m.get(e.id) !== e.number) errs.push(`${e.id}: ${e.number} with the newest commit ${newest.sha.slice(0, 8)}, ${m.get(e.id)} without it`);
  }
  assert.deepEqual(errs, []);
});

test('AC47: a record that shows up with an earlier time moves only the numbers after it', () => {
  const full = readOf(history.data, 'full');
  const commits = history.data.projects[0].commits;
  const sorted = [...commits].sort((x, y) => Date.parse(x.commit.author.date) - Date.parse(y.commit.author.date));
  const mid = sorted[Math.floor(sorted.length / 2)];
  const less = JSON.parse(JSON.stringify(history.data));
  less.projects[0].commits = less.projects[0].commits.filter((c) => c.sha !== mid.sha);
  const fewer = readOf(less, 'less-mid');
  const m = new Map(fewer.map((e) => [e.id, e.number]));
  const cut = Date.parse(mid.commit.author.date);
  const errs = [];
  for (const e of full) {
    const t = when(e);
    if (Number.isNaN(t) || t >= cut || !m.has(e.id)) continue;
    if (m.get(e.id) !== e.number) errs.push(`${e.id} (before ${mid.sha.slice(0, 8)}): ${e.number} with that commit, ${m.get(e.id)} without it`);
  }
  assert.deepEqual(errs, []);
});
