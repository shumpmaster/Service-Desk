// A project's pull requests on S-027's stand-in for GitHub, as many as a real project has: S-027's own stand-in answers
// one page of the few a check merged. Here GitHub's list is paged as GitHub pages it, in GraphQL and in REST, for whatever
// states, order and page size the desk asks with, forwards only: `last` and `before` are refused. Check author. Stdlib only. Not a test file. README.md, "As many
// pull requests as a real project has".
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { OWNER, SD, ML, PO, PF, git, head, scratch, append, stopRecord, STOP_FILE } from './s027-projects.mjs';
import { pull } from './s027-github.mjs';

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z/, 'Z');
const file = (f) => ({ sha: 'c'.repeat(40), filename: f, status: 'modified', additions: 1, deletions: 0, changes: 1 });

// ---------- where they come from ----------
// Every pull request main's own history tells of, by its merge: its number, title, description, files, times and tip are
// the project's own. Its branch's name and the time it was opened are made up: Git holds neither. One closed without
// merging leaves nothing in Git, so it isn't here.
export function ofMain(dir, ref = 'main') {
  const out = git(dir, ['log', '--first-parent', '-m', '--name-only', '--format=%x01%H%x02%P%x02%cI%x02%B%x02', ref]); const l = [];
  for (const x of out.split('\x01').slice(1)) { const [sha, parents, at, message, names] = x.split('\x02'); const [subject, ...rest] = message.split('\n'); const a = subject.match(/^Merge pull request #(\d+) from [^/]+\/(\S+)/); const b = subject.match(/^(.*) \(#(\d+)\)$/); if (!a && !b) continue;
    const words = rest.join('\n').trim(); const [t, ...more] = words.split('\n'); const files = names.split('\n').filter(Boolean); const ms = Date.parse(at); const number = Number(a ? a[1] : b[2]); if (l.some((y) => y.number === number)) continue;
    l.push({ number, title: a ? t || `Pull request ${number}` : b[1], body: a ? more.join('\n').trim() : words, branch: a ? a[2] : `work/sample-${number}`, tip: parents.split(' ')[1] || parents.split(' ')[0], opened: ms - 72e5, updated: ms, merged: ms, merge: sha, message, files }); }
  return l;
}
// `n` made-up ones, closed without merging, opened evenly between two times: a description of 1,700 letters, the mean of
// Service-Desk's own on 23 December 2026.
const PLAIN = 'This is a sample description. It says what the change is for, and what it leaves as it was. ';
export const madeUp = (n, { from, to, first, tip, ms = null }) => Array.from({ length: n }, (_, i) => { const at = from + ((to - from) * i) / n; return { number: first + i, title: `Sample pull request ${first + i}, closed without merging`, body: `## What this means for you\n${PLAIN.repeat(19).slice(0, 1660)}\n${ms ? `\nMilestone: ${ms}\n` : ''}`, branch: `work/sample-${first + i}`, tip, opened: at, updated: at + 36e5, closed: at + 36e5, files: ['src/sample.txt'] }; });

// ---------- on the stand-in ----------
// One pull request as GitHub's REST list has it, its merge and files beside it for GraphQL's form.
export function record(repo, p) {
  const r = pull(repo, { number: p.number, title: p.title, branch: p.branch, sha: p.tip, at: iso(p.opened), state: p.merged || p.closed ? 'closed' : 'open', body: p.body }); r.updated_at = iso(p.updated || p.opened); r.closed_at = p.merged || p.closed ? iso(p.merged || p.closed) : null;
  return Object.assign(r, { files: p.files.map(file) }, p.merged ? { merged_at: iso(p.merged), merge_commit_sha: p.merge, merge_message: p.message } : {});
}
export const put = (gh, repo, list) => { const x = gh.p[repo]; for (const p of list) { const r = record(repo, p); (r.state === 'open' ? x.pulls : x.older).push(r); if (r.merged_at) x.merged.push(r); } const late = (a, b) => b.number - a.number; x.pulls.sort(late); x.older.sort(late); x.merged.sort(late); };
export const every = (gh, repo) => [...gh.p[repo].pulls, ...gh.p[repo].older];
const node = (r, files) => ({ number: r.number, title: r.title, body: r.body, state: r.merged_at ? 'MERGED' : r.state.toUpperCase(), isDraft: r.draft, createdAt: r.created_at, updatedAt: r.updated_at, mergedAt: r.merged_at, closedAt: r.closed_at, headRefName: r.head.ref, headRefOid: r.head.sha, mergeCommit: r.merged_at ? { oid: r.merge_commit_sha, message: r.merge_message, author: { name: OWNER } } : null, changedFiles: r.files ? r.files.length : 1, files: { nodes: (r.files || [file('src/sample.txt')]).slice(0, files).map((f) => ({ path: f.filename })) }, commits: { nodes: [{ commit: { statusCheckRollup: { state: 'SUCCESS' } } }] } });
const KEY = { CREATED_AT: 'created_at', UPDATED_AT: 'updated_at' };
// One page of the connection, by the arguments the query gives it, written out or as variables. GitHub's own order is the
// oldest opened first; it refuses more than 100 a page.
export function connection(records, { query = '', variables = {} }) {
  const said = (query.match(/\bpullRequests\s*\(([\s\S]*?)\)\s*\{/) || [])[1] || ''; const arg = (n) => { const m = said.match(new RegExp(`\\b${n}\\s*:\\s*(\\$\\w+|"[^"]*"|\\[[^\\]]*\\]|\\{[^}]*\\}|[\\w.]+)`)); if (!m) return null; return m[1][0] === '$' ? variables[m[1].slice(1)] ?? null : m[1].replace(/^"|"$/g, ''); };
  for (const n of ['last', 'before']) if (arg(n) !== null) { const e = new Error(`the setting: the desk pages pull requests backwards, by \`${n}\`, which this stand-in doesn't do (s027-pulls.mjs, connection)`); console.error(e.message); throw e; }
  const first = Number(arg('first') ?? 0); if (!(first >= 1 && first <= 100)) return { error: `Requesting ${first || 'no number of'} records on the \`pullRequests\` connection: \`first\` must be from 1 to 100.` };
  const states = arg('states'); const by = arg('orderBy'); const order = typeof by === 'string' ? { field: (by.match(/field\s*:\s*(\w+)/) || [])[1], direction: (by.match(/direction\s*:\s*(\w+)/) || [])[1] } : by || {}; const key = KEY[order.field] || 'created_at'; const down = order.direction === 'DESC' ? -1 : 1;
  const st = (r) => (r.merged_at ? 'MERGED' : r.state.toUpperCase()); const list = records.filter((r) => !states || String(states).match(/\w+/g).includes(st(r))).sort((a, b) => down * (Date.parse(a[key]) - Date.parse(b[key]) || a.number - b.number));
  const after = arg('after'); const i = after && after !== 'null' ? list.findIndex((r) => r.number === Number(Buffer.from(String(after), 'base64').toString().split(':')[1])) + 1 : 0; const l = list.slice(i, i + first); const files = Number((query.match(/\bfiles\s*\(\s*first\s*:\s*(\d+)/) || [])[1] || 100); const cursor = (r, at) => (r ? Buffer.from(`pull:${r.number}:${at}`).toString('base64') : null); // `at`: how many come up to it, itself counted
  return { totalCount: list.length, pageInfo: { hasNextPage: i + l.length < list.length, endCursor: cursor(l.at(-1), i + l.length), hasPreviousPage: i > 0, startCursor: cursor(l[0], i + 1) }, nodes: l.map((r) => node(r, files)) };
}
// GitHub's answers from now on hold every pull request put there. The REST list takes the order asked for, the newest first
// where none is, as GitHub's does.
export function paged(gh) {
  const plain = gh.fetch; gh.fetch = async (input, init = {}, call = null) => {
    const u = new URL(String((input && input.url) || input)); const rest = u.pathname.match(/^\/repos\/[^/]+\/([^/]+)\/pulls$/);
    if (rest && gh.p[rest[1]]) { const q = (k) => u.searchParams.get(k); const key = q('sort') === 'updated' ? 'updated_at' : 'created_at'; const down = (q('direction') || 'desc') === 'desc' ? -1 : 1; const by = (a, b) => down * (Date.parse(a[key]) - Date.parse(b[key]) || a.number - b.number); const x = gh.p[rest[1]]; x.pulls.sort(by); x.older.sort(by); } // open ones and closed ones are asked for apart
    const body = typeof init.body === 'string' ? init.body : null; const res = await plain(input, init, call); if (u.pathname !== '/graphql' || !body || !/\bpullRequests\b/.test(body) || res.status !== 200) return res;
    const b = await res.json(); const q = b.data && b.data.repository; const ask = JSON.parse(body); const repo = Object.keys(gh.p).find((n) => body.includes(`"${n}"`) || body.includes(`\\"${n}\\"`)); if (!q || !repo) return new Response(JSON.stringify(b), { status: 200, headers: res.headers });
    const c = connection(every(gh, repo), ask); if (c.error) return new Response(JSON.stringify({ data: null, errors: [{ type: 'EXCESSIVE_PAGINATION', message: c.error }] }), { status: 200, headers: res.headers }); q.pullRequests = c; return new Response(JSON.stringify(b), { status: 200, headers: res.headers });
  }; return gh;
}
// A read of the project's pull requests past the first page, however it is asked for; or past the first `known` of them.
export const laterPage = (repo, known = 1) => (e) => {
  if (e.repo !== repo) return false; if (/\/pulls\?/.test(e.url)) { const q = new URLSearchParams(e.url.split('?')[1]); return (Number(q.get('page') || 1) - 1) * Number(q.get('per_page') || 30) >= known; }
  if (!/\bpullRequests\b/.test(e.body || '')) return false; let q = {}; try { q = JSON.parse(e.body); } catch { return false; }
  const c = (String(q.query).match(/\bpullRequests\s*\([^)]*\bafter\s*:\s*(\$\w+|"[^"]*"|null)/) || [])[1]; const v = c && c[0] === '$' ? (q.variables || {})[c.slice(1)] : c && c !== 'null' ? c.replace(/"/g, '') : null; return !!v && Number(Buffer.from(String(v), 'base64').toString().split(':')[2]) >= known;
};
// GitHub's answers as the job hands them to the maker (`--pulls`), as they were at the set's commit: what was merged after
// it was still open then.
export function forMaker(gh, repo, dir, commit) {
  const held = new Set(git(dir, ['rev-list', '--first-parent', commit]).trim().split('\n')); const then = every(gh, repo).map((r) => (r.merged_at && !held.has(r.merge_commit_sha) ? { ...r, state: 'open', merged_at: null, closed_at: null, merge_commit_sha: null, updated_at: r.created_at } : r)); const pages = []; let after = null; const query = 'query($after: String) { repository { pullRequests(first: 100, after: $after, orderBy: {field: CREATED_AT, direction: DESC}) { nodes { files(first: 100) { nodes { path } } } } } }';
  do { const c = connection(then, { query, variables: { after } }); pages.push(JSON.stringify({ data: { repository: { pullRequests: c } } })); after = c.pageInfo.hasNextPage ? c.pageInfo.endCursor : null; } while (after);
  return { project: `${OWNER}/${repo}`, open: [JSON.stringify(then.filter((r) => r.state === 'open'))], pages };
}

// ---------- the real projects ----------
// Each at its size at the freeze, and the set one push behind, as AC1 has them (as s027-measure.mjs and s027-grey.test.mjs take them).
export const PINS = { [SD]: '6ccaf353c119dc4c8afedb35f57d0bc824e5c754', [ML]: '32f1010910ca0bc3cf60c6689f8770c50a0ae2b6', [PO]: '0c12cb8fc1a48040cbf2a830ebf00ba6cab90c65', [PF]: '7ca0159ca3a2e7520e2f93973696bba9eb204e54' };
const RECORD = /^(docs\/(LEDGER\.md|projects\/|sessions\/)|specs\/|reviews\/|research\/|library\/|questions\/|decisions\/|queue\/|status\/|dispatch-log\/|intake\/)/;
export function frozen(clones, name) {
  const from = path.join(clones, name); const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'p-')), name); const main = (sha) => { for (const r of ['heads', 'remotes/origin']) git(dir, ['update-ref', `refs/${r}/main`, sha]); };
  execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', from, dir]); git(dir, ['fetch', '-q', from, '+refs/remotes/origin/*:refs/remotes/origin/*']); git(dir, ['checkout', '-q', '--detach', PINS[name]]); main(PINS[name]);
  const s = { name, dir, shas: [] }; if (name === SD && !git(dir, ['ls-tree', PINS[name], STOP_FILE]).trim()) append(dir, [{ at: Date.parse('2026-12-22T15:00:00Z'), message: 'File the stop record', files: { [STOP_FILE]: stopRecord() } }]);
  const line = git(dir, ['rev-list', '--first-parent', '-60', 'main']).trim().split('\n');
  for (let i = 0; name !== PF && i + 1 < line.length && !s.behind; i += 1) { const n = git(dir, ['diff', '--name-only', line[i + 1], line[i]]).trim().split('\n').filter((f) => RECORD.test(f)).length; if (n >= 1 && n <= 5) { if (i) main(line[i]); s.behind = line[i + 1]; } }
  if (name !== PF && !s.behind) throw new Error(`${name}: no push of 1 to 5 record files in main's last 60`); s.head = head(s); return s;
}
