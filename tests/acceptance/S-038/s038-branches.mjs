// The branches the desk is told of when S-038 is timed or counted: exactly those GitHub had, by name and tip
// (s038-branches.txt), and none that only a clone holds. The clones held 383 of Service-Desk's where GitHub had 261, and
// GitHub gives 100 a page: the page asked for four pages where a phone asks for three. Check author, 30 December 2026.
// Not a test file; s038-branches.test.mjs tries it.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const BRANCHES = {}; for (const l of fs.readFileSync(new URL('./s038-branches.txt', import.meta.url), 'utf8').split('\n')) { if (!l || l.startsWith('#')) continue; const [project, name, sha] = l.split(' '); (BRANCHES[project] ||= new Map()).set(name, sha); }
// A private project's names and tips never stand in this public repository, nor in what a run says: only how many there are,
// and the SHA-256 of the list, a line `<name> <tip>` for each, sorted by bytes. The list is kept beside the clones, as
// <S018_CLONES>/s038-branches-<project>.txt. Without it, or with another, nothing is timed.
export const PRIVATE = { 'Personal-Org-Operating-Model': { number: 73, print: 'fba2690c9a8685606218b7fd7b9f56aa5ef33fe035a219443bc8879b01366aa6' } };
export const NUMBER = { ...Object.fromEntries(Object.entries(BRANCHES).map(([k, l]) => [k, l.size + 1])), ...Object.fromEntries(Object.entries(PRIVATE).map(([k, x]) => [k, x.number + 1])) }; // with main
export function listOf(project, folder = process.env.S018_CLONES, secret = PRIVATE) {
  if (!secret[project]) return BRANCHES[project]; const f = path.join(folder || '.', `s038-branches-${project}.txt`); if (!folder || !fs.existsSync(f)) throw new Error(`the list of ${project}'s branches is missing: that project is private, so it is kept beside the clones, as ${f}`);
  const t = fs.readFileSync(f, 'utf8'); const l = t.split('\n').filter(Boolean); if (crypto.createHash('sha256').update(t).digest('hex') !== secret[project].print || l.length !== secret[project].number) throw new Error(`the list of ${project}'s branches isn't the one S-038 is timed with (its fingerprint differs): ${f}`); return new Map(l.map((x) => x.split(' ')));
}
// A sample's own copy of a clone, left with main as it stands and GitHub's branches; tags go too. Never a clone itself.
export function githubs(sample, list = listOf(sample.name)) {
  if (!list) return sample; const git = (a, input) => execFileSync('git', ['-C', sample.dir, ...a], { encoding: 'utf8', input, maxBuffer: 1e8 }); const wanted = [...list]; const there = git(['cat-file', '--batch-check=%(objecttype) %(objectname)'], wanted.map(([, sha]) => sha).join('\n')).trim().split('\n'); const lost = wanted.filter((_, i) => !(there[i] || '').startsWith('commit ')); if (wanted.length && lost.length) throw new Error(`S018_CLONES's ${sample.name} doesn't hold ${lost.length} of the branches GitHub had: ${sample.name in PRIVATE ? 'fetch that project anew (it is private: no name is given here)' : `fetch ${lost.slice(0, 3).map(([n, sha]) => `${sha} (${n})`).join(', ')}`}`);
  const keep = new Set(['refs/heads/main', 'refs/remotes/origin/main', 'refs/remotes/origin/HEAD']); const has = git(['for-each-ref', '--format=%(refname)']).trim().split('\n').filter((r) => r && !keep.has(r)); git(['update-ref', '--no-deref', '--stdin'], has.map((r) => `delete ${r}\n`).join('')); git(['update-ref', '--stdin'], wanted.map(([n, sha]) => `create refs/remotes/origin/${n} ${sha}\n`).join('')); return sample;
}
// Counts what the page is really told: every branch in GitHub's answers, by project. `told(project)`: { n, pages, strange,
// wrong }, `strange`: how many GitHub never had; `wrong`: why the opening is no true one, or null: any number but the listed one,
// or an answer that couldn't be read.
export function counted(gh, lists = null) {
  const by = new Map(); const plain = gh.fetch; gh.fetch = async (input, init = {}, ...more) => {
    const body = typeof init.body === 'string' ? init.body : input && input.clone && input.method !== 'GET' ? await input.clone().text() : null; const r = await plain(input, init, ...more); const u = String((input && input.url) || input); if (!/\/graphql$|\/branches(\?|$)/.test(u) || r.status !== 200) return r;
    const asked = /\brefs\s*\(|\/branches/.test(`${body} ${u}`); const b = await r.clone().json().catch(() => null); const refs = b && b.data && b.data.repository && b.data.repository.refs; const l = Array.isArray(b) ? b : refs ? refs.nodes || refs.edges.map((e) => e.node) : null;
    const project = Object.keys(gh.p).find((n) => (body || '').includes(`"${n}"`) || (body || '').includes(`\\"${n}\\"`) || u.includes(`/${n}/branches`)); const x = by.get(project) || { names: new Set(), pages: new Set(), blind: 0 }; if (!l) { if (asked) { x.blind += 1; by.set(project, x); } return r; } if (l.length) x.pages.add(l[0].name); for (const n of l) x.names.add(n.name); by.set(project, x); return r;
  };
  gh.told = (project) => { const x = by.get(project) || { names: new Set(), pages: new Set(), blind: 0 }; const list = lists ? lists[project] : listOf(project); const n = x.names.size; const strange = [...x.names].filter((y) => y !== 'main' && !list.has(y)).length; const wrong = x.blind ? 'what the page was told of the branches couldn\'t be read' : strange || n !== list.size + 1 ? `the page was told of ${n} branches, where GitHub had ${list.size + 1}${strange ? `; ${strange} of them GitHub didn't have` : ''}` : null; return { n, pages: x.pages.size, strange, wrong }; }; return gh;
}
