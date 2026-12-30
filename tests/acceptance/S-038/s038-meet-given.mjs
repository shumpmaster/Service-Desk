// What s038-meet.test.mjs opens, made once and kept in a folder, so that each opening, in a process of its own, starts at once:
// Service-Desk's own history, its list made at #631 and main one push on, #632, and the full reading there. Check author. Not a test file.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { makeGitHub, SD } from '../S-027/s027-github.mjs';
import { ofMain, put, forMaker } from '../S-027/s027-pulls.mjs';
import { make, unzip } from './s038-set.mjs';
import { LIST, AFTER } from './s038-points.mjs';
import { githubs } from './s038-branches.mjs';

const g = (dir, ...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const TEN = 6e5; const write = (dir, name, set, more) => { const d = path.join(dir, name); fs.mkdirSync(d); for (const [k, b] of Object.entries(set.files)) fs.writeFileSync(path.join(d, k), b); fs.writeFileSync(path.join(d, 'given.json'), JSON.stringify({ ...more, set: { ...set, files: Object.fromEntries(Object.keys(set.files).map((k) => [k, 1])), dir: undefined } })); return d; };
// keep(dir, clones): { list, full }: two folders: the list as the phone meets it, and one made of all the records as they stand at the opening.
// The branches are GitHub's own, by name and commit (s038-branches.txt), whatever else the clone holds. `branches`: so many in all, main
// with them: more are added, each on an older commit of main, so that none brings a step of its own. `full` is then left out.
export async function keep(dir, clones, { branches = null } = {}) {
  const tip = AFTER[0]; const from = path.join(clones, SD); for (const c of [LIST, tip]) try { g(from, 'cat-file', '-e', `${c}^{commit}`); } catch { throw new Error(`S018_CLONES's ${SD} doesn't hold ${c.slice(0, 8)}: fetch it first`); }
  const c = path.join(dir, SD); execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, c]); g(c, 'fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*'); const r = githubs({ name: SD, dir: c, shas: [], head: null, of: {} });
  const count = () => g(c, 'for-each-ref', '--format=%(refname)', 'refs/remotes/origin').split('\n').filter((x) => !x.endsWith('/HEAD')).length; const has = count();
  if (branches) { const old = g(c, 'rev-list', '--first-parent', `--max-count=${branches}`, '--skip=20', LIST).split('\n'); for (let i = 0; i < branches - has; i += 1) g(c, 'update-ref', `refs/remotes/origin/build/builder/older-${i + 1}`, old[i]); if (count() !== branches) throw new Error(`the setting: ${count()} branches, not ${branches}`); }
  const at = async (commit, made) => { g(c, 'checkout', '-q', '--detach', commit); for (const y of ['refs/heads/main', 'refs/remotes/origin/main']) g(c, 'update-ref', y, commit); r.head = commit; const hub = makeGitHub({ [SD]: r }, { now: () => made }); put(hub, SD, ofMain(c)); const set = await make(r, { pulls: forMaker(hub, SD, c, commit), at: new Date(made).toISOString() }); if (set.code !== 0) throw new Error(`the setting: the maker made no set: ${set.said.slice(-600)}`); return set; };
  const time = (x) => Date.parse(g(c, 'log', '-1', '--format=%cI', x)); const first = await at(LIST, time(LIST) + TEN); if (!first.cut) throw new Error('the setting: the maker cut nothing'); const all = branches ? null : await at(tip, time(tip) + TEN); if (branches) { r.head = tip; g(c, 'checkout', '-q', '--detach', tip); for (const y of ['refs/heads/main', 'refs/remotes/origin/main']) g(c, 'update-ref', y, tip); } const more = { at: time(tip) + 2 * TEN, s: { r, plain: ofMain(c) } };
  return { list: write(dir, 'list', first, more), full: all && write(dir, 'full', all, more) };
}
export function kept(dir) { const { s, set, at } = JSON.parse(fs.readFileSync(path.join(dir, 'given.json'), 'utf8')); for (const k of Object.keys(set.files)) set.files[k] = fs.readFileSync(path.join(dir, k)); set.open = (p) => JSON.parse(unzip(set.files[`${p}.gz`])); return { s, set, at }; }
