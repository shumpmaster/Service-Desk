// The branches the timed desk is told of (s038-branches.mjs), without a browser: GitHub's alone, with a local one planted.
// Check author, 30 December 2026, for specs/S-038.md AC1. With S018_CLONES the real projects are tried too.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGitHub, SD, ML, PO } from '../S-027/s027-github.mjs';
import { BRANCHES, PRIVATE, NUMBER, listOf, githubs, counted } from './s038-branches.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's038-br-')); after(() => fs.rmSync(tmp, { recursive: true, force: true })); const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t.invalid', ...a], { encoding: 'utf8' }).trim();
// As the desk asks: 100 a page, until there is no next.
async function ask(gh, repo) { let after = null; do { const r = await gh.fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: 'bearer x' }, body: JSON.stringify({ query: `query($after: String) { repository(owner: "o", name: "${repo}") { refs(refPrefix: "refs/heads/", first: 100, after: $after) { totalCount pageInfo { hasNextPage endCursor } nodes { name target { oid } } } } }`, variables: { after } }) }); const { refs } = (await r.json()).data.repository; after = refs.pageInfo.hasNextPage ? refs.pageInfo.endCursor : null; } while (after); return gh.told(repo); }
function small() { const dir = fs.mkdtempSync(path.join(tmp, 'r-')); git(dir, 'init', '-q', '-b', 'main'); git(dir, 'commit', '-q', '--allow-empty', '-m', 'one'); const one = git(dir, 'rev-parse', 'HEAD'); for (const r of ['refs/remotes/origin/main', 'refs/remotes/origin/build/theirs', 'refs/remotes/origin/build/planted', 'refs/heads/build/here', 'refs/tags/old']) git(dir, 'update-ref', r, one); return { s: { name: SD, dir, shas: [] }, one }; }

test('AC1: a branch only this machine has, planted among GitHub\'s, doesn\'t reach the page', async () => {
  const list = new Map([['build/theirs', small().one]]); const { s, one } = small(); list.set('build/theirs', one); const before = await ask(counted(makeGitHub({ [SD]: s }, { now: Date.now }), { [SD]: list }), SD); assert.equal(before.strange, 1); assert.match(before.wrong, /told of 3 branches, where GitHub had 2; 1 of them GitHub didn't have/, 'the setting: untouched, the copy gives it, and the count names it');
  githubs(s, list); const t = await ask(counted(makeGitHub({ [SD]: s }, { now: Date.now }), { [SD]: list }), SD); assert.deepEqual(t, { n: 2, pages: 1, strange: 0, wrong: null }); assert.deepEqual(git(s.dir, 'for-each-ref', '--format=%(refname)').split('\n').sort(), ['refs/heads/main', 'refs/remotes/origin/build/theirs', 'refs/remotes/origin/main'], 'nor the job that makes the list');
});
test('AC1: a branch GitHub had, whose tip the clones don\'t hold, is named and stops the run', () => { const { s } = small(); assert.throws(() => githubs(s, new Map([['build/theirs', 'a'.repeat(40)]])), /doesn't hold 1 of the branches GitHub had: fetch a{40} \(build\/theirs\)/); });
test('AC1: one that moved on in the clones is put back to the tip GitHub had', () => { const { s, one } = small(); git(s.dir, 'commit', '-q', '--allow-empty', '-m', 'two'); git(s.dir, 'update-ref', 'refs/remotes/origin/build/theirs', git(s.dir, 'rev-parse', 'HEAD')); githubs(s, new Map([['build/theirs', one]])); assert.equal(git(s.dir, 'rev-parse', 'refs/remotes/origin/build/theirs'), one); });
test('AC1: the numbers, by GitHub: 261, 81 and 74 with main', () => { assert.deepEqual([NUMBER[SD], NUMBER[ML], NUMBER[PO]], [261, 81, 74]); for (const l of Object.values(BRANCHES)) for (const [n, sha] of l) assert.match(`${n} ${sha}`, /^\S+ [0-9a-f]{40}$/); });
test('AC1: too few branches, none asked for, or an answer that can\'t be read make an opening void too', async () => {
  const { s, one } = small(); githubs(s, new Map([['build/theirs', one]])); const lists = { [SD]: new Map([['build/theirs', one], ['build/lost', one]]) }; const gh = () => counted(makeGitHub({ [SD]: s }, { now: Date.now }), lists); assert.match((await ask(gh(), SD)).wrong, /told of 2 branches, where GitHub had 3$/); assert.match(gh().told(SD).wrong, /told of 0 branches/);
  const deaf = makeGitHub({ [SD]: s }, { now: Date.now }); deaf.fetch = async () => new Response('{"data":{"repository":{}}}', { status: 200 }); const c = counted(deaf, lists); await c.fetch('https://api.github.com/graphql', { method: 'POST', body: `{ repository(name: "${SD}") { refs(first: 100) { nodes { name } } } }` }); assert.match(c.told(SD).wrong, /couldn't be read/);
});
test('a private project\'s list: beside the clones alone, by its fingerprint; missing or different it stops the run, and no name of it is told', () => {
  const dir = fs.mkdtempSync(path.join(tmp, 'l-')); const f = path.join(dir, `s038-branches-${PO}.txt`); const l = `made/up-one ${'a'.repeat(40)}\nmade/up-two ${'b'.repeat(40)}\n`; const secret = { [PO]: { number: 2, print: crypto.createHash('sha256').update(l).digest('hex') } }; const said = (g) => { try { g(); } catch (e) { return e.message; } return ''; };
  assert.match(said(() => listOf(PO, dir, secret)), /list of .* is missing.*private/); fs.writeFileSync(f, l); assert.deepEqual([...listOf(PO, dir, secret).keys()], ['made/up-one', 'made/up-two']); fs.writeFileSync(f, l.replace('two', 'three')); const other = said(() => listOf(PO, dir, secret)); assert.match(other, /fingerprint differs/); assert.doesNotMatch(other, /made\/up/);
  const { s } = small(); const gone = said(() => githubs({ ...s, name: PO }, new Map([['made/up-one', 'a'.repeat(40)]]))); assert.match(gone, /doesn't hold 1 of the branches/); assert.doesNotMatch(gone, /made\/up|aaaa/); assert.ok(!BRANCHES[PO] && PRIVATE[PO], 'the kit holds none of them');
});
const clones = process.env.S018_CLONES; for (const [name, pages] of [[SD, 3], [ML, 1], [PO, 1]]) test(`AC1: ${name}'s own clone gives the page GitHub's ${NUMBER[name]} branches, in ${pages} page${pages > 1 ? 's' : ''}`, { skip: clones ? false : 'S018_CLONES isn\'t set' }, async (t) => {
  const from = path.join(clones, name); const dir = path.join(tmp, name); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, dir]); git(dir, 'fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*'); git(dir, 'update-ref', 'refs/remotes/origin/build/planted', git(dir, 'rev-parse', 'refs/remotes/origin/main')); const s = { name, dir, shas: [] }; const was = await ask(counted(makeGitHub({ [name]: s }, { now: Date.now })), name); t.diagnostic(`untouched, the clone gives ${was.n} in ${was.pages}`); assert.ok(was.strange > 0 && was.wrong, 'the setting');
  githubs(s); assert.deepEqual(await ask(counted(makeGitHub({ [name]: s }, { now: Date.now })), name), { n: NUMBER[name], pages, strange: 0, wrong: null });
});
