// join-test: S-018/J9
// J9 — the device log -> its weekly commit -> the unseen count (specs/S-018.md line 426; V8; AC26, AC41).
// Three sides: the desk writing the log (kind `device-log`: what the desk showed, frame by frame, in; the
// log's lines out), the weekly link (kind `device-log-link`: the moment and the device in; the path and
// the prefilled link out), and the count reading every version of every file (kind `unseen-count`, on the
// AC41 case, which holds J9's awkward cases). The steps are real (cases/d3-steps); the frames and the logs
// are samples, since no desk has written a device log yet (open point d3-8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runD3, caseByName, isoWeekChicago, lastCompleteWeek, RFC3339, instant, unseen } from './d3-lib.mjs';

const S = caseByName('d3-steps', 'S018-D3-steps').steps;
const show = (x) => JSON.stringify(x);
const t = (m) => new Date(Date.parse('2026-11-17T15:00:00Z') + m * 60000).toISOString().replace('.000Z', 'Z');
const on = (s, changed) => ({ project: s.project, id: s.id, changed_at: changed || s.changed_at });

const FRAMES = [
  { at: t(0), visible: true, lists: [on(S.A), on(S.S6)], signs: [] },
  { at: t(2), visible: true, lists: [on(S.A), on(S.S6), on(S.Q1)], signs: [] },
  { at: t(4), visible: true, lists: [on(S.A), on(S.S6), on(S.Q1)], signs: ['feed'] },
  { at: t(6), visible: true, lists: [on(S.A), on(S.S6), on(S.Q1)], signs: ['feed', S.Q33.project] },
  { at: t(8), visible: true, lists: [on(S.A), on(S.Q1)], signs: [S.Q33.project] },
  { at: t(10), visible: false, lists: [], signs: [] },
  { at: t(30), visible: true, lists: [on(S.A), on(S.Q1), on(S.PR66)], signs: [] },
  { at: t(32), visible: true, lists: [on(S.A), on(S.Q1), on(S.PR66, t(31))], signs: [] },
];

function writeLog() {
  const r = runD3({ case: 'S018-D3-J9-device-log', kind: 'device-log', device: 'iphone', frames: FRAMES,
    about: 'the desk\'s log of eight frames', spec: ['J9 line 426', 'AC26 line 190'] });
  if (!Array.isArray(r.lines)) throw new Error('result.lines is not a list (d3-README.md, kind device-log)');
  return r.lines;
}

test('J9/AC26: the log\'s lines are J9\'s form, and hold only visible, hidden, shown, stopped, resumed and list (never the last look)', () => {
  const errs = [];
  for (const l of writeLog()) {
    if (!RFC3339.test(String(l.at))) errs.push(`${show(l)}: at`);
    if (!['visible', 'hidden', 'shown', 'stopped', 'resumed', 'list'].includes(l.event)) errs.push(`${show(l)}: event`);
    const allowed = { visible: ['at', 'event'], hidden: ['at', 'event'], shown: ['at', 'event', 'project', 'id', 'changed_at'], stopped: ['at', 'event', 'scope'], resumed: ['at', 'event', 'scope'], list: ['at', 'event', 'project', 'rows_ms', 'confirmed_ms', 'set', 'refused', 'none_early', 'put_right', 'put_right_open'] }[l.event] || [];
    for (const k of Object.keys(l)) if (!allowed.includes(k)) errs.push(`${show(l)}: field "${k}" is not J9's for ${l.event} (the log never holds the last look)`);
  }
  assert.deepEqual(errs, []);
});

test('J9/AC26: `shown` is written the first time each (project, id, changed_at) is shown, again when changed_at moves (a pull request\'s second spell), and only while visible', () => {
  const shown = writeLog().filter((l) => l.event === 'shown').map((l) => `${l.id}|${instant(l.changed_at)}|${instant(l.at)}`);
  const want = [
    `${S.A.id}|${instant(S.A.changed_at)}|${instant(t(0))}`, `${S.S6.id}|${instant(S.S6.changed_at)}|${instant(t(0))}`,
    `${S.Q1.id}|${instant(S.Q1.changed_at)}|${instant(t(2))}`, `${S.PR66.id}|${instant(S.PR66.changed_at)}|${instant(t(30))}`,
    `${S.PR66.id}|${instant(t(31))}|${instant(t(32))}`];
  assert.deepEqual(shown.sort(), want.sort());
});

test('J9/AC26: `stopped` when the "Stopped since" banner (scope feed) or a project\'s "Can\'t read since" line (scope its repository) first shows, `resumed` when it goes; visible and hidden as the desk is shown and hidden', () => {
  const ls = writeLog();
  const sr = ls.filter((l) => l.event === 'stopped' || l.event === 'resumed').map((l) => `${l.event}|${l.scope}|${instant(l.at)}`);
  const optional = `resumed|${S.Q33.project}|${instant(t(10))}`; // J9 lets a `stopped` line last to the next `hidden` line
  const required = [`stopped|feed|${instant(t(4))}`, `resumed|feed|${instant(t(8))}`, `stopped|${S.Q33.project}|${instant(t(6))}`];
  assert.deepEqual(sr.filter((x) => x !== optional).sort(), required.sort(), 'feed stopped at t+4 and resumed at t+8; the project\'s line stopped at t+6');
  const vh = ls.filter((l) => l.event === 'visible' || l.event === 'hidden').map((l) => `${l.event}|${instant(l.at)}`);
  for (const w of [`visible|${instant(t(0))}`, `hidden|${instant(t(10))}`, `visible|${instant(t(30))}`]) assert.ok(vh.includes(w), `no ${w} line`);
});

// The weekly link (J9; AC26; AC60's This week's log): the last complete ISO week on Chicago's clock, never
// the week in progress, to the portfolio at value/P-005/<yyyy>-W<ww>-<device>.jsonl, the same on every day.
// Round 1's C3-H: the device's log spans weeks 47, 48 and 49 (lines at each week's edges on Chicago's clock);
// the link's file contents (GitHub's new-file `value`) must be exactly the last complete week's lines, and the
// link is the same on 25 and 29 November (both in week 48, so both commit week 47).
const LOG = [
  { at: '2026-11-16T05:59:59Z', event: 'visible' }, // Sunday 15 November 23:59:59 in Chicago: week 46
  { at: '2026-11-16T06:00:00Z', event: 'visible' }, // Monday 16 November 00:00 in Chicago: week 47
  { at: '2026-11-18T14:00:00Z', event: 'shown', project: 'shumpmaster/Service-Desk', id: 'P-005-stop-6', changed_at: '2026-11-17T02:54:43Z' },
  { at: '2026-11-18T14:05:00Z', event: 'hidden' },
  { at: '2026-11-23T05:59:59Z', event: 'hidden' }, // Sunday 22 November 23:59:59 in Chicago: week 47
  { at: '2026-11-23T06:00:00Z', event: 'visible' }, // week 48
  { at: '2026-11-25T15:00:00Z', event: 'hidden' },
  { at: '2026-11-30T06:00:00Z', event: 'visible' }, // week 49
];
const lineKey = (l) => `${instant(l.at)}|${l.event}|${l.id || ''}`;
test('J9/AC26: the prefilled link commits the last complete week (Chicago time) to the portfolio at value/P-005/<yyyy>-W<ww>-<device>.jsonl, holding exactly that week\'s lines, never the week in progress', () => {
  const moments = ['2026-11-23T05:30:00Z', '2026-11-23T06:30:00Z', '2026-11-25T18:00:00Z', '2026-11-29T23:00:00Z', '2026-12-01T12:00:00Z', '2027-01-01T12:00:00Z'];
  const errs = [];
  const urls = {};
  for (const now of moments) {
    const lines = LOG.filter((l) => instant(l.at) <= Date.parse(now));
    const r = runD3({ case: `S018-D3-J9-link-${now}`, kind: 'device-log-link', now, device: 'iphone', lines,
      about: 'the weekly link, the device log spanning weeks 46 to 49', spec: ['J9 line 426', 'AC26 line 190', 'AC60 line 194'] });
    const week = lastCompleteWeek(Date.parse(now));
    const path = `value/P-005/${week}-iphone.jsonl`;
    urls[now] = r.url;
    if (r.path !== path) errs.push(`${now}: path ${show(r.path)}, not ${path} (the week in progress is ${isoWeekChicago(Date.parse(now))})`);
    let u = null;
    try { u = new URL(r.url); } catch { /* not a URL */ }
    const ok = u && u.origin === 'https://github.com' && /^\/shumpmaster\/portfolio\/new\//.test(u.pathname)
      && (decodeURIComponent(u.pathname).endsWith('/' + path) || [decodeURIComponent(u.pathname.replace(/^\/shumpmaster\/portfolio\/new\/[^/]+\/?/, '')), u.searchParams.get('filename')].filter(Boolean).join('/') === path);
    if (!ok) { errs.push(`${now}: url ${show(r.url)} is not GitHub's new-file page in the portfolio for ${path}`); continue; }
    const value = u.searchParams.get('value');
    if (value === null) { errs.push(`${now}: the link fills no file contents (\`value\`)`); continue; }
    let got;
    try { got = value.split('\n').filter((x) => x.trim()).map((x) => JSON.parse(x)); } catch (e) { errs.push(`${now}: the link's contents are not JSON lines: ${e.message}`); continue; }
    const want = lines.filter((l) => isoWeekChicago(instant(l.at)) === week).map(lineKey).sort();
    if (show(got.map(lineKey).sort()) !== show(want)) errs.push(`${now}: the link holds ${show(got.map(lineKey))}, not exactly week ${week}'s lines ${show(want)}`);
  }
  if (urls['2026-11-25T18:00:00Z'] !== urls['2026-11-29T23:00:00Z']) errs.push('the link on 25 November and on 29 November (both in week 48) differ: J9 "the same on every day" of a week');
  assert.deepEqual(errs, []);
});

// The count's side of J9, on the AC41 case.
test('J9: the count reads every version of each file and every device: a line only an earlier version held still counts, a second device\'s line counts', () => {
  const r = unseen();
  assert.ok(r.covered.some((x) => x.id === 'P-003-stop-6'), 'P-003-stop-6 is shown only in the first version of 2026-W47-iphone.jsonl, committed before its week ended');
  assert.ok(r.covered.some((x) => x.id === 'P-005-stop-6'), 'P-005-stop-6 is shown only in the ipad\'s file');
});
test('J9: a missing week is listed and counts nothing as shown; an empty file is a week with nothing shown, not a missing log', () => {
  const r = unseen();
  assert.deepEqual([...r.missing_weeks].sort(), ['2026-W48']);
  assert.ok(r.misses.some((x) => x.id === 'P-001-dor-4'), 'the step due in the empty week, not sent in time, is a miss');
});
test('J9: a `stopped` line with no `resumed` line lasts until the next `hidden` line', () => {
  assert.ok(unseen().banner.some((x) => x.id === 'question:P-002-design-gate'));
});
test('J9: a pull request shown in its first spell is not shown in its second', () => {
  const r = unseen();
  assert.ok(r.misses.some((x) => x.id === 'pr:65' && instant(x.start) === instant('2026-11-20T12:00:00Z')));
});
