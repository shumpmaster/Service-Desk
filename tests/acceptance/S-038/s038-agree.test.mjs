// join-test: S-038/J2
// S-038 AC3 and The bounds ("Wrong: 0"): the phone's early check and the job's full reading give the same step, where what is
// newer could be read two ways (s038-agree.mjs). Each step confirmed before the old records are in is held to both full
// readings: the job's, as its next list shows it, and the page's own at the end. Those two are held to each other for a branch's
// commits. Without a browser. Check author, from specs/S-038.md (frozen 2026-12-27), 31 December 2026, written blind to the build's mend.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, NOW } from './s038-story.mjs';
import { open, setOf, isCut, newest, checkedOf, judge, close, FIRST } from './s038-desk.mjs';
import { filesOf, wrongOf } from './s038-door.mjs';
import { prove, at } from './s038-prove.mjs';
import { CASES, orders, github, jobsPulls, jobs, pages, early, sheetsApart } from './s038-agree.mjs';

after(close);
let base = null; const made = async (s) => { const set = isCut(await setOf(s)); return { s, set, dir: filesOf(set) }; };
const own = new Map(); const given = (c) => { if (!c.before) return (base ||= made(story())); if (!own.has(c)) { const s = story(); c.before(s); own.set(c, made(s)); } return own.get(c); };
const all = (rows) => new Map([...rows].map(([k, r]) => [k, { ...r, checked: true }]));

describe('S-038, the phone\'s early check and the job\'s full reading', { concurrency: 1 }, () => {
  for (const c of CASES) test(`AC3, The bounds: ${c.name}: no step is confirmed otherwise than in the job's full reading or the page's own`, { timeout: 900000 }, async (t) => {
    const { s: was, set } = await given(c); const s = copy(was); const ids = c.newer(s);
    if (c.apart) { const o = orders(s, c.apart); assert.notDeepEqual(o.github, o.topo, 'the setting: Git\'s two orders of the branch\'s commits are one'); }
    const job = await jobs(c, s, ids); const page = await pages(c, s, set, ids); const g = github(c, s); const d = await open(s, set, { hold: ['reads'], before: g.lay });
    // Grey is no fault here: where nothing says that the newest steps are checked, none may be.
    await newest(d, { sure: false }); const mid = await early(d, ids); const n = checkedOf(mid.rows).length; if (!FIRST.test(d.text())) assert.equal(n, 0, 'steps confirmed, and no word of it'); close();
    t.diagnostic(`${n} of ${mid.rows.size} steps confirmed early${ids.length ? `, ${Object.keys(mid.sheets).length} of the ${ids.length} the case is about` : ''}`); if (c.moved) assert.ok(g.told.base, 'the setting: GitHub\'s list of what goes into main was never asked for'); if (c.lost) assert.ok(g.told.lost, 'the setting: GitHub was never asked for the comparison'); for (const x of ids) assert.ok(job.rows.has(x), `the setting: ${x} isn't in the job's reading`);
    if (c.turns) { const [re, key, from, to] = c.turns; const was2 = (await jobs(c, was, [])).rows; const now = [was2, job.rows].map((m) => [...m.values()].find((r) => re.test(r.id))); const is = (v, x) => (x instanceof RegExp ? x.test(v) : v === x); assert.ok(now[0] && now[1] && is(now[0][key], from) && is(now[1][key], to), `the setting: the step doesn't turn: ${JSON.stringify(now.map((r) => r && r[key].slice(-60)))}`); const m = [...mid.rows.values()].find((r) => re.test(r.id)); t.diagnostic(`the step the case is about: ${m ? `${m.checked ? 'checked' : 'grey'}, under "${m.place}"` : 'not drawn'}; in full under "${now[1].place}"`); }
    if (c.apart) assert.deepEqual(g.told.order, orders(s, c.apart).github, 'the setting: the stand-in doesn\'t give the branch\'s commits as GitHub does');
    // The page's own full reading and the job's are held to each other where a branch's commits can be read in two orders. In the other
    // cases they went apart before S-038 too, which is told in the output: S-038 owes that nothing is confirmed early on either's word alone.
    const own = (x) => (x.never ? ['the page\'s own full check never ends: all of it stays grey'] : [...judge(all(x.rows), job.rows), ...sheetsApart(x.sheets, job.sheets, 'in the job\'s')].map((e) => `the page's own full reading, against the job's: ${e}`)); if (!c.apart) for (const e of own(page)) t.diagnostic(e.slice(0, 300));
    const o = { early: mid, page }; const errs = (x) => [...judge(x.early.rows, job.rows).map((e) => `confirmed early, against the job's: ${e}`), ...sheetsApart(x.early.sheets, job.sheets, 'in the job\'s').map((e) => `confirmed early: ${e}`), ...(x.page.never ? [] : [...judge(x.early.rows, x.page.rows).map((e) => `confirmed early, against the page's own: ${e}`), ...sheetsApart(x.early.sheets, x.page.sheets, 'in the page\'s own').map((e) => `confirmed early: ${e}`)]), ...(c.apart ? own(x.page) : [])];
    // Each run shows that the case can turn red: faults planted in what was read must be found.
    const other = (r) => ({ ...r, says: `${r.says} otherwise`, checked: true }); const some = [...job.rows.values()][0]; const plant = { 'a step confirmed otherwise than in the job\'s': (x) => x.early.rows.set(some.id, other(some)), 'a step confirmed that no full reading has': (x) => x.early.rows.set(`${some.id}-none`, { ...some, id: `${some.id}-none`, checked: true }), ...(c.apart ? { 'the page\'s own reading apart from the job\'s': (x) => { x.page.rows.set(some.id, other(some)); } } : {}), ...(ids.length ? { 'a sheet in another order': (x) => { x.early.sheets[ids[0]] = [...job.sheets[ids[0]]].reverse(); } } : {}) };
    for (const [what, f] of Object.entries(plant)) { const x = structuredClone(o); f(x); assert.ok(errs(x).filter((e) => !errs(o).includes(e)).length, `the check itself: the planted fault "${what}" isn't found`); }
    // A handover's words too, each against the job's list: its "You ruled", its "Got done", and "not read yet" left standing on a confirmed one.
    const hand = [...job.rows.values()].find((r) => /^Handover\b.* Got done: (?!not ).+ You ruled: not recorded /.test(r.says)); assert.ok(hand, 'the setting: no handover that got something done'); for (const [what, a, b] of [['You ruled', 'You ruled: not recorded', 'You ruled: to go on'], ['not read yet', 'You ruled: not recorded', 'You ruled: not read yet'], ['Got done', 'Got done: ', 'Got done: not ']]) { const x = structuredClone(o); x.early.rows.set(hand.id, { ...hand, says: hand.says.replace(a, b), checked: true }); assert.ok(errs(x).some((e) => e.startsWith('confirmed early, against the job\'s: ') && e.includes(hand.id.slice(-40)) && !errs(o).includes(e)), `the check itself: a handover confirmed with another "${what}" isn't found`); }
    assert.deepEqual(errs(o), []);
  });
  // The command that only prints gives the phone's own code GitHub's answers made up from the clone: a second way to the same end.
  for (const c of CASES) test(`AC3: ${c.name}: no step goes wrong through the command that only prints`, { timeout: 600000 }, async () => {
    const { s: was, dir } = await given(c); const s = copy(was); c.newer(s); const m = at({ r: s.r, pulls: jobsPulls(c, s), now: NOW }); assert.deepEqual(wrongOf(await prove('whole', m), await prove('phone', { ...m, set: dir })), []);
  });
});
