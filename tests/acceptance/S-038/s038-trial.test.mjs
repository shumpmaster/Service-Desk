// S-038 AC5: at every change to the reader all the trial's made-up cases run on its small made-up project, none confirms a
// step wrongly, and each that bit there bites still; before a changed reader goes live, the same at the 20 points of real
// history (S038_HISTORY=1, some two hours). The cases and the program that runs them are the Builder's, brought over from the
// trial (README.md, "The trial's cases"); which must bite, and how, is s038-trial.mjs's. A case that never bit must run and
// proves nothing. On real history a case may lose places, but not more than half of those it was measured at. Check author, from specs/S-038.md (frozen 2026-12-27). Red today because there is no such program.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { scratch } from '../S-027/s027-projects.mjs';
import { KINDS, REASONED, UNSHOWN } from './s038-kinds.mjs';
import { MADE, REAL, ALONE, GUARDED, NEVER, NONE, UNTOUCHED, places, least as half } from './s038-trial.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url)); const TOOL = process.env.S038_TRIAL || path.join(root, 'tests/desk/S-038/cases.mjs');
const ALL = [...new Set([...MADE, ...REAL].map(([n]) => n).concat(NEVER))].sort();
async function runs(on) {
  assert.ok(fs.existsSync(TOOL), 'there is no tests/desk/S-038/cases.mjs yet (README.md, "The trial\'s cases")'); fs.mkdirSync(scratch(), { recursive: true }); const out = path.join(scratch(), `trial-${on}.json`);
  const c = spawn(process.execPath, [TOOL, '--on', on, '--out', out, ...(on === 'history' ? ['--clones', process.env.S018_CLONES || ''] : [])], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }); let said = ''; c.stdout.on('data', (d) => { said += d; }); c.stderr.on('data', (d) => { said += d; }); const code = await new Promise((k) => c.on('close', k)); assert.equal(code, 0, said.slice(-800));
  const { cases } = JSON.parse(fs.readFileSync(out, 'utf8')); if (process.env.S038_KEEP) fs.copyFileSync(out, path.join(process.env.S038_KEEP, `trial-${on}.json`)); fs.rmSync(out); for (const x of cases) assert.ok(typeof x.at === 'string' && x.none === true || typeof x.at === 'string' && Number.isInteger(x.confirmed) && Number.isInteger(x.wrong) && x.without && Number.isInteger(x.otherwise?.rule) && x.otherwise.key, `not in its form: ${JSON.stringify(x).slice(0, 300)}`); return cases;
}
const amiss = (x, how) => (how === 'guards' ? x.without.guards : how === 'notes' ? x.without.notes : (x.without.key || {})[how.slice(4)]) > 0;
// What the run shows, held against the lists: [name, how, where], or [name or names, how, the places' first letters, at how many at least].
export function judge(cases, must) {
  const by = new Map(cases.map((x) => [`${x.name}\n${x.at}`, x])); const quiet = [];
  for (const [name, how, at, least] of must) { if (least) { const l = cases.filter((x) => [name].flat().includes(x.name) && x.at.startsWith(at)); const k = l.filter((x) => !x.none && amiss(x, how)).length; if (k < least) quiet.push(`${[name].flat().join(', or ')}: must go wrong without ${how} at ${least} points at least, and does at ${k}`); continue; } const x = by.get(`${name}\n${at}`); if (!x) quiet.push(`${name} (${at}): not run`); else if (x.none || !amiss(x, how)) quiet.push(`${name} (${at}): bit without ${how}, and no longer does`); }
  return { wrong: cases.flatMap((x) => [...(x.wrong > 0 ? [`${x.name} (${x.at}): ${x.wrong} confirmed wrongly`] : []), ...(x.otherwise?.rule > 0 ? [`${x.name} (${x.at}): ${x.otherwise.rule} untouched by their notes, and otherwise in full`] : [])]), quiet };
}
const lasting = (l) => l.filter((x) => !x[3]?.gone);
describe('S-038, the trial\'s cases', { concurrency: 1 }, () => {
  test('the lists are whole: 78 bite on the made-up project, 89 on real history, 55 never, 147 in all, 19 of them not to be made on the small project', () => {
    assert.deepEqual([MADE.length, REAL.length, NEVER.length, ALL.length, NONE.length], [78, 89, 55, 147, 19]); assert.equal(UNTOUCHED.length, 3); assert.deepEqual(NONE.filter((n) => !ALL.includes(n) || MADE.some(([m]) => m === n)), []); assert.deepEqual([...MADE, ...REAL].filter(([, how]) => !/^(guards|notes)$/.test(how) && !(/^key \S+$/.test(how) && KINDS.includes(how.slice(4)))), []); assert.deepEqual([...MADE, ...REAL].filter(([n]) => NEVER.includes(n)), []);
    assert.deepEqual([...ALONE, ...GUARDED].flatMap(([n]) => n).filter((n) => !REAL.some(([m]) => m === n)), []); const held = [...REAL, ...ALONE].map(([, how]) => how).filter((h) => h.startsWith('key ')).map((h) => h.slice(4)); assert.deepEqual([...held, ...REASONED, ...UNSHOWN, 'up', 'q'].sort(), [...KINDS].sort(), 'each kind is held once on real history, or has its reason; `up` bites on the made-up project alone, `q` is held by UNTOUCHED');
  });
  test('AC5: every one of the trial\'s cases that can be made runs on the small made-up project, none confirms a step wrongly, and each that bit there bites still', { timeout: 3600000 }, async (t) => {
    const cases = await runs('made-up'); assert.deepEqual(ALL.filter((n) => !cases.some((x) => x.name === n)), [], 'cases not run'); assert.deepEqual(cases.filter((x) => x.none).map((x) => x.name).sort(), [...NONE].sort(), 'cases that couldn\'t be made'); assert.ok(cases.reduce((n, x) => n + (x.confirmed || 0), 0) > 1000, 'the setting: hardly a step confirmed');
    const { wrong, quiet } = judge(cases, lasting(MADE).map(([n, how]) => [n, how, 'made-up'])); assert.deepEqual(wrong, []); assert.deepEqual(quiet, []); const alone = REAL.map(([n]) => n).filter((n) => !MADE.some(([m]) => m === n)); t.diagnostic(`${NEVER.length} cases never bit and prove nothing; ${alone.length} bite on real history alone`);
  });
  test('AC5: before a changed reader goes live: the same at the 20 points of the three projects\' own history', { timeout: 14400000, skip: process.env.S038_HISTORY ? false : 'before going live alone: S038_HISTORY=1' }, async (t) => {
    const cases = await runs('history'); const must = lasting([...REAL, ...ALONE, ...GUARDED]).map(([n, how, a]) => [n, how, '', half(a)]); for (const [n, how, a] of lasting([...REAL, ...ALONE, ...GUARDED])) { const k = cases.filter((x) => [n].flat().includes(x.name) && !x.none && amiss(x, how)).length; if (k < places(a)) t.diagnostic(`fewer places, ${k} of ${places(a)}, ${half(a)} asked: ${[n].flat().join(', or ')} (${how})`); } assert.equal(new Set(cases.map((x) => x.at)).size, 20, 'the points'); for (const at of new Set(cases.map((x) => x.at))) { const here = new Set(cases.filter((x) => x.at === at).map((x) => x.name)); assert.deepEqual(ALL.filter((n) => !here.has(n) && !n.startsWith('key up: ')), [], `cases not run at ${at}; \`up\` alone is the made-up project's`); } const { wrong, quiet } = judge(cases, must); for (const [n, k, p] of UNTOUCHED) if (!cases.some((x) => x.name === n && x.at.startsWith(p) && !x.none && x.otherwise.key[k] > 0)) quiet.push(`${n}: nothing shows that "${k}" is needed`); assert.deepEqual(wrong, []); assert.deepEqual(quiet, []);
  });
});
