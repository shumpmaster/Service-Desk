// S-033's packed sets: S-027's sets with the records packed in Brotli beside them on the release, and damaged where a
// check needs a damaged one. The packing here is the check's own, so nothing rests on the desk's maker. Check author,
// from specs/S-033.md (frozen 2026-12-24). Stdlib only. Not a test file.
import zlib from 'node:zlib';
import { DESK, LIFTED } from './s033d-env.mjs';
import { world, ML, OWNER } from '../S-027/s027-world.mjs';
import { startLine } from './s033d-line.mjs';
import { know, lend } from './s033d-opener.mjs';
import { serve } from './s033d-standin.mjs';
import { pageChange } from './s033d-world.mjs';

const C = zlib.constants;
export const pack = (text, quality = 5, window = 24) => zlib.brotliCompressSync(text, { params: { [C.BROTLI_PARAM_QUALITY]: quality, [C.BROTLI_PARAM_LGWIN]: window } });
export const recordsOf = (set) => zlib.gunzipSync(set.reads); // the records' text, as today's file holds it
let id = 900000;
// Puts the packed records of `set` on the release, as the job would: `o` may give other bytes, digest, label or uploader.
export function putPacked(gh, repo, set, o = {}) {
  const r = gh.p[repo].releases.find((y) => y.tag === 'desk-ready-list'); const list = r.assets.findIndex((a) => a.name === `${set.version}-${set.commit}-list.json.gz`);
  const a = { id: id += 1, name: `${set.version}-${set.commit}-reads.json.br`, bytes: o.bytes || pack(recordsOf(set)), at: r.assets[list] ? r.assets[list].at : r.at, label: set.label, ...o }; know(a.bytes); r.assets.splice(list < 0 ? r.assets.length : list, 0, a); return a;
}
// The page's clock runs 5 times the wall's, no faster: a page that hears nothing for 30 of its seconds asks again, and a
// busy machine loses a second or two. `plan` is the line's (s033d-line.mjs).
// A world whose phone can open the packed file (`opens: false`: it can't). `old`: a server that refuses the new question,
// as one built before S-033 does. `w.asked(repo)` is what was asked of the server for a project's records.
export async function packedWorld(t, { opens = true, old = false, speed = 5, plan, ...o } = {}) {
  const w = await world(t, { speed, ...o }); const standin = DESK && !LIFTED;
  w.line = await startLine(w.desk.url, { now: w.now, speed, plan, change: pageChange, serve: (u) => (old && u.pathname === '/api/ready' && u.searchParams.has('packed') ? new Response('', { status: 400 }) : standin ? serve(DESK, u, w.gh.fetch) : null) }); t.after(() => w.line.close());
  w.open = async (hash) => { const p = await w.phone({ url: w.line.url }); w.device = p; if (opens) await lend(p.context); return p.open(hash); };
  w.asked = (repo = ML) => w.line.of('reads').filter((a) => a.project === `${OWNER}/${repo}`).map((a) => ({ at: a.at, packed: a.query.packed === '1', got: a.status === 200 ? (a.headers['x-ready-packed'] === '1' ? 'packed' : 'today\'s') : a.status, commit: a.query.commit }));
  return w;
}
