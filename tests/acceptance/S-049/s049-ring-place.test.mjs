// S-049 AC1 and AC2: the ring round the read step's own dot, and what the map says of everything else at the pointer.
// join-test: S-049/J1 (the row at the pointer -> the map's mark). Nothing here needs the folding: the ring may land alone.
// Check author, from specs/S-049.md (frozen 2026-12-28), before any work exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, PF, P, EV, REPO, timeless, inside } from './s049-lib.mjs';
import { judge, few, WORDS } from './s049-ring.mjs';

const merge = (w, n) => `/merge/${w.x.pulls[n].merge}`; const ends = (w, x) => w.steps.find((s) => s.id.endsWith(x));
test('S-049 AC1, AC2, J1: the ring and the map', { concurrency: 1 }, async (t) => {
  const w = await world(t, { fold: true }); const p = await phone(w); const id = (n) => w.steps.find((s) => s.n === n).id;

  await t.test('AC1, J1: at a step the ring stands round that step\'s own dot, whole and in sight, over no name, in place of the arrow; at both ends of a map wider than the screen, among lanes of one moment, in another phase', async () => {
    const s = await p.at(P(SD)); const errs = []; const met = {}; const mine = w.steps.filter((x) => inside(x.n, '3') && !x.into).sort((a, b) => a.at - b.at); const twin = w.steps.filter((x) => inside(x.n, '3') && w.steps.some((y) => y !== x && y.at === x.at && inside(y.n, '3'))).slice(-4);
    const at = [mine[0], mine.at(-1), ...[701, 710, 711, 713, 714, 717, 732, 733, 734].map((n) => ends(w, `/pull request/${n}`)), ...[710, 712, 723].map((n) => ends(w, merge(w, n))), ...twin, ...['4.1.3', '1.2.4'].map((n) => ({ id: id(n) })), ends(w, 'critic.md')];
    for (const e of at) errs.push(...judge(await s.atStep(e.id), w, met)); await s.page.setViewportSize({ width: 320, height: 640 }); for (const e of [mine[0], mine.at(-1), twin[0]]) errs.push(...judge(await s.atStep(e.id), w, met));
    assert.ok(met.ring >= 18 && twin.length >= 2, `the setting: ${JSON.stringify(met)}, ${twin.length} steps of one moment`); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC1: the ring follows as the owner scrolls, and the dots of the steps folded into the one read are blue, no others', async () => {
    const s = await p.at(P(SD)); await s.atStep(merge(w, 713)); const errs = []; const met = {};
    for (let i = 0; i < 26; i += 1) { errs.push(...judge(await s.seen(), w, met)); await s.drag(i < 18 ? -70 : 150, 10); }
    for (const n of new Set(w.steps.filter((x) => x.into && inside(x.n, '3')).slice(-5).map((x) => x.into))) errs.push(...judge(await s.atStep(n), w, met));
    assert.ok(met.ring >= 12 && met.folded >= 6, `the setting: ${JSON.stringify(met)}`); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('J1: a step inside another, its row brought up: the ring is round its own dot, not the outer step\'s', async () => {
    const s = await p.at(P(SD)); const errs = []; for (const x of w.steps.filter((y) => y.into && inside(y.n, '3')).slice(-4)) { const o = await s.atStep(x.id); assert.equal(o.at.step, x.id); errs.push(...judge({ ...o, open: true }, w)); } assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test(`AC1, J1: a step in no milestone, with no dot, has a dashed blue line at its place in time and "${WORDS}"; the map goes there, not to its newest end`, async () => {
    const s = await p.at(P(SD)); const errs = []; const met = {}; const bare = w.steps.filter((x) => /^\d+$/.test(x.n) && !x.into).sort((a, b) => a.at - b.at); const at = [0, 0.2, 0.4, 0.6, 0.8, 1].map((f) => bare[Math.round(f * (bare.length - 1))]);
    for (const e of at) errs.push(...judge(await s.atStep(e.id), w, met)); assert.deepEqual(few(errs), []); assert.ok(met.line >= 5, `the setting: ${JSON.stringify(met)}`); await s.page.close();
  });

  await t.test('AC2: at a milestone\'s or sprint\'s heading one dashed outline round its own dots and no ring; none where it has no dot; at a phase\'s heading that phase\'s map, with no ring; at Now no ring, and the chosen milestone\'s outline again', async () => {
    const s = await p.at(P(SD)); const errs = []; const met = {}; const first = await s.seen(); assert.equal(first.at.is, 'now'); assert.equal(first.outlines.length, 1, 'the setting: no milestone is chosen as the page opens'); errs.push(...judge(first, w, met)); const [r0] = first.outlines;
    const back = async (after) => { const o = await s.put('[data-k="tl-now"]'); errs.push(...judge(o, w, met)); if (o.outlines.length !== 1 || Math.abs(o.outlines[0].w - r0.w) > 1) errs.push(`after ${after}, back at Now: the chosen milestone's outline has not come back`); };
    for (const n of ['3.1', '3.2', '3.2.1', '3.3', '4.1', '1.1', '1', '3', '4']) { const o = await s.put(`.tl-lv[data-row="${n}"]`); const top = n === '1' && o.at && inside(o.at.n, '1') && await s.x(() => scrollY) === 0; /* the list's first heading stands above the pointer once the page is at its top with every step loaded: what is at the pointer is judged instead */ if (!top && (!o.at || o.at.n !== n)) { errs.push(`the setting: at the heading of ${n} the pointer is on ${JSON.stringify(o.at)}`); continue; } errs.push(...judge(o, w, met)); if (top && o.marks.some((m) => !inside(m.n, '1'))) errs.push('at the heading of 1, at the page\'s top: the map holds dots of another phase'); if (/^(3\.1|3\.3)$/.test(n)) await back(`the heading of ${n}`); }
    assert.ok(met.outline >= 4 && met.bare >= 1 && met.phase >= 2, `the setting: ${JSON.stringify(met)}; ${few(errs).join('; ')}`); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('AC2: at the plan below Now, the plan\'s map with its arrow as today, and no ring; and at Now nothing is left over from the step before', async () => {
    const s = await p.at(P(SD)); await s.atStep(id('3.1.4')); const z = await s.put('[data-k="tl-now"]'); assert.equal(z.at.is, 'now'); assert.deepEqual(judge(z, w), []);
    await s.ahead(); let n = 0; const errs = []; for (let i = 0; i < 8; i += 1) { const o = await s.x(() => window.__r.all()); if (o.ring || o.none) errs.push('a ring or its line at the plan'); const k = await s.map('plan'); if (k && k.arrow.filter((a) => a.seen).length === 1) n += 1; await s.to((await s.x(() => scrollY)) - 25); await s.stillMap(); } assert.ok(n >= 1, 'the plan\'s map has lost its arrow'); assert.deepEqual(few(errs), []); await s.page.close();
  });

  await t.test('J1: a filter that hides the step\'s lane: the desk goes on to another step, and the map marks that one, by its ring or its line, and leaves nothing on the hidden lane; with the lane shown again, the ring', async () => {
    const s = await p.at(P(SD)); const errs = []; const met = {}; const e = ends(w, '/pull request/711').id; errs.push(...judge(await s.atStep(e), w, met));
    assert.equal(await s.lane('pr:711'), false, 'the setting: the lane is still shown'); const o = await s.seen(); assert.ok(o.marks.some((m) => m.o < 0.5) && o.at.step !== e, 'the setting: the hidden lane still has its step at the pointer, or no dot is faint'); errs.push(...judge(o, w, met)); for (let i = 0; i < 6; i += 1) { await s.drag(-90, 10); errs.push(...judge(await s.seen(), w, met)); }
    assert.equal(await s.lane('pr:711'), true); errs.push(...judge(await s.atStep(id('3.1.38')), w, met)); /* of the same lane: an address left before opens where it was left */ assert.deepEqual(few(errs), []); assert.ok(met.ring >= 2, `the setting: ${JSON.stringify(met)}`); await s.page.close();
  });

  await t.test('J1: a phase whose map isn\'t there: no ring, no line, and nothing thrown; and none left over from the phase before', async () => {
    const s = await p.at(P(SD)); assert.deepEqual(judge(await s.atStep(id('3.2.6')), w), []); await s.go(P(PF)); await s.ready(); await s.put('[data-event]'); const o = await s.seen(); if (o.ring && !o.marks.some((m) => m.n === o.at.n)) assert.fail('a ring from the project before'); await s.page.close();
    const v = await phone(w, { kept: false }); await v.breakMap(['mapNode']); const q = await v.at(P(SD), { wait: false }); await q.until('the rows', (x) => x.ids.length > 0 && x.grey === false, 60000); await q.pace(1); await q.go(EV(id('3.2.6').replace(REPO, ''))); await q.page.waitForTimeout(1200); const z = await q.x(() => ({ at: window.__r.at(), map: !!window.__r.view(), ring: window.__r.ring(), none: window.__r.none() })); assert.equal(z.at.n, '3.2.6'); assert.equal(z.map, false, 'the setting: there is a map'); assert.deepEqual([z.ring, z.none], [null, null]); assert.deepEqual(v.errors, []); await v.close();
  });

  await t.test('J1: the greyed map replaced under a still pointer: the ring stays on the same step\'s dot before, while and after', async () => {
    const s = await p.at(P(SD)); const errs = []; const met = {}; for (const [i, e] of [merge(w, 712), id('24')].entries()) {
      errs.push(...judge(await s.atStep(e), w, met)); const free = await s.check(60 + i); const g = await s.seen(); assert.equal(g.grey, true, 'the setting: the page is not greyed'); errs.push(...judge(g, w, met)); await s.x(() => window.__r.watch()); await free(); const l = await s.x(() => window.__r.watched()); const o = await s.seen(); assert.equal(o.grey, false); errs.push(...judge(o, w, met)); if (i) continue;
      const off = l.filter((f) => f.ring && f.ring !== f.at && f.at === o.at.n); if (off.length > 2) errs.push(`in ${off.length} of ${l.length} pictures the ring stood round ${[...new Set(off.map((f) => f.ring))].join(', ')}, not ${o.at.n}`); const gone = l.filter((f) => !f.ring); if (gone.length > 2) errs.push(`in ${gone.length} of ${l.length} pictures there was no ring`);
    }
    assert.deepEqual(few(errs), []); assert.ok(met.ring >= 3 && met.line >= 3, `the setting: ${JSON.stringify(met)}`); await s.page.close();
  });
  assert.deepEqual(p.errors, []);
});

test('S-049 AC1: a step with no time recorded has the words and no line', async (t) => {
  const w = await world(t, { fold: true }); const e = w.steps.find((s) => s.n === '20').id; timeless(w, [e]); const free = w.gh.hold((x) => x.repo === SD && /\/(commits\?|compare\/|git\/blobs)|graphql/.test(x.url));
  const p = await phone(w); const s = await p.at(P(SD), { wait: false }); await s.until('the rows, greyed', (o) => o.ids.length > 0, 30000); await s.pace(0.2); const o = await s.atStep(e); assert.equal(o.grey, true, 'the setting: the page is no longer checking'); const met = {}; const errs = judge(o, w, met); assert.equal(met.timeless, 1, `the setting: ${JSON.stringify(met)}, ${errs.join('; ')}`); assert.deepEqual(few(errs), []); free(); assert.deepEqual(p.errors, []);
});
