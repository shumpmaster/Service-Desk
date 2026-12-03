// join-test: S-018/J1-rows
// J1's second test (specs/S-018.md line 418, its last sentences): reads the card map's Coverage table
// (docs/design/cards/README.md, the rows of the table under `## Coverage`) and the table "The card map,
// row by row" in this spec (J1, lines 294-395), and fails when a card-map row has no line in this
// spec's table with its family and kind, when this spec's table has a line for no card-map row, when a
// line's source cell is empty, when a line that says "not drawn from records" does not quote that row's
// "Record missing" cell word for word, or when the two tables' counts of rows differ. The card map is
// read from the checkout, or from Service-Desk's origin/main where the checkout does not hold it (the
// design records are on main and not yet on item/P-005, spec line 15). No adapter: this runs now.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readRecord, specText } from './s018-lib.mjs';

const CARDS = 'docs/design/cards/README.md';
const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

function cardRows() {
  const rec = readRecord(CARDS);
  assert.ok(rec, `${CARDS} is neither in the checkout nor on origin/main`);
  const L = rec.text.split('\n');
  const start = L.findIndex((l) => l.trim() === '## Coverage');
  assert.ok(start >= 0, `${rec.from}: no "## Coverage" heading`);
  let header = null;
  const rows = [];
  for (let i = start + 1; i < L.length && !/^## /.test(L[i]); i++) {
    if (!L[i].trim().startsWith('|')) continue;
    const c = cells(L[i]);
    if (!header) { header = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    const row = Object.fromEntries(header.map((h, k) => [h, c[k]]));
    rows.push({ line: i + 1, family: row.Family, kind: row.Kind, missing: row['Record missing'] });
  }
  assert.ok(header && header.includes('Record missing'), `${rec.from}: the Coverage table has no "Record missing" column`);
  return { from: rec.from, rows };
}

function specRows() {
  const L = specText().split('\n');
  const start = L.findIndex((l) => l.includes('**The card map, row by row.**'));
  assert.ok(start >= 0, 'specs/S-018.md: no "The card map, row by row" table');
  const rows = [];
  for (let i = start + 1; i < L.length; i++) {
    const t = L[i].trim();
    if (rows.length && !t.startsWith('|')) break;
    const m = /^\| :(\d+) \| (.*?) \| (.*) \|$/.exec(t);
    if (m) rows.push({ specLine: i + 1, row: Number(m[1]), fk: m[2].trim(), source: m[3].trim() });
  }
  return rows;
}

test('J1-rows: every card-map row has its line in the spec\'s table, and every line names a card-map row', () => {
  const { from, rows } = cardRows();
  const spec = specRows();
  // Not vacuous: both tables must be found and read (round 1's finding C1-I).
  assert.ok(rows.length > 0, `${from}: no row read from the Coverage table`);
  assert.ok(spec.length > 0, 'specs/S-018.md: no line read from "The card map, row by row"');
  const errs = [];
  for (const r of rows) {
    const fk = `${r.family} · ${r.kind}`;
    const hit = spec.filter((s) => s.row === r.line && s.fk === fk);
    if (hit.length !== 1) errs.push(`${from}:${r.line} "${fk}": ${hit.length} lines in the spec's table`);
  }
  for (const s of spec) {
    if (!rows.some((r) => r.line === s.row && `${r.family} · ${r.kind}` === s.fk)) errs.push(`specs/S-018.md:${s.specLine} ":${s.row} ${s.fk}" names no card-map row`);
  }
  assert.deepEqual(errs, []);
  assert.equal(spec.length, rows.length, `the spec's table has ${spec.length} lines, the card map ${rows.length} rows`);
});

test('J1-rows: no line\'s source cell is empty, and each "not drawn from records" line quotes its row\'s "Record missing" cell word for word', () => {
  const { from, rows } = cardRows();
  const spec = specRows();
  assert.ok(rows.length > 0, `${from}: no row read from the Coverage table`);
  assert.ok(spec.length > 0, 'specs/S-018.md: no line read from "The card map, row by row"');
  const errs = [];
  for (const s of spec) {
    if (!s.source) { errs.push(`specs/S-018.md:${s.specLine} :${s.row}: empty source cell`); continue; }
    if (s.source.includes('not drawn from records')) {
      const r = rows.find((x) => x.line === s.row);
      if (r && !s.source.includes(`“${r.missing}”`)) errs.push(`specs/S-018.md:${s.specLine} :${s.row}: does not quote “${r.missing}”`);
    }
  }
  assert.deepEqual(errs, []);
});
