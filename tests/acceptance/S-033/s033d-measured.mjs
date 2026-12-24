// What s033d-measure.mjs puts in the place of S-027's own: a release that holds the packed records too, and a phone that
// is lent an opener and says, as it closes, what that took. Check author. Not a test file.
import { DESK, LIFTED } from './s033d-env.mjs';
import * as github from '../S-027/s027-github.mjs';
import * as phone from '../S-027/s027-phone.mjs';
import * as theirs from '../S-027/s027-standin.mjs';
import * as pulls from '../S-027/s027-pulls.mjs';
import { pack, putPacked, recordsOf } from './s033d-packed.mjs';
import { lend } from './s033d-opener.mjs';
import { change, ready } from './s033d-standin.mjs';

export * from '../S-027/s027-github.mjs';
export * from '../S-027/s027-pulls.mjs';
export const forMaker = (...a) => (DESK && !LIFTED ? [] : pulls.forMaker(...a)); // the proof's maker takes none
export { closeBrowser, screen, lookScript } from '../S-027/s027-phone.mjs';
const packed = new WeakMap();
export function makeGitHub(...a) {
  const gh = github.makeGitHub(...a); const put = gh.putSet;
  gh.putSet = (repo, set, o) => { const r = put.call(gh, repo, set, o); if (!packed.has(set)) { const b = pack(recordsOf(set), 11); packed.set(set, b); console.log(`${repo}: records ${(set.reads.length / 1e6).toFixed(2)} MB as today, ${(b.length / 1e6).toFixed(2)} packed`); } putPacked(gh, repo, set, { bytes: packed.get(set) }); return r; }; return gh;
}
export async function browser() {
  const b = await phone.browser(); return { newContext: async (o) => {
    const c = await b.newContext(o); await lend(c); const forms = []; c.on('response', (r) => { if (/\/api\/ready\?.*part=reads/.test(r.url())) forms.push(r.headers()['x-ready-packed'] === '1' ? 'packed' : `not packed (${r.status()})`); });
    const close = c.close.bind(c); c.close = async () => { const x = await c.pages()[0].evaluate(() => window.__s033dOpened).catch(() => []); console.log(`  the records came: ${forms.join(', ') || 'never'}; the lent opener took ${x.map((y) => (y.failed ? 'and failed' : `${(y.ms / 1000).toFixed(1)} s`)).join(', ') || 'nothing, it was not used'}`); return close(); }; return c;
  } };
}
export function standin(fault) { // the proof's desk
  const s = theirs.standin(fault); const f = change(DESK); return !DESK || LIFTED ? s : { ...s, file: (p) => f(p, String(s.file(p))), api: (r, x) => { const u = new URL(r.url); return u.pathname === '/api/ready' && u.searchParams.has('packed') ? ready(DESK, r, x.fetch) : s.api(r, x); } };
}
