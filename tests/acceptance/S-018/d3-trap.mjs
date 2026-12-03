// S-018 locked checks, part 3: loaded before the Builder's adapter with `node --import` (d3-lib.mjs runD3).
// Stdlib only. Not a test file.
//
// 1. No network (AC21, AC38; README "The adapter contract": the adapter runs "with no network"). Every
//    attempt to open a socket, resolve a name or call fetch is refused and written, one JSON line each,
//    to the file named by S018_D3_NETLOG, so the check sees it even if the adapter catches the error.
//    A child process is refused too when it is a network tool (curl, wget, gh, ssh, nc, ncat, telnet,
//    scp, rsync) or a git command that reaches a remote (fetch, pull, push, clone, ls-remote, remote,
//    submodule); runD3 also hands every child a proxy that refuses (127.0.0.1:9) and lets git use only
//    file paths, so a tool not named here still cannot reach the network (round 1's C3-R).
// 2. Another clock time (AC40: "It then runs it again on the same records and window at another clock
//    time, and checks that every figure is the same"). With S018_D3_CLOCK_SHIFT_MS set, Date.now() and
//    `new Date()` read that many milliseconds later than the real clock.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import tls from 'node:tls';
import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import cp from 'node:child_process';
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
const NET_TOOLS = /^(curl|wget|gh|ssh|nc|ncat|telnet|scp|rsync)(\.exe)?$/;
const GIT_NET = new Set(['fetch', 'pull', 'push', 'clone', 'ls-remote', 'submodule']);
// `git remote` only reaches the network with these (round 2's C3-AE: a local `git remote -v` is not refused)
const REMOTE_NET = new Set(['update', 'show', 'prune', 'set-head']);
function netChild(cmd, args) {
  let file = String(cmd || '');
  let argv = Array.isArray(args) ? args.map(String) : [];
  if (!argv.length && /\s/.test(file)) { const parts = file.trim().split(/\s+/); file = parts[0]; argv = parts.slice(1); }
  const base = path.basename(file);
  if (NET_TOOLS.test(base)) return `${base} ${argv.join(' ')}`;
  if (/^git(\.exe)?$/.test(base)) {
    const sub = argv.find((a, i) => !a.startsWith('-') && !(i > 0 && ['-C', '-c', '--git-dir', '--work-tree'].includes(argv[i - 1])));
    if (sub && GIT_NET.has(sub)) return `git ${argv.join(' ')}`;
    if (sub === 'remote' && argv.slice(argv.indexOf('remote') + 1).some((x) => REMOTE_NET.has(x))) return `git ${argv.join(' ')}`;
  }
  if (/(^|[\s;&|(])(curl|wget|gh|ssh|nc|ncat|telnet|scp|rsync)\s/.test(String(cmd)) || /\bgit\b[^;&|]*\s(fetch|pull|push|clone|ls-remote)\b/.test(String(cmd))) return String(cmd).slice(0, 200);
  return null;
}
for (const name of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync', 'fork']) {
  const real = cp[name];
  cp[name] = function (cmd, args, ...rest) {
    const hit = netChild(cmd, args);
    if (hit) throw refuse('child process', hit);
    return real.call(this, cmd, args, ...rest);
  };
}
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
