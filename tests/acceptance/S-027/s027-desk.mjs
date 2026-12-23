// S-027's desk under test: the desk's real page files and real server functions, served on this machine, with GitHub
// and Cloudflare Access replaced at the network's edge and nowhere else. Check author, written from specs/S-027.md
// (frozen 2026-12-22) before any work exists. Stdlib only. Not a test file.
//
// It knows only what the specs fix: src/public/ is served as it is and src/functions/** by file-based routing
// (specs/S-001.md, "Toolchain and deploy route"); each function is called as Cloudflare Pages calls it; the sign-in is
// J8's header, checked against the team's keys; the settings are J8's three and the read token.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import { AsyncLocalStorage } from 'node:async_hooks';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const OWNER_EMAIL = 'owner@example.invalid';
export const TEAM = 's027.cloudflareaccess.com';
export const AUD = 's027-aud';
export const READ_TOKEN = 's027-read-key';

const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const JWK = { ...publicKey.export({ format: 'jwk' }), kid: 's027', alg: 'RS256', use: 'sig' };
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
export function jwt(claims = {}) {
  const now = Math.floor(Date.now() / 1000);
  const body = `${b64({ alg: 'RS256', typ: 'JWT', kid: 's027' })}.${b64({ iss: `https://${TEAM}`, aud: [AUD], email: OWNER_EMAIL, iat: now - 60, nbf: now - 60, exp: now + 40 * 86400, sub: 's027', type: 'app', ...claims })}`;
  return `${body}.${crypto.sign('RSA-SHA256', Buffer.from(body), privateKey).toString('base64url')}`;
}
export const ENV = { OWNER_EMAIL, ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, GITHUB_READ_TOKEN: READ_TOKEN };

// The outside world the functions reach: `fetch` is replaced in this process, once, and sends each request to the
// GitHub of the desk whose call made it, with that call's number, so desks run side by side. Nothing else is reached.
const realFetch = globalThis.fetch;
const world = new AsyncLocalStorage();
globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url || String(input);
  const w = world.getStore();
  if (!w) return realFetch(input, init);
  if (url === `https://${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys: [JWK], public_certs: [] });
  return w.fetch(input, init, w.call);
};

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };

// File-based routing, as Pages does it: src/functions/api/x.js answers /api/x, and _middleware.js runs before it.
async function functionFor(pathname) {
  const base = path.join(ROOT, 'src/functions');
  const f = path.join(base, `${pathname}.js`);
  if (!f.startsWith(base) || !fs.existsSync(f)) return null;
  const mids = [];
  let dir = base;
  for (const part of ['', ...pathname.split('/').filter(Boolean).slice(0, -1)]) {
    dir = path.join(dir, part);
    const m = path.join(dir, '_middleware.js');
    if (fs.existsSync(m)) mids.push(m);
  }
  return { file: f, mids };
}
const pick = (mod, method) => mod[`onRequest${method[0]}${method.slice(1).toLowerCase()}`] || mod.onRequest;
export const callFunction = (request, { fetch, env = ENV, call = null }) => world.run({ fetch, call }, () => serve(request, env));
async function serve(request, env) {
  const { pathname } = new URL(request.url);
  const r = await functionFor(pathname);
  if (!r) return null;
  const chain = [];
  for (const f of [...r.mids, r.file]) {
    const h = pick(await import(pathToFileURL(f).href), request.method);
    if (!h) return new Response(null, { status: 405 });
    chain.push(...[].concat(h));
  }
  const waits = [];
  const run = (i, req) => chain[i]({ request: req, env, params: {}, data: {}, functionPath: pathname, waitUntil: (p) => waits.push(p), passThroughOnException() {}, next: (r2) => run(i + 1, r2 ? new Request(r2) : req) });
  return run(0, request);
}
export const hasFunction = (p) => fs.existsSync(path.join(ROOT, 'src/functions', `${p}.js`));

// One desk: `fetch` is its GitHub; `onCall(rec)` sees each call of a function before it runs and may hold it,
// lose it ('drop') or answer it itself ({ status }).
// `calls` lists every call: { n, at, path, method, body, query, status, bytes, headers, done }, `files` every page file.
// `pace(rec)` may send an answer in pieces, { pieces, every (ms) }, or cut it off after the first ({ cut: true }).
// `standin` puts the Check author's stand-in desk in the place of src/ (s027-standin.mjs; README.md, "The proof").
export async function startDesk({ fetch, now = () => Date.now(), onCall = null, env = ENV, signedIn = true, onFile = null, pace = null, standin = null }) {
  const calls = []; const files = [];
  const token = jwt();
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      if (url.pathname.startsWith('/api/')) {
        const chunks = []; for await (const c of req) chunks.push(c);
        const body = Buffer.concat(chunks);
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
        if (signedIn) headers.set('Cf-Access-Jwt-Assertion', token);
        const rec = { at: now(), path: url.pathname, query: Object.fromEntries(url.searchParams), method: req.method, body: null, status: null, done: null, n: calls.length + 1 };
        try { rec.body = body.length ? JSON.parse(body) : null; } catch { rec.body = body.toString(); }
        calls.push(rec);
        if (onCall) { const o = await onCall(rec); if (o === 'drop') { req.socket.destroy(); rec.status = 'dropped'; return; } if (o && o.status) { rec.status = o.status; rec.done = now(); res.writeHead(o.status, { 'cache-control': 'no-store' }).end(); return; } }
        const request = new Request(url, { method: req.method, headers, body: body.length ? body : undefined });
        const r = (standin ? await world.run({ fetch, call: rec.n }, () => standin.api(request, { fetch: globalThis.fetch })) : await callFunction(request, { fetch, env, call: rec.n }))
          || new Response('Not found', { status: 404 });
        rec.status = r.status; rec.headers = Object.fromEntries(r.headers);
        res.writeHead(r.status, rec.headers);
        let n = 0; const slow = pace && pace(rec);
        if (slow && r.body) { const b = Buffer.from(await r.arrayBuffer()); const k = Math.ceil(b.length / slow.pieces); for (let i = 0; i < b.length; i += k) { await new Promise((x) => setTimeout(x, slow.every)); if (slow.cut && i > 0) { req.socket.destroy(); rec.status = 'cut'; return; } res.write(b.subarray(i, i + k)); n += k; } }
        else if (r.body) for await (const c of r.body) { n += c.length; if (!res.write(c)) await new Promise((k) => { res.once('drain', k); res.once('close', k); }); }
        rec.bytes = n; rec.done = now();
        res.end();
        return;
      }
      const file = { at: now(), path: url.pathname, dest: req.headers['sec-fetch-dest'] || null, done: null };
      files.push(file); if (onFile) await onFile(file);
      if (standin) { file.done = now(); res.writeHead(200, { 'content-type': url.pathname.endsWith('.js') ? TYPES['.js'] : TYPES['.html'] }).end(standin.file(url.pathname)); return; }
      const pub = path.join(ROOT, 'src/public');
      let f = path.join(pub, decodeURIComponent(url.pathname));
      if (!f.startsWith(pub)) { res.writeHead(400).end(); return; }
      if (f.endsWith(path.sep) || url.pathname === '/') f = path.join(f, 'index.html');
      if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (path.extname(f)) { res.writeHead(404).end(); return; } f = path.join(pub, 'index.html'); }
      res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      fs.createReadStream(f).pipe(res).on('finish', () => { file.done = now(); });
    } catch (e) {
      if (!res.headersSent) res.writeHead(500); res.end(String((e && e.stack) || e));
    }
  });
  await new Promise((k) => server.listen(0, '127.0.0.1', k));
  return { url: `http://127.0.0.1:${server.address().port}`, calls, files, server, close: () => new Promise((k) => { server.closeAllConnections(); server.close(k); }) };
}
