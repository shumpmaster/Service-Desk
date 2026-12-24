// S-033's proof: S-027's stand-in desk (tests/acceptance/S-027/s027-standin*.mjs, not touched) with what S-033 asks laid
// over its page as it is served, and the same with one fault. The checks are run on it, never on the build, to show that
// a right desk passes them and a wrong one does not. Check author. Nothing here is a model for the build. Not a test file.
import { standin } from '../S-027/s027-standin.mjs';
import { READ_TOKEN } from '../S-027/s027-desk.mjs';
import { THEIRS } from './s033d-env.mjs';

export const FAULTS = {
  ninety: 'a request ends 90 seconds after it was made, whatever comes (today\'s)', 'ninety-early': 'the same, only for the request made before the desk\'s code has loaded', 'ninety-late': 'the same, only for the requests the desk\'s code makes',
  never: 'a request with nothing arriving never ends', 'from-start': 'the 30 seconds run from the request and no piece sets them back', 'first-piece': 'only the first piece sets them back', soon: '20 seconds, not 30', late: '45 seconds, not 30',
  'hidden-counts': 'time hidden counts', 'clock-watcher': 'hidden time is left out only by a timer that looks while the page is hidden', 'pagehide-only': 'only pagehide and pageshow are heard, not visibilitychange', 'shown-only': 'the 30 seconds start afresh when the page shows, but the request may end while it is hidden', 'hidden-resumes': 'after hiding, the 30 seconds go on where they were', 'taken-afresh': 'the 30 seconds start afresh when the code takes the early request over', 'taken-again': 'the code makes the early request again instead of taking it over',
  'slow-again': 'the records are asked for again after 7 seconds, not at once', 'line-waits': 'today\'s slow reading does not start while the list still arrives',
  // part 2, the page
  'never-asks': 'the page never asks for the packed file', blind: 'it asks for it though it can\'t open it', 'wont-refuse': 'a packed file that won\'t open has its set refused', 'wont-again': 'after one that won\'t open, the next project is asked for a packed one again', 'wont-loop': 'after one that won\'t open, the same packed file is asked for again',
  'wrong-falls': 'a packed file with the wrong fingerprint is made up for by today\'s file of the same set', 'old-stuck': 'an older server\'s refusal of the new question is taken for a lost request', 'opens-first': 'the packed file is opened before its fingerprint is checked', twice: 'today\'s file is asked for besides the packed one',
  // part 2, the server
  'any-uploader': 'a packed file put up by anyone is passed on', 'no-record': 'one with no fingerprint on record is passed on', unsaid: 'the answer doesn\'t say which of the two it is', encoded: 'it goes out with Content-Encoding: br', unasked: 'a phone that didn\'t ask gets the packed one', stored: 'the packed answer may be stored', loose: 'any value is taken for yes', 'no-fall': 'a set with no packed file is answered with 404',
  // part 2, the maker (s033d-standin-maker.mjs)
  'mk-none': 'nothing is packed', 'mk-window': 'a window of 4 MB', 'mk-level': 'always level 9', 'mk-unopened': 'the packed file isn\'t opened again', 'mk-quiet': 'a packed file that differs is left out and nothing says so', 'mk-dies': 'one that differs ends the job', 'mk-patient': 'level 11 is waited for, however long', 'mk-still': 'level 9 is used and nothing says so', 'mk-against': 'the weekly comparison passes over the packed file', 'mk-no-sign': 'the sign for the first piece never comes', 'mk-any-sign': 'it comes for any project', 'mk-soon-sign': 'it comes at 4 MB', 'wk-none': 'the weekly script passes over the packed file', 'wk-no-sign': 'and doesn\'t give the sign', 'wk-missing': 'it takes a set with no packed file for a different one', 'mk-week-sign': 'the weekly comparison doesn\'t give the sign',
};
// In the page: a request that ends only after 30 seconds with nothing arriving, the hidden time left out.
const quiet = (fault) => {
  window.__quiet = (url, early) => {
    const old = fault === 'ninety' || fault === (early === true ? 'ninety-early' : 'ninety-late'); const most = old ? 90000 : fault === 'soon' ? 20000 : fault === 'late' ? 45000 : fault === 'never' ? Infinity : 30000;
    const ctl = new AbortController(); let last = Date.now(); let out = false; let n = 0; const end = () => clearInterval(id);
    // Hidden, nothing is counted; shown again, the 30 seconds start afresh. The page's own word for it is what counts,
    // since its timers may not run at all while the phone is locked.
    let away = document.hidden ? last : null; const goes = () => { away = Date.now(); }; const comes = () => { if (away !== null) { if (fault === 'hidden-resumes') last += Date.now() - away; else last = Date.now(); away = null; } };
    const deaf = old || fault === 'hidden-counts' || fault === 'clock-watcher'; if (fault === 'pagehide-only') { addEventListener('pagehide', goes); addEventListener('pageshow', comes); } else if (!deaf) document.addEventListener('visibilitychange', () => (document.hidden ? goes() : comes()));
    const id = setInterval(() => { const t = Date.now(); if (fault === 'clock-watcher' && document.hidden) last = t; if (!deaf && away !== null && fault !== 'shown-only') return; if (t - last >= most) { end(); out = true; ctl.abort(); } }, 100);
    const piece = () => { n += 1; if (!old && fault !== 'from-start' && !(fault === 'first-piece' && n > 1)) last = Date.now(); };
    const p = fetch(url, { signal: ctl.signal }).then((r) => {
      if (!r.body) { end(); return r; } const rd = r.body.getReader();
      return new Response(new ReadableStream({ async start(c) { try { for (;;) { const x = await rd.read(); if (x.done) break; piece(); c.enqueue(x.value); } end(); c.close(); } catch (e) { end(); c.error(e); } } }), { status: r.status, headers: r.headers });
    }, (e) => { end(); throw e; });
    p.taken = () => { if (fault === 'taken-afresh') last = Date.now(); }; return p;
  };
};
// Whether to ask for the packed file: only for the records, only where the phone can open one, never again in an opening
// after one that wouldn't open.
const canOpen = (fault) => {
  let can = false; try { new DecompressionStream('brotli'); can = true; } catch { /* it can't */ }
  window.__packed = (part) => { if (window.__once && part === 'reads') { window.__once = false; return false; } return part === 'reads' && (can || fault === 'blind') && fault !== 'never-asks' && !window.__noPacked && !window.__oldServer; };
};
const swap = (text, a, b) => { if (!text.includes(a)) throw new Error(`the stand-in has changed: "${a}" is not in it`); return text.replace(a, () => b); };
export function change(fault) {
  if (fault !== 'right' && !FAULTS[fault] && !THEIRS.includes(fault)) throw new Error(`S033D_DESK: no fault "${fault}" (${Object.keys(FAULTS).join(', ')})`);
  return (path, text) => {
    if (path === '/app.js') {
      let t = swap(text, 'r = await f.p; }', fault === 'taken-again' ? 'r = await window.__quiet(`/api/ready?project=${O}/${p.n}&version=${VERSION}&part=list`).catch(() => null); }' : 'if (f.q.taken) f.q.taken(); r = await f.p; }'); t = swap(t, 'r = await fetch(`/api/ready?', 'r = await window.__quiet(`/api/ready?');
      // Part 2: the records are asked for packed where the phone can open them.
      t = swap(t, '&part=${part}${commit', "&part=${part}${window.__packed(part) ? '&packed=1' : ''}${commit"); t = swap(t, 'if (!r) return { again: 15000 };', `if (r && r.status === 400 && window.__packed(part)${fault === 'old-stuck' ? ' && false' : ''}) { window.__oldServer = true; return ask(p, part, commit); } if (!r) return { again: 15000 };`);
      t = swap(t, 'const o = await unpack(b);', `let o; if (h('packed') === '1') { let x; try { x = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('brotli'))).text(); } catch { ${fault === 'wont-refuse' ? "throw new Error('packed');" : fault === 'wont-loop' ? 'return { again: 1000 };' : fault === 'wont-again' ? 'window.__once = true;' : 'window.__noPacked = true;'} return ask(p, part, commit); } o = JSON.parse(x); ${fault === 'twice' ? 'window.__once = true; await ask(p, part, commit);' : ''} } else o = await unpack(b);`);
      if (fault === 'opens-first') t = swap(t, "try { if (F !== 'no-sha'", "try { if (h('packed') === '1') try { await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('brotli'))).text(); } catch { window.__noPacked = true; return ask(p, part, commit); } if (F !== 'no-sha'");
      if (fault === 'wrong-falls') t = swap(t, "throw new Error('sha256');", "{ if (h('packed') === '1') { window.__once = true; return ask(p, part, commit); } throw new Error('sha256'); }");
      if (fault === 'line-waits') t = swap(t, 'while (live() && c.ms < ', 'while (live() && now() - Math.max(p.arrived, p.asked || 0) < 30000 || live() && c.ms < '); return t;
    }
    if (path !== '/app.js' && text.includes('window.__first=')) { const t = swap(text, ',p:fetch(', ',p:(window.__q=window.__quiet('); return swap(swap(t, '&part=list\').then(r=>r,()=>null)}}', '&part=list\',true)).then(r=>r,()=>null)};window.__first.q=window.__q}'), '<body><script>', `<body><script>(${quiet})(${JSON.stringify(fault)});(${canOpen})(${JSON.stringify(fault)})</script><script>`); }
    return text;
  };
}
// Today's own desk with its 90 seconds made 900: nothing else of it is touched.
export const lifted = (path, text) => text.replace(/\b90_000\b/g, '900_000').replace(/\b90000\b/g, '900000');

// The stand-in's server for the records: the packed file where it is asked for and can be had, else today's. `fetch` is
// the stand-in GitHub's. S-027's stand-in answers for the rest.
const API = 'https://api.github.com';
export async function ready(fault, request, fetch, signed) {
  const u = new URL(request.url); const packed = u.searchParams.get('packed'); u.searchParams.delete('packed'); const theirs = standin(process.env.S027_DESK || 'right');
  if (packed !== null && packed !== '1' && fault !== 'loose') return new Response('', { status: 400, headers: { 'cache-control': 'no-store' } });
  const plain = async () => { const r = await theirs.ready(new Request(u, { method: request.method }), { fetch, signed }); return r; };
  if (u.searchParams.get('part') !== 'reads' || (packed === null && fault !== 'unasked')) return plain();
  const project = u.searchParams.get('project'); const said = [...u.searchParams].length && /^shumpmaster\/(Service-Desk|Model-Lab|Personal-Org-Operating-Model)$/.test(project); if (!said || !/^[0-9a-f]{40}$/.test(u.searchParams.get('commit') || '')) return plain();
  // whoever may not ask at all is turned away before GitHub is asked for anything
  if (signed !== undefined) { const none = async () => new Response('', { status: 500 }); const r = await theirs.ready(new Request(u), { fetch: none, signed }); if (r.status === 403) return r; }
  let first = null; const once = async (i, o) => { const url = String(i.url || i); if (/\/releases\/tags\//.test(url)) { first ||= await (await fetch(i, o)).json().catch(() => null); return first ? Response.json(first) : new Response('', { status: 502 }); } return fetch(i, o); };
  const h = { cache: 'no-store', headers: { authorization: `Bearer ${READ_TOKEN}` } }; const got = await fetch(`${API}/repos/${project}/releases/tags/desk-ready-list`, h); if (!got.ok) return plain(); first = await got.json();
  const a = first.assets.find((x) => x.name === `${u.searchParams.get('version')}-${u.searchParams.get('commit')}-reads.json.br` && (fault === 'any-uploader' || (x.uploader.login === 'github-actions[bot]' && x.uploader.type === 'Bot')) && (x.digest || fault === 'no-record') && x.state === 'uploaded');
  if (!a) { if (fault === 'no-fall') return new Response('', { status: 404 }); return theirs.ready(new Request(u), { fetch: once, signed }); }
  let f = await fetch(a.url, { cache: 'no-store', redirect: 'manual', headers: { ...h.headers, accept: 'application/octet-stream' } }); if (f.status === 302) f = await fetch(f.headers.get('location'), { cache: 'no-store' }); if (!f.ok) return new Response('', { status: 502 }); const [run, made] = a.label.split(' ');
  return new Response(f.body, { status: 200, headers: { ...(fault === 'stored' ? {} : { 'cache-control': 'no-store' }), ...(fault === 'encoded' ? { 'content-encoding': 'br' } : {}), ...(fault === 'unsaid' ? {} : { 'x-ready-packed': '1' }), 'content-type': 'application/octet-stream', 'x-ready-commit': u.searchParams.get('commit'), 'x-ready-run': run, 'x-ready-made': made, 'x-ready-size': String(a.size), 'x-ready-sha256': (a.digest || '').replace('sha256:', ''), 'x-ready-uploader': a.uploader.login } });
}
export const serve = (fault, u, fetch) => (u.pathname === '/api/ready' && u.searchParams.has('packed') ? ready(fault, new Request(u), (i, o) => fetch(i, o, 1)) : null);
