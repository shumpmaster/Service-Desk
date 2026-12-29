// S-033's line: what stands between the phone and the desk's server, so a check decides when each piece of a download
// comes. Everything passes through as it is, but for the ready-made files, sent piece by piece on the page's own clock.
// It writes down when each request was made, when each piece went out, and when the page gave the request up. Check
// author, written from specs/S-033.md (frozen 2026-12-24) before any work exists. Stdlib only. Not a test file.
import http from 'node:http';
import { Readable } from 'node:stream';
import zlib from 'node:zlib';

// startLine(url, { now, speed, plan, change, mbit, readsMbit })
//   plan(r)   how a ready-made file goes out, or null for at once: { at: [s, s, …], end }. `at` holds the seconds after
//             the request at which an equal share goes out. `end`: 'done' (the last share ends it; so it is when not
//             given), 'quiet' (half the file is shared out so, then nothing more ever comes), 'cut' (the same, but the
//             connection is lost at the last of them).
//   change(path, text)   the proof's hand on a page file
//   serve(u)  an answer in the place of the desk's server, or null: an older server's, or the proof's
//   mbit      one line's speed, shared by everything that comes down; readsMbit(bytes): the records' own, if another
// `sent` lists what went down a slow line, packed: { path, at, bytes }. `asks` lists the ready-made files asked for: { part, at, pieces: [when], done, ended }: `ended` is when the page let
// go of a request that was not done.
export async function startLine(url, { now, speed, plan = () => null, change = null, mbit = null, readsMbit = null, serve = () => null }) {
  const asks = []; const sent = []; const to = new URL(url); let free = 0; let open = true;
  const until = (ms) => new Promise((k) => setTimeout(k, Math.max(0, (ms - now()) / speed)));
  // The shared line: each chunk takes its turn, so two downloads at once share it.
  // A timer that fires late is made up for, by up to half a second, so the line is no slower than it says.
  const turn = async (bytes, rate) => { free = Math.max(free, now() - 500) + (bytes * 8) / (rate * 1000); await until(free); };
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, url); const ready = u.pathname === '/api/ready'; const at = now(); let gone = false;
    const a = ready ? { part: u.searchParams.get('part'), project: u.searchParams.get('project'), query: Object.fromEntries(u.searchParams), at, pieces: [], done: null, ended: null } : null; if (a) { a.n = asks.filter((x) => x.part === a.part && x.project === a.project).length + 1; /* home, once at rest, asks for every project's list */ asks.push(a); }
    res.on('close', () => { gone = true; if (a && a.done === null) a.ended = now(); });
    const own = await serve(u); const send = (r) => {
      const c = []; r.on('data', (d) => c.push(d)); r.on('error', () => res.destroy());
      r.on('end', async () => {
        let b = Buffer.concat(c); const h = { ...r.headers }; delete h['content-length']; delete h['transfer-encoding']; delete h.connection;
        if (change && !ready && /javascript|html/.test(h['content-type'] || '')) b = Buffer.from(change(u.pathname, b.toString('utf8')));
        const p = ready && r.statusCode === 200 ? plan(a) : null;
        if (a) { a.status = r.statusCode; a.size = b.length; a.headers = h; }
        try {
          if (p) {
            const end = p.end || 'done'; const whole = end === 'done' ? b.length : Math.floor(b.length / 2); let sent = 0;
            for (const [i, s] of p.at.entries()) {
              await until(at + s * 1000); if (gone || !open) return;
              if (!res.headersSent) res.writeHead(r.statusCode, h); // nothing at all goes out before the first piece
              const next = Math.floor((whole * (i + 1)) / p.at.length); res.write(b.subarray(sent, next)); sent = next; a.pieces.push(now());
            }
            if (end === 'cut') { a.cut = now(); req.socket.destroy(); return; } if (end === 'quiet') return;
          } else if (mbit) { // a slow line for everything: the code and the desk's other answers go packed, as Cloudflare sends them
            const rate = a && a.part === 'reads' && readsMbit ? readsMbit(b.length) : mbit; const pack = !ready && b.length > 500 && r.statusCode === 200; const x = pack ? zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }) : b;
            sent.push({ path: u.pathname, at: now(), bytes: x.length + 700 }); await turn(700, mbit); if (gone) return; res.writeHead(r.statusCode, { ...h, ...(pack ? { 'content-encoding': 'br' } : {}) });
            for (let i = 0; i < x.length; i += 2048) { await turn(Math.min(2048, x.length - i), rate); if (gone || !open) return; res.write(x.subarray(i, i + 2048)); }
          } else { res.writeHead(r.statusCode, h); res.write(b); }
          if (a) a.done = now(); res.end();
        } catch { res.destroy(); }
      });
    };
    if (own) { req.resume(); send(Object.assign(Readable.from([Buffer.from(await own.arrayBuffer())]), { statusCode: own.status, headers: Object.fromEntries(own.headers) })); return; }
    const up = http.request({ host: to.hostname, port: to.port, path: req.url, method: req.method, headers: req.headers /* its host too: the desk takes no POST whose origin is not its own */ }, send);
    up.on('error', () => res.destroy()); req.pipe(up);
  });
  await new Promise((k) => server.listen(0, '127.0.0.1', k));
  return { url: `http://127.0.0.1:${server.address().port}`, asks, sent, of: (part) => asks.filter((a) => a.part === part), close: () => { open = false; server.closeAllConnections(); return new Promise((k) => { server.close(k); }); } };
}
