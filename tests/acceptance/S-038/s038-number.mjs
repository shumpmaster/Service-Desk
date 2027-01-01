// A pull request's number stands on a card's heading, or on the row where the card has one row only (specs/S-035.md, "One
// card"). So a neighbour that comes or goes, and the line "Older steps are still being checked", can move the number of a
// row that is confirmed. Since specs/S-056.md it may: the number and the heading are grey till the end, and where they stand isn't
// compared. Which pull request the row stands under, or none, is. Seven made moments of that for s038-number.test.mjs, and the reading
// of the numbers and the folds. Check author, from specs/S-038.md AC3, S-035 and S-056 AC2, 31 December 2026, blind to the build. Not a test file.
import { story, specDoc, merged, memo, iso, push, onBranch, mergeNow, opened, pullOf, add, say, git, verdict, handover, sessionFile, lines, SID, NOW, SD, OWNER, T, CUT } from './s038-story.mjs';
import { findAll, words, open, pullsOf, whole, close } from './s038-desk.mjs';
import { make } from './s038-set.mjs';

const at = (m) => NOW - m * 60000; const id = (x) => `${OWNER}/${SD}/${x}`; const main = (s) => git(s.r.dir, ['rev-parse', 'main']).trim(); let n = 0;
// Files brought in by a pull request of their own: each step stands at its own commit's time, and no commit's row stands beside it, as
// it is folded into the merge. The rows of that pull request itself come after them, from `opened` on.
const beside = (s, parts, when, { from = main(s) } = {}) => {
  const number = 640 + (n += 1); const branch = `work/beside-${n}`; for (const [i, [t, files]] of parts.entries()) onBranch(s, branch, `Work beside main, part ${i + 1}`, files, { at: t, ...(i ? {} : { from }) }); const tip = git(s.r.dir, ['rev-parse', branch]).trim(); const title = `What came in beside main, ${n}`; const message = `Merge pull request #${number} from ${OWNER}/${branch}\n\n${title}`;
  const merge = add(s.r, [{ id: `nb-${n}`, at: when, who: 'orchestrator', merge: tip, message, files: parts.reduce((o, [, f]) => ({ ...o, ...f }), {}) }])[0]; opened(s, { number, title, branch, tip, body: 'A sample.\n', opened: when - 6 * 60000, updated: when, merged: when, merge, message, files: parts.flatMap(([, f]) => Object.keys(f)) }); return merge;
};
const later = (s) => { push(s, 'The last step before the list, again', { 'src/last.txt': 'a\n' }, { at: T(1) }); return s; }; // main's newest commit is the last by its day too
const BROUGHT = 'specs/S-120.md'; const brought = { [BROUGHT]: specDoc('S-120', 'A spec that came in with a merge', { day: '<commit>' }) };
const byHand = () => { const s = story(); const tip = onBranch(s, 'work/spec', 'Write the spec', brought, { at: T(5.5), from: main(s) }); opened(s, { number: 650, title: 'The change that brings the spec', branch: 'work/spec', tip, body: 'A sample.\n', opened: T(5.2), updated: T(5.2), files: [BROUGHT] }); s.host = add(s.r, [{ id: 'by-hand', at: T(3), who: 'orchestrator', merge: tip, message: say('Bring the spec in by hand'), files: brought }])[0]; return s; };
const numbered = (s) => { const p = pullOf(s, 650); Object.assign(p, { merged: T(3), updated: at(8), merge: s.host, message: merged(650, p.title, p.branch) }); };
const review = (number, who) => ({ [`reviews/${number}/${who}.md`]: verdict('PASS', String(number), { outcome: `It holds, says the ${who}` }) });
const paper = (more) => Object.fromEntries(Object.entries(handover(SID('Hand'), T(36))).map(([k, v]) => [k, `${v}${more}`]));

// The line stands before the first step of the day the newest two weeks begin on, so the older row is of the day before.
// Each: { name, make() the project when the list is made, newer(s) what comes after, about(s, end) which rows it is about, in the
// order they stand at the end }. `rows` of `end` are s038-desk.mjs's, in their order on the page.
const named = (end, ...l) => l.map((re) => [...end.keys()].find((x) => re.test(x)));
export const CASES = [
  { name: 'a new grey review comes to stand beside a merge of its pull request, and what is folded in the merge stands with it', host: /\/merge\//, make() {
    const s = story({ frozen: '2026-12-20' }); // so that all that comes after it stays grey (AC3, the last day any spec was frozen on)
    for (const [i, h] of [4.5, 4].entries()) onBranch(s, 'work/host', `Work that the merge brings in, part ${i + 1}`, { [`src/host-${i}.txt`]: 'a\n' }, { at: T(h), ...(i ? {} : { from: main(s) }) });
    opened(s, { number: 630, title: 'The change that is merged', branch: 'work/host', tip: git(s.r.dir, ['rev-parse', 'work/host']).trim(), body: 'A sample.\n', opened: T(3.5), updated: T(3.5), files: ['src/host-0.txt', 'src/host-1.txt'] });
    push(s, 'A step between the pull request and its merge', { 'src/between.txt': 'a\n' }, { at: T(3) }); s.host = mergeNow(s, 630, { m: 150 }); return s;
  }, newer: (s) => { beside(s, [[at(14), review(630, 'reviewer')]], at(5)); }, about: (s, end) => [id(`merge/${s.host}`), ...named(end, /reviews\/630\/reviewer/)] },
  { name: 'a pull request with a row on each side of the line of the older steps, one of them below it', line: true, make() { const s = story(); beside(s, [[CUT - 22 * 36e5, review(603, 'reviewer')], [CUT + 5 * 36e5, review(603, 'critic')]], CUT + 5.5 * 36e5); return later(s); }, newer() {}, about: (s, end) => named(end, /reviews\/603\/reviewer/, /reviews\/603\/critic/) },
  { name: 'a pull request with a row on each side of that line, two of them below it', line: true, make() { const s = story(); beside(s, [[CUT - 22 * 36e5, review(603, 'reviewer')], [CUT + 4 * 36e5, review(603, 'critic')], [CUT + 5 * 36e5, review(603, 'design-reviewer')]], CUT + 5.5 * 36e5); return later(s); }, newer() {}, about: (s, end) => named(end, /reviews\/603\/reviewer/, /reviews\/603\/critic/, /reviews\/603\/design-reviewer/) },
  // Service-Desk's own case of it is at its 940th moment. The job's list puts the handover at its new place; the page, once all is read,
  // still has it at the old one, as it had before S-038, so here only the comparison with the job's list bites.
  { name: 'a handover filed on two branches, the older merged second in its place, comes to stand between two rows of one pull request', make() { const s = story(); push(s, 'Open the session that hands over', { [sessionFile(SID('Hand'))]: lines(SID('Hand'), ['start', T(57)], ['end', T(36)]) }, { at: T(56), session: SID('Hand') }); for (const h of [55, 54]) push(s, `A step of that session, ${h} hours ago`, { [`research/Q-5${h}-memo.md`]: memo(`A memo of that session, ${h}`) }, { at: T(h), session: SID('Hand') }); s.from = main(s); beside(s, [[T(52), review(612, 'reviewer')], [T(46), review(612, 'critic')]], T(42)); beside(s, [[T(36), paper('\nThe first form.\n')]], T(35)); return later(s); },
    newer: (s) => { beside(s, [[T(49), paper('\nThe second form.\n')]], at(8), { from: s.from }); }, about: (s, end) => named(end, /reviews\/612\/reviewer/, /^[^ ]*\/handover\/.*01hand/i, /reviews\/612\/critic/) },
  // S-035's fourth rule: the spec has its number from the merge it came in with, and that one from GitHub, which had the pull request as
  // open when the list was made: somebody had merged its branch by hand, naming no pull request. Then GitHub marks it merged, by that merge
  // and at that merge's own time, so that nothing else of the spec's two rows, drafted and frozen, tells of it.
  { name: 'a spec whose pull request is known only through a merge, itself still grey, which gets its number after the list is made', gains: '650', make: () => later(byHand()), newer: numbered, about: (s, end) => named(end, /S-120\.md.*#:116$/, /S-120\.md.*#:120$/) },
  // The same for a step the list lacks: the spec had been taken out before the list was made, and is put back after it. By the full reading
  // it came in with that same merge.
  { name: 'a spec the list lacks, put back since, whose pull request is known only through that merge', gains: '650', make() { const s = byHand(); push(s, 'Take the spec out', { [BROUGHT]: null }, { at: T(2) }); return later(s); }, newer: (s) => { push(s, 'Put the spec back', brought, { at: at(9) }); numbered(s); }, about: (s, end) => named(end, /S-120\.md.*#:116$/, /S-120\.md.*#:120$/) },
  // A new pull request with no description, so that its merge's milestone is the one of the spec the merge's message names: an old one, which
  // the phone hasn't got. So the merge waits. The spec it brings is new, and all that its own rows say is known.
  { name: 'a new spec brought by a pull request whose merge names an old spec, so that the merge still waits', gains: '998', unseen: true, make: () => later(story()), newer(s) {
    const files = { 'specs/S-130.md': specDoc('S-130', 'A new spec, by a pull request', { day: '<commit>' }) }; const tip = onBranch(s, 'work/newest', 'Write the newest spec', files, { at: at(14), from: main(s) }); const title = 'The change that brings the newest spec'; const message = `${merged(998, title, 'work/newest')}\n\nSpec: S-103`;
    s.host = add(s.r, [{ id: 'names-old', at: at(9), who: 'orchestrator', merge: tip, message, files }])[0]; opened(s, { number: 998, title, branch: 'work/newest', tip, body: '', opened: at(12), updated: at(8), merged: at(9), merge: s.host, message, files: Object.keys(files) });
  }, about: (s, end) => named(end, /S-130\.md.*#:116$/, /S-130\.md.*#:120$/) },
];

// What each row shows of its pull request: { id, checked, on: 'row', 'heading' or null, number, title }. A card is known by the
// `cd` on its rows; a row that shows its own number is a card by itself.
export function numbers(d) {
  const key = (e) => String(e.attrs?.['data-k'] || ''); const rows = new Set(d.rows()); const out = []; let head = null;
  for (const e of d.all((x) => rows.has(x) || /^tl-chd /.test(key(x)) || key(x) === 'tl-older' || (x.attrs && 'data-fold' in x.attrs))) {
    if (/^tl-chd /.test(key(e))) { const w = words(e); head = { number: (w.match(/#(\d+)$/) || [])[1] || null, title: w.replace(/ ?#\d+$/, '') }; continue; } if (!rows.has(e)) { if (key(e) !== 'tl-older') head = null; continue; }
    const own = findAll(e, (x) => !!x.tag && x !== e && /^#\d+$/.test(words(x)))[0]; const card = / cd /.test(` ${e.className} `); if (own || !card) head = null; const base = { id: e.attrs['data-event'], checked: 'data-checked' in e.attrs };
    out.push(own ? { ...base, on: 'row', number: words(own).slice(1), title: null } : head ? { ...base, on: 'heading', ...head } : { ...base, on: null, number: null, title: null });
  }
  return out;
}
// The full reading: the page with a list made of all the records as they now stand (s038-desk.mjs, `truth`), its numbers with it.
export async function full(s) { const all = await make(s.r, { pulls: pullsOf(s), at: iso(NOW - 30000) }); if (all.code !== 0) throw new Error(`the setting: the maker made no set: ${all.said.slice(-600)}`); const d = await open(s, all); try { const end = await whole(d); return { end, numbers: numbers(d) }; } finally { close(); } }
const short = (x) => x.split('/').slice(2).join('/').slice(-60); const say2 = (x) => (x.number ? `#${x.number}` : 'no number');
// looks: [{ what, rows: numbers(d) }]. A confirmed row that stands under another number at the end, or under none where it had one, or the other way
// round. Whether the number stands on the row or in a heading, and the heading's title, aren't compared (specs/S-056.md AC2).
export function moved(looks, end, when = 'at the end') { const last = new Map(end.map((x) => [x.id, x])); return [...new Set(looks.flatMap((l) => l.rows.filter((x) => x.checked).flatMap((x) => { const y = last.get(x.id); return !y ? [`${short(x.id)}: not in the full reading`] : say2(x) === say2(y) ? [] : [`${short(x.id)}, ${l.what}: ${say2(x)}, and ${when} ${say2(y)}`]; })))]; }
// The steps folded in each row, its fold opened: [{ host, checked, steps: [{ id, checked }] }].
export async function folds(d) { const out = []; for (const e of d.rows().filter((x) => findAll(x, (y) => y.attrs && 'data-roll' in y.attrs).length)) { const host = e.attrs['data-event']; await d.show(host.split('/').slice(2).join('/')); const f = d.fold(host); const now = d.rows().find((x) => x.attrs['data-event'] === host); out.push({ host, checked: 'data-checked' in now.attrs, steps: f ? findAll(f, (x) => x.attrs && 'data-event' in x.attrs).map((x) => ({ id: x.attrs['data-event'], checked: 'data-checked' in x.attrs })) : [] }); } return out; }
export const alone = (l) => l.filter((f) => !f.checked).flatMap((f) => f.steps.filter((x) => x.checked).map((x) => `${short(x.id)}: confirmed, and folded into ${short(f.host)}, which is grey`));
