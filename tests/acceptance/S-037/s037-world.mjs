// S-037's phone: the long sample's Service-Desk on GitHub's stand-in, its set on the release, the real desk, a line
// that can stop a list right after its head, and a phone lent an opener that opens a packed file piece by piece. Check
// author, from specs/S-037.md (frozen 2026-12-26), before any work exists. Not a test file.
import { after } from 'node:test';
import zlib from 'node:zlib';
import { startDesk } from '../S-027/s027-desk.mjs';
import { phone, closeBrowser } from '../S-027/s027-phone.mjs';
import { paged } from '../S-027/s027-pulls.mjs';
import { startLine } from '../S-032/s032-line.mjs';
import { bytesToHead } from '../S-032/s032-file.mjs';
import { keep, SD, OWNER, NOW } from './s037-lib.mjs';
import { make, putUp, fileOf } from './s037-set.mjs';
import { lend } from './s037-opener.mjs';

export * from './s037-lib.mjs';
after(closeBrowser); export const PAGE = `#/t/p/${SD}`;
// How many bytes of a packed file must have come before its first line can be read.
export const headOf = (b) => { if (b[0] === 0x1f && b[1] === 0x8b) return bytesToHead(b); const got = (n) => { try { return zlib.brotliDecompressSync(b.subarray(0, n), { finishFlush: zlib.constants.BROTLI_OPERATION_FLUSH }).includes(10); } catch { return false; } }; if (!got(b.length)) return Infinity; let lo = 0; let hi = b.length; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (got(m)) hi = m; else lo = m; } return hi; };
// world(t, { sample, speed, opens, late, whole, how, put, before }): `sample` is keep()'s; `opens: false`, a phone with no
// opener for packed files; `late`, `whole`, the opener's own (s037-opener.mjs); `how`, the line's (s032-line.mjs);
// `before(w)`, once the samples stand.
export async function world(t, o = {}) {
  const speed = o.speed || 4; const real0 = Date.now(); const now = () => NOW + (Date.now() - real0) * speed; const k = keep({ now, ...(o.sample || {}) }); const gh = paged(k.gh); const desk = await startDesk({ fetch: gh.fetch, now });
  // Where the line stops "right after the head": where this phone has the head in hand. Its opener holds back three pieces
  // of 8 KB (L-0229) and gives a piece whole, so four must have come after the head's end; a plain list needs none.
  const packed = (b) => !(b[0] === 0x1f && b[1] === 0x8b); const back = o.opens === false || o.whole ? 0 : (o.late ?? 3 * 8192) + 8192; const headEnd = (b) => headOf(b) + (packed(b) ? back : 0);
  const line = await startLine(desk.url, { now, speed, headEnd }); if (o.how) line.how = o.how; const phones = []; t.after(async () => { for (const p of phones) await p.close().catch(() => {}); await line.close(); await desk.close(); });
  const w = { ...k, gh, desk, line, now, speed, phones,
    async phone(x = {}) { const p = await phone({ url: line.url, start: now(), speed }); phones.push(p); if (o.opens !== false) await lend(p.context, { late: x.late ?? o.late, whole: x.whole ?? o.whole }); return p; },
    // Makes a set at main's head and puts it on the release. `damage(s)`: what to put otherwise (s037-set.mjs, putUp).
    async put({ damage = null } = {}) { const s = await make(k.sample, { pulls: k.pulls }); if (s.code !== 0) throw new Error(`the setting: the maker made no set: ${s.said.slice(-500)}`); putUp(gh, SD, s, damage ? damage(s) : {}); return s; },
    hold: (part, s = w.set) => gh.hold(fileOf(gh, SD, s.commit, part)),
    asks: (part) => line.asks.filter((a) => a.part === part && a.project === `${OWNER}/${SD}`),
  };
  if (o.before) await o.before(w); gh.move(SD); w.set = await w.put(o.put || {}); w.device = await w.phone(); return w;
}
export const flat = async (s) => (await s.text()).replace(/\s+/g, ' ');
