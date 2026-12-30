// join-test: S-038/J2
// S-038 AC3 ("all steps stay grey … with anything newer still unread"): the newest steps are confirmed, a branch's among them.
// Then main and that branch move. At the next check GitHub compares main, and answers 502 once for the branches, for a later
// page of them, or for the pull requests. Until the desk has read that part, at its next check, no step may stand as checked,
// and none may ever stand otherwise than the full reading has it (The bounds, "Wrong: 0"). Faults are planted in the reading,
// cleaned of what the desk did wrong, and the judge must find each. Check author, from specs/S-038.md (frozen 2026-12-27), written blind to the build.
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { story, copy, push, onBranch, pullOf, git, NOW, SD, iso } from './s038-story.mjs';
import { open, setOf, isCut, truth, strays, newest, whole, rowsOf, close } from './s038-desk.mjs';
import { look, wrongly } from './s038-early-cases.mjs';
import { quiet, AT } from './s038-between.mjs';

after(close);
const LIVE = `shumpmaster/${SD}/branch/work/live`;
// `many`: 120 branches more, by name before the one that moves, so that it stands on the second page.
const bases = new Map(); const given = (many) => { if (!bases.has(many)) bases.set(many, (async () => { const s = story(); if (many) for (let i = 0; i < 120; i += 1) git(s.r.dir, ['update-ref', `refs/heads/aa/many-${String(i).padStart(3, '0')}`, s.r.of.oldopen]); return { s, set: isCut(await setOf(s)) }; })()); return bases.get(many); };
const asks = (e, words) => /graphql/.test(e.url) && String(e.body || '').includes(words); const next = (e) => !!(JSON.parse(e.body).variables || {}).after;
const PARTS = {
  'the branches': { part: (e) => asks(e, 'refs/heads/') && !next(e) },
  'a later page of the branches': { many: true, part: (e) => asks(e, 'refs/heads/') && next(e) },
  'the pull requests': { part: (e) => asks(e, 'pullRequests(') && !next(e) },
};
describe('S-038, a part of what is newer not read', { concurrency: 1 }, () => {
  for (const [name, c] of Object.entries(PARTS)) test(`S-038 AC3, The bounds: main and a branch move, and GitHub answers 502 once for ${name}: every step is grey until that is read, and none is ever confirmed wrongly`, { timeout: 900000 }, async (t) => {
    const { s: first, set } = await given(!!c.many); const later = (s) => { const sha = quiet(s); const p = pullOf(s, 620); p.tip = onBranch(s, 'work/live', 'Live work, part 3', { 'src/live-2.txt': 'a\n' }, { spec: 'S-105', at: AT }); p.updated = AT; return [sha, p.tip]; };
    const then = copy(first); const moved = later(then); const end = await truth(then, set, { at: NOW + 400000 }); const s = copy(first); const d = await open(s, set, { hold: ['reads'] }); await newest(d); const was = await look(d, 'before the push'); const old = was.sure.find((r) => r.id === LIVE); assert.ok(old && was.sure.length > 20, 'the setting: the branch\'s step isn\'t confirmed'); assert.notEqual(end.get(LIVE).says, old.says, 'the setting: the branch\'s step reads the same after the push');
    while (Date.now() < AT + 5000) await d.pass(5000);
    assert.deepEqual(later(s), moved, 'the setting: the push, made in two ways'); const p = pullOf(s, 620); const r = [...d.hub.p[SD].pulls, ...d.hub.p[SD].older].find((x) => x.number === 620); r.head.sha = p.tip; r.updated_at = iso(AT);
    let failed = 0; let read = 0; let compared = 0; const get = d.hub.fetch; d.hub.fail((e) => c.part(e), { left: 1, status: 502 }); d.hub.fetch = async (i, o = {}, k) => { const e = { url: String((i && i.url) || i), body: typeof o.body === 'string' ? o.body : '' }; const a = await get(i, o, k); if (e.url.includes('/compare/') && e.url.includes(moved[0]) && a.status === 200) compared += 1; if (c.part(e)) { if (a.status === 502) failed += 1; else read += 1; } return a; }; d.hub.move(SD);
    const unread = []; const looks = []; for (let i = 0; i < 60 && !failed; i += 1) await d.pass(5000); assert.equal(failed, 1, 'the setting: GitHub was never asked for it after the push'); assert.ok(compared, 'the setting: main\'s comparison didn\'t come'); assert.equal(read, 0, 'the setting: it was read all the same');
    for (let i = 0; i < 60 && !read; i += 1) { const l = await look(d, `${i * 5} s after the 502`); unread.push(l); await d.pass(5000); } assert.ok(read, 'five minutes on, what failed was not asked for again (S-001 J1: at the next check)'); assert.ok(unread.length > 2, 'the setting: it was asked for again at once');
    for (let i = 0; i < 24; i += 1) { await d.pass(5000); looks.push(await look(d, `${i * 5} s after it was read`)); if (looks.at(-1).sure.length > 20) break; } assert.ok(looks.at(-1).grey && looks.at(-1).sure.length > 20, 'two minutes after everything was read the newest steps are still grey'); d.go(); const last = await whole(d); looks.push(await look(d, 'all of it checked')); close(); t.diagnostic(`${was.sure.length} confirmed before the push, ${Math.max(...unread.map((x) => x.sure.length))} while it was unread`);
    const errs = (x) => [...wrongly([...x.unread, ...x.looks], end), ...x.unread.filter((l) => l.sure.length).map((l) => `${l.what}: ${l.sure.length} steps stand as checked`)]; const clean = { unread: unread.map((l) => ({ ...l, sure: [] })), looks: looks.map((l) => ({ ...l, sure: l.sure.filter((y) => end.get(y.id) && end.get(y.id).says === y.says && end.get(y.id).place === y.place) })) }; assert.deepEqual(errs(clean), [], 'the check itself');
    for (const [what, f] of Object.entries({ 'steps checked again on main\'s comparison alone': (x) => { x.unread[0].sure = [...end.values()].slice(0, 30); }, 'the branch confirmed as it was before the push': (x) => { x.looks[0].sure = [...x.looks[0].sure.filter((y) => y.id !== LIVE), old]; } })) { const x = structuredClone(clean); f(x); assert.ok(errs(x).length, `the check itself: the planted fault "${what}" isn't found`); }
    const all = errs({ unread, looks }); assert.deepEqual(all.filter((x, i) => i < 4 || i > all.length - 3), []); assert.deepEqual(strays(last, end), [], 'the steps once all is in');
  });
});
