// S-018 locked checks, part 3: loaded before the Builder's adapter with `node --import` (d3-lib.mjs runD3).
// Stdlib only. Not a test file.
//
// 1. No network (AC21, AC38; README "The adapter contract": the adapter runs "with no network"). Every
//    attempt to open a socket, resolve a name or call fetch is refused and written, one JSON line each,
//    to the file named by S018_D3_NETLOG, so the check sees it even if the adapter catches the error.
// 2. Another clock time (AC40: "It then runs it again on the same records and window at another clock
//    time, and checks that every figure is the same"). With S018_D3_CLOCK_SHIFT_MS set, Date.now() and
//    `new Date()` read that many milliseconds later than the real clock.
import fs from 'node:fs';
import net from 'node:net';
import tls from 'node:tls';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { syncBuiltinESMExports } from 'node:module';

const log = process.env.S018_D3_NETLOG;
function refuse(what, detail) {
  try { if (log) fs.appendFileSync(log, JSON.stringify({ what, detail: String(detail || '').slice(0, 300) }) + '\n'); } catch { /* the line is best effort */ }
  const e = new Error(`S-018 check: network refused (${what} ${detail || ''}); the adapter runs with no network`);
  e.code = 'ES018NONET';
  return e;
}
const blocked = (what) => function (...a) {
  const d = a.map((x) => (typeof x === 'string' ? x : x && (x.href || x.host || x.hostname || x.path))).filter(Boolean).join(' ');
  throw refuse(what, d);
};
net.Socket.prototype.connect = blocked('socket connect');
net.connect = blocked('net.connect');
net.createConnection = blocked('net.createConnection');
tls.connect = blocked('tls.connect');
http.request = blocked('http.request');
http.get = blocked('http.get');
https.request = blocked('https.request');
https.get = blocked('https.get');
dns.lookup = blocked('dns.lookup');
dns.resolve = blocked('dns.resolve');
if (dns.promises) { dns.promises.lookup = blocked('dns.promises.lookup'); dns.promises.resolve = blocked('dns.promises.resolve'); }
globalThis.fetch = async (u) => { throw refuse('fetch', u && (u.url || u)); };
if (globalThis.WebSocket) globalThis.WebSocket = function () { throw refuse('WebSocket', ''); };
syncBuiltinESMExports();

const shift = Number(process.env.S018_D3_CLOCK_SHIFT_MS || 0);
if (shift) {
  const RealDate = Date;
  class ShiftedDate extends RealDate {
    constructor(...a) { if (a.length === 0) super(RealDate.now() + shift); else super(...a); }
    static now() { return RealDate.now() + shift; }
  }
  globalThis.Date = ShiftedDate;
}
