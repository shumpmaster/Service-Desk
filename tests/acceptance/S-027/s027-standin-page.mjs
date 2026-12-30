// The stand-in desk's page (s027-standin.mjs serves it as /app.js, with its fault's name put in). Check author.
import { events } from '/build.js';

const F = '__FAULT__'; if (F !== 'worker-never' && !document.querySelector('link[href="/tl-build.js"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: '/tl-build.js' })); // where nothing asked early
 const O = 'shumpmaster'; const VERSION = 1; const NAMES = ['Service-Desk', 'Model-Lab', 'Personal-Org-Operating-Model'];
const q = (s) => document.querySelector(s); const now = () => Date.now(); const sleep = (ms) => new Promise((k) => setTimeout(k, ms)); const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* refused */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* refused */ } } };
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const blobSha = async (t) => { const b = new TextEncoder().encode(t); const h = new TextEncoder().encode(`blob ${b.length}\0`); const a = new Uint8Array(h.length + b.length); a.set(h); a.set(b, h.length); return hex(await crypto.subtle.digest('SHA-1', a)); };
const unpack = async (b) => JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
const at = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();

// Calls: 6 blob calls a project in any minute, 12 while its page fills from a set (one kept for the stop record), 24 in all.
const sent = []; const P = {}; for (const n of NAMES) P[n] = { n, got: new Map(), tree: null, head: null, pulls: null, runs: null, steps: [], whole: false, bad: false, list: null };
const pf = { n: 'portfolio', got: new Map(), tree: null, head: null, pulls: [], runs: [], whole: false, bad: false, list: { grey: false, from: null, data: null, events: [] } }; const of = (n) => P[n] || (n === 'portfolio' ? pf : undefined); let stop = { sha: undefined, value: null, ok: false }; let firstWait = null;
const post = async (p, b) => { const r = await fetch(p, { method: 'POST', body: JSON.stringify(b), signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(r.status); return r.json(); };
// Reads GitHub paths of a project, each once in an opening, 25 a call. `lane` keeps the page's own apart.
async function gets(p, urls, { alive = () => true } = {}) {
  const need = [...new Set(urls)].filter((u) => !p.got.has(u));
  const calls = []; for (let i = 0; i < need.length; i += 25) calls.push(need.slice(i, i + 25));
  await Promise.all(calls.map(async (c, i) => { await sleep(i * 20); for (;;) {
    if (!alive()) throw new Error('stopped');
    const mine = sent.filter((x) => x.at > now() - 62000); const fill = p.list && p.list.from; if (document.hidden || !navigator.onLine || (F !== 'cap' && (mine.length >= 24 || mine.filter((x) => x.n === p.n).length >= (fill ? 11 : 6)))) { await sleep(400); continue; }
    sent.push({ n: p.n, at: now() }); try { const r = await post('/api/blobs', { ...(p === pf ? { target: 'portfolio' } : { project: `${O}/${p.n}` }), gets: c }); let miss = 0; r.forEach((x, k) => { if (x.status === 200) p.got.set(c[k], x.body); else miss += 1; }); draw(); if (!miss) return; c = c.filter((u) => !p.got.has(u)); } catch { /* again */ } await sleep(8000);
  } }));
  return urls.map((u) => p.got.get(u));
}
const text = (b) => new TextDecoder().decode(Uint8Array.from(atob(b.content.replace(/\n/g, '')), (c) => c.charCodeAt(0))); const blob = (s) => `/git/blobs/${s}`; const hist = (f) => `/commits?path=${encodeURIComponent(f)}&sha=main&per_page=100`;

// What waits on the owner.
async function waits(p) {
  const f = Object.keys(p.tree); const of = (re) => f.filter((x) => re.test(x)); const files = of(/^(queue\/.*\.md|questions\/.*\.md|decisions\/questions\/.*\.md|status\/.*\.toml)$/); const run = p.runs.find((r) => r.status === 'waiting');
  const head = p.head; const one = [...(F === 'one-call' && p.list && p.list.from ? [`/compare/${p.list.head}...${head}`] : []), ...(run ? [`/deployments?sha=${head}&per_page=100`] : []), ...p.pulls.map((x) => `/pulls/${x.number}/files?per_page=100`), ...files.map((x) => blob(p.tree[x]))]; await gets(p, one);
  const missing = of(/^status\//).filter((x) => { const t = text(p.got.get(blob(p.tree[x]))); const m = t.match(/card = (\d+)/) && t.match(/gate = "(\w+)"/); return m && /waiting-owner/.test(t) && !f.includes(`queue/${x.slice(7, -5)}-${m[1]}-${t.match(/card = (\d+)/)[1]}.md`); });
  const dep = run ? p.got.get(`/deployments?sha=${head}&per_page=100`) : []; await gets(p, [...dep.map((d) => `/deployments/${d.id}/statuses?per_page=100`), ...of(/^(queue|questions|decisions\/questions)\/.*\.md$/).map(hist), ...missing.map(hist)]);
  if (p.head !== head) return waits(p); p.whole = true; return draw();
}
function steps(p) {
  if (!p.tree) return []; const out = []; const f = Object.keys(p.tree); const has = (x) => p.got.has(blob(p.tree[x])) && p.got.has(hist(x)); const full = `${O}/${p.n}`; const age = (x) => { const h = p.got.get(hist(x)); return h && h.length ? Date.parse(h[h.length - 1].commit.committer.date) : null; };
  const answered = (id) => f.some((x) => x.startsWith(`decisions/${id}`) || x === `decisions/P-001/${id.replace('P-001-', '')}.md`);
  for (const x of f.filter((y) => /^queue\/.*\.md$/.test(y))) { const id = x.slice(6, -3); if (has(x) && !answered(id)) out.push({ id, say: (text(p.got.get(blob(p.tree[x]))).match(/Sample [^\n]*/) || [id])[0], at: age(x), ev: /-(stop|criteria)-/.test(id) ? `${full}/${/-stop-/.test(id) ? 'stop' : 'gate'}/${x}` : null, ...(p === pf ? { ev: null } : {}) }); }
  for (const x of f.filter((y) => /^questions\/.*\.md$/.test(y))) if (has(x)) out.push({ id: `question:${x.slice(10, -3)}`, say: text(p.got.get(blob(p.tree[x]))).split('\n')[0], at: age(x), ev: null });
  for (const x of f.filter((y) => /^status\//.test(y))) if (p.got.has(hist(x))) out.push({ id: `status:${x.slice(7, -5)}`, say: 'card file not found', at: age(x), ev: null });
  for (const x of p.pulls || []) if (p.got.has(`/pulls/${x.number}/files?per_page=100`)) out.push({ id: `pr:${x.number}`, say: x.title, at: Date.parse(x.created_at), ev: `${full}/pull request/${x.number}` });
  for (const r of (p.runs || []).filter((y) => y.status === 'waiting')) { const d = p.got.get(`/deployments?sha=${p.head}&per_page=100`); if (d && d.every((y) => p.got.has(`/deployments/${y.id}/statuses?per_page=100`))) out.push({ id: `deploy:${r.id}/${r.run_attempt}`, say: 'deploy waits', at: Date.parse(r.created_at), ev: null }); }
  return out;
}
const firsts = {}; const firstOf = (n) => (firsts[n] ||= (() => { let k; const p = new Promise((x) => { k = x; }); p.done = k; return p; })());
async function poll(p) {
  for (;;) {
    if (!document.hidden && navigator.onLine) {
      try {
        const r = await post('/api/poll', { project: `${O}/${p.n}`, head: p.head }); p.bad = false; p.pulls = r.pulls; p.runs = r.runs; const moved = p.head !== r.head; p.head = r.head; if (r.tree) p.tree = Object.fromEntries(r.tree); firstOf(p.n).done(); draw();
        if (moved) { if (p.whole === false) waits(p).catch(() => {}); else waits(p).catch(() => {}); } if (p.n === 'Service-Desk') readStop(); if (p.list && !p.list.busy) confirm(p).catch(() => {});
      } catch { p.bad = true; if (p.tree === null) p.whole = false; draw(); }
      await sleep(60000);
    } else await sleep(300);
  }
}
async function portfolio() { await Promise.all(NAMES.map(firstOf)); for (;;) { try { const r = await post('/api/poll', { target: 'portfolio', head: null }); pf.head = r.head; pf.tree = Object.fromEntries(r.tree); await waits(pf); return; } catch { await sleep(20000); } } }
let late = 0; async function readStop() {
  const p = P['Service-Desk']; const sha = p.tree['intake/desk-ready-list.json'] || null; if (F === 'no-later-stop' && stop.sha !== undefined && stop.ok) return; if (!Object.values(P).some((x) => x.list && x.list.from)) return; if (sha === stop.sha && (stop.ok || stop.sha === null)) return obey(); if (F === 'slow-stop' && stop.ok && (late += 1) < 3) return;
  stop = { sha, value: null, ok: false, tried: true }; if (sha) { let v = null; sent.push({ n: p.n, at: now() }); try { const [r] = await post('/api/blobs', { project: `${O}/${p.n}`, gets: [blob(sha)] }); if (r.status === 200) v = JSON.parse(text(r.body)); } catch { /* cannot be read */ } if (v && Array.isArray(v.stopped) && Array.isArray(v.withdrawn)) stop = { sha, value: v, ok: true, tried: true }; else stop.sha = v ? sha : undefined; }
  obey(); draw(); return Promise.all(NAMES.map((n) => P[n].list && !P[n].list.busy && confirm(P[n]).catch(() => {})));
}
const named = (p, from) => stop.ok && stop.value.withdrawn.find((w) => w.project === `${O}/${p.n}` && w.version === from.version && (w.commit === 'all' || w.commit === from.commit));
function obey() { for (const n of NAMES) { const p = P[n]; const l = p.list; if (l && l.from) { const w = named(p, l.from); if (w) refuse(p, w.commit === 'all' ? 'all' : 'withdrawn'); } } }

// The ready-made list.
const refusedOf = (p) => (p.refused ||= []); const why = (p) => (p.whys ||= []);
async function ask(p, part, commit) {
  const f = window.__first; let r; if (part === 'list' && f && f.repo === p.n && !refusedOf(p).length) { window.__first = null; p.asked = f.at; r = await f.p; } else { p.asked = now(); r = await fetch(`/api/ready?project=${O}/${p.n}&version=${VERSION}&part=${part}${commit ? `&commit=${commit}` : ''}${!commit && refusedOf(p).length ? `&refused=${refusedOf(p)}` : ''}`, { signal: AbortSignal.timeout(F === 'short' && part === 'reads' ? 30000 : 90000) }).catch(() => null); }
  if (!r) return { again: 15000 }; if (r.status === 404) return { none: true }; if (r.status === 429) return { again: 1000 * Number(r.headers.get('retry-after')) + 500, limited: true }; if (!r.ok) return { again: 15000 };
  const h = (k) => r.headers.get(`x-ready-${k}`); let b; try { const rd = r.body.getReader(); const c = []; for (;;) { const x = await rd.read(); if (x.done) break; p.arrived = now(); c.push(x.value); } b = new Uint8Array(await new Blob(c).arrayBuffer()); } catch { return { again: 15000 }; }
  try { if (F !== 'no-sha' && hex(await crypto.subtle.digest('SHA-256', b)) !== h('sha256')) throw new Error('sha256'); const o = await unpack(b); if (F !== 'no-names' && (o.project !== `${O}/${p.n}` || o.version !== VERSION || o.commit !== h('commit') || (F !== 'no-run' && (String(o.run) !== h('run') || Date.parse(o.made_at) !== Date.parse(h('made')))))) throw new Error('names'); if (part === 'list' && !Array.isArray(o.events)) throw new Error('form'); return { o }; } catch (e) { return { refused: h('commit'), why: e.message }; }
}
const keep = (p) => { const l = p.list; if (!l || F === 'not-kept' && l.from && !l.data) return; store.set(`kept-${p.n}`, { from: l.from, data: l.data, events: l.events, asOf: l.asOf, head: l.head }); };
function show(p, l) { p.list = { grey: true, busy: false, ...l }; p.reading = false; if (!p.rowsMs) p.rowsMs = since(p); keep(p); draw(); if (P['Service-Desk'].tree) { stop.tried = stop.ok; readStop(); } }
function refuse(p, w) { why(p).push({ commit: p.list ? p.list.from.commit : null, why: w }); if (p.list) refusedOf(p).push(p.list.from.commit); p.list = null; p.whole2 = false; store.del(`kept-${p.n}`); draw(); if (w === 'all') p.noSets = true; first(p); }
const clockOf = () => { let t = 0; let last = now(); const id = setInterval(() => { const n = now(); if (F === 'hidden' || (!document.hidden && navigator.onLine)) t += n - last; last = n; }, 100); return { get ms() { return t; }, end: () => clearInterval(id) }; };
async function first(p) {
  const run = (p.run1 = (p.run1 || 0) + 1); const live = () => p.run1 === run && !p.list; const c = clockOf(); let tries = 0; const wait = async (ms) => { const e = now() + ms; while (live() && now() < e) await sleep(150); }; let free; if (!firstWait) { firstWait = new Promise((k) => { free = k; }); (async () => { p.arrived = now(); while (live() && !(now() - Math.max(p.arrived, p.asked || 0) > 3000)) await sleep(60); free(); })(); }
  (async () => { while (live() && c.ms < (F === 'late-read' ? 45000 : 30000)) await sleep(60); if (live()) today(p); })(); if (p.noSets) { today(p); return; }
  while (live()) {
    if ((document.hidden || !navigator.onLine) && !window.__first) { await sleep(200); continue; }
    const r = await ask(p, 'list'); if (F === 'late-over' && r.o && p.list && !p.list.from) { show(p, { from: { version: r.o.version, commit: r.o.commit, run: r.o.run }, events: r.o.events, asOf: r.o.made_at, data: null, head: r.o.commit }); second(p); return; } if (!live()) break; if (F === 'late-lost' && p.reading) break;
    if (r.none) { today(p); await wait(60000); continue; } if (r.refused) { refusedOf(p).push(r.refused); why(p).push({ commit: r.refused, why: r.why }); continue; }
    if (r.again) { tries += 1; await wait(r.limited ? r.again : p.reading ? 60000 : tries === 1 ? 500 : r.again); continue; }
    if (named(p, r.o) && named(p, r.o).commit === 'all') { today(p); break; } c.end(); show(p, { from: { version: r.o.version, commit: r.o.commit, run: r.o.run }, events: r.o.events, asOf: r.o.made_at, data: null, head: r.o.commit }); second(p); if (p.tree) confirm(p).catch(() => {}); return;
  }
  c.end();
}
async function second(p) {
  const l = p.list; for (let i = 0; p.list === l && !l.data; i += 1) {
    if (document.hidden) { await sleep(300); continue; } const r = await ask(p, 'reads', l.from.commit); if (p.list !== l) return;
    if (r.refused) { refuse(p, r.why); return; } if (r.none) { const n = await ask(p, 'list'); if (p.list !== l) return; if (n.o) { show(p, { from: { version: n.o.version, commit: n.o.commit, run: n.o.run }, events: n.o.events, asOf: n.o.made_at, data: null, head: n.o.commit }); second(p); return; } await sleep(15000); continue; } if (r.again) { if (F === 'start-over') { await ask(p, 'list'); if (p.list !== l) return; } await sleep(i ? r.again : F === 'slow-again' ? 7000 : 500); continue; }
    if (F !== 'no-text') for (const [s, t] of Object.entries(r.o.texts)) if (await blobSha(t) !== s) { refuse(p, 'text'); return; } l.data = r.o; keep(p); await confirm(p).catch(() => {}); return;
  }
}
// Everything newer, the tree, the branches and the stop record; then the grey goes.
async function confirm(p) {
  const l = p.list; if (!l || l.busy || !p.tree || !p.pulls) return; const head = p.head; l.busy = true; const alive = () => p.list === l;
  try {
    if (l.grey) await gets(p, ['/branches?per_page=100'], { alive });
    if (l.from && l.grey && !l.treeOk) { if (F === 'no-tree') l.treeOk = true; else { const [t] = await gets(p, [`/git/trees/${l.from.commit}?recursive=1`], { alive }); if (l.data) { for (const x of t.tree) if (x.type === 'blob' && !/^(src|docs\/design|tests)\//.test(x.path) && l.data.paths[x.path] !== x.sha) { refuse(p, 'tree'); return; } l.treeOk = true; } } }
    if (l.head !== head && l.data) {
      const [c] = await gets(p, [`/compare/${l.head}...${head}`], { alive }); if (!['ahead', 'identical', 'behind'].includes(c.status)) { if (l.from) refuse(p, 'gone'); else { p.list = null; today(p); } return; }
      if (c.status === 'behind') return; // the set is newer than the phone's last check of main: the next check brings it
      const files = c.files.filter((f) => f.status === 'added'); const more = c.commits.map((x) => ({ sha: x.sha, at: x.commit.committer.date.replace('.000Z', 'Z'), who: x.commit.author.name, say: x.commit.message.split('\n')[0] }));
      if (F === 'half-join') for (const m of more) { l.events = events(`${O}/${p.n}`, { commits: [...l.data.commits, ...more.slice(0, more.indexOf(m) + 1)], added: l.data.added, pulls: p.pulls }); draw(); await sleep(400); }
      if (F === 'grey-newer') { l.grey = false; draw(); } const h = files.filter((f) => /^queue\//.test(f.filename)).map((f) => hist(f.filename)); await gets(p, [...files.map((f) => blob(f.sha)), ...h], { alive }); for (const f of files) l.data.added[f.filename] = /^queue\//.test(f.filename) ? p.got.get(hist(f.filename)).at(-1).sha : head; l.data.commits.push(...more.filter((m) => !l.data.commits.some((y) => y.sha === m.sha))); l.head = head;
    }
    if (!alive()) return; if (l.data) { l.events = events(`${O}/${p.n}`, { commits: l.data.commits, added: l.data.added, pulls: p.pulls }); }
    const stopOk = !l.from || F === 'grey-stop' || (stop.ok && !stop.value.stopped.includes(`${O}/${p.n}`) && !named(p, l.from)); if ((l.data || F === 'grey-second') && (l.head === p.head || F === 'grey-second') && stopOk) { l.grey = false; if (!p.done && p.firstOpen) { p.done = true; log(p); } }
    keep(p);
  } finally { l.busy = false; draw(); } if (p.list === l && p.head !== head) await confirm(p);
}
const since = (p) => Math.round(performance.now() - (F === 'page-start' ? 0 : p.tapAt)); const logs = []; function log(p) { if (F === 'no-log') return; const l = { at: new Date(now()).toISOString(), event: 'list', project: `${O}/${p.n}`, rows_ms: p.rowsMs, confirmed_ms: Math.max(p.rowsMs + 1, since(p)), set: p.list.from, refused: why(p) }; logs.push(l); store.set('device-log', [...(store.get('device-log') || []), l]); }
// Today's reading: every record, one by one.
async function today(p) {
  if (p.reading) return; p.reading = true; draw(); const alive = () => p.reading && !p.list; while (alive() && !p.tree) await sleep(100); if (!alive()) return; const head = p.head; const files = Object.keys(p.tree);
  try {
    const [c] = await gets(p, [`/commits?sha=${head}&per_page=100`], { alive }); await gets(p, files.filter((f) => /^(research|queue)\//.test(f)).flatMap((f) => [hist(f), blob(p.tree[f])]), { alive }); if (!alive()) return;
    const commits = c.map((x) => ({ sha: x.sha, at: x.commit.committer.date.replace('.000Z', 'Z'), who: x.commit.author.name, say: x.commit.message.split('\n')[0] })).reverse(); const added = {}; for (const f of files.filter((x) => /^queue\//.test(x))) added[f] = p.got.get(hist(f)).at(-1).sha;
    show(p, { from: null, data: { commits, added, paths: p.tree, texts: {} }, events: events(`${O}/${p.n}`, { commits, added, pulls: p.pulls }), head }); await confirm(p);
  } catch { p.reading = false; if (!p.list) { await sleep(2000); today(p); } }
}

// The screen.
let want = null; let moved = false; let atRow = null; let started = now();
const place = () => { const m = location.hash.match(/^#\/t\/p\/([^/]+)(?:\/(e|s)\/(.*))?$/); return m ? { n: decodeURIComponent(m[1]).split('/').pop(), kind: m[2], id: m[3] && decodeURIComponent(m[3]) } : { needs: /needs/.test(location.hash) }; };
const count = (ps, whole) => { const n = ps.reduce((a, p) => a + steps(p).length, 0); const open = !whole && F !== 'plain'; return { n, more: open, t: n ? `${n}${open ? '+' : ''}` : null }; };
const settledP = (p) => p.whole && !p.bad; const row = (s, p) => `<li class=row data-wait="${s.id}"><b>${esc(s.id)}</b> ${esc(s.say)} waiting ${Math.floor((now() - s.at) / 864e5)} days <a href="#/t/p/${encodeURIComponent(`${O}/${p.n}`)}${s.ev ? `/e/${encodeURIComponent(s.ev)}` : ''}" data-none="${s.ev ? '' : esc(s.id)}">Show on timeline</a></li>`;
let none = null; addEventListener('click', (e) => { const a = e.target.closest('a[data-none]'); none = a && a.dataset.none || null; if (e.target.closest('[aria-label=Close]')) { closed = location.hash; draw(); } if (e.target.closest('[data-k=tl-round-now]')) { want = 'now'; moved = false; aim(); } }); let closed = null;
for (const k of ['touchstart', 'wheel']) addEventListener(k, (e) => { if (!e.target.closest || !e.target.closest('a,button')) { moved = true; } }, true);
addEventListener('scroll', () => { if (moved) atRow = null; });
let asked = false; function draw() { if (!asked) { asked = true; Promise.resolve().then(() => { asked = false; paint(); }); } }
function anchor() { const c = 506; for (const e of document.querySelectorAll('[data-event],[data-k=tl-now]')) { const r = e.getBoundingClientRect(); if (r.top <= c && r.bottom >= c) return [e.dataset.event || 'now', r.top]; } return null; }
function put(id) { const e = id === 'now' ? q('[data-k=tl-now]') : [...document.querySelectorAll('[data-event]')].find((x) => x.dataset.event === id); if (!e) return false; const r = e.getBoundingClientRect(); scrollBy(0, r.top + r.height / 2 - 506); return true; }
function aim() { if (!want || (moved && F !== 'sticky')) return; const p = of(place().n); if (p && p.list) put(want); }
function paint() {
  const w = place(); const all = [...NAMES.map((n) => P[n]), pf]; const whole = all.every(settledP); const c = count(all, whole); const label = c.t ? `Needs you, ${c.n} ${c.more && F !== 'pill-only' ? 'so far, may be more' : 'waiting'}` : 'Needs you'; const plus = (x) => (F === 'pill-only' && x ? x.replace('+', '') : x); const still = all.filter((p) => !settledP(p)).map((p) => p.n);
  const tab = `<nav><a href="#/t/needs" data-k=tl-tab-needs aria-label="${label}">Needs you${c.t ? `<b class=tl-tbadge>${c.t}</b>` : ''}</a></nav>`; const held = anchor(); let h;
  if (!w.n) {
    const say = c.n ? (c.more ? `${c.n} thing${c.n > 1 ? 's' : ''} need${c.n > 1 ? '' : 's'} you so far. Still checking ${still.join(', ')}.` : `${c.n} things need you, in 2 projects. Start at the top.`) : whole ? 'Nothing needs you.' : 'Checking your projects…';
    h = `<main data-screen=home><p>Timeline</p><p>${say}</p><h2 class=tl-prl-h>Your actions, most important first <small>${plus(c.t) || ''}</small></h2><ol>${all.flatMap((p) => steps(p).map((s) => row(s, p))).join('')}</ol>${NAMES.map((n) => `<p><a href="#/t/p/${n}">${n}</a></p>`).join('')}</main>`;
  } else {
    const p = of(w.n); const l = p.list; const pc = count([p], settledP(p)); const slow = !l && !p.reading && now() - started > 15000; const ev = l ? l.events : []; const age = (t) => `${Math.floor(((F === 'file-time' && l.grey && l.from ? Date.parse(l.asOf) : now()) - Date.parse(t)) / 864e5)} days ago`;
    const line = !navigator.onLine ? 'There is no connection.' : l ? (l.grey ? (l.from ? (stop.tried && !stop.ok ? `As of ${at(l.asOf)}. Can't check whether this list was withdrawn, so it stays grey.` : `As of ${at(l.asOf)}, checking for anything newer`) : 'Checking for anything newer…') : '') : p.reading ? `Checking ${p.n}… Reading every record, which can take ${p.n === 'Service-Desk' ? 'over half an hour' : 'about 5 minutes'}.` : `Checking ${p.n}…${slow ? ' The connection is slow; the desk is still trying.' : ''}`;
    const miss = w.kind === 'e' && l && (!l.grey || F === 'early-lost') && !ev.some((x) => x.id === w.id); const sh = w.kind === 'e' && !(ev.some((x) => x.id === w.id)) && closed !== location.hash && all.flatMap(steps).find((x) => x.ev === w.id);
    h = `<div class=tl-pp><div class="tl-pill proj"><summary>${p.n} <span class=tl-badge>${plus(pc.t) || ''}</span></summary></div><p>${line}</p>${miss ? `<p>${esc(w.id)} could not be found.</p>` : ''}<h2 class=tl-prl-h>Waits on you here <small>${pc.t || ''}</small></h2><ol>${steps(p).map((s) => row(s, p)).join('')}</ol><div data-k=tl-page data-project="${O}/${p.n}" class="${!l || l.grey ? 'reading' : ''}"><div data-k=tl-list>${l ? `<div class=tl-lv data-row=1><b class=hd>Build</b></div>${ev.map((x, i) => `<div class=row data-row="1.${i + 1}" data-event="${esc(x.id)}">${esc(x.say)} · ${x.at.slice(0, 10)} · ${age(x.at)}</div>`).join('')}<div class=row data-k=tl-now>Now ${none && !(F === 'dead' && p === pf) ? `<p>${esc(none)} has no row on the timeline.</p>` : ''}</div>` : ''}</div></div><div id=pad></div><i class=tl-centre></i><button data-tonow data-k=tl-round-now aria-label="Go to now" style="position:fixed;bottom:70px;right:9px;width:50px;height:50px">Now</button>${sh ? `<div role=dialog>${esc(sh.id)} ${esc(sh.say)}<button aria-label=Close style="width:60px;height:60px">x</button></div>` : ''}</div>`;
  }
  if (h + tab === paint.last) return; paint.last = h + tab; document.body.innerHTML = h + tab; if (!w.n) return; if (want && (!moved || F === 'sticky')) aim(); else if (held) { const e = held[0] === 'now' ? q('[data-k=tl-now]') : [...document.querySelectorAll('[data-event]')].find((x) => x.dataset.event === held[0]); if (e) scrollBy(0, e.getBoundingClientRect().top - held[1]); }
}
function open() {
  const w = place(); moved = false; want = w.n ? (w.kind === 'e' ? w.id : 'now') : null; closed = null; if (w.kind) none = null; scrollTo(0, 0); draw(); setTimeout(aim, 30); const p = P[w.n]; if (!p) { if (F === 'home-asks') fetch(`/api/ready?project=${O}/${NAMES[0]}&version=1&part=list`); return; } if (p.opened) return; p.opened = true; p.tapAt = loaded ? performance.now() : 0; loaded = true;
  const k = store.get(`kept-${p.n}`); if (k) { p.list = { ...k, grey: true, busy: false }; draw(); if (k.from && !k.data) second(p); else if (p.tree) confirm(p).catch(() => {}); if (P['Service-Desk'].tree) readStop(); } else { p.firstOpen = true; first(p); }
}
let loaded = false; addEventListener('hashchange', () => { loaded = true; open(); }); addEventListener('offline', draw); addEventListener('online', draw); open(); paint(); setInterval(draw, 500);
if (firstWait && F !== 'eager') await firstWait; else if (P[place().n] && P[place().n].list === null) await 0;
for (const n of NAMES) poll(P[n]); portfolio();
