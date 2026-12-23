// Cloudflare's edge in front of the desk under test, for s027-measure.mjs alone: HTTP/2, and its compression, no better.
// Without it the desk's code goes out uncompressed over HTTP/1.1, which neither the site nor the trial behind AC1's
// limits does (docs/reports/P-005-fast-first-open-index-test.md section 4: "HTTP/2"; its server compressed every file).
// What it holds, from Cloudflare's documentation, "Content compression" (developers.cloudflare.com/speed/optimization/
// content/compression/) and Pages' "Serving Pages": only the types listed there; only a 200, 403 or 404; 50 bytes or
// more; never an answer that already has a content-encoding or says no-transform. The level is what a live Pages site
// sends (hono.dev, seven files, 2026-12-23): Brotli within 0.8% of Node's quality 4. The trial used 5, a little smaller.
// Check author. Stdlib only, with openssl for the certificate. Not a test file.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import http2 from 'node:http2';
import path from 'node:path';
import zlib from 'node:zlib';

const LISTED = new Set(['text/html', 'text/plain', 'text/css', 'text/javascript', 'application/javascript', 'application/json', 'application/manifest+json', 'image/svg+xml', 'image/x-icon', 'font/ttf', 'font/otf', 'text/xml', 'application/xml', 'application/wasm']);
const BROTLI = { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } };
const HOP = new Set(['connection', 'keep-alive', 'transfer-encoding', 'content-length', 'upgrade', 'http2-settings']);

export function compresses(status, headers, length, accepts) {
  const type = String(headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  return /\bbr\b/.test(accepts || '') && [200, 403, 404].includes(status) && LISTED.has(type) && !headers['content-encoding'] && !/no-transform/i.test(headers['cache-control'] || '') && length >= 50;
}

let cert = null;
function certificate(dir) {
  if (cert) return cert; const [key, crt] = ['edge-key.pem', 'edge-cert.pem'].map((f) => path.join(dir, f));
  execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', key, '-out', crt, '-days', '2', '-subj', '/CN=127.0.0.1'], { stdio: 'ignore' });
  cert = { key: fs.readFileSync(key), cert: fs.readFileSync(crt) }; return cert;
}

// `sent` lists every answer: { path, status, encoding, raw, bytes }, the bytes being the body's as they went out.
export async function startEdge(origin, dir) {
  const sent = []; const kept = new Map(); const sessions = new Set(); const to = new URL(origin);
  const server = http2.createSecureServer(certificate(dir), (req, res) => {
    const headers = {}; for (const [k, v] of Object.entries(req.headers)) if (!k.startsWith(':') && !HOP.has(k)) headers[k] = v;
    headers.host = to.host; if (headers.origin) headers.origin = to.origin; if (headers.referer) headers.referer = headers.referer.replace(/^https:\/\/[^/]+/, to.origin); delete headers['accept-encoding'];
    const up = http.request(origin + req.url, { method: req.method, headers }, (r) => {
      const h = {}; for (const [k, v] of Object.entries(r.headers)) if (!HOP.has(k)) h[k] = v; const accepts = req.headers['accept-encoding']; const rec = { path: req.url.split('?')[0], status: r.statusCode, encoding: h['content-encoding'] || null, raw: 0, bytes: 0 }; sent.push(rec);
      if (!compresses(r.statusCode, h, Infinity, accepts)) { res.writeHead(r.statusCode, h); r.on('data', (c) => { rec.raw += c.length; rec.bytes += c.length; if (!res.write(c)) { r.pause(); res.once('drain', () => r.resume()); } }); r.on('end', () => res.end()); r.on('error', () => res.stream && res.stream.close()); return; }
      const parts = []; r.on('data', (c) => parts.push(c)); r.on('error', () => res.stream && res.stream.close());
      r.on('end', () => { const raw = Buffer.concat(parts); rec.raw = raw.length; const file = !rec.path.startsWith('/api/'); const send = (b, e) => { rec.bytes = b.length; rec.encoding = e; if (res.stream && !res.stream.destroyed) { res.writeHead(r.statusCode, { ...h, ...(e ? { 'content-encoding': e, vary: 'accept-encoding' } : {}) }); res.end(b); } };
        if (!compresses(r.statusCode, h, raw.length, accepts)) { send(raw, null); return; } const had = file && kept.get(rec.path); if (had && had.raw.equals(raw)) { send(had.br, 'br'); return; }
        zlib.brotliCompress(raw, BROTLI, (e, br) => { if (e) { send(raw, null); return; } if (file) kept.set(rec.path, { raw, br }); send(br, 'br'); }); });
    });
    up.on('error', () => { if (res.stream && !res.stream.destroyed) res.stream.close(); }); req.on('aborted', () => up.destroy()); req.pipe(up);
  });
  server.on('session', (s) => { sessions.add(s); s.on('error', () => {}); s.on('close', () => sessions.delete(s)); }); server.on('sessionError', () => {});
  await new Promise((k) => server.listen(0, '127.0.0.1', k));
  return { url: `https://127.0.0.1:${server.address().port}`, sent, close: () => new Promise((k) => { for (const s of sessions) s.destroy(); server.close(k); }) };
}
