// The opener lent to the test browser (S-033 AC2): Chromium has no `DecompressionStream('brotli')`, so one is laid over
// it, in the page and in any worker the page starts. The bytes are opened by Node and handed to the page as a file from
// disk, not over the network, so neither a slowed line nor a slowed processor slows it much; what it takes is counted in
// `window.__s033dOpened`. Bytes that aren't Brotli fail as the real one fails, with a TypeError. Check author. Not a test
// file.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { scratch } from '../S-027/s027-projects.mjs';

// The packed files put on a release, by fingerprint: the page then names the one it holds, and need not hand it over.
const known = new Map(); export const know = (b) => known.set(crypto.createHash('sha256').update(b).digest('hex'), b);
const inPage = () => {
  const lend = (g, open) => {
    const Real = g.DecompressionStream; let native = true; try { new Real('brotli'); } catch { native = false; } g.__s033dNative = native; if (native) return;
    g.DecompressionStream = class DecompressionStream {
      constructor(form) {
        if (form !== 'brotli') return new Real(form); const parts = [];
        const { readable, writable } = new TransformStream({ transform(c) { parts.push(ArrayBuffer.isView(c) ? new Uint8Array(c.buffer, c.byteOffset, c.byteLength).slice() : new Uint8Array(c).slice()); }, async flush(k) { const out = await open(new Uint8Array(await new Blob(parts).arrayBuffer())); if (!out) throw new TypeError('The compressed data was not valid.'); for (const x of out) k.enqueue(x); } });
        this.readable = readable; this.writable = writable;
      }
    };
  };
  const code = `(${lend})(self, (b) => new Promise((k) => { const c = new BroadcastChannel('__s033d'); const id = Math.random(); c.onmessage = (e) => { if (e.data.to === id) { c.close(); k(e.data.out); } }; c.postMessage({ id, b }); }));`;
  const b64 = async (b) => (await new Promise((k) => { const r = new FileReader(); r.onload = () => k(r.result); r.readAsDataURL(new Blob([b])); })).split(',')[1] || '';
  window.__s033dOpened = [];
  const open = async (b) => {
    const t = performance.now(); const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join(''); const box = document.createElement('input'); box.type = 'file'; const n = (window.__s033dBoxes ||= []).push(box) - 1; const came = new Promise((k) => { box.addEventListener('change', k, { once: true }); });
    let h = await window.__s033dOpen(n, sha, null); if (h === 'unknown') h = await window.__s033dOpen(n, sha, await b64(b)); if (h !== 'opened') { window.__s033dOpened.push({ bytes: b.length, failed: true }); return null; }
    await came; const out = new Uint8Array(await box.files[0].arrayBuffer()); window.__s033dBoxes[n] = null; window.__s033dOpened.push({ bytes: b.length, ms: performance.now() - t }); return [out];
  };
  lend(window, open); const line = new BroadcastChannel('__s033d'); line.onmessage = async (e) => { if (e.data.b) line.postMessage({ to: e.data.id, out: await open(e.data.b) }); };
  // A worker gets the opener before its own code; an address it asks for still counts from its own script's.
  const W = window.Worker; const file = (t) => URL.createObjectURL(new Blob([t], { type: 'text/javascript' }));
  window.Worker = class extends W { constructor(u, o) { const to = JSON.stringify(new URL(u, document.baseURI).href); const ours = JSON.stringify(file(`${code}{ const f = self.fetch; self.fetch = (u, o) => f(typeof u === 'string' ? new URL(u, ${to}) : u, o); }`)); super(file(o && o.type === 'module' ? `import ${ours};import ${to};` : `importScripts(${ours},${to});`), o); } };
};
export async function lend(context) {
  let files = 0; const lines = new Map();
  await context.exposeBinding('__s033dOpen', async ({ page }, n, sha, b) => {
    const from = b === null ? known.get(sha) : Buffer.from(b, 'base64'); if (!from) return 'unknown'; let t; try { t = zlib.brotliDecompressSync(from, { maxOutputLength: 1 << 30 }); } catch { return 'broken'; }
    const f = path.join(scratch(), `opened-${process.pid}-${sha.slice(0, 12)}-${files += 1}`); fs.writeFileSync(f, t); context.on('close', () => fs.rmSync(f, { force: true })); if (!lines.has(page)) lines.set(page, context.newCDPSession(page)); const line = await lines.get(page);
    const { result } = await line.send('Runtime.evaluate', { expression: `window.__s033dBoxes[${n}]` }); await line.send('DOM.setFileInputFiles', { files: [f], objectId: result.objectId }); return 'opened';
  });
  await context.addInitScript(inPage);
}
