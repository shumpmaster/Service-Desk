// join-test: S-035/J1
// S-035 AC1 and J1: a list's records -> each row's pull request, or none -> the cards. First the awkward records, made for
// this; then the three projects' real lists, whole, and their newest 300 steps alone. And nothing else about the list
// changes: the same rows, order, numbers, words and links as the code before the build draws from the same records.
// Check author, from specs/S-035.md, before any work exists. Red today: there is no card.
// Changed once, for S-036 AC1: the row under Now may say "No AI session at work" where the code before said "At work now",
// if the project's own records, counted here, hold no session at work in the 24 hours before the drawing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { git, planDoc } from '../S-027/s027-projects.mjs';
import { frozen } from '../S-027/s027-pulls.mjs';
import { studio, drawn, rec, inOrder, pullLink, cardErrs, wanted, few, realList, under, before, titleOf, AT, REPO, OWNER, SD, ML, PO } from './s035-lib.mjs';

const sha = (n) => String(n).repeat(40).slice(0, 40); const commit = (n) => `https://github.com/${REPO}/commit/${sha(n)}`;
const pull = (n, x = {}) => rec('pull request', { pull: n, state_word: 'Merged', title: `Sample work ${n}`, ...x }); const merge = (n, c, x = {}) => rec('merge', { source: commit(c), id: `${REPO}/merge/${sha(c)}`, links: n ? [pullLink(n)] : [], state_word: 'Merged', title: `Merge ${n ? `#${n}` : 'a branch'}`, ...x });
const review = (file, x = {}) => rec('review', { source: `${file}@${sha('b')}`, state: 'passed', title: `Verdict of ${file}`, ...x });

// name -> its records in the list's order, and the cards wanted: [the pull request, how many rows], or null for a row in none.
const CASES = {
  'the four ways to belong, side by side': [[pull(901), merge(901, 1), review('reviews/901/reviewer.md'), rec('branch', { links: [pullLink(901)] }), rec('other', { links: [commit(1)] })], [[901, 5]]],
  'a row of something else ends a card, and the card starts anew after it': [[pull(902), merge(902, 2), rec('commit'), review('reviews/902/owner.md')], [[902, 2], null, [902, 1]]],
  'two pull requests stand side by side': [[pull(903), pull(904), merge(904, 4)], [[903, 1], [904, 2]]],
  'two pull requests linked: in no card, and it ends one': [[pull(905), rec('decision', { links: [pullLink(905), pullLink(906)] }), merge(905, 5)], [[905, 1], null, [905, 1]]],
  'the same pull request linked twice is one': [[pull(907), rec('branch', { links: [pullLink(907), pullLink(907)] })], [[907, 2]]],
  'a pull request not in the list: "Pull request" and its number': [[rec('branch', { links: [pullLink(950)] }), review('reviews/950/reviewer.md')], [[950, 2]]],
  'a pull request with no title of its own': [[pull(908, { title: 'not recorded' }), merge(908, 8)], [[908, 2]]],
  'a review filed under a spec: in no card': [[pull(909), review('reviews/S-024/plan.md'), rec('commit')], [[909, 1], null, null]],
  'a review whose source is GitHub\'s page of its file': [[pull(910), review('x', { id: `${REPO}/review/reviews/910/reviewer.md#summary-1`, source: `https://github.com/${REPO}/blob/${sha('c')}/reviews/910/reviewer.md#L12` })], [[910, 2]]],
  'a branch whose link is to a later pull request: that one': [[rec('branch', { links: [pullLink(912)] }), pull(911), pull(912)], [[912, 1], [911, 1], [912, 1]]],
  'a session never belongs': [[pull(913), rec('session start', { links: [pullLink(913)], reconstructed: true }), merge(913, 3), rec('handover', { links: [pullLink(913)], reconstructed: true }), review('reviews/913/owner.md')], [[913, 1], null, [913, 1], null, [913, 1]]],
  'a merge into another branch, though it is a pull request\'s last commit: in no card': [[pull(914, { links: [commit(6)] }), merge(null, 6)], [[914, 1], null]],
  'what only supports a record is no link': [[pull(915), merge(915, 7), rec('decision', { supported_by: [commit(7), pullLink(915)] })], [[915, 2], null]],
  'a title that names a pull request is no link': [[pull(916), rec('decision', { title: 'The owner\'s word on #916' })], [[916, 1], null]],
  'commits of one merge, linked to nothing else': [[merge(917, 9), rec('other', { links: [commit(9)] }), rec('gate', { links: [commit(9), commit(0)] })], [[917, 3]]],
};
test('S-035 AC1, J1: which rows share a card', async (t) => {
  const { show } = await studio(t);
  for (const [name, [events, want]] of Object.entries(CASES)) await t.test(name, async () => {
    const l = inOrder(events); const items = await (async () => { const s = await show(drawn(l)); const o = await s.x(() => window.__c.items()); await s.page.close(); return o; })();
    const rows = items.filter((x) => x.is === 'row'); assert.deepEqual(rows.map((x) => x.id), l.map((e) => e.id), 'the rows drawn');
    assert.deepEqual(wanted(items, l).map((c) => (c.n ? [c.n, c.rows.length] : null)), want, 'the check\'s own reading of the rule'); assert.deepEqual(cardErrs(items, l), []);
  });
  await t.test('a heading of a phase, a milestone or a sprint ends a card', async () => {
    const at = (n, ms) => ({ number: n, milestones: ms ? [ms] : 'not recorded' }); const l = inOrder([pull(920, at('3.1.1', 'M1')), merge(920, 'd', at('3.1.2', 'M1')), review('reviews/920/reviewer.md', at('3.2.1', 'M2')), review('reviews/920/owner.md', at('3.2.2', 'M2')), review('reviews/920/critic.md', at('1'))]);
    const level = (item, number, code) => ({ project: REPO, item, number, phase: 'Build', code }); const s = await show(drawn(l, { levels: [level('phase', '3', null), level('milestone', '3.1', 'M1'), level('milestone', '3.2', 'M2')], plans: { 'docs/projects/P-001.md': planDoc('P-001', 'the sample', [['The first sample milestone', 'M1', 'Build'], ['The second sample milestone', 'M2', 'Build']]) } })); const items = await s.x(() => window.__c.items()); await s.page.close(); const cards = wanted(items, l); assert.ok(items.some((x) => x.is === 'section'), 'the setting: there is no section'); assert.deepEqual(cards.map((c) => c.rows.length), [1, 2, 2], `the setting: one run of rows is under none and two milestones: ${items.map((x) => x.no || x.name).join(' | ')}`); assert.deepEqual(cardErrs(items, l), []);
  });
});

// S-036 AC1, counted out of the clone and never from the list or the page: the sessions whose last start or end on record is a
// start, and that have a commit of their own, on any branch, or a line in the 24 hours before the drawing.
const CLOCK = '2026-12-23T12:00:00Z'; // the drawing's own time
function atWork(name) {
  const { dir, head } = frozen(process.env.S018_CLONES, name); const now = Date.parse(CLOCK); const late = (x) => { const at = Date.parse(x); return at > now - 24 * 36e5 && at <= now; };
  const files = git(dir, ['ls-tree', '-r', '--name-only', head, '--', 'sessions']).split('\n').filter((x) => x.endsWith('.jsonl')); const lines = files.flatMap((x) => git(dir, ['show', `${head}:${x}`]).split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)));
  const last = new Map(); for (const l of lines.filter((x) => x.event === 'start' || x.event === 'end')) { const o = last.get(l.session); if (!o || Date.parse(l.time) >= Date.parse(o.time)) last.set(l.session, l); }
  const worked = new Set(lines.filter((l) => [l.time, l.started, l.ended].some(late)).map((l) => l.session)); for (const l of git(dir, ['log', '--all', `--until=${AT}`, '--format=%cI %(trailers:key=Agent-Session,valueonly,separator=%x20)']).split('\n')) { const [at, ...ids] = l.split(' '); if (late(at)) for (const id of ids) worked.add(id.split('/')[0]); }
  assert.ok(name === PO || last.size > 10, `the setting: only ${last.size} sessions on record in ${name}`); return [...last.values()].filter((l) => l.event === 'start' && worked.has(l.session)).map((l) => l.session);
}
test('S-035 AC1, J1: the three real lists, whole and their newest 300 steps', { concurrency: 1 }, async (t) => {
  const { show } = await studio(t); const old = before();
  for (const name of [ML, PO, SD]) await t.test(name === PO ? 'the third project' : name, async (u) => {
    const repo = `${OWNER}/${name}`; const v = (await realList(name)).built.value; const events = v.events; const loads = Math.ceil(events.length / 15); const errs = [];
    const now = drawn(events, { repo, loads, now: CLOCK, ...under(v) }); const was = drawn(events, { repo, loads, now: CLOCK, root: old, ...under(v) });
    // the same rows, in every field; a title only by AC6's two rules
    const by = new Map(events.map((e) => [e.id, e])); const plain = (x) => String(x).replace(/\*\*/g, ''); const f = (r) => JSON.stringify([r.item, r.event, r.number, r.kind, r.state_word, r.writer, r.time, r.marks, r.rolled_up, r.code]);
    if (now.rows.length !== was.rows.length) errs.push(`${now.rows.length} rows, ${was.rows.length} before`);
    for (const [i, r] of was.rows.entries()) { const q = now.rows[i]; if (!q) break; if (f(q) !== f(r)) errs.push(`row ${i}: ${f(q)}, before it was ${f(r)}`); if (!r.event) { const rests = r.item === 'at work' && r.title === 'At work now' && q.title === 'No AI session at work' && atWork(name).length === 0; if (q.title !== r.title && !rests) errs.push(`row ${i}: "${q.title}", before "${r.title}"`); continue; } const e = by.get(r.event); if (plain(q.title).toLowerCase() !== plain(e ? titleOf(e) : r.title).toLowerCase()) errs.push(`row ${i}, ${r.event}: titled "${q.title}"`); }
    const links = (h) => [...h.matchAll(/data-event="([^"]*)"|<a [^>]*href="(#\/t\/p\/[^"]*)"/g)].map((m) => m[1] || m[2]).join('\n'); if (links(now.html) !== links(was.html)) errs.push('the links in the list are not the same, or stand in another order');
    const s = await show(now); const items = await s.x(() => window.__c.items()); await s.page.close(); const cards = wanted(items, events).filter((c) => c.n);
    u.diagnostic(`${items.filter((x) => x.is === 'row' && !x.inside).length} rows, ${cards.length} cards (${items.filter((x) => x.is === 'section').length} sections) of ${cards.reduce((a, c) => a + c.rows.length, 0)} rows, ${cards.filter((c) => c.rows.length > 1).length} with a heading`); assert.ok(cards.length > 100, 'the setting: hardly a card'); assert.equal(items.some((x) => x.is === 'section'), v.levels.length > 0, 'the setting: its phases and milestones are not drawn, or some are where the list has none'); errs.push(...cardErrs(items, events));
    const first = events.slice().sort((a, b) => Date.parse(b.recorded_at) - Date.parse(a.recorded_at)).slice(0, 300); const ids = new Set(first.map((e) => e.id)); const part = events.filter((e) => ids.has(e.id)); const p = await show(drawn(part, { repo, loads: 30, ...under(v) })); const some = await p.x(() => window.__c.items()); await p.page.close(); errs.push(...cardErrs(some, part).map((x) => `of the newest 300 alone: ${x}`));
    assert.equal(errs.length, 0, `${errs.length} faults:\n${few(errs).join('\n')}`);
  });
});
