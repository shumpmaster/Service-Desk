// S-027's proof: a small desk of the Check author's own, server and page, that does what the spec says, and the same desk
// with one fault. The checks are run on it, never on the build, to show that a right desk passes them and a wrong one
// does not (README.md, "The proof"): S027_DESK=right or S027_DESK=<fault>, with S027_MAKER at s027-standin-maker.mjs. It
// draws only what the checks read. Nothing here is a model for the build. Stdlib only. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { READ_TOKEN, OWNER_EMAIL, AUD } from './s027-desk.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const O = 'shumpmaster'; const OURS = ['Service-Desk', 'Model-Lab', 'Personal-Org-Operating-Model'].map((n) => `${O}/${n}`);
const API = 'https://api.github.com';
export const FAULTS = {
  'grey-second': 'the grey goes without the second part', 'grey-stop': 'the grey goes without the stop record', 'grey-newer': 'the grey goes before what is newer is read',
  'half-join': 'newer records join one at a time', 'no-sha': 'the bytes are not checked against GitHub\'s SHA-256', 'no-names': 'the names inside are not checked', 'no-text': 'the second part\'s texts are not checked against their fingerprints',
  'no-tree': 'the second part is not checked against main\'s tree', 'no-later-stop': 'a withdrawal filed later in an opening is not obeyed', 'plain': 'the count never carries a plus sign', 'pill-only': 'only the badge carries the plus sign',
  'uploader': 'the server passes on a file from any account', 'leak': 'the key goes on to the redirect\'s host', 'kept-server': 'the answer may be stored', 'hidden': 'hidden and offline time count in the 30 seconds', 'cap': 'no limit on blob calls',
  'late-lost': 'a file that lands late is thrown away', 'not-kept': 'nothing is kept between the parts', 'no-log': 'no line in the device\'s log', 'home-asks': 'home asks for the file', 'file-time': 'a waiting time is drawn from the file', 'sticky': 'a late row takes the pointer though the owner has scrolled', 'eager': 'the other reads do not wait for the first part',
  'late-read': 'today\'s reading starts after 45 seconds without the file, not 30', 'slow-again': 'a failed second part is asked for again after 7 seconds, not at once',
  'short': 'a second part is given 30 seconds, not 90', 'start-over': 'a failed second part sends the page back to the first', 'late-over': 'a file that lands after today\'s reading is done takes the confirmed list\'s place', 'page-start': 'the log\'s times run from the page\'s start, not from the tap',
  'no-run': 'the run and the time inside a part are not checked against GitHub\'s record', 'dead': 'Show on timeline on a step in the portfolio says nothing', 'early-lost': '"could not be found" is said while records are still being read', 'slow-stop': 'a withdrawal is obeyed two checks late', 'one-call': 'the comparison goes in one call with what waits on the owner',
  'worker-late': 'the worker\'s file waits for app.js on every page', 'worker-never': 'nothing asks for the worker\'s file', 'worker-first': 'the worker\'s file is asked for at once, a list on its way or not',
};
export function standin(fault) {
  if (fault !== 'right' && !FAULTS[fault]) throw new Error(`S027_DESK: no fault "${fault}" (${Object.keys(FAULTS).join(', ')})`);
  const gh = (fetch, url, o = {}) => fetch(url.startsWith('http') ? url : `${API}${url}`, { cache: 'no-store', ...o, headers: { authorization: `Bearer ${READ_TOKEN}`, 'x-github-api-version': '2022-11-28', ...(o.headers || {}) } });
  const plain = (status, body = '', h = {}) => new Response(body, { status, headers: { 'cache-control': 'no-store', ...h } });
  async function ready(request, { fetch, signed }) {
    if (request.method !== 'GET') return plain(405);
    if (signed !== undefined) { let c = null; try { c = JSON.parse(Buffer.from(signed.split('.')[1], 'base64url')); } catch { /* none */ } if (!c || c.email !== OWNER_EMAIL || !c.aud.includes(AUD) || c.exp * 1000 < Date.now() || signed.endsWith('AAAAAA')) return plain(403); }
    const q = Object.fromEntries(new URL(request.url).searchParams); const sha = /^[0-9a-f]{40}$/; const refused = (q.refused || '').split(',').filter(Boolean);
    if (!OURS.includes(q.project) || !/^\d{1,6}$/.test(q.version || '') || !['list', 'reads'].includes(q.part) || (q.commit && !sha.test(q.commit)) || (q.part === 'reads' && !q.commit) || refused.some((r) => !sha.test(r))) return plain(400);
    const r = await gh(fetch, `/repos/${q.project}/releases/tags/desk-ready-list`); if (r.status === 404) return plain(404); if (!r.ok) return plain(r.status === 429 || r.status === 403 ? 429 : 502, '', { 'retry-after': r.headers.get('retry-after') || '60' });
    const all = (await r.json()).assets.map((a) => ({ a, m: a.name.match(/^(\d+)-([0-9a-f]{40})-(list|reads)\.json\.gz$/) })).filter((x) => x.m && x.m[1] === q.version && x.m[3] === q.part && !refused.includes(x.m[2]) && (!q.commit || x.m[2] === q.commit) && (fault === 'uploader' || (x.a.uploader.login === 'github-actions[bot]' && x.a.uploader.type === 'Bot')));
    all.sort((x, y) => Date.parse(y.a.created_at) - Date.parse(x.a.created_at) || y.a.id - x.a.id); const x = all[0]; if (!x) return plain(404);
    let f = await gh(fetch, x.a.url, { headers: { accept: 'application/octet-stream' }, redirect: fault === 'leak' ? 'follow' : 'manual' }); if (f.status === 302) f = await fetch(f.headers.get('location'), { cache: 'no-store' }); if (!f.ok) return plain(f.status === 429 ? 429 : 502);
    const [run, made] = x.a.label.split(' '); const h = { 'content-type': 'application/octet-stream', 'x-ready-commit': x.m[2], 'x-ready-run': run, 'x-ready-made': made, 'x-ready-size': String(x.a.size), 'x-ready-sha256': (x.a.digest || '').replace('sha256:', ''), 'x-ready-uploader': x.a.uploader.login };
    return fault === 'kept-server' ? new Response(f.body, { status: 200, headers: h }) : plain(200, f.body, h);
  }
  async function api(request, { fetch }) {
    const u = new URL(request.url); if (u.pathname === '/api/ready') return ready(request, { fetch }); const b = await request.json(); const repo = b.target ? `${O}/portfolio` : b.project; const get = async (x) => { const r = await gh(fetch, `/repos/${repo}${x}`); return { status: r.status, body: r.ok ? await r.json() : null }; };
    if (u.pathname === '/api/blobs') return Response.json(await Promise.all(b.gets.map(get)));
    const m = await get('/branches/main'); if (!m.body) return plain(502); const head = m.body.commit.sha; const main = b.target ? [] : [get('/pulls?state=open&per_page=100'), repo.endsWith('Service-Desk') ? get(`/actions/runs?head_sha=${head}&per_page=100`) : { status: 200, body: { workflow_runs: [] } }];
    const [tree, pulls, runs] = await Promise.all([b.head === head ? null : get(`/git/trees/${head}?recursive=1`), ...main]); if ((tree && !tree.body) || (pulls && !pulls.body) || (runs && !runs.body)) return plain(502); return Response.json({ head, tree: tree && tree.body.tree.filter((t) => t.type === 'blob').map((t) => [t.path, t.sha]), pulls: pulls && pulls.body, runs: runs && runs.body.workflow_runs });
  }
  const file = (p) => (p === '/build.js' ? fs.readFileSync(path.join(here, 's027-standin-build.mjs'), 'utf8') : p === '/app.js' ? fs.readFileSync(path.join(here, 's027-standin-page.mjs'), 'utf8').replace('__FAULT__', fault) : p === '/favicon.ico' || p === '/tl-build.js' ? '' : `<!doctype html><meta name=viewport content="width=device-width"><link rel=modulepreload href=/build.js><style>body{margin:0;font:15px sans-serif}.row{min-height:52px;border-top:1px solid #ccc}.reading .row{color:#999}.tl-centre{position:fixed;left:0;top:500px;width:12px;height:12px;pointer-events:none}nav{position:fixed;bottom:0;background:#fff}[role=dialog]{position:fixed;inset:60px 20px;background:#fff}#pad{height:900px}</style><body><script>
{const m=location.hash.match(/^#\\/t\\/p\\/([^/]+)/);let k=null;try{k=m&&localStorage.getItem('kept-'+decodeURIComponent(m[1]).split('/').pop())}catch{}
if(m&&!k)window.__first={repo:decodeURIComponent(m[1]).split('/').pop(),at:Date.now(),p:fetch('/api/ready?project=${O}/'+decodeURIComponent(m[1]).split('/').pop()+'&version=1&part=list').then(r=>r,()=>null)}
const ask=()=>{const l=document.createElement('link');l.rel='modulepreload';l.href='/tl-build.js';document.head.appendChild(l)};const F='${fault}';
if(F==='worker-first'||(!window.__first&&F!=='worker-late'&&F!=='worker-never'))ask();else if(window.__first&&F!=='worker-late'&&F!=='worker-never')window.__first.p.then(r=>{if(!r||r.status!==200)ask()})}
</script><script type=module src=/app.js></script>`);
  return { api, file, ready };
}
