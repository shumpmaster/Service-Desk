// join-test: S-038/J1
// S-038 AC3, AC5 and AC6 without a browser: what the phone does with the new records when something is amiss, what it asks
// for, and what its log says of an opening where no step lost its grey early. Check author, from specs/S-038.md (frozen
// 2026-12-27), before any work exists. Red today because the maker cuts nothing and the log has no such word.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, push, show, add, say, question, NOW } from './s038-story.mjs';
import { CASES } from './s038-cases.mjs';
import { open, setOf, isCut, truth, strays, kindsAsked, moreAsked, newest, whole, rowsOf, judge, checkedOf, close, grey, FIRST, OLDER, SD } from './s038-desk.mjs';
import { remade, strange } from './s038-set.mjs';
import { standin } from './s038-standin.mjs';
import { spent, judged, made, MOST } from './s038-calls.mjs';

after(close);
let base = null; const given = () => (base ||= (async () => { const s = story(); return { s, set: isCut(await setOf(s)) }; })());
const said = (d) => d.text().replace(/\s+/g, ' ');
// The log's "list" lines, wherever the phone keeps them: in its small store or in its database.
export const log = (d) => { const out = new Map(); const walk = (x) => { if (typeof x === 'string') { if (/"event"/.test(x)) for (const l of [x, ...x.split('\n')]) { try { walk(JSON.parse(l)); } catch { /* not one */ } } return; } if (x instanceof Map) { for (const y of x.values()) walk(y); return; } if (x && typeof x === 'object' && !ArrayBuffer.isView(x)) { if (x.event === 'list' && x.at) out.set(JSON.stringify(x), x); else for (const y of Object.values(x)) walk(y); } }; walk(d.store.m); walk(d.base.dbs || new Map()); return [...out.values()]; };
const cause = (l) => (typeof l.none_early === 'string' && /[a-z]{3}/i.test(l.none_early) ? l.none_early : null);
// What a set or something newer does to a whole opening: nothing early, no word of it, one draw, and the log says why.
async function noneEarly(s, set, o = {}) {
  const end = await truth(s, set, o.at ? { at: o.at } : {}); const { frozen, asks = true, ...how } = o; const d = await open(s, set, { hold: ['reads'], ...how }); await d.pass(60000); await d.unfold(); const mid = rowsOf(d); if (asks) assert.ok(d.asked('new').length, 'the setting: the new records weren\'t asked for'); assert.ok(mid.size > 40, 'the setting: the rows'); assert.ok(grey(d)); assert.equal(checkedOf(mid).length, 0, `${checkedOf(mid).length} steps lost their grey early`); assert.doesNotMatch(said(d), FIRST); assert.ok(!said(d).includes(OLDER), 'it says the older steps are still being checked');
  d.go(); const last = await whole(d); assert.deepEqual(strays(last, end, frozen), [], 'the steps once all is in'); await d.pass(5000); const l = log(d); close(); assert.deepEqual(strange(l), [], 'fields the log may not hold'); assert.equal(l.length, 1, `${l.length} "list" lines`); assert.ok(cause(l[0]), `the log doesn't say that no step was confirmed early, and why: ${JSON.stringify(l[0])}`); assert.ok(!('put_right' in l[0])); return cause(l[0]);
}
// The histories the desk before this work asks for in this project with nothing newer: when its questions, answers and cards came.
const TODAY = ['decisions/questions/P-001-recent.md', 'decisions/questions/P-001-ruling.md', 'questions/P-001-november.md', 'questions/P-001-recent.md', 'queue/P-001-stop-1.md'];
const half = (v) => (typeof v === 'string' || Array.isArray(v) ? v.slice(0, Math.floor(v.length / 2)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).slice(0, Math.floor(Object.keys(v).length / 2))) : null);

describe('S-038, the phone without a browser', { concurrency: 1 }, () => {
  test('AC5: an opening where steps are confirmed early: the log\'s line says nothing of none, and names no step put right', { timeout: 300000 }, async () => {
    const { s, set } = await given(); const d = await open(s, set, { hold: ['reads'] }); await newest(d); assert.ok(checkedOf(rowsOf(d)).length > 20, 'the setting: steps confirmed'); d.go(); await whole(d); await d.pass(5000); const l = log(d); close(); assert.deepEqual(strange(l), [], 'fields the log may not hold'); assert.equal(l.length, 1); assert.deepEqual(['none_early', 'put_right'].filter((k) => k in l[0]), [], JSON.stringify(l[0]));
  });
  const DAMAGE = {
    'the notes cut short': (o) => { o.new.notes = half(o.new.notes); }, 'the marks cut short': (o) => { o.new.marks = half(o.new.marks); }, 'no notes': (o) => { delete o.new.notes; }, 'no marks': (o) => { delete o.new.marks; }, 'notes that are no notes': (o) => { o.new.notes = 'not notes'; },
    'notes by another version of the reader': (o) => { assert.ok(o.new.reader !== undefined && o.new.reader !== null, 'the new records don\'t say which reader wrote the notes (`reader`, README.md)'); o.new.reader = `${o.new.reader}-other`; },
  };
  for (const [what, f] of Object.entries(DAMAGE)) test(`J1, AC3 and AC6: ${what}: no step loses its grey early, all of it goes at once, and the log says why`, { timeout: 300000 }, async () => { const { s, set } = await given(); await noneEarly(s, set, { put: remade((o) => f(o))(set) }); });
  test('AC5: a set that failed its proof: no step loses its grey early, a newer one neither; the list is shown as fresh as it is; all the grey goes at once, and the log says why', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const s = copy(was); push(s, 'File a quiet memo', { 'research/Q-801-memo.md': '# A quiet memo\n\nMilestone: M1\n\nA sample memo.\n' }); const kind = 's'; const why = await noneEarly(s, set, { put: remade((o) => { o.new.right = []; o.new.unproved = kind; })(set) }); const other = await noneEarly(copy(was), set, { put: remade((o) => { o.new.marks = half(o.new.marks); })(set) }); assert.notEqual(why, other, 'the log gives a failed proof and marks cut short one cause');
  });
  test('AC5: a set marked as failed is not trusted even where it still names steps', { timeout: 300000 }, async () => { const { s, set } = await given(); await noneEarly(copy(s), set, { put: remade((o) => { o.new.unproved = 's'; })(set) }); });
  test('AC3 and AC5: what greys everything is noted with its cause, each its own', { timeout: 900000 }, async () => {
    const seen = new Map(); for (const name of ['a revert of a commit that isn\'t here', 'more than 100 pull requests changed', 'a new record over 800 KB', 'the commit that froze a spec moved behind a merge\'s second parent']) { const c = CASES.find((x) => x.name === name); assert.ok(c && c.all, `the setting: ${name}`); const { s: was } = await given(); const s = copy(was); const set = c.story ? isCut(await setOf(story(c.story))) : (await given()).set; c.newer(s); seen.set(name, await noneEarly(s, set, { ...(c.at ? { at: c.at } : {}), ...(c.frozen ? { frozen: c.frozen } : {}) })); }
    assert.equal(new Set(seen.values()).size, 4, JSON.stringify([...seen]));
  });
  test('L-0292: where main\'s own line no longer leads to the list\'s commit, the page asks GitHub for no more than after an ordinary merge', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const asks = async (re) => { const s = copy(was); CASES.find((x) => re.test(x.name)).newer(s); const d = await open(s, set, { hold: ['reads'] }); await d.pass(60000); assert.ok(d.asked('new').length, 'the setting: the new records weren\'t asked for'); d.go(); await whole(d); await d.pass(5000); const n = kindsAsked(d); close(); return n; }; const plain = await asks(/^the same work merged as GitHub/); const turned = await asks(/second parent$/); assert.ok(Object.keys(plain).length, 'the setting: nothing asked'); assert.deepEqual(moreAsked(turned, plain), [], 'more than after an ordinary merge, by kind of address');
  });
  // The phone follows main's own line by the parents that GitHub's two lists of commits name: main's, and those since the list's.
  const CUTS = {
    'too long: 210 commits newer, each list of commits ends at its first 100, and those between are in neither': [210, (l, sha, h) => { h.delete('link'); return l; }],
    'cut: one commit on it is in neither list': [6, (l, sha) => l.filter((c) => c.sha !== sha)],
  };
  for (const [what, [count, f]] of Object.entries(CUTS)) test(`L-0292: main's own line can't be followed back to the list's commit, ${what}: every step stays grey till the full check ends, the log says why, and GitHub is asked for nothing more`, { timeout: 600000 }, async () => {
    const { s: was, set } = await given(); const s = copy(was); const shas = add(s.r, Array.from({ length: count }, (_, i) => ({ id: `tick${count}-${i}`, at: NOW - 15 * 60000 + i * 1000, who: 'chief-of-staff', message: say(`Tick ${i}`), files: { 'src/tick.txt': `${i}\n` } }))); const sha = shas[3]; let cuts = 0;
    const short = (g) => { const whole = g.fetch; g.fetch = async (i, o, c) => { const r = await whole(i, o, c); const u = new URL(typeof i === 'string' ? i : i.url || String(i), 'https://api.github.com'); const main = /\/commits$/.test(u.pathname) && !u.searchParams.has('path'); if (r.status !== 200 || !(main || /\/compare\//.test(u.pathname))) return r; const b = await r.json(); const h = new Headers(r.headers); cuts += 1; return new Response(JSON.stringify(main ? f(b, sha, h) : { ...b, commits: f(b.commits, sha, h) }), { status: 200, headers: h }); }; };
    const opening = async (before) => { const d = await open(s, set, { hold: ['reads'], before }); await d.pass(60000); assert.ok(d.asked('new').length, 'the setting: the new records weren\'t asked for'); const early = checkedOf(rowsOf(d)).length; const words = said(d); d.go(); await whole(d); await d.pass(5000); const asked = kindsAsked(d); const l = log(d); close(); return { early, words, asked, l }; };
    const plain = await opening(null); const cut = await opening(short); assert.ok(cuts, 'the setting: no list of commits was asked for'); assert.equal(cut.early, 0, `${cut.early} steps lost their grey early`); assert.doesNotMatch(cut.words, FIRST); assert.equal(cut.l.length, 1); assert.deepEqual(strange(cut.l), []); assert.ok(cause(cut.l[0]), `the log doesn't say why: ${JSON.stringify(cut.l[0])}`); const own = moreAsked(cut.asked, plain.asked).filter((k) => !(/^1, not 0: /.test(k) && TODAY.some((p) => k.includes(`commits?path=${encodeURIComponent(p)}&`)))); /* today's desk leaves one of its five histories out where it has 210 whole commits to read */ assert.deepEqual(own, [], 'more than with the whole line, by kind of address');
  });
  test('AC6: neither file of the new records on the release: no step loses its grey early, all of it goes at once, and the page ends as the full reading has it', { timeout: 300000 }, async () => {
    const { s, set } = await given(); await noneEarly(s, set, { asks: false, put: { leave: ['new.gz', 'new.br'] } }); /* AC6 says what the owner sees; whether the phone asks for a file that isn't there is left open */
  });
  test('AC3: something newer still unread: no step loses its grey until it is in', { timeout: 300000 }, async () => {
    const { s: was, set } = await given(); const s = copy(was); push(s, 'Change an old memo', { 'research/Q-090-memo.md': '# The memo that changes\n\nMilestone: M1\n\nAs it is today.\n' }); let free; const gate = new Promise((k) => { free = k; });
    const d = await open(s, set, { hold: ['reads'], onCall: async (c, p) => { if (c.path === '/api/blobs') await p.hold(gate); return null; } }); await d.pass(40000); await d.unfold(); assert.ok(d.calls.some((c) => c.path === '/api/blobs'), 'the setting: nothing newer was asked for'); assert.ok(d.asked('new').length, 'the new records weren\'t asked for'); assert.equal(checkedOf(rowsOf(d)).length, 0, 'steps lost their grey with something newer unread'); assert.doesNotMatch(said(d), FIRST); free(); await newest(d); assert.ok(checkedOf(rowsOf(d)).length > 20, 'none lost it once it was read'); close();
  });
  test('AC1, and S-027 AC8: the check on the minute\'s calls passes a phone that needs none, and catches one that asks for a free call first', async () => { const right = made('right'); assert.equal(judged(await spent(right, right.now)), null); const asks = made('asks'); assert.match(judged(await spent(asks, asks.now)) || '', /next minute/); });
  test('AC1, and S-027 AC8: the desk\'s own reads have used up the minute\'s calls: with nothing newer to read, the newest steps still lose their grey before the next minute', { timeout: 600000 }, async (t) => {
    // As many questions waiting as fill the twelve with the phone's comparison among them: by S-027 AC4 what waits is read first.
    let r = null; let n = 0; for (const waiting of [60, 64, 68, 72, 56, 52, 76]) {
      const s = story(); push(s, 'Ask very many questions', Object.fromEntries(Array.from({ length: waiting }, (_, i) => [`questions/P-001-many-${i + 1}.md`, question(`Sample question ${i + 1} of very many: may the sample go on?`)])), { at: NOW - 3600000 });
      const set = isCut(await setOf(s)); const d = await open(s, set, { hold: ['reads', 'new'] }); r = await spent(d); await d.unfold(); n = checkedOf(rowsOf(d)).length; close(); t.diagnostic(`${waiting} questions: ${JSON.stringify(r)}`); if (r.calls === MOST && r.compared) break;
    }
    assert.equal(judged(r), null); assert.ok(n > 20, `${n} steps lost their grey`);
  });
  test('J1 and AC6: a set of the version before alone on the release: no word of the newest steps, nothing early, and the steps are the project\'s own', { timeout: 600000 }, async () => {
    const { s, set } = await given(); const end = await truth(s, set); const d = await open(s, { ...set, version: set.version - 1 }); const before = said(d); await d.pass(30000); await d.unfold(); assert.equal(checkedOf(rowsOf(d)).length, 0); assert.doesNotMatch(before + said(d), FIRST); assert.ok(d.asked().length && d.asked().every((c) => Number(c.query.version) >= 3), `the page asks for version ${[...new Set(d.asked().map((c) => c.query.version))]}`); const l = await whole(d, 600000); assert.deepEqual([...l.keys()].sort(), [...end.keys()].sort()); close();
  });
  test('AC6: one request more for the desk\'s own server at a first opening, and at GitHub one more for each changed spec, for its history', { timeout: 600000 }, async () => {
    const { s: was, set } = await given(); const count = async (s) => { const d = await open(s, set, { hold: ['reads'] }); await newest(d); d.go(); await whole(d); /* the old records after the new: with them in first, no history need be asked for */ const r = { ready: d.asked().filter((c) => c.query.part !== 'checks').length, parts: d.asked().map((c) => c.query.part).filter((p) => p !== 'checks').sort(), history: d.hub.log.flatMap((e) => (/\/commits\?/.test(e.url || '') && /[?&]path=/.test(e.url) ? [new URL(e.url, 'https://x.invalid').searchParams.get('path')] : /history\(/.test(e.body || '') ? [...e.body.matchAll(/path: ?\\?"([^"\\]+)/g)].map((m) => m[1]) : [])) }; close(); return r; };
    const plain = await count(copy(was)); assert.deepEqual(plain.parts, ['list', 'new', 'reads']); assert.deepEqual(plain.history.filter((p) => !TODAY.includes(p)), [], 'with nothing newer it asks for a history that today\'s desk doesn\'t'); assert.equal(new Set(plain.history).size, plain.history.length, 'one asked for twice');
    const s = copy(was); for (const id of ['S-101', 'S-105']) push(s, `Change ${id}`, { [`specs/${id}.md`]: `${show(s, `specs/${id}.md`)}\nA line more.\n` }); const two = await count(s); const more = [...two.history]; for (const p of plain.history) if (more.includes(p)) more.splice(more.indexOf(p), 1); assert.ok(more.length, 'the setting: the phone asked for no changed spec\'s history'); assert.deepEqual(more.sort().filter((p, i) => !['specs/S-101.md', 'specs/S-105.md'].includes(p) || more[i - 1] === p), [], 'at most one request more for the history of each changed spec, and no other'); assert.deepEqual(two.parts, ['list', 'new', 'reads']);
  });
});
