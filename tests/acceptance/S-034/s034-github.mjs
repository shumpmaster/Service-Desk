// S-034's stand-in for GitHub under the adapter's `reads` kind (S-025's J2): S-025's fake, with the open pull requests
// and their events laid over it, minute by minute. Check author, written from specs/S-034.md (frozen 2026-12-25) before
// any work exists. Stdlib only. Not a test file.
//
// The case's `fetch.pulls` is a list, one entry for each pull request:
//   { number, shows: [ { from, <the fields GitHub's record has from that minute on>, events, refuse } ] }
// `from` is a minute of the clock. `events` is the whole list issues/<n>/events gives from then on, oldest first, as
// GitHub gives it. `refuse` answers that list with this status instead,
// and `refuse_last` its last page alone. A show with `state: 'closed'` leaves the open list.
// `fetch.blobs` ({ sha: text }) and `fetch.statuses` ({ sha: [status] }) are the verdict files and the owner's checks of
// those pull requests, which the clone does not hold. `hold(what)` keeps back every answer of one kind (`events`) until
// the function it gives is called.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createFakeGitHub as base } from '../S-025/s025-github.mjs';

export function createFakeGitHub(opts) {
  const gh = base(opts); const { pulls = [], blobs = {}, statuses = {}, owner, repo } = opts; const holds = new Map(); let call = 0; let cycle = null; let callKind = null; let began = 0;
  const showing = (p) => { const l = p.shows.filter((s) => s.from <= gh.minute()); return l[l.length - 1] || null; };
  const record = (p, s) => { const { from, events, refuse, refuse_last: half, files, ...r } = s; return { number: p.number, ...r }; };
  const say = (e) => { gh.log.push(e); if (opts.log_file) fs.appendFileSync(opts.log_file, `${JSON.stringify(e)}\n`); };
  const root = `/repos/${owner}/${repo}`;
  // What this file answers: { status, body, link, meta } or null.
  function answer(u) {
    if (!u.pathname.startsWith(root)) return null;
    const rest = u.pathname.slice(root.length); const q = u.searchParams; let m;
    const per = Math.min(100, Number(q.get('per_page')) || 30); const page = Number(q.get('page')) || 1;
    const paged = (l, meta) => {
      const last = Math.max(1, Math.ceil(l.length / per)); const at = (n) => { const x = new URL(u); x.searchParams.set('page', n); return x.href; };
      const link = [page < last && `<${at(page + 1)}>; rel="next"`, page < last && `<${at(last)}>; rel="last"`, page > 1 && `<${at(page - 1)}>; rel="prev"`, page > 1 && `<${at(1)}>; rel="first"`].filter(Boolean).join(', ');
      return { status: 200, body: l.slice((page - 1) * per, page * per), link, meta: { ...meta, page, last } };
    };
    if (rest === '/pulls') {
      const st = q.get('state') || 'open';
      return paged(pulls.map((p) => [p, showing(p)]).filter(([, s]) => s && (st === 'all' || (st === 'open') === (s.state !== 'closed'))).map(([p, s]) => record(p, s)), { what: 'pulls' });
    }
    if ((m = rest.match(/^\/(pulls|issues)\/(\d+)(?:\/(\w+))?$/))) {
      const p = pulls.find((x) => x.number === Number(m[2])); const s = p && showing(p);
      if (!s) return { status: 404, body: { message: 'Not Found' }, meta: {} };
      if (m[1] === 'issues' && m[3] === 'events') { const w = { what: 'events', number: p.number }; const a = paged(s.events || [], w); const no = s.refuse || (page > 1 && page === a.meta.last && s.refuse_last); return no ? { status: no, body: { message: 'Refused' }, meta: { ...w, page, refused: true } } : a; }
      if (m[1] === 'pulls' && m[3] === 'files') return paged(s.files || [{ sha: 'c'.repeat(40), filename: 'src/sample.txt', status: 'added', additions: 1, deletions: 0, changes: 1 }], { what: 'files', number: p.number });
      if (m[1] === 'pulls' && !m[3]) return { status: 200, body: record(p, s), meta: { what: 'pull', number: p.number } };
      return { status: 200, body: [], meta: {} };
    }
    if ((m = rest.match(/^\/git\/blobs\/([0-9a-f]{40})$/)) && m[1] in blobs) return { status: 200, body: { sha: m[1], encoding: 'base64', size: Buffer.byteLength(blobs[m[1]]), content: Buffer.from(blobs[m[1]]).toString('base64') }, meta: { what: 'blob' } };
    if ((m = rest.match(/^\/commits\/([0-9a-f]{40})\/(status|statuses)$/)) && m[1] in statuses) { const l = statuses[m[1]]; return { status: 200, body: m[2] === 'statuses' ? l : { state: l.some((x) => /error|failure/.test(x.state)) ? 'failure' : 'success', statuses: l, sha: m[1], total_count: l.length }, meta: { what: 'status' } }; }
    return null;
  }
  return {
    ...gh,
    hold(what) { let open; holds.set(what, new Promise((k) => { open = k; })); return () => { holds.delete(what); open(); }; },
    beginCall(x = {}) { began = gh.log.length; cycle = x.cycle ?? null; callKind = x.kind || null; call = gh.beginCall(x); return call; },
    async fetch(input, init = {}) {
      const u = new URL(typeof input === 'string' ? input : input.url || String(input), 'https://api.github.com');
      const method = String(init.method || (input && input.method) || 'GET').toUpperCase();
      const a = method === 'GET' ? answer(u) : null;
      if (!a) return gh.fetch(input, init);
      if (holds.has(a.meta.what)) await holds.get(a.meta.what);
      const h = new Headers(init.headers || (input && input.headers) || {}); const text = JSON.stringify(a.body); const etag = `"${crypto.createHash('sha1').update(text).digest('hex')}"`;
      const same = a.status === 200 && (h.get('if-none-match') || '').includes(etag);
      say({ i: gh.log.length, minute: gh.minute(), call, call_began: began, cycle, call_kind: callKind, for: h.get('x-s025-for') || init.s025For || null, method, url: u.pathname + u.search, kind: 'other', status: same ? 304 : a.status, counted: !same, meta: a.meta, s034: true });
      const head = { 'content-type': 'application/json; charset=utf-8', 'x-ratelimit-limit': '5000', 'x-ratelimit-remaining': String(gh.remaining()), 'x-ratelimit-reset': String(Math.floor((opts.clock.now() + 1800000) / 1000)), 'x-ratelimit-resource': 'core' };
      if (a.status === 200) head.etag = etag; if (a.link) head.link = a.link;
      return new Response(same ? null : text, { status: same ? 304 : a.status, headers: head });
    },
  };
}
