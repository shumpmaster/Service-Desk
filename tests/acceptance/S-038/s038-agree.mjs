// What is newer than the list where the phone's early check and the job's full reading could go apart, though each is right by
// itself (s038-agree.test.mjs): a branch's commits in GitHub's own order, a record filed on two branches, a pull request
// moved to another base, a branch with nothing in common with main, and a file's name that only one of the two would take.
// Check author, from specs/S-038.md AC3 and The bounds ("Wrong: 0"), 31 December 2026, written blind to the build's mend.
// Not a test file.
import { push, onBranch, mergeNow, opened, verdict, handover, pullOf, add, say, git, specDoc, sessionFile, lines, SID, NOW, SD, OWNER, T, iso } from './s038-story.mjs';
import { make } from './s038-set.mjs';
import { open, pullsOf, rowsOf, whole, checkedOf, findAll, close } from './s038-desk.mjs';

const MIN = 60000; const at = (m) => NOW - m * MIN; const tip = (s, r = 'main') => git(s.r.dir, ['rev-parse', r]).trim(); const id = (x) => `${OWNER}/${SD}/${x}`;
// GitHub gives a comparison's commits as Git's plain `rev-list --reverse` does: so it did for five of Service-Desk's branches
// with merges in them, 64 to 136 commits, 32 to 63 of them of the same second as another (README.md, "Where the phone and the
// job could go apart"). S-025's stand-in, which answers here, does the same. `--topo-order` and `--date-order` are other orders.
export const orders = (s, b) => { const o = (...a) => git(s.r.dir, ['rev-list', '--reverse', ...a, b, '^main']).trim().split('\n'); return { github: o(), topo: o('--topo-order') }; };
const step = (n, m, branch, session, x = {}) => ({ id: `ag-${n}`, at: at(m), who: 'builder', branch, message: say(`Work ${n}`, { session: SID(session) }), files: { [`src/${n}.txt`]: 'a\n' }, ...x });
const quiet = (s) => push(s, 'Move main on', { 'src/main-moved.txt': 'a\n' }, { m: 16 });
// Two lines of work side by side, by two sessions, the second merged into the first by someone who signs with no session.
// `tied`: each pair of commits in the same second.
function twoLines(s, a, b, { from = null, tied = false } = {}) {
  quiet(s); const f = (x) => (from ? {} : { from: x }); const last = tip(s);
  add(s.r, [step('a1', 14, a, 'Work', f(last)), step('b1', tied ? 14 : 13, b, 'Old', { from: from || last, who: 'researcher' }), step('a2', 12, a, 'Work'), step('b2', tied ? 12 : 11, b, 'Old', { who: 'researcher' }), { id: 'ag-m', at: at(10), who: 'owner', branch: a, merge: 'ag-b2', message: `Merge branch '${b}' into ${a}`, files: {} }]); return [id(`branch/${a}`)];
}
// One file filed on two branches from the same commit of main; the one merged second is the older, and takes the first one's place.
function twice(s, file, first, second) {
  const last = tip(s); const [one] = add(s.r, [{ id: 'ag-one', at: at(12), who: 'builder', branch: 'work/one', from: last, message: say('File it on one branch'), files: { [file]: first } }]); const [two] = add(s.r, [{ id: 'ag-two', at: at(14), who: 'builder', branch: 'work/two', from: last, message: say('File it on another branch'), files: { [file]: second } }]);
  add(s.r, [{ id: 'ag-m1', at: at(10), who: 'orchestrator', merge: one, message: say('Merge the one'), files: { [file]: first } }]); add(s.r, [{ id: 'ag-m2', at: at(6), who: 'orchestrator', merge: two, message: say('Merge the other in its place'), files: { [file]: second } }]); return [];
}
const spec = (title, st, day) => specDoc('S-120', title, { st, day, ms: 'M2' });
const experiment = (title, more) => `# Experiment registration — EXP-120\n\n*Pre-registered before any run. Frozen once the line below is set.*\n\nspec: S-105   open item: O1   milestone: M1\n\n## What is tried\n${title}.\n${more}`; const FROZEN = '\nfrozen: the last commit that changes this file, before any run\n';

// A session with a piece of work under each of two specs, the first 24 days before the second, so not in the new records; both in M1. What
// a session's start and its handover stand under is what all its pieces stand under. `opens`: the hours before the opening at which it starts.
// Its own file changes again after the handover, in a commit of another session, so that the new records hold it.
// `unnamed`: its start line names no project, so its commits place it, by the records they add that name the item P-001. `usual`: the
// handover under the name that 116 of Service-Desk's 121 have, ending in the item's number and a serial, so that it names its item itself.
const LONG = SID('Long'); const long = (n, ms = 'M1') => ({ [`specs/S-12${n}.md`]: specDoc(`S-12${n}`, `A long session's spec ${n}`, { ms }) });
const usual = { [`docs/handoff/${iso(T(21)).slice(0, 10)}-chief-of-staff-p001-31.md`]: Object.values(handover(LONG, T(21)))[0] };
const longSession = (opens, { unnamed = false, paper = handover(LONG, T(21)) } = {}) => (s) => {
  const start = ['start', T(opens), ...(unnamed ? [] : [{ project: ['P-001'] }])]; const file = (h, ...l) => [h, () => push(s, 'Session lines', { [sessionFile(LONG)]: lines(LONG, ...l) }, { at: T(h) })]; const piece = (h, name, spec) => [h, () => push(s, name, unnamed ? { [`decisions/P-001/${name.split(' ')[0].toLowerCase()}-1.md`]: 'Words.\n' } : { [`src/${name.replace(' ', '-')}.txt`]: 'a\n' }, { at: T(h), session: LONG, spec })];
  for (const [, f] of [[700, () => push(s, 'File two specs', { ...long(1), ...long(2) }, { at: T(700) })], file(opens - 0.5, start), piece(598, 'First piece', 'S-121'), piece(22, 'Second piece', 'S-122'), [21, () => push(s, 'Hand over', paper, { at: T(21), session: LONG })], file(20, start, ['end', T(21)])].sort((a, b) => b[0] - a[0])) f();
};
const moves = (s) => { push(s, 'Move the first spec to another milestone', long(1, 'M2')); return []; }; const M1 = 'The first sample milestone M1';
const plain = (s) => { const b = 'work/plain'; opened(s, { number: 640, title: 'A plain change', branch: b, tip: onBranch(s, b, 'Plain work', { 'src/plain.txt': 'a\n' }, { at: T(4), from: tip(s) }), body: 'A sample.\n', opened: T(3.5), updated: T(3.5) }); push(s, 'Record the verdict of 640', { 'reviews/640/reviewer.md': verdict('PASS', '640') }, { at: T(3) }); };

// Each: { name, before(s), newer(s) }. `before`: what the list already holds. newer(s) gives the steps whose sheets are read beside every row. `apart`: the
// branch whose two orders must differ. `turns`: which step the case is about, and what of it is one thing in the list and another in full. `moved`: pull requests that no longer go into main. `lost`: branches GitHub can't compare.
export const CASES = [
  // The project's session files are named by the session's address alone; the job passes over any other name.
  { name: 'a session file with a colon in its name', newer: (s) => { push(s, 'File a session under an odd name', { [sessionFile(SID('Odd')).replace('.jsonl', ':2.jsonl')]: lines(SID('Odd'), ['start', at(9)]) }, { session: SID('Odd') }); return []; } },
  { name: 'a new branch with a merge inside it', apart: 'work/two', newer: (s) => twoLines(s, 'work/two', 'work/side') },
  { name: 'a new branch with a merge inside it, its commits two to a second', apart: 'work/two', newer: (s) => twoLines(s, 'work/two', 'work/side', { tied: true }) },
  { name: 'a branch in the list that gains a merge', apart: 'work/mid', before: (s) => { onBranch(s, 'work/mid', 'Work begun before the list', { 'src/mid.txt': 'a\n' }, { m: 300, from: tip(s) }); }, newer: (s) => twoLines(s, 'work/mid', 'work/side', { from: tip(s, 'work/mid') }) },
  { name: 'a frozen spec filed on two branches, the older merged second in its place', newer: (s) => twice(s, 'specs/S-120.md', spec('The first form', 'frozen', '<commit>'), spec('The second form', 'frozen', '<commit>')) },
  { name: 'a frozen spec filed on two branches, a draft merged second in its place', newer: (s) => twice(s, 'specs/S-120.md', spec('The first form', 'frozen', '<commit>'), spec('The second form', 'draft', '')) },
  { name: 'an experiment filed on two branches, the older merged second in its place', newer: (s) => twice(s, 'experiments/EXP-120-sample.md', experiment('The first form', FROZEN), experiment('The second form', '')) },
  { name: 'an open pull request moved to another base and merged there, its branch still standing', moved: [620], newer: (s) => { quiet(s); onBranch(s, 'work/base', 'Another line to merge into', { 'src/base.txt': 'a\n' }, { m: 12, from: tip(s) }); mergeNow(s, 620, { into: 'work/base' }); return [id('branch/work/live')]; } },
  { name: 'a new branch with no history in common with main', lost: ['work/alone'], newer: (s) => { quiet(s); const d = s.r.dir; const tree = git(d, ['mktree'], `100644 blob ${git(d, ['hash-object', '-w', '--stdin'], 'a\n').trim()}\talone.txt\n`).trim(); let last = null; for (const [i, m] of [13, 11, 9].entries()) { const t = `${Math.floor(at(m) / 1000)} +0000`; const w = 'builder <builder@agents.invalid>'; last = git(d, ['hash-object', '-t', 'commit', '-w', '--stdin'], `tree ${tree}\n${last ? `parent ${last}\n` : ''}author ${w} ${t}\ncommitter ${w} ${t}\n\n${say(`Work alone, part ${i + 1}`)}\n`).trim(); } for (const r of ['heads', 'remotes/origin']) git(d, ['update-ref', `refs/${r}/work/alone`, last]); return [id('branch/work/alone')]; } },
  { name: 'a handover whose session began long ago with a spec that now moves to another milestone', before: longSession(599), newer: moves, turns: [/\/handover\/.*01long/, 'place', M1, ''] },
  { name: 'a session\'s start, filed after its first piece of work, whose spec now moves to another milestone', before: longSession(24), newer: moves, turns: [/\/session start\/.*01Long/, 'place', M1, ''] },
  { name: 'a handover whose session names no project and began long ago, its first piece of work under a spec that now moves', before: longSession(599, { unnamed: true, paper: usual }), newer: moves, turns: [/\/handover\/.*-p001-31\.md/, 'place', M1, ''] },
  { name: 'a handover whose session names no project, its start filed after its first piece of work, whose spec now moves', before: longSession(24, { unnamed: true, paper: usual }), newer: moves, turns: [/\/handover\/.*-p001-31\.md/, 'place', M1, ''] },
  // A verdict's word "reconstructed" comes from the spec that its pull request's commits name, once that is merged.
  { name: 'a verdict whose pull request had no spec, gains a commit that names an old one, and is merged', before: plain, newer: (s) => { pullOf(s, 640).tip = onBranch(s, 'work/plain', 'Plain work, part 2', { 'src/plain-2.txt': 'a\n' }, { m: 8, spec: 'S-103' }); mergeNow(s, 640); return []; }, turns: [/reviews\/640\/reviewer/, 'says', / · ?$/, / · reconstructed ?$/] },
];

// ---------- GitHub, where S-027's stand-in doesn't know it ----------
// Asked for what goes into main (`baseRefName`), as the page and the job both ask, GitHub leaves out a pull request that now
// goes elsewhere; and it answers 404 where a comparison's two ends have no commit in common.
export function github(c, s) {
  const gone = new Set(c.moved || []); const tips = (c.lost || []).flatMap((b) => [b, tip(s, b)]); const told = { base: 0, lost: 0, order: null }; const two = c.apart && tip(s, c.apart);
  const lay = (gh) => { const was = gh.fetch; gh.fetch = async (i, o = {}, k) => {
    const url = decodeURIComponent(String((i && i.url) || i)); const body = typeof o.body === 'string' ? o.body : ''; if (/\/compare\//.test(url) && tips.some((x) => url.includes(x))) { told.lost += 1; return new Response(JSON.stringify({ message: 'No common ancestor between the two', status: '404' }), { status: 404, headers: { 'content-type': 'application/json' } }); }
    const r = await was(i, o, k); if (two && r.status === 200 && /\/compare\//.test(url) && url.includes(two)) told.order = (await r.clone().json()).commits.map((x) => x.sha); if (!gone.size || !/\bpullRequests\b/.test(body) || !/\bbaseRefName\b/.test(body) || r.status !== 200) return r; const b = await r.json(); const l = b.data?.repository?.pullRequests; if (l?.nodes) { const n = l.nodes.length; l.nodes = l.nodes.filter((x) => !gone.has(x.number)); told.base += n - l.nodes.length; if (l.totalCount) l.totalCount -= gone.size; } return new Response(JSON.stringify(b), { status: 200, headers: r.headers });
  }; };
  return { lay, told };
}
// The job's pull requests, asked for in the same words, so without those that now go elsewhere; merged there, they are no longer among the open ones either.
export function jobsPulls(c, s) { const p = pullsOf(s); const gone = new Set(c.moved || []); return { ...p, open: p.open.map((x) => JSON.stringify(JSON.parse(x).filter((y) => !gone.has(y.number)))), pages: p.pages.map((x) => { const b = JSON.parse(x); const l = b.data.repository.pullRequests; l.nodes = l.nodes.filter((y) => !gone.has(y.number)); return JSON.stringify(b); }) }; }

// ---------- what is read, and what is wrong with it ----------
// A step's sheet, by the addresses it leads to, in their order: its session, what is rolled up in it, its records.
async function sheets(d, ids) { const out = {}; for (const x of ids) { const text = await d.card(SD, x.replace(`${OWNER}/${SD}/`, '')); const box = d.by('role', 'dialog').at(-1); out[x] = text && box ? findAll(box, (e) => e.tag === 'a' && !!e.attrs?.href).map((e) => decodeURIComponent(String(e.attrs.href)).replace(/^.*\/s\/event\//, 'step ').replace(/^.*\/(commit|session)[/_]/, '$1 ')) : null; } return out; }
const HANDOVER = /^Handover\b/;
// The job's full reading as its next set shows it, before the page has read anything itself: every step is still grey. What a handover
// says stands in its record, not in the list, and until the records are in the page says "not read yet" there. So a handover's words
// come from a second opening: the set's records are in, and every question to GitHub stays unanswered. What the list does say must stand there too.
async function recordsIn(s, set, g) {
  const d = await open(s, set, { before: g.lay, onCall: async (k, p) => { if (k.path !== '/api/ready') await p.hold(new Promise(() => {})); return null; } });
  try { await d.pass(5000); await d.unfold(); const rows = rowsOf(d); if (checkedOf(rows).length || !/checking for anything newer/.test(d.text())) throw new Error('the setting: the page has checked the job\'s list, with GitHub silent'); const bare = [...rows.values()].find((r) => HANDOVER.test(r.says) && /not read yet/.test(r.says)); if (bare) throw new Error(`the setting: the records are in, and a handover isn't read: ${bare.says.slice(0, 200)}`); return rows; } finally { close(); }
}
export async function jobs(c, s, ids) {
  const set = await make(s.r, { pulls: jobsPulls(c, s), at: iso(NOW - 30000) }); if (set.code !== 0) throw new Error(`the setting: the maker made no set: ${set.said.slice(-600)}`); const g = github(c, s);
  const d = await open(s, set, { hold: ['reads'], before: g.lay }); let out; try { await d.pass(5000); await d.unfold(); const rows = rowsOf(d); if (checkedOf(rows).length) throw new Error('the setting: the page has checked some of the job\'s list already'); out = { rows, sheets: await sheets(d, ids), events: set.open('list').built.value.events, set }; } finally { close(); }
  const said = await recordsIn(s, set, g); for (const [x, r] of out.rows) if (HANDOVER.test(r.says)) { const z = said.get(x); if (!z) throw new Error(`the setting: with the records in, ${x} isn't drawn`); if (!new RegExp(`^${r.says.split('not read yet').map((y) => y.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')).join('.+?')}$`).test(z.says) || z.place !== r.place) throw new Error(`the job's list has a handover otherwise than its records: "${r.says.slice(0, 200)}", and "${z.says.slice(0, 200)}"`); r.says = z.says; } return out;
}
// The page's own full reading, once every file is in and all the grey is gone.
// `never`: it never ends, so there is none.
export async function pages(c, s, set, ids) { const g = github(c, s); const d = await open(s, set, { before: g.lay }); try { let rows; try { rows = await whole(d); } catch (e) { if (!/the grey never went/.test(e.message)) throw e; return { never: true, rows: new Map(), sheets: {} }; } return { never: false, rows, sheets: await sheets(d, ids) }; } finally { close(); } }
export async function early(d, ids) { const rows = rowsOf(d); return { rows, sheets: await sheets(d, ids.filter((x) => rows.get(x)?.checked)) }; }
const short = (x) => x.split('/').slice(2).join('/').slice(-60);
// `a`'s sheets that lead elsewhere, or in another order, than `b`'s.
export const sheetsApart = (a, b, what) => Object.entries(a).filter(([x, l]) => JSON.stringify(l) !== JSON.stringify(b[x])).map(([x, l]) => `the sheet of ${short(x)}: ${JSON.stringify(l && l.map((y) => y.slice(0, 26)))}, and ${what} ${JSON.stringify(b[x] && b[x].map((y) => y.slice(0, 26)))}`);
