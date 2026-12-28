// The measuring's two parts (s047-measure.mjs): openings recorded, every call with what GitHub answered it, and calls played
// again on a server alone, timed. Check author, from specs/S-047.md (frozen 2026-12-28, AC3). Not a test file.
import crypto from 'node:crypto';
import v8 from 'node:v8';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { storage } from '../S-036/s036-desk.mjs';
import { database } from './s047-store.mjs';
import { standin } from './s047-standin.mjs';

// ---------- GitHub's answers at their real size ----------
// The stand-in for GitHub gives the fields the desk reads. GitHub gives many more: addresses, people and whole repository
// records. Here each has as much of them as GitHub's own have: about 17 KB a pull request, 14 a run, 3 a commit.
const urls = (n, what) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${what}_${i}_url`, `https://api.github.com/repos/shumpmaster/sample/${what}/${i}{/number}`]));
const person = { login: 'shumpmaster', id: 1, node_id: 'U_kgDOsample', gravatar_id: '', type: 'User', site_admin: false, ...urls(12, 'user') }; const repository = { id: 1, node_id: 'R_kgDOsample', full_name: 'shumpmaster/sample', private: false, owner: person, ...urls(48, 'repository') };
const signed = { verified: true, reason: 'valid', signature: `-----BEGIN PGP SIGNATURE-----\n\n${'A'.repeat(1000)}\n-----END PGP SIGNATURE-----\n`, verified_at: '2026-12-28T00:00:00Z' };
const runs = JSON.stringify({ total_count: 5, workflow_runs: Array.from({ length: 5 }, (_, i) => ({ id: 2e10 + i, name: 'governance', path: '.github/workflows/governance.yml', display_title: 'Sample run', run_number: i, event: 'push', status: 'completed', conclusion: 'success', head_branch: 'main', head_sha: 'a'.repeat(40), html_url: 'https://github.com/shumpmaster/sample/actions/runs/1', created_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-20T00:00:00Z', run_started_at: '2026-12-20T00:00:00Z', run_attempt: 1, pull_requests: [], actor: person, triggering_actor: person, head_commit: { id: 'a'.repeat(40), message: 'x'.repeat(900) }, repository, head_repository: repository })) });
export const FILES = 7558; // Service-Desk's file list on 28 December 2026 (specs/S-047.md, Facts: 1.94 MB)
export function real(text, url) {
  const p = new URL(url).pathname; if (!/^\/repos\//.test(p) || !text) return text;
  if (/\/pulls$/.test(p)) return JSON.stringify(JSON.parse(text).map((r) => ({ ...r, ...urls(8, 'pull'), user: { ...person, ...r.user }, head: { ...r.head, repo: { ...repository, ...r.head.repo } }, base: { ...r.base, repo: { ...repository, ...r.base.repo } } })));
  if (/\/actions\/runs$/.test(p)) return runs;
  if (/\/commits$/.test(p)) return JSON.stringify(JSON.parse(text).map((c) => ({ ...c, author: c.author && { ...person, ...c.author }, committer: c.committer && { ...person, ...c.committer }, commit: { ...c.commit, comment_count: 0, verification: { ...signed, payload: (c.commit && c.commit.message) || '' } } })));
  if (/\/Service-Desk\/git\/trees\//.test(p)) { const t = JSON.parse(text); for (let i = 0; t.tree.length < FILES; i += 1) { const sha = crypto.createHash('sha1').update(`${i}`).digest('hex'); t.tree.push({ path: `docs/design/samples/a-sample-of-the-desk-${i}.png`, mode: '100644', type: 'blob', sha, size: 9000 + i, url: `https://api.github.com/repos/shumpmaster/Service-Desk/git/blobs/${sha}` }); } return JSON.stringify(t); }
  return text;
}

// ---------- the openings ----------
// Four openings on one phone of one page, `ms` of the page's own time each, main standing still. Gives each opening's calls:
// { path, query, body, at, asks: [{ url, method, body, status, headers, bytes }] }, the bytes packed as GitHub packs them.
export async function record(desk, { samples, lay, hash, at, ms, count = 4, laid = true }) {
  const p = { store: storage(), base: database() }; const out = [];
  for (let n = 0; n < count; n += 1) {
    const asks = new Map(); let gh0 = null; const s = laid ? standin(p) : null;
    const before = (gh) => { lay(gh); const f = gh.fetch; gh.fetch = async (u, i = {}, c) => { const url = String((u && u.url) || u); const r = await f(u, i, c); const raw = Buffer.from(await r.arrayBuffer()); const packed = new URL(url).hostname !== 'api.github.com'; const body = raw.length && !packed && r.status === 200 && !/\/graphql$/.test(url) ? Buffer.from(real(raw.toString(), url)) : raw; if (!asks.has(c)) asks.set(c, []); asks.get(c).push({ url, method: i.method || 'GET', body: typeof i.body === 'string' ? i.body : null, status: r.status, headers: [...r.headers], bytes: body.length, packed: packed || !body.length ? null : zlib.gzipSync(body, { level: 5 }), plain: packed || !body.length ? body : null }); return new Response(r.status === 304 || r.status === 204 || !body.length ? null : body, { status: r.status, headers: r.headers }); }; gh0 = gh; };
    const d = await desk.openDesk({ samples, hash, at: at + n * 6e5, store: p.store, base: p.base, before, ...(s ? { onCall: (c, x) => s(c, gh0, x) } : {}) }); await d.pass(ms); let k = 0;
    out.push({ rows: d.rows().length, calls: d.calls.map((c) => { const id = c.asked || (k += 1); if (c.status !== 200 && c.path !== '/api/ready') throw new Error(`the setting: ${c.path} was answered ${c.status}`); return { path: c.path, query: c.query, body: c.sent || c.body, at: c.at, asks: asks.get(id) || [] }; }) }); desk.close();
  } return out;
}
export const keyOf = (c) => crypto.createHash('sha1').update(JSON.stringify([c.path, c.query, c.body, c.asks.map((a) => [a.url, a.body, a.status, a.bytes]).sort()])).digest('hex');
const project = (c) => String(c.body ? c.body.target || c.body.project : c.query.project).split('/').pop();
// What a call is, in words: its kind.
export function kind(c) { if (c.path === '/api/ready') return `ready-made ${c.query.part}, ${project(c)}`; if (c.path === '/api/poll') return `board check, ${project(c)}${c.asks.some((a) => /\/git\/trees\//.test(a.url)) ? ', with the file list' : ''}`; const b = c.body; const n = (x) => (x || []).length; const size = c.asks.reduce((m, a) => m + a.bytes, 0); return `records, ${project(c)}: ${[n(b.blobs) && 'files', n(b.history) && 'histories', n(b.page) && [...new Set(b.page.map((x) => x.k))].sort().join('+'), n(b.compare) && 'compare', b.pulls && 'pulls'].filter(Boolean).join(', ') || 'nothing'}, ${size > 2e6 ? 'over 2 MB' : size > 5e5 ? '0.5 to 2 MB' : 'under 0.5 MB'}`; }

// ---------- one call, timed ----------
// The time is this process's processor time, all of its threads: a wait, or another program's turn, isn't in it. GitHub's
// answer is given at once, packed, and is unpacked as the server reads it.
const answer = (a) => { let done = false; const body = a.status === 304 || a.status === 204 || !(a.packed || a.plain) || !(a.packed || a.plain).length ? null : new ReadableStream({ pull(s) { if (done) { s.close(); return; } done = true; s.enqueue(a.packed ? zlib.gunzipSync(a.packed) : a.plain); } }, { highWaterMark: 0 }); return new Response(body, { status: a.status, headers: a.headers }); };
v8.setFlagsFromString('--expose_gc'); const sweep = vm.runInNewContext('gc'); // what the call before threw away isn't cleared in this one's time; the whole sweep would throw the warm code away too
export async function time(desk, c) {
  const left = c.asks.slice(); const fetch = async (u, i = {}) => { const url = String((u && u.url) || u); const k = left.findIndex((a) => a.url === url && a.method === (i.method || 'GET') && (a.method === 'GET' || a.body === i.body)); if (k < 0) throw new Error(`the setting: GitHub wasn't asked this when it was recorded: ${url}`); return answer(left.splice(k, 1)[0]); };
  const own = Date.now; Date.now = () => c.at;
  try {
    const q = new URLSearchParams(c.query || {}); const get = !c.body; const req = new Request(`https://desk.example.invalid${c.path}${[...q].length ? `?${q}` : ''}`, { method: get ? 'GET' : 'POST', headers: { origin: 'https://desk.example.invalid', 'sec-fetch-site': 'same-origin', 'Cf-Access-Jwt-Assertion': desk.jwt(), ...(get ? {} : { 'content-type': 'application/json' }) }, ...(get ? {} : { body: JSON.stringify(c.body) }) });
    sweep({ type: 'minor' }); const a = process.cpuUsage(); const r = await desk.callFunction(req, { fetch, env: desk.ENV, call: 1 }); const b = process.cpuUsage(a); await r.arrayBuffer(); if (r.status >= 500) throw new Error(`the setting: ${c.path} answered ${r.status}`); return (b.user + b.system) / 1000;
  } finally { Date.now = own; }
}
export const middle = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
