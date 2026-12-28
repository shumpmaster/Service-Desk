// A sample project as the reader's adapter takes it (S-018's contract, tests/acceptance/S-018/README.md, kind `read`),
// built from the sample's own Git. Check author. Not a test file.
import crypto from 'node:crypto';
import { readEvents, runCase } from '../S-018/s018-lib.mjs';
import { git, OWNER, iso, NOW } from './s036-repo.mjs';

const US = '\x01'; const FS = '\x02';
const login = (email) => (/@users\.noreply\.github\.com$/.test(email) ? { login: email.replace(/^\d+\+|@.*/g, ''), type: 'User' } : null);
const cache = new Map();
// `whole`: every commit the range reaches, a merge's files still against its first parent.
export function commits(dir, range, whole = false) {
  const k = `${dir} ${range} ${whole}`; const tip = git(dir, ['rev-parse', ...range.split(' ')]); if (cache.get(k)?.tip === tip) return cache.get(k).l;
  const l = git(dir, ['log', ...(whole ? ['--diff-merges=first-parent'] : ['-m', '--first-parent']), '--name-status', '--no-renames', `--format=${US}%H${FS}%P${FS}%an${FS}%ae${FS}%aI${FS}%cn${FS}%ce${FS}%cI${FS}%T${FS}%B${FS}`, ...range.split(' ')]).split(US).slice(1).map((x) => {
    const [sha, p, an, ae, at, cn, ce, ct, tree, message, names] = x.split(FS); const z = (t) => iso(Date.parse(t));
    return { sha, html_url: `https://github.com/${OWNER}/${dir.split('/').pop()}/commit/${sha}`, commit: { message: message.replace(/\n+$/, ''), author: { name: an, email: ae, date: z(at) }, committer: { name: cn, email: ce, date: z(ct) }, tree: { sha: tree } }, author: login(ae), committer: login(ce), parents: p.split(' ').filter(Boolean).map((s) => ({ sha: s })), files: names.split('\n').filter(Boolean).map((n) => { const [s, f] = n.split('\t'); return { filename: f, status: { A: 'added', D: 'removed' }[s] || 'modified' }; }) };
  }); cache.set(k, { tip, l }); return l;
}
// { pulls: [GitHub's REST record], more: other fields of the project, now }
export function caseOf(r, { now = NOW, pulls = [], more = {} } = {}) {
  const tree = git(r.dir, ['ls-tree', '-r', '--name-only', 'main']).trim().split('\n'); const files = Object.fromEntries(tree.map((f) => [f, git(r.dir, ['show', `main:${f}`])]));
  const branches = git(r.dir, ['for-each-ref', '--format=%(refname:lstrip=2) %(objectname)', 'refs/heads/']).trim().split('\n').map((l) => l.split(' ')).filter(([b]) => b !== 'main');
  const all = new Map(commits(r.dir, 'main').map((c) => [c.sha, c])); const of = {};
  for (const [b] of branches) { of[b] = commits(r.dir, `${b} ^main`).reverse(); }
  for (const c of commits(r.dir, '--all')) if (!all.has(c.sha)) all.set(c.sha, c);
  const id = `S036-${crypto.createHash('sha1').update(JSON.stringify([git(r.dir, ['for-each-ref']), now, pulls, more])).digest('hex').slice(0, 12)}`; // the adapter's runner keeps results by this name
  return { case: id, kind: 'read', now: iso(now), projects: [{ project: `${OWNER}/${r.name}`, main: git(r.dir, ['rev-parse', 'main']).trim(), files, commits: [...all.values()], branches: branches.map(([name, sha]) => ({ name, commit: { sha }, protected: false })), branch_commits: of, pulls, pull_commits: Object.fromEntries(pulls.map((p) => [p.number, git(r.dir, ['cat-file', '-t', p.head.sha]).trim() === 'commit' ? commits(r.dir, `${p.head.sha} ^${p.base.sha}`).reverse() : []])), ...more }] };
}
export const readOf = (r, o = {}) => readEvents(caseOf(r, o));
export const sessionsOf = (r, o = {}) => runCase(caseOf(r, o)).sessions;
