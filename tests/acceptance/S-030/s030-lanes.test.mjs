// join-test: S-030/J1
// S-030 AC1: every pull request of the phase has a lane of its own, and nothing else about the marks or the list changes.
// Read off the drawn map, against the sample's own making (s030-samples.mjs). README.md says what it relies on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, wrongs, mainOf, label, lanesOf, deployed, ML, noPlan, REPO, P, BUILD, LAUNCH } from './s030-lib.mjs';

test('S-030/J1, AC1: the list as built gives the map its lanes', { concurrency: 2 }, async (t) => {
  const w = await world(t); const p = await phone(w); const id = (n) => `/merge/${w.x.pulls[n].merge}`; const all = []; const sub = (...a) => all.push(t.test(...a));
  assert.ok(lanesOf(w.truth, BUILD).size >= 9 && lanesOf(w.truth, LAUNCH).size === 3 && lanesOf(w.truth, BUILD).get(723).every((e) => e.merge) && lanesOf(w.truth, BUILD).has(721) && lanesOf(w.truth, LAUNCH).has(721), 'the setting: the sample\'s pull requests are not in the two phases as meant');

  sub('each mark stands on the lane of the one pull request its record names, or on main; each lane runs whole from its first mark to its last; a merge into main curves down to main; one not merged here never does; one with its merge alone in the phase has its lane too', async () => {
    const s = await p.open(); const m = await s.atEvent(id(712)); assert.deepEqual(wrongs(m, w.truth, BUILD), []);
    const names = new Set(m.marks.map((k) => k.n)); const lost = w.truth.filter((e) => e.phase === BUILD && (e.pr || e.inner) && !names.has(e.n)); assert.deepEqual(lost.map((e) => `${e.n} ${e.title}`), [], 'events of a pull request with no mark on the map'); await s.page.close();
  });

  sub('a pull request with events in two phases has a lane in each, with that phase\'s marks alone', async () => {
    const s = await p.open(); const m = await s.atEvent(id(715)); assert.deepEqual(wrongs(m, w.truth, LAUNCH), []); assert.equal(label(m, 721).length, 1); const here = new Set(m.marks.map((k) => k.n)); const other = w.truth.filter((e) => e.pr === 721 && e.phase === BUILD); assert.ok(other.length && other.every((e) => !here.has(e.n)), 'the Build phase\'s marks of #721 are on Launch\'s map'); await s.page.close();
  });

  sub('a sprint the plan names keeps its number and its name and is that pull request\'s one lane; a review filed after its merge stays on it', async () => {
    const s = await p.open(); const m = await s.atEvent(id(710)); const l = label(m, 710); assert.equal(l.length, 1, `#710 is named ${l.length} times`); assert.match(`${l[0].t} ${l[0].said}`, /\b3\.2\.1\b/, 'the sprint\'s number is not in its lane\'s name'); assert.match(l[0].said, /The first sample branch, with a title longer than its place/);
    const y = (e) => m.marks.find((k) => k.n === e.n).y; const mine = w.truth.filter((e) => e.pr === 710); const review = mine.find((e) => e.kind === 'review'); const merge = mine.find((e) => e.merge); const first = mine.find((e) => e.kind === 'commit'); assert.ok(review && review.at > merge.at, 'the setting: no review after the merge'); assert.equal(y(review), y(first), 'the review filed after the merge left the lane'); assert.ok(Math.abs(y(merge) - mainOf(m).y) < 2); await s.page.close();
  });

  sub('a deployment that names the merge of a sprint the plan names, and a commit status on a pull request\'s own commit, have no mark on the map and no row of their own', async (u) => {
    const v = await world(u, { more: deployed }); const q = await phone(v); const s = await q.open(); await s.atEvent(`/merge/${v.x.pulls[724].merge}`); await s.unfoldAll(); const rows = (await s.look()).rows.filter((r) => r.id.startsWith(REPO)); const errs = []; const { status } = v.x.late; const cards = /^\/(stop|gate)\//; // the two waiting cards aside: with a second sprint the desk draws them on its lane, which is no part of this
    // S-036 AC5, in place of S-030's "stays on main's line" (specs/S-030.md:17) and of the skip that stood here while the
    // key said "Checks and deploys are not shown yet.": checks and deploys are folded into the step they ran on. None is a
    // row, none has a number, and "Map: no mark. The merge's own mark stands".
    assert.ok(rows.some((r) => r.id.endsWith(`/merge/${v.x.pulls[724].merge}`)), 'the setting: the merge has no row'); for (const r of rows) if (/\/deploy\/|\/check\/(run|status)-/.test(r.id)) errs.push(`${r.id} is a row of the list`); if (await s.x(() => document.body.innerText.includes('Checks and deploys are not shown yet.'))) errs.push('the key still says that checks and deploys are not shown yet');
    for (const at of [`/merge/${v.x.pulls[724].merge}`, `/pull request/${status.of}`]) { const m = await s.atEvent(at); assert.ok(m && m.marks.length, `the setting: no map at ${at}`); for (const k of m.marks) if (/^(deploy|check)\b/i.test(k.said || '')) errs.push(`a mark for "${k.said}"`); errs.push(...wrongs(m, v.truth.filter((e) => !cards.test(e.id)), BUILD)); } assert.deepEqual([...new Set(errs)], []); assert.deepEqual(q.errors, []);
  });

  sub('unchanged: the marks run left to right in the list\'s order, evenly, each with its row\'s kind and title; the rows, their order and their numbers', async (u) => {
    // The numbers are the list's, so this phone has the list (S-036 AC5): one without reads each open branch's newest
    // commit alone, and counts fewer steps outside the phases.
    const v = await world(u); v.ready(); const q = await phone(v); const s = await q.open(); const m = await s.atEvent(`/merge/${v.x.pulls[712].merge}`); const by = new Map(v.truth.filter((e) => e.phase === BUILD).map((e) => [e.n, e])); const ks = m.marks.filter((k) => by.has(k.n)).sort((a, b) => a.x - b.x); const errs = [];
    for (let i = 1; i < ks.length; i += 1) { if (by.get(ks[i].n).at < by.get(ks[i - 1].n).at) errs.push(`${ks[i].n} stands right of ${ks[i - 1].n}, which came later`); } const steps = ks.slice(1).map((k, i) => Math.round(k.x - ks[i].x)); if (new Set(steps).size !== 1 || steps[0] !== 30) errs.push(`the marks stand ${[...new Set(steps)].join(', ')} px apart, not 30`);
    for (const k of ks) { const e = by.get(k.n); if (e.title && e.title !== 'not recorded' && !k.said.includes(e.title.slice(0, 20))) errs.push(`${k.n}'s mark says "${k.said}", its row "${e.title}"`); }
    const rows = (await s.look()).rows.filter((r) => r.id.startsWith(REPO)); const n = new Map(v.events.map((e) => [e.id, String(e.number)])); assert.ok(rows.length > 10); for (const r of rows) if (n.has(r.id) && r.row !== n.get(r.id)) errs.push(`${r.id.replace(REPO, '')} is numbered ${r.row}, not ${n.get(r.id)}`); const order = rows.filter((r) => n.has(r.id) && /^3\.2\.\d+$/.test(r.row)).map((r) => Number(r.row.split('.')[2])); if (order.some((v, i) => i && v < order[i - 1])) errs.push(`the rows stand in the order ${order.join(', ')}`); assert.deepEqual(errs, []); assert.deepEqual(q.errors, []); await s.page.close();
  });

  sub('a project with no plan keeps its map: its lanes named by the branch and the number, as today, never by the pull request\'s title', async (u) => {
    let made; const v = await world(u, { before: ({ samples, gh }) => { made = noPlan(samples[ML], gh); } }); v.plain = made.inner; const q = await phone(v); const s = await q.open(P(ML)); await s.listed(60000); const m = await s.stillMap(); assert.ok(m, 'no map'); const said = m.names.map((n) => `${n.t} ${n.said}`); assert.ok(said.some((x) => x.includes('work/plain')), `its lanes are named ${said.join(' | ')}`); assert.ok(said.some((x) => /work\/plain\s*#801/.test(x)) && !said.some((x) => /Plain sample branch/.test(x)), `a lane is not named as today: ${said.join(' | ')}`);
    const y = (sha) => { const e = m.marks.find((k) => k.n && k.said.includes(sha)); return e && e.y; }; const inner = y("Merge branch 'build/builder/plain-1' into work/plain"); if (inner !== undefined) assert.ok(mainOf(m).y - inner > 20, 'AC2 holds here too: the inner merge stands on main'); await s.page.close(); assert.ok(made);
  });
  await Promise.all(all); assert.deepEqual(p.errors, []);
});
