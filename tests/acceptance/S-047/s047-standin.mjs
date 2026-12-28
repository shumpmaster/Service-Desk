// The proof (README.md): S-047's page laid over the desk as it is, right or with one fault, so each check is seen to pass on
// a right desk and to fail on a wrong one. S047_DESK names it: right | early | stale | mixed | fat | loose | files | second |
// noroom | waits | trusts | one | opened | nopulls | untruncated | seen | twice. Unset in a normal run. It stands between
// the page and the server and keeps its lists in the phone's own store; it is no part of the desk. Check author.
import { callFunction, jwt, ENV } from '../S-027/s027-desk.mjs';

export const STANDIN = process.env.S047_DESK || null; const F = STANDIN;
let id = 1e6; const DB = 'desk-page-reads'; const STORE = 'reads'; const NAME = (r) => `${r}#file-list-v1`; const FORM = 1;
const run = (p, mode, f) => new Promise((yes) => { const o = p.base.open(DB, F === 'second' && mode === 'readwrite' ? 2 : 1); o.onupgradeneeded = () => { if (!o.result.objectStoreNames.contains(STORE)) o.result.createObjectStore(STORE); }; o.onerror = () => yes(null); o.onsuccess = () => { const t = o.result.transaction(STORE, mode); const r = f(t.objectStore(STORE)); r.onsuccess = () => yes(r.result); r.onerror = () => yes(null); t.onabort = () => yes(null); }; });
const good = (k) => !!k && (F === 'trusts' || (typeof k === 'object' && k.form === FORM && /^[0-9a-f]{40}$/.test(k.commit) && Number.isFinite(Date.parse(k.at)) && typeof k.truncated === 'boolean' && Array.isArray(k.list) && k.list.length && k.list.every((x) => Array.isArray(x) && x.length === 3 && x.every((y) => typeof y === 'string'))));
const told = (k, tree) => JSON.stringify({ sha: tree, tree: (k.list || []).map(([path, type, sha]) => ({ path, type, sha })), truncated: F === 'untruncated' ? false : !!k.truncated });

export function standin(p) {
  if (!F) return null; const first = new Set();
  p.base.onFull = (key) => { if (F === 'noroom' || (typeof key === 'string' && /#file-list/.test(key))) return false; let n = 0; for (const s of p.base.dbs.get(DB).stores.values()) for (const [k, r] of s.rows) if (/#file-list/.test(String(r.k))) { s.rows.delete(k); n += 1; } return n > 0; };
  return async (c, gh, x) => {
    if (c.path !== '/api/poll' || !c.body.project) return null; const r = c.body.project; const ask = async (body) => { c.sent = body; const res = await callFunction(new Request('https://desk.example.invalid/api/poll', { method: 'POST', headers: { origin: 'https://desk.example.invalid', 'sec-fetch-site': 'same-origin', 'content-type': 'application/json', 'Cf-Access-Jwt-Assertion': jwt() }, body: JSON.stringify(body) }), { fetch: gh.fetch, env: ENV, call: (c.asked = id += 1) }); return [res, await res.clone().text()]; };
    let k = null; if (c.body.head === null && !first.has(r)) { first.add(r); const get = run(p, 'readonly', (s) => s.get(NAME(r))); const by = F === 'waits' ? get : Promise.race([get, new Promise((y) => globalThis.setTimeout(() => y(null), 500))]); await x.hold(by); k = await by; if (!good(k)) k = null; }
    const body = k ? { ...c.body, head: F === 'trusts' ? k.commit ?? null : k.commit } : c.body;
    if (k && F === 'early') { const { state, ...rest } = JSON.parse((await ask({ ...c.body, head: null }).catch(() => [0, '{}']))[1] || '{}'); void state; return Response.json({ project: r, readAt: new Date(Date.now()).toISOString(), state: 'ok', reason: null, retryAfter: null, etags: {}, pulls: ['[]'], pullUrls: [], pullNext: [false], checks: [], checkUrls: [], checkNext: [], checksState: 'ok', rate: { remaining: 4000, reset: 0 }, cost: { github: 0, bytes: 0 }, ...rest, head: { sha: k.commit, treeSha: k.commit, committedAt: k.at }, tree: told(k, k.commit) }); }
    if (F === 'twice') await ask({ ...c.body, etags: {} });
    const [res, text] = await ask(body); if (res.status !== 200) return new Response(text, { status: res.status, headers: res.headers }); const a = JSON.parse(text);
    if (k && a.state === 'ok' && !a.tree && a.head && a.head.sha === k.commit) { a.tree = told(k, a.head.treeSha); if (F === 'nopulls') a.pulls = a.pulls.map(() => '[]'); return Response.json(a); }
    if (k && F === 'stale' && a.tree) { a.tree = told(k, a.head.treeSha); return Response.json(a); }
    if (k && F === 'seen' && a.tree) return Response.json({ ...a, etags: {}, head: { sha: k.commit, treeSha: k.commit, committedAt: k.at }, tree: told(k, k.commit) });
    if (a.tree && a.head && !(F === 'opened' && !decodeURIComponent(globalThis.location.hash).endsWith(`/${r}`)) && !(F === 'one' && r !== 'Service-Desk')) {
      const t = JSON.parse(a.tree); const v = { form: FORM, commit: F === 'mixed' ? 'f'.repeat(40) : a.head.sha, at: a.head.committedAt, truncated: !!t.truncated, list: F === 'fat' ? t.tree : t.tree.map((e) => [e.path, e.type, e.sha]) }; if (F === 'files') v.files = {}; if (F === 'loose') delete v.at;
      await run(p, 'readwrite', (s) => s.put(v, NAME(r)));
    }
    return new Response(text, { status: 200, headers: res.headers });
  };
}
