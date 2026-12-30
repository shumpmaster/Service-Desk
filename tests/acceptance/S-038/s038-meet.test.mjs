// S-038 AC1 and AC3, S-027 AC2 and S-032 AC5: the grey goes once all is read, whenever a file ends. The old records, or the list whose
// first piece is drawn, end before, during and after each turn of the page's worker, on Service-Desk's own history one push after its
// list. "During" is made certain: what the worker says is held back until the file is in (s038-meet.mjs). README.md says at which
// moments the desk at 4f298ce2 stays grey. Check author, from specs/S-038.md (frozen 2026-12-27), blind to the build.
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scratch } from '../S-027/s027-projects.mjs';
import { strays } from './s038-desk.mjs';
import { wrongly } from './s038-early-cases.mjs';
import { keep, kept } from './s038-meet-given.mjs';

const ONE = fileURLToPath(new URL('./s038-meet-one.mjs', import.meta.url));
const run = (dir, o) => new Promise((k, no) => { const c = spawn(process.execPath, ['--max-old-space-size=5000', ONE, dir, JSON.stringify(o)], { stdio: ['ignore', 'pipe', 'pipe'] }); let out = ''; let err = ''; c.stdout.setEncoding('utf8'); c.stdout.on('data', (x) => { out += x; }); c.stderr.on('data', (x) => { err += x; }); c.on('close', () => { try { k(JSON.parse(out.trim().split('\n').at(-1))); } catch { no(new Error(`the setting: an opening gave nothing: ${err.slice(-800)}`)); } }); });
// The file's end: after which piece of work was told or done, and how many ms; from which piece on the worker's words are held, and how long.
const at = (on, n, ms, from = null, ms2 = 0) => ({ on, n, ms, hold: from && { n: from, ms: ms2 } });
const MOMENTS = {
  reads: [at('told', 1, 0, 2, 4000), at('told', 1, 300, 1, 4000), at('told', 2, 0, 2, 300), at('told', 2, 0, 2, 800), at('told', 2, 0, 2, 1300), at('told', 2, 0, 2, 2000), at('told', 2, 0, 2, 4000), at('told', 2, 1500, 2, 300), at('told', 2, 1500, 2, 4000), at('took', 2, 0), at('took', 2, 1500)],
  list: [at('told', 1, 0, 1, 300), at('told', 1, 0, 1, 3000), at('told', 1, 0, 2, 3000), at('told', 2, 0, 2, 300), at('told', 2, 0, 2, 1000), at('told', 2, 0, 2, 3000), at('took', 2, 0)],
};
const says = ({ on, n, ms, hold }) => `${ms} ms after piece ${n} was ${on === 'told' ? 'given to the worker' : 'done'}, ${hold ? `its words from piece ${hold.n} on ${hold.ms} ms later` : 'nothing held back'}`;
// The records: the words and the links the full reading gives, and in them the state and the sources of the full list's data.
const short = (id) => id.split('/').slice(2).join('/').slice(-60); const web = (e) => [e.source, ...(e.supported_by || [])].filter((x) => /^https:/.test(x));
function sources(cards, { cards: full, facts }) { const e = []; for (const [id, c] of Object.entries(cards)) { const f = full[id]; const x = facts.get(id); if (!f || !x) { e.push(`${short(id)}: confirmed, and not in the full reading`); continue; } if (c.says !== f.says) e.push(`${short(id)}: its record's words differ from the full reading's`); if (c.links.join() !== f.links.join()) e.push(`${short(id)}: its record's links differ: ${c.links.filter((l) => !f.links.includes(l)).join(', ') || 'one is missing'}`); if (!c.says.includes(x.state_word)) e.push(`${short(id)}: its state isn't "${x.state_word}"`); const lost = web(x).filter((l) => !c.links.includes(l)); if (lost.length) e.push(`${short(id)}: a source is missing: ${lost[0]}`); } return e; }
// What is wrong with an opening. `end`: the full reading: `drawn`, its newest twenty rows, for the finished page; `all`, sixty, and
// their records, for each step confirmed on the way, as a page still being checked draws older ones; `facts`, the full list's own data.
// The page keeps the row of a step whose record was opened, so those this check opened itself may stand beside the twenty.
const judge = (o, end) => [...(o.ended === null ? ['still grey 50 seconds after everything was in'] : []), ...(o.looks.at(-1).head ? ['the list\'s first piece still stands for the whole'] : []), ...strays(new Map(o.rows.filter(([id]) => end.drawn.has(id) || !o.opened.includes(id))), end.drawn), ...wrongly([{ what: 'finished', sure: o.rows.map(([, x]) => ({ ...x, checked: true })) }], end.all), ...wrongly(o.looks.map((l) => ({ ...l, what: `after ${l.t} ms` })), end.all), ...sources(o.cards, end)];

describe('S-038, two arrivals that fall together', { concurrency: 1 }, () => {
  let dirs; let end;
  before(async () => { assert.ok(process.env.S018_CLONES, 'set S018_CLONES to the folder that holds the clones of the three projects (README.md)'); dirs = await keep(fs.mkdtempSync(path.join(scratch(), 'meet-')), process.env.S018_CLONES); const o = await run(dirs.full, { earlier: 2 }); assert.ok(o.ended !== null && o.rows.length >= 20 && o.all.length >= 60, 'the setting: the full reading'); end = { drawn: new Map(o.rows), all: new Map(o.all), cards: o.cards, facts: new Map(kept(dirs.full).set.open('list').built.value.events.map((e) => [e.id, e])) }; assert.deepEqual(sources(o.cards, end), [], 'the setting: the full reading\'s records and its list\'s data'); }, { timeout: 900000 });
  for (const [part, l] of Object.entries(MOMENTS)) test(`S-038 AC1, AC3${part === 'list' ? ', S-032 AC5' : ''}: ${part === 'reads' ? 'the old records come in' : 'the whole list takes its first piece\'s place'} before, during and after the worker's turns: the grey goes, the rows are right, and none was confirmed wrongly`, { timeout: 1800000 }, async (t) => {
    const red = []; let tried = null;
    for (const m of l) {
      const o = await run(dirs.list, { end: { part, on: m.on, n: m.n, ms: m.ms }, hold: m.hold, drawn: [...end.drawn.keys()] }); const what = says(m); assert.ok(o.sent && o.file !== null, `the setting: the file was never asked for, or its moment never came: ${what}`);
      if (m.hold) { const told = o.seen.find(([k, n]) => k === 'told' && n === m.hold.n); assert.ok(told && o.said > o.file, `the setting: that turn never began: ${what}`); } if (part === 'list') assert.ok(o.looks.some((x) => x.head && x.rows && x.t < o.file), `the setting: the first piece was never drawn alone: ${what}`);
      const e = judge(o, end); t.diagnostic(`${what}: ${Object.values(o.cards).filter((c) => c.t !== null).length} older steps confirmed on the way; ${o.ended === null ? 'STILL GREY' : `grey gone ${((o.ended - Math.max(o.file, o.said)) / 1000).toFixed(1)} s after`}`); if (e.length) red.push(`${what}: ${e.slice(0, 3).join('; ')}`); else tried ??= o;
    }
    if (tried) for (const [what, f] of Object.entries({ 'still grey': (x) => { x.ended = null; }, 'a row missing': (x) => { x.rows.pop(); }, 'a step confirmed wrongly in between': (x) => { const y = x.looks.at(-1).sure[0]; x.looks[0].sure = [{ ...y, says: `${y.says} otherwise` }]; }, 'the first piece left standing': (x) => { x.looks.at(-1).head = true; } })) { const x = structuredClone(tried); f(x); assert.ok(judge(x, end).length, `the check itself: the planted fault "${what}" isn't found`); }
    assert.deepEqual(red, []);
  });
  // The page confirms no step whose own building differs from the list's, so the wrong words stand in the new records too.
  test('the check itself: a wrong step among rows 21 to 60, confirmed on the way, is found by its words, its state and its source', { timeout: 300000 }, async (t) => {
    const id = [...end.all.keys()].find((x) => x.includes('/merge/d591543d')); const at_ = [...end.all.keys()].indexOf(id); assert.ok(id && !end.drawn.has(id), 'the setting: the step among rows 21 to 60'); const mine = (o) => judge(o, end).filter((x) => x.includes(short(id)));
    const go = (wrong) => run(dirs.list, { end: { part: 'reads', on: 'told', n: 2, ms: 8000 }, drawn: [...end.drawn.keys()], wrong }); const o = await go(['The plan the owner approved as option A is frozen.', 'The plan the owner approved as option B is frozen.']); const good = await go(null);
    for (const x of [o, good]) assert.ok(x.opened.includes(id) && x.looks.some((l) => l.grey && l.sure.some((r) => r.id === id)), 'the setting: the step was not confirmed on the way');
    const e = mine(o); t.diagnostic(`row ${at_ + 1} of the full reading: ${e.map((x) => x.slice(0, 330)).join(' | ')}`); assert.ok(e.some((x) => /option B.*in full.*option A/.test(x)), 'its row\'s wrong words are not found'); assert.ok(e.some((x) => /record's words differ/.test(x)), 'its record\'s wrong words are not found'); assert.deepEqual(judge(good, end), [], 'the same opening with the right list');
    for (const [what, re, f] of [['another state', /its state isn't/, (c) => { c.says = c.says.replace('Merged', 'Closed'); }], ['another source', /a source is missing/, (c) => { c.links = c.links.map((l) => l.replace(/commit\/[0-9a-f]{40}/, `commit/${'a'.repeat(40)}`)); }]]) { const x = structuredClone(good); f(x.cards[id]); assert.ok(mine(x).some((y) => re.test(y)), `the check itself: "${what}" isn't found`); }
  });
});
