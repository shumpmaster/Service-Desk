// AC46 (specs/S-018.md lines 197-209; D1; M6): when M6 is offered for acceptance, E2's result file
// holds one row for each of the key's eleven kinds and each of J4's six waiting kinds, each row marking
// kind, state, who and time as carried, reconstructed or not recorded and naming the record read; and
// every field marked reconstructed or not recorded has the owner's ruling beside it, in the rows A to I
// of AC46's table, none of them "awaiting".
//
// Written from the spec alone: the Check author did not open the result file. It is read here, at check
// time, by the rows and lines the criterion's table cites (E2 result lines :34 to :50, a row per kind, and
// its column per J1 field, experiments/P-005-E2.md line 19). If its form differs from what those lines
// say, this check fails and says where: README open point 7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readRecord, specText } from './s018-lib.mjs';

const RESULT = 'docs/handover/experiments/P-005-E2-result.md';
// AC46's table cites these result lines for these rows (rows A to I; J1 "Who acted" lines 397-405).
const ROWS = { 34: 'branch', 35: 'commit', 36: 'pull request', 37: 'check', 38: 'review', 39: 'merge', 40: 'deploy',
  41: 'gate', 42: 'decision', 43: 'research', 44: 'stop', 45: 'card', 46: 'question', 47: 'gate', 48: 'pull request',
  49: 'deploy', 50: 'handover' };
// Where AC46's table puts a ruling beside a kind, state, who or time cell marked reconstructed or not recorded:
// row D (:34 state, who, time; :35 state; :48 who; :49 state), row E (:34 kind) and row C (:50, all seven cells).
// Round 1's finding C1-C: every J1 field column of E2's table, the seven of the handover row (row C:
// "all seven cells"): kind, state, who, time, piece of work, milestones and project. Row A rules on the
// milestones of :35, :41, :42, :44, :45 and :47; row B on :43's; row D on the 20 reconstructed cells it
// lists; row E on :34's kind and the milestones of :35, :36 and :41; row C on :50's seven.
const SEVEN = ['kind', 'state', 'who', 'time', 'piece', 'milestones', 'project'];
// Each ruled cell is held to its row's mark (round 2's finding C1-P): rows A, B and C accept
// `not recorded`, rows D and E `reconstructed` (AC46's table, its "Mark" column).
const RULINGS = [
  ['A', 'not recorded', { 41: ['milestones'], 47: ['milestones'], 42: ['milestones'], 44: ['milestones'], 45: ['milestones'], 35: ['milestones'] }],
  ['B', 'not recorded', { 43: ['milestones'] }],
  ['C', 'not recorded', { 50: SEVEN }],
  ['D', 'reconstructed', { 34: ['state', 'who', 'time', 'piece', 'milestones'], 35: ['state', 'piece'], 36: ['piece'], 37: ['piece', 'milestones'],
    38: ['piece', 'milestones'], 39: ['piece'], 40: ['piece', 'milestones'], 48: ['who', 'piece'], 49: ['state', 'piece', 'milestones'] }],
  ['E', 'reconstructed', { 34: ['kind'], 35: ['milestones'], 36: ['milestones'], 41: ['milestones'] }],
];
// RULED[line][field] = the marks the rows that rule on that cell accept, with the rows' letters.
const RULED = {};
for (const [row, mark, cells] of RULINGS) {
  for (const [n, fs] of Object.entries(cells)) {
    for (const f of fs) {
      RULED[n] = RULED[n] || {};
      RULED[n][f] = RULED[n][f] || { marks: [], rows: [] };
      if (!RULED[n][f].marks.includes(mark)) RULED[n][f].marks.push(mark);
      RULED[n][f].rows.push(row);
    }
  }
}
const FOUR = ['kind', 'state', 'who', 'time'];
// A J1 field's column heading: the field's name, or for the piece of work its words.
const HEAD = { piece: ['piece of work', 'piece'], milestones: ['milestones', 'milestone'] };

function ac46Table() {
  const L = specText().split('\n');
  const i = L.findIndex((l) => l.startsWith('- **AC46**'));
  assert.ok(i >= 0, 'AC46 not found');
  const rows = [];
  for (let k = i + 1; k < L.length && !L[k].startsWith('- **AC'); k++) {
    const m = /^\s*\| ([A-I]) \| (.*) \| (.*) \| (.*) \|\s*$/.exec(L[k]);
    if (m) rows.push({ row: m[1], fields: m[2], mark: m[3], ruling: m[4] });
  }
  return rows;
}

test('AC46: the table has rows A to I, none awaiting, each naming a ruling record that is on the main branch', () => {
  const rows = ac46Table();
  assert.deepEqual(rows.map((r) => r.row), ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']);
  const errs = [];
  for (const r of rows) {
    if (/awaiting/i.test(r.ruling)) errs.push(`row ${r.row} awaits a ruling: M6 is not offered while any row awaits`);
    const recs = [...r.ruling.matchAll(/decisions\/questions\/[A-Za-z0-9._-]+\.md/g)].map((m) => m[0]);
    if (!recs.length) errs.push(`row ${r.row} names no ruling record`);
    for (const p of recs) if (!readRecord(p)) errs.push(`row ${r.row}: ${p} is neither in the checkout nor on origin/main`);
  }
  assert.deepEqual(errs, []);
});

function resultLines() {
  const abs = path.join(ROOT, RESULT);
  assert.ok(fs.existsSync(abs), `does not exist yet: ${RESULT} is not in this checkout (it is on item/P-005 since 6fdd48c3; this check reads it where M6 is offered)`);
  return fs.readFileSync(abs, 'utf8').split('\n');
}
const cellsOf = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
function columns(L) {
  // The header row of the table that holds line 34: the nearest line above it that starts with "|" and
  // is followed by a separator row.
  for (let i = 33; i > 0; i--) {
    if (L[i - 1].trim().startsWith('|') && /^\s*\|[\s:|-]+\|\s*$/.test(L[i] || '')) {
      const h = cellsOf(L[i - 1]).map((c) => c.toLowerCase().replace(/[`*]/g, ''));
      const col = {};
      // The first column is the row label (the row's kind name); each J1 field's column is found among
      // the columns after it, so the J1 `kind` field's column is never the row label (brief 1c).
      const named = (c, f) => c === f || c.startsWith(f + ' ') || c.startsWith(f + ' (') || c === `${f}s`;
      for (const f of SEVEN) col[f] = h.findIndex((c, k) => k > 0 && (HEAD[f] || [f]).some((w) => named(c, w)));
      return { header: i, col };
    }
  }
  return null;
}
// A cell's marks, by the fixed form (experiments/P-005-E2.md:19): `carried: <record>`,
// `reconstructed: <records>` or `not recorded`. A cell holding more than one event (AC46 row E) gives
// each its own mark, its parts split at ";" or "<br>", a part optionally led by its event's name and ":".
// Text in brackets is a note, and words in a note are never a mark (brief 1c).
// Each marked part: its mark and the text after it (the record it names) (brief 1d).
function markedParts(cell) {
  let v = String(cell).replace(/[`*]/g, '');
  for (let k = 0; k < 5; k++) v = v.replace(/\([^()]*\)|\[[^\[\]]*\]/g, ' ');
  const parts = [];
  for (const part of v.split(/;|<br\s*\/?>/i)) {
    const m = /^\s*(?:[^:]{1,60}?:\s+)??(carried\s*:|reconstructed\s*:|not recorded)(.*)$/i.exec(part);
    if (m) parts.push({ mark: m[1].toLowerCase().replace(/\s*:$/, ''), rest: m[2].trim() });
  }
  return parts;
}
function marksOf(cell) {
  return markedParts(cell).map((p) => p.mark);
}

test('AC46: E2\'s result holds a row for each of the eleven kinds and the six waiting kinds, each marking kind, state, who and time and naming the record read', () => {
  const L = resultLines();
  const t = columns(L);
  assert.ok(t, `${RESULT}: no table header found above line 34`);
  const miss = FOUR.filter((f) => t.col[f] < 0);
  assert.deepEqual(miss, [], `${RESULT}:${t.header}: no column for ${miss.join(', ')}`);
  const errs = [];
  for (const [n, kind] of Object.entries(ROWS)) {
    const line = L[Number(n) - 1] || '';
    if (!line.trim().startsWith('|')) { errs.push(`:${n} (${kind}) is not a table row`); continue; }
    const c = cellsOf(line);
    if (!c[0].toLowerCase().includes(kind)) errs.push(`:${n}: its first cell ${JSON.stringify(c[0])} does not name ${kind}`);
    for (const f of FOUR) {
      const v = (c[t.col[f]] || '').replace(/[`*]/g, '');
      // Every mark the cell holds is read, one per event (AC46 row E: a cell may hold two events).
      const parts = markedParts(v);
      if (!parts.length) errs.push(`:${n} (${kind}) ${f}: ${JSON.stringify(v.slice(0, 80))} is not marked carried, reconstructed or not recorded`);
      for (const q of parts) if (q.mark !== 'not recorded' && !q.rest) errs.push(`:${n} (${kind}) ${f}: a part marked ${q.mark} names no record`);
    }
  }
  assert.deepEqual(errs, []);
});

test('AC46: every field cell (kind, state, who, time, piece of work, milestones, project) marked reconstructed or not recorded has the owner\'s ruling beside it (a row of AC46\'s table)', () => {
  const L = resultLines();
  const t = columns(L);
  assert.ok(t, `${RESULT}: no table header found above line 34`);
  const miss = SEVEN.filter((f) => t.col[f] < 0);
  assert.deepEqual(miss, [], `${RESULT}:${t.header}: no column for ${miss.join(', ')} (AC46 row C names seven field cells per row)`);
  const errs = [];
  for (const n of Object.keys(ROWS)) {
    const c = cellsOf(L[Number(n) - 1] || '');
    for (const f of SEVEN) {
      const marks = marksOf(c[t.col[f]] || '').filter((m) => m !== 'carried');
      const rule = (RULED[n] || {})[f];
      if (marks.length && !rule) {
        errs.push(`:${n} (${ROWS[n]}) ${f} is marked ${marks[0]}, and no row of AC46's table rules on it`);
        continue;
      }
      for (const m of new Set(marks)) {
        if (!rule.marks.includes(m)) errs.push(`:${n} (${ROWS[n]}) ${f} is marked ${m}, but AC46's row ${rule.rows.join(' and ')} accepts it ${rule.marks.join(' or ')} only`);
      }
    }
  }
  assert.deepEqual(errs, []);
});

test('AC46: no waiting kind, and none of the eleven, lacks a record of its time and who (the handover kind excepted by ruling 4A)', () => {
  const L = resultLines();
  const t = columns(L);
  assert.ok(t);
  const errs = [];
  for (const n of Object.keys(ROWS).filter((k) => k !== '50')) {
    const c = cellsOf(L[Number(n) - 1] || '');
    for (const f of ['who', 'time']) {
      const v = (c[t.col[f]] || '').replace(/[`*]/g, '').trim().toLowerCase();
      if (v === 'not recorded' || v.startsWith('not recorded') && !/carried|reconstructed/.test(v)) errs.push(`:${n} (${ROWS[n]}) has no record of its ${f}: M6 is not offered and the stop rule applies`);
    }
  }
  assert.deepEqual(errs, []);
});
