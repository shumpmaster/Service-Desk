// S-038 AC5: at every change to the reader all the trial's made-up cases run on its small made-up project, none confirms a
// step wrongly, and each that bit there bites still; before a changed reader goes live, the same at the 20 points of real
// history (S038_HISTORY=1, some two hours). The cases and the program that runs them are the Builder's, brought over from the
// trial (README.md, "The trial's cases"); which must bite, and how, is s038-trial.mjs's. A case that never bit must run and
// proves nothing. Check author, from specs/S-038.md (frozen 2026-12-27). Red today because there is no such program.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scratch } from '../S-027/s027-projects.mjs';
import { KINDS } from './s038-kinds.mjs';
import { MADE, REAL, NEVER, NONE, UNTOUCHED } from './s038-trial.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url)); const TOOL = process.env.S038_TRIAL || path.join(root, 'tests/desk/S-038/cases.mjs');
const ALL = [...new Set([...MADE, ...REAL].map(([n]) => n).concat(NEVER))].sort();
async function runs(on) {
  assert.ok(fs.existsSync(TOOL), 'there is no tests/desk/S-038/cases.mjs yet (README.md, "The trial\'s cases")'); fs.mkdirSync(scratch(), { recursive: true }); const out = path.join(scratch(), `trial-${on}.json`);
  const c = spawn(process.execPath, [TOOL, '--on', on, '--out', out, ...(on === 'history' ? ['--clones', process.env.S018_CLONES || ''] : [])], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }); let said = ''; c.stdout.on('data', (d) => { said += d; }); c.stderr.on('data', (d) => { said += d; }); const code = await new Promise((k) => c.on('close', k)); assert.equal(code, 0, said.slice(-800));
  const { cases } = JSON.parse(fs.readFileSync(out, 'utf8')); fs.rmSync(out); for (const x of cases) assert.ok(typeof x.at === 'string' && x.none === true || typeof x.at === 'string' && Number.isInteger(x.confirmed) && Number.isInteger(x.wrong) && x.without && Number.isInteger(x.otherwise?.rule) && x.otherwise.key, `not in its form: ${JSON.stringify(x).slice(0, 300)}`); return cases;
}
const amiss = (x, how) => (how === 'guards' ? x.without.guards : how === 'notes' ? x.without.notes : (x.without.key || {})[how.slice(4)]) > 0;
// What the run shows, held against the lists: [name, how, where].
export function judge(cases, must) {
  const by = new Map(cases.map((x) => [`${x.name}\n${x.at}`, x])); const quiet = [];
  for (const [name, how, at, least] of must) { if (Array.isArray(at) || least) { const l = cases.filter((x) => x.name === name && (Array.isArray(at) ? at.includes(x.at) : x.at.startsWith(at))); const k = l.filter((x) => !x.none && amiss(x, how)).length; if (k < least) quiet.push(`${name}: bit without ${how} at ${least} points of ${at} at least, and now at ${k}`); continue; } const x = by.get(`${name}\n${at}`); if (!x) quiet.push(`${name} (${at}): not run`); else if (x.none || !amiss(x, how)) quiet.push(`${name} (${at}): bit without ${how}, and no longer does`); }
  return { wrong: cases.flatMap((x) => [...(x.wrong > 0 ? [`${x.name} (${x.at}): ${x.wrong} confirmed wrongly`] : []), ...(x.otherwise?.rule > 0 ? [`${x.name} (${x.at}): ${x.otherwise.rule} untouched by their notes, and otherwise in full`] : [])]), quiet };
}
const lasting = (l) => l.filter((x) => !x[3]?.gone);
describe('S-038, the trial\'s cases', { concurrency: 1 }, () => {
  test('the lists are whole: 78 bite on the made-up project, 89 on real history, 55 never, 147 in all, 19 of them not to be made on the small project', () => {
    assert.deepEqual([MADE.length, REAL.length, NEVER.length, ALL.length, NONE.length], [78, 89, 55, 147, 19]); assert.equal(UNTOUCHED.length, 3); assert.deepEqual(NONE.filter((n) => !ALL.includes(n) || MADE.some(([m]) => m === n)), []); assert.deepEqual([...MADE, ...REAL].filter(([, how]) => !/^(guards|notes)$/.test(how) && !(/^key \S+$/.test(how) && KINDS.includes(how.slice(4)))), []); assert.deepEqual([...MADE, ...REAL].filter(([n]) => NEVER.includes(n)), []);
  });
  test('AC5: every one of the trial\'s cases that can be made runs on the small made-up project, none confirms a step wrongly, and each that bit there bites still', { timeout: 3600000 }, async (t) => {
    const cases = await runs('made-up'); assert.deepEqual(ALL.filter((n) => !cases.some((x) => x.name === n)), [], 'cases not run'); assert.deepEqual(cases.filter((x) => x.none).map((x) => x.name).sort(), [...NONE].sort(), 'cases that couldn\'t be made'); assert.ok(cases.reduce((n, x) => n + (x.confirmed || 0), 0) > 1000, 'the setting: hardly a step confirmed');
    const { wrong, quiet } = judge(cases, lasting(MADE).map(([n, how]) => [n, how, 'made-up'])); assert.deepEqual(wrong, []); assert.deepEqual(quiet, []); const alone = REAL.map(([n]) => n).filter((n) => !MADE.some(([m]) => m === n)); t.diagnostic(`${NEVER.length} cases never bit and prove nothing; ${alone.length} bite on real history alone`);
  });
  test('AC5: before a changed reader goes live: the same at the 20 points of the three projects\' own history', { timeout: 14400000, skip: process.env.S038_HISTORY ? false : 'before going live alone: S038_HISTORY=1' }, async () => {
    const cases = await runs('history'); const must = lasting(REAL).flatMap(([n, how, { 'at least': least, PO, ...at }]) => { const l = Object.entries(at).flatMap(([p, k]) => k.map((i) => `${p} ${i}`)); return [...(least ? [[n, how, l, least]] : l.map((x) => [n, how, x])), ...(PO ? [[n, how, 'PO ', PO]] : [])]; }); assert.equal(new Set(cases.map((x) => x.at)).size, 20, 'the points'); const { wrong, quiet } = judge(cases, must); for (const [n, k, p] of UNTOUCHED) if (!cases.some((x) => x.name === n && x.at.startsWith(p) && !x.none && x.otherwise.key[k] > 0)) quiet.push(`${n}: nothing shows that "${k}" is needed`); assert.deepEqual(wrong, []); assert.deepEqual(quiet, []);
  });
});
