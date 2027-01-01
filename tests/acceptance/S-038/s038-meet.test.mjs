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

const MANY = 301; const TIMES = 5; // the fault doesn't show in every opening: in 2 of 3 by the Builder's count, and then five green in a row would be luck once in 240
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
// On the way (`way`) a record's number in the list is left out: AC3's first point doesn't compare it, as it counts steps still to come.
function sources(cards, { cards: full, facts }, way = false) { const e = []; for (const [id, c] of Object.entries(cards)) { const f = full[id]; const x = facts.get(id); if (!f || !x) { e.push(`${short(id)}: confirmed, and not in the full reading`); continue; } const own = (y) => (way ? y.says.replace(new RegExp(` \\d+ (?=${x.state_word})`), ' ') : y.says); if (own(c) !== own(f)) e.push(`${short(id)}: its record's words differ from the full reading's`); if (c.links.join() !== f.links.join()) e.push(`${short(id)}: its record's links differ: ${c.links.filter((l) => !f.links.includes(l)).join(', ') || 'one is missing'}`); if (!c.says.includes(x.state_word)) e.push(`${short(id)}: its state isn't "${x.state_word}"`); const lost = web(x).filter((l) => !c.links.includes(l)); if (lost.length) e.push(`${short(id)}: a source is missing: ${lost[0]}`); } return e; }
// What is wrong with an opening. `end`: the full reading: `drawn`, its newest twenty rows, for the finished page; `all`, sixty, and
// their records, for each step confirmed on the way, as a page still being checked draws older ones; `facts`, the full list's own data.
// The page keeps the row of a step whose record was opened, so those this check opened itself may stand beside the twenty.
const judge = (o, end) => [...(o.ended === null ? ['still grey 50 seconds after everything was in, and the next check of GitHub comes after 60'] : []), ...(o.looks.at(-1).head ? ['the list\'s first piece still stands for the whole'] : []), ...strays(new Map(o.rows.filter(([id]) => end.drawn.has(id) || !o.opened.includes(id))), end.drawn), ...wrongly([{ what: 'finished', sure: o.rows.map(([, x]) => ({ ...x, checked: true })) }], end.all), ...wrongly(o.looks.map((l) => ({ ...l, what: `after ${l.t} ms` })), end.all), ...sources(o.cards, end), ...sources(o.early, end, true).map((x) => `on the way: ${x}`)];
// How many steps stood confirmed at once while others were grey; and, in words, when the grey went and what the page asked for last.
const onWay = (o) => Math.max(0, ...o.looks.filter((l) => l.grey).map((l) => l.sure.length)); const secs = (ms) => (ms / 1000).toFixed(1);
const went = (o) => `${onWay(o)} steps confirmed on the way; ${o.ended === null ? `STILL GREY ${secs(o.looks.at(-1).t)} s after the opening` : `grey gone ${secs(o.ended)} s after the opening, ${secs(o.ended - Math.max(o.file, o.said))} s after the last arrival`}; asked for last: ${o.asked.map(([p, t]) => `${p} at ${secs(t)} s`).join(', ')}`;

describe('S-038, two arrivals that fall together', { concurrency: 1 }, () => {
  let dirs; let end;
  before(async () => { assert.ok(process.env.S018_CLONES, 'set S018_CLONES to the folder that holds the clones of the three projects (README.md)'); dirs = await keep(fs.mkdtempSync(path.join(scratch(), 'meet-')), process.env.S018_CLONES); const o = await run(dirs.full, { earlier: 2 }); assert.ok(o.ended !== null && o.rows.length >= 20 && o.all.length >= 60, 'the setting: the full reading'); end = { drawn: new Map(o.rows), all: new Map(o.all), cards: o.cards, facts: new Map(kept(dirs.full).set.open('list').built.value.events.map((e) => [e.id, e])) }; assert.deepEqual(sources(o.cards, end), [], 'the setting: the full reading\'s records and its list\'s data'); }, { timeout: 900000 });
  for (const [part, l] of Object.entries(MOMENTS)) test(`S-038 AC1, AC3${part === 'list' ? ', S-032 AC5' : ''}: ${part === 'reads' ? 'the old records come in' : 'the whole list takes its first piece\'s place'} before, during and after the worker's turns: the grey goes, the rows are right, and none was confirmed wrongly`, { timeout: 1800000 }, async (t) => {
    const red = []; let tried = null; let most = 0; let few = 0;
    for (const m of l) {
      const o = await run(dirs.list, { end: { part, on: m.on, n: m.n, ms: m.ms }, hold: m.hold, drawn: [...end.drawn.keys()] }); const what = says(m); assert.ok(o.sent && o.file !== null, `the setting: the file was never asked for, or its moment never came: ${what}`);
      if (m.hold) { const told = o.seen.find(([k, n]) => k === 'told' && n === m.hold.n); assert.ok(told && o.said > o.file, `the setting: that turn never began: ${what}`); } if (part === 'list') assert.ok(o.looks.some((x) => x.head && x.rows && x.t < o.file), `the setting: the first piece was never drawn alone: ${what}`);
      const e = judge(o, end); most = Math.max(most, onWay(o)); few += Object.keys(o.early).length; t.diagnostic(`${what}: ${went(o)}; records opened on the way: ${Object.keys(o.early).length} of the newest twenty, ${Object.values(o.cards).filter((c) => c.t !== null).length} older`); if (e.length) red.push(`${what}: ${e.slice(0, 3).join('; ')}`); else tried ??= o;
    }
    assert.ok(most > 0, 'the setting: in no opening of this part was a step confirmed on the way, so nothing shows that none was confirmed wrongly'); assert.ok(few > 0, 'the setting: no record of the newest twenty was opened on the way');
    if (tried) for (const [what, f] of Object.entries({ 'still grey': (x) => { x.ended = null; }, 'a row missing': (x) => { x.rows.pop(); }, 'a step confirmed wrongly in between': (x) => { const y = x.looks.at(-1).sure[0]; x.looks[0].sure = [{ ...y, says: `${y.says} otherwise` }]; }, 'the first piece left standing': (x) => { x.looks.at(-1).head = true; }, 'a wrong link in a new step\'s record, right again by the end': (x) => { const [id] = end.drawn.keys(); x.early = { [id]: { ...structuredClone(end.cards[id]), links: ['https://example.invalid/'] } }; }, 'a wrong word in a new step\'s record, right again by the end': (x) => { const [id] = end.drawn.keys(); x.early = { [id]: { ...structuredClone(end.cards[id]), says: `${end.cards[id].says} otherwise` } }; } })) { const x = structuredClone(tried); f(x); assert.ok(judge(x, end).length, `the check itself: the planted fault "${what}" isn't found`); }
    assert.deepEqual(red, []);
  });
  // The page asks for the branches 100 at a time. At 65e8f15c the texts to check missed their ride with the fourth page, and the grey stayed
  // until the next minute's check: 301 branches is the first number with four. Nothing is held back here: that build is stuck so by itself.
  test(`S-038 AC1, S-027 AC2: with ${MANY} branches the grey goes within the same minute, in each of ${TIMES} openings`, { timeout: 1800000 }, async (t) => {
    const many = await keep(fs.mkdtempSync(path.join(scratch(), 'many-')), process.env.S018_CLONES, { branches: MANY }); const red = [];
    for (let i = 1; i <= TIMES; i += 1) { const o = await run(many.list, {}); t.diagnostic(`opening ${i}: ${went(o)}`); const e = judge(o, end); if (e.length) red.push(`opening ${i}: ${e.slice(0, 3).join('; ')}`); }
    assert.deepEqual(red, []);
  });
  // The page confirms no step whose own building differs from the list's, so the wrong words stand in the new records too. The page
  // draws its newest twenty rows until someone asks for more, so "Earlier" is tapped twice while the old records are still out; at the
  // end all sixty rows must be those of the full reading.
  test('the check itself: a wrong step among rows 21 to 60, confirmed on the way, is found by its words, its state and its source', { timeout: 300000 }, async (t) => {
    const id = [...end.all.keys()].find((x) => x.includes('/merge/d591543d')); const at_ = [...end.all.keys()].indexOf(id); assert.ok(id && !end.drawn.has(id), 'the setting: the step among rows 21 to 60'); const sixty = { ...end, drawn: end.all }; const mine = (o) => judge(o, sixty).filter((x) => x.includes(short(id)));
    const go = (wrong) => run(dirs.list, { end: { part: 'reads', on: 'told', n: 2, ms: 8000 }, drawn: [...end.drawn.keys()], reach: 2, wrong }); const o = await go(['The plan the owner approved as option A is frozen.', 'The plan the owner approved as option B is frozen.']); const good = await go(null);
    for (const x of [o, good]) assert.ok(x.taps === 2 && x.opened.includes(id) && x.looks.some((l) => l.grey && l.t < x.file && l.sure.some((r) => r.id === id)), 'the setting: the step was not confirmed on the way');
    const e = mine(o); t.diagnostic(`row ${at_ + 1} of the full reading: ${e.map((x) => x.slice(0, 330)).join(' | ')}`); assert.ok(e.some((x) => /option B.*in full.*option A/.test(x)), 'its row\'s wrong words are not found'); assert.ok(e.some((x) => /record's words differ/.test(x)), 'its record\'s wrong words are not found'); assert.deepEqual(judge(good, sixty), [], 'the same opening with the right list');
    for (const [what, re, f] of [['another state', /its state isn't/, (c) => { c.says = c.says.replace('Merged', 'Closed'); }], ['another source', /a source is missing/, (c) => { c.links = c.links.map((l) => l.replace(/commit\/[0-9a-f]{40}/, `commit/${'a'.repeat(40)}`)); }]]) { const x = structuredClone(good); f(x.cards[id]); assert.ok(mine(x).some((y) => re.test(y)), `the check itself: "${what}" isn't found`); }
  });
});
