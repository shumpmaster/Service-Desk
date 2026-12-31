// S-038: the page's asking for a set's newest steps, turn by turn (lib/newest.js newestTurn), on a made project: what it asks for,
// what it says, and L-0292's guard on main's own line. Also what is drawn of it: a list with the newer steps put in, and which of
// them the whole reading puts right (lib/drawn.js). What is confirmed rightly is tests/desk/S-038/cases.mjs's to show.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { commitTime, github, momentAt, openRepo, readAt, setAt } from './S-038/history.mjs';
import { madeUp } from './S-038/made-up.mjs';
import { newestTurn } from '../../src/lib/newest.js';
import { drawnIn, putRight, withNewer } from '../../src/lib/drawn.js';
import { pullOf } from '../../src/lib/pullof.js';

const dir = mkdtempSync(join(tmpdir(), 's038-newest-')); after(() => rmSync(dir, { recursive: true, force: true }));
const made = madeUp(join(dir, 'made')); const R = openRepo({ repo: 'shumpmaster/Service-Desk', from: made.dir, dir: made.dir, pulls: made.pulls });
const at = momentAt(R, R.line[R.line.length - 1]); const set = setAt(R, at, readAt(R, at), 14); const start = { list: set.list, part: set.part };
let clock = commitTime(R, at.commit) + 2 * 864e5; // past the last day a spec here was frozen: a commit of that day may have frozen one, and waits
/** A commit of one more file on `parents[0]`, dated a minute after the one before. */
function commit(parents, path, text, msg) {
  clock += 60_000; const day = new Date(clock).toISOString(); const git = (a, input) => R.git(a, input).toString('utf8').trim();
  const blob = git(['hash-object', '-w', '--stdin'], text); const rows = git(['ls-tree', '-r', '--full-tree', parents[0]]).split('\n').filter((l) => l.split('\t')[1] !== path); rows.push(`100644 blob ${blob}\t${path}`);
  const tree = mk(rows.map((l) => { const [a, p] = l.split('\t'); return [a, p.split('/')]; })); const who = `Builder <builder@agents.invalid> ${Math.floor(clock / 1000)} +0000`;
  const body = `tree ${tree}\n${parents.map((p) => `parent ${p}\n`).join('')}author ${who}\ncommitter ${who}\n\n${msg}\n`; assert.ok(day); return git(['hash-object', '-w', '-t', 'commit', '--stdin'], body);
}
/** Git's trees for `rows`, [mode type sha, path as parts]. */
function mk(rows) {
  const subs = new Map(); const out = []; for (const [a, [n, ...more]] of rows) if (more.length) { if (!subs.has(n)) subs.set(n, []); subs.get(n).push([a, more]); } else out.push(`${a}\t${n}`);
  for (const [n, l] of subs) out.push(`040000 tree ${mk(l)}\t${n}`); return R.git(['mktree'], `${out.join('\n')}\n`).toString('utf8').trim();
}
/** The page's turns with main at `w`: { asked: the items of each turn, r: the last turn's word, held }. */
function turns(w, over = {}) {
  const held = new Map(); const hub = github(R, w); const asked = []; const tree = [...hub.tree].map(([p, e]) => [p, e.sha]); let answers = []; let r;
  for (let n = 0; n < 12; n += 1) {
    r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start: { ...start, ...over } }), answers, head: w.commit, tree: n ? undefined : tree, pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] });
    if (!r.want) break; asked.push(r.want); answers = r.want.map((it) => [it, hub.answer(it)]);
  }
  return { asked, r, held, hub };
}
const now = (head) => momentAt(R, head, { t: clock + 30_000, branches: at.heads });
const plain = () => commit([at.commit], 'src/new.js', 'new', 'A newer piece of work\n\nAgent-Session: session_01A8');

test('a newer commit: its steps are drawn beside the list\'s own, and none of what it says is lost with an ended worker', () => {
  const w = now(plain()); const { asked, r, held } = turns(w); assert.ok(r.ok, JSON.stringify(r).slice(0, 300)); assert.ok(asked.length >= 1);
  assert.ok(r.ok.length > 1); assert.deepEqual(r.newer.map((x) => x.e.kind), ['commit']); assert.equal(r.from, set.part.from);
  assert.deepEqual(newestTurn(new Map(), { repo: R.repo, answers: [], head: w.commit }), { lost: true }, 'a new worker says it holds no such set');
  assert.deepEqual(newestTurn(held, { repo: R.repo, over: true }), {}); assert.equal(held.size, 0, 'nothing is held once it is over');
});

test('one row of a pull request\'s card is newer and still grey: the untouched rows beside it are checked all the same', () => {
  // the newer review is filed in a commit that also freezes a spec that day: such a commit, and what it filed, stays grey (mayFreeze)
  const day = new Date(clock).toISOString().slice(0, 10); const first = commit([at.commit], 'specs/S-099.md', `# Spec S-099\n\nstatus: frozen   frozen_at: ${day}\n`, 'Freeze it\n\nAgent-Session: session_01A8');
  const w = now(commit([first], 'reviews/24/owner.md', '# The verdict\n\nVerdict: PASS\n', 'The owner\'s verdict\n\nAgent-Session: session_01A8')); const { r } = turns(w); assert.ok(r.ok, JSON.stringify(r).slice(0, 300));
  const full = [...readAt(R, w).drawn.values()].map((x) => x.e); const card = (l) => l.filter((e) => pullOf(e, full) === '24').map((e) => e.id); const newer = card(full).filter((id) => /reviews\/24\/owner\.md$/.test(id)); const ok = new Set(r.ok);
  assert.equal(newer.length, 1, 'the setting: a newer row on the card'); assert.ok(!ok.has(newer[0]) && !r.newer.some((x) => x.e.id === newer[0]), 'the setting: it is still grey');
  const old = card(full).filter((id) => set.part.right.includes(id)); assert.ok(old.length >= 5 && old.some((id) => /pull request\/24$/.test(id)), 'the setting: the card\'s older rows');
  assert.deepEqual(old.filter((id) => !ok.has(id)), [], 'an untouched row waits for a neighbour');
});

test('nothing newer: every step named stands, and none is new', () => {
  const { r } = turns(at); assert.deepEqual(r.newer, []); assert.ok(r.ok.length > 0 && r.ok.every((id) => set.part.right.includes(id)));
});

test('L-0292: main\'s own line no longer leads to the list\'s commit: all stays grey, its cause is told, and nothing more is asked for', () => {
  // a branch from before the list that took main in, and that main was then moved to: GitHub still says it is ahead
  const before = R.g('rev-parse', `${at.commit}^`).trim(); const side = commit([before], 'src/side.js', 'side', 'Work on a side branch\n\nAgent-Session: session_01A8'); const head = commit([side, at.commit], 'src/side.js', 'side', "Merge branch 'main' into claude/side");
  const { asked, r } = turns(now(head)); assert.deepEqual(r, { all: 'main\'s own line no longer leads to the list\'s commit' });
  const straight = turns(now(commit([at.commit, commit([before], 'src/side.js', 'side', 'Work on a side branch\n\nAgent-Session: session_01A8')], 'src/side.js', 'side', 'Merge pull request #26 from o/claude/side\n\nSide work')));
  assert.ok(straight.r.ok, 'the same work merged the ordinary way greys nothing');
  const kinds = (l) => l.flat().map((it) => it.k); assert.deepEqual(kinds(asked), kinds(straight.asked.slice(0, asked.length)), 'what was asked for up to then is the ordinary turn\'s'); assert.ok(asked.length <= straight.asked.length && !kinds(asked).some((k) => ['blob', 'history', 'fileAt'].includes(k)), JSON.stringify(kinds(asked)));
});

test('a line the phone can\'t follow back to the list\'s commit is one main moved from', () => {
  const head = plain(); const w = now(head); const held = new Map(); const hub = github(R, w); let answers = []; let r;
  for (let n = 0; n < 6; n += 1) { r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start }), answers, head, tree: n ? undefined : [...hub.tree].map(([p, e]) => [p, e.sha]), pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] }); if (!r.want) break; answers = r.want.map((it) => [it, it.k === 'compare' ? { ...hub.answer(it), commits: [] } : hub.answer(it)]); }
  assert.equal(r.all, 'main\'s own line no longer leads to the list\'s commit');
});

test('the causes that keep all grey are told: the job\'s failed proof, another reader\'s notes, a list of files cut short, what can\'t be read', () => {
  const w = now(plain()); assert.match(turns(w, { part: { ...set.part, unproved: 'rx' } }).r.all, /the job's own proof of this list failed, on rx/);
  assert.match(turns(w, { part: { ...set.part, reader: 'another' } }).r.all, /another version/);
  const say = (change) => { const held = new Map(); const hub = github(R, w); let answers = []; let r; for (let n = 0; n < 12; n += 1) { r = newestTurn(held, { repo: R.repo, ...(n ? {} : { start }), answers, head: w.commit, tree: n ? undefined : [...hub.tree].map(([p, e]) => [p, e.sha]), pulls: { changed: [], more: false }, sessions: {}, now: w.t, pages: [] }); if (!r.want) break; answers = r.want.map((it) => [it, change(it, hub.answer(it))]); } return r; };
  assert.match(say((it, a) => (it.k === 'tree' ? { ...a, truncated: true } : a)).all, /too long/);
  assert.match(say((it, a) => (it.k === 'compare' ? { ...a, status: 'diverged' } : a)).all, /no longer holds its commit/);
  assert.match(say((it, a) => (it.k === 'compare' ? { ok: false, status: 502 } : a)).all, /can't be read/, 'after three tries');
});

test('a list with its newer steps put in: each after what stands in its part, and the list itself as it was', () => {
  const w = now(plain()); const { r } = turns(w); const value = set.list.built.value; const was = JSON.stringify(value); const v = withNewer(value, r.newer);
  assert.equal(JSON.stringify(value), was); assert.equal(v.events.length, value.events.length + r.newer.length); assert.deepEqual(v.events.slice(0, value.events.length), value.events);
  const numbers = v.events.map((e) => e.number).filter((n) => n != null); assert.equal(new Set(numbers).size, numbers.length, 'no number is given twice'); assert.equal(withNewer(value, []), value);
});

test('what the whole reading has otherwise, or lacks, is put right; its number, and the commit main stood at, are no difference', () => {
  const value = set.list.built.value; const all = drawnIn(value); const ids = set.part.right.filter((id) => all.has(id)).slice(0, 3); assert.equal(ids.length, 3); const ok = new Set(ids);
  const other = (f) => { const v = structuredClone(value); f(v); return v; }; const ev = (v, id) => v.events.find((e) => e.id === id); const say = (v) => putRight(ok, value, v, [at.commit], at.commit);
  assert.deepEqual(say(value), []);
  assert.deepEqual(say(other((v) => { ev(v, ids[0]).title = 'Otherwise'; })), [ids[0]]);
  assert.deepEqual(say(other((v) => { v.events = v.events.filter((e) => e.id !== ids[1]); })), [ids[1]]);
  assert.deepEqual(say(other((v) => { const e = ev(v, ids[2]); if (e.number != null) e.number = `${e.number}9`; })), []);
});
