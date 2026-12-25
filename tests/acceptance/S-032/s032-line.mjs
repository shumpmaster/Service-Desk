// S-032's line: what stands between the phone and the desk's server, so that a check decides how much of the list's file
// has come. All else passes as it is. S-033's line (tests/acceptance/S-033/s033d-line.mjs) cuts a file by equal shares and
// by the clock; here the cut stands right after the head. Check author, from specs/S-032.md (frozen 2026-12-24), before
// any work exists. Stdlib only. Not a test file.
import http from 'node:http';

// startLine(url, { now, speed, change, headEnd }): `headEnd(bytes)` is how many bytes the head needs.
// `line.how(ask)` says how a list's file goes out; `ask` holds its query, its number `n` among the lists asked for, and
// `commit`. null: at once. { stop: 'head' | <share of the bytes before the head's end>, then: 'wait' | 'drip' | 'cut' }:
// it stops there, and
//   wait   nothing more comes until `ask.go()`, or `line.go()` for all, and then all the rest at once
//   drip   the same, but until then a few bytes a second come, so the line is never quiet
//   cut    the connection is lost, a second later
// `line.off`: true while the phone has no connection: what comes down stops, what is asked for fails.
export async function startLine(url, { now, speed, change = null, headEnd }) {
  const to = new URL(url); const asks = []; const calls = []; let open = true; const line = { asks, calls, how: () => null, off: false, go: () => { for (const a of asks) a.go(); }, lists: () => asks.filter((a) => a.part === 'list') };
  const rest = (ms) => new Promise((k) => { setTimeout(k, ms / speed); });
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, url); const ready = u.pathname === '/api/ready'; const at = now(); if (u.pathname.startsWith('/api/')) calls.push({ path: u.pathname, at, part: u.searchParams.get('part') }); if (line.off) { req.socket.destroy(); return; }
    let gone = false; const a = ready ? { part: u.searchParams.get('part'), project: u.searchParams.get('project'), query: Object.fromEntries(u.searchParams), at, first: null, done: null, ended: null } : null; if (a) { a.n = asks.filter((x) => x.part === a.part && x.project === a.project).length + 1; a.gate = new Promise((k) => { a.go = k; }); asks.push(a); }
    res.on('close', () => { gone = true; if (a && a.done === null) a.ended = now(); }); req.on('error', () => {});
    const up = http.request({ host: to.hostname, port: to.port, path: req.url, method: req.method, headers: req.headers }, (r) => {
      const c = []; r.on('data', (d) => c.push(d)); r.on('error', () => res.destroy());
      r.on('end', async () => {
        let b = Buffer.concat(c); const h = { ...r.headers }; for (const k of ['content-length', 'transfer-encoding', 'connection']) delete h[k]; if (change && !ready) { const x = change(u.pathname, b); if (x !== null) { b = Buffer.from(x); r.statusCode = 200; h['content-type'] = /js$/.test(u.pathname) ? 'text/javascript' : /css$/.test(u.pathname) ? 'text/css' : /svg$/.test(u.pathname) ? 'image/svg+xml' : /\/$|html$/.test(u.pathname) ? 'text/html; charset=utf-8' : h['content-type'] || 'application/octet-stream'; } }
        if (a) { a.status = r.statusCode; a.commit = h['x-ready-commit']; a.size = b.length; } const p = a && a.part === 'list' && a.status === 200 ? line.how(a) : null;
        const send = async (x) => { while (line.off && open && !gone) await rest(200); if (!gone && open) res.write(x); }; while (line.off && open && !gone) await rest(200); if (gone) return; res.writeHead(r.statusCode, h);
        if (p) {
          const end = headEnd(b); let k = Math.min(b.length - 2000, p.stop === 'head' ? end + 3000 : Math.floor(end * p.stop)); await send(b.subarray(0, k)); a.first = now();
          if (p.then === 'cut') { await rest(1000); a.cut = now(); req.socket.destroy(); return; }
          if (p.then === 'drip') { let on = true; a.gate.then(() => { on = false; }); while (on && open && !gone && k < b.length - 1500) { await send(b.subarray(k, k + 300)); k += 300; a.last = now(); await rest(1000); } }
          await a.gate; await send(b.subarray(k)); while (line.off && open && !gone) await rest(200);
        } else await send(b);
        if (gone || !open) return; if (a) a.done = now(); res.end();
      });
    });
    up.on('error', () => res.destroy()); req.pipe(up);
  });
  await new Promise((k) => { server.listen(0, '127.0.0.1', k); });
  line.url = `http://127.0.0.1:${server.address().port}`; line.close = () => { open = false; line.go(); server.closeAllConnections(); return new Promise((k) => { server.close(k); }); }; return line;
}
