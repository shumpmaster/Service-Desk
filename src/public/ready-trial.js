// The trial page (spec S-027, "The Builder's first step"): /ready-trial on the preview, linked from nowhere, opened by the
// owner on a phone while signed in. First, today's way: how long the count of what waits on the owner takes on a device
// with nothing kept, by the desk's own code and reads. Then, for each project, whether each part of its ready-made list
// comes through the desk's server, how long it takes, its size, whether GitHub's redirect worked, and whether it matches.
// It shows times and sizes only, nothing from the records, keeps nothing on the device, and goes when the trial is done.

import CONFIG from './lib/config.js';
import { READY_HEADERS, READY_VERSION, checkReady } from './lib/ready.js';

const PREVIEW = 'service-desk-preview.pages.dev';
const COUNT_LIMIT_MS = 180_000;
const PART_LIMIT_MS = 90_000; // J2: a part may take 90 seconds
const PART_WORDS = { list: 'First part', reads: 'Second part' };
const REFUSED = { none: 'None made yet', gone: 'No longer kept', 'not-the-job': 'Not the job’s file', 'no-fingerprint': 'No SHA-256', 'rate-limit': 'GitHub’s limit', token: 'Key refused', github: 'GitHub failed', store: 'File store failed' };

const now = () => performance.now(); // from the moment this page was opened
const secs = (ms) => `${(ms / 1000).toFixed(1)} s`;
const size = (n) => (n < 1e6 ? `${Math.round(n / 1000)} KB` : `${(n / 1e6).toFixed(1)} MB`);
const short = (repo) => repo.split('/').pop().replace('Personal-Org-Operating-Model', 'Personal-Org');

const run = { state: 'Running. Keep this page open.', count: { words: 'Counting…' }, rows: [], left: document.visibilityState !== 'visible', from: new Date(), code: null, to: null };
document.addEventListener('visibilitychange', () => { if (!run.to && document.visibilityState !== 'visible') { run.left = true; draw(); } });

function el(tag, attrs, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
  e.append(...children);
  return e;
}
const time = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });

function draw() {
  const body = [];
  for (const p of CONFIG.projects) {
    body.push(el('tr', {}, el('th', { colspan: '5', scope: 'rowgroup' }, short(p.repo))));
    for (const part of ['list', 'reads']) {
      const r = run.rows.find((x) => x.project === p.name && x.part === part) || {};
      const mark = (v) => (v === undefined ? '' : el('span', { class: v.ok ? 'good' : 'bad' }, v.words));
      body.push(el('tr', {}, el('td', {}, PART_WORDS[part]), el('td', {}, mark(r.came) || (r.asked ? 'Asking…' : '')), el('td', {}, r.size ? size(r.size) : ''), el('td', {}, mark(r.redirect)), el('td', {}, mark(r.match))));
    }
  }
  const c = run.count;
  document.getElementById('trial').replaceChildren(el('h1', {}, 'Desk trial'),
    el('p', { class: 'state', role: 'status' }, run.state),
    ...(run.left ? [el('p', { class: 'bad' }, 'The page was left or the phone locked while it ran. Please run it again.')] : []),
    el('h2', {}, 'What waits on you, today’s way'), el('p', { class: c.bad ? 'bad' : '' }, c.words), ...(c.each ? [el('p', { class: 'soft' }, c.each)] : []),
    el('h2', {}, 'The ready-made lists'),
    el('table', {}, el('thead', {}, el('tr', {}, ...['Part', 'Came in', 'Size', 'Redirect', 'Matched'].map((h) => el('th', { scope: 'col' }, h)))), el('tbody', {}, ...body)),
    el('p', { class: 'soft' }, `Ran ${time(run.from)}${run.to ? ` to ${time(run.to)}` : ''}. List version ${READY_VERSION}. ${run.code || ''}`),
    el('p', { class: 'soft' }, 'The server’s processor time can’t be seen here. It is on Cloudflare’s page for the preview, under Metrics.'));
}

/** Whether the desk's code came over the network or was on this phone already (then it was not "nothing kept"). */
function codeWords() {
  const js = performance.getEntriesByType('resource').filter((r) => /\.js$/.test(new URL(r.name).pathname));
  if (!js.length || js.every((r) => !(r.encodedBodySize > 0))) return 'Whether the desk’s code was kept: not known.';
  // a file only checked again with the server brings its headers, never its body
  const kept = js.filter((r) => r.transferSize < r.encodedBodySize).length;
  return kept ? `${kept} of ${js.length} code files were already on this phone.` : `None of the ${js.length} code files was on this phone.`;
}

/** Today's way: the desk's own code and reads over a device that holds nothing, until every project is counted. */
async function countToday() {
  // app.js loads the whole desk before its first read: so does this, though it draws none of it
  const [{ createDesk, callFunction }, { createStore, memoryPageStore }, { deskWorld }, { homeModel }] = await Promise.all([import('./lib/scheduler.js'), import('./lib/store.js'), import('./timeline.js'), import('./lib/tl-home.js'), import('./sandbox.js')]);
  const loaded = now();
  const none = () => createStore(null); // in memory: nothing read from the device, nothing kept on it
  const seen = new Map();
  let first = null;
  let desk = null;
  const end = await new Promise((done) => {
    const limit = setTimeout(() => done(null), COUNT_LIMIT_MS);
    const look = () => {
      if (!desk) return;
      const built = CONFIG.projects.map((project) => {
        try { return { project, model: desk.model(project.name), snap: desk.snapshot(project.name) }; } catch (error) { return { project, error }; }
      });
      const m = homeModel(deskWorld(built, desk, Date.now()).home);
      for (const p of m.projects) if (p.state !== 'checking' && !seen.has(p.project)) seen.set(p.project, { at: now(), ok: p.state === 'ok' });
      if (m.count && first == null) first = now();
      if (m.checking.length === 0) { clearTimeout(limit); done(now()); }
    };
    desk = createDesk({ config: CONFIG, call: (path, body) => callFunction(path, body), clock: { now: () => Date.now(), setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (id) => clearTimeout(id) },
      store: none(), pullsStore: none(), waitsStore: none(), pageStore: memoryPageStore(), isVisible: () => document.visibilityState === 'visible', onChange: look, j11: true, lastLooked: () => null });
    desk.start();
  });
  desk.stop();
  const each = `Code loaded ${secs(loaded)}. ${[...seen].map(([repo, x]) => `${short(repo)} ${x.ok ? secs(x.at) : 'not read'}`).join(', ')}.`;
  const bad = end == null || [...seen.values()].some((x) => !x.ok);
  run.count = { bad, each, words: end == null ? 'Not finished in 3 minutes.' : `${bad ? 'Ended, with a project not read, after' : 'The count was whole after'} ${secs(end)}${first != null && first < end ? `; a first number after ${secs(first)}` : ''}.` };
}

/** One part, asked for through the desk's server; true where it came and matched. */
async function part(project, which, set) {
  const r = { project: project.name, part: which, asked: true };
  run.rows.push(r);
  draw();
  const ctl = new AbortController();
  const limit = setTimeout(() => ctl.abort(), PART_LIMIT_MS);
  const no = (words) => { r.came = { ok: false, words }; return null; };
  try {
    const from = now();
    const q = new URLSearchParams({ project: project.repo, version: String(READY_VERSION), part: which, ...(set ? { commit: set.commit } : {}) });
    const res = await fetch(`/api/ready?${q}`, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal: ctl.signal });
    if (res.type === 'opaqueredirect' || (res.status === 403 && !res.headers.get(READY_HEADERS.refused))) return no('Signed out');
    if (!res.ok) return no(REFUSED[res.headers.get(READY_HEADERS.refused)] || `Failed (${res.status})`);
    const h = (k) => res.headers.get(READY_HEADERS[k]);
    const bytes = new Uint8Array(await res.arrayBuffer());
    r.came = { ok: true, words: secs(now() - from) };
    r.size = bytes.length;
    r.redirect = h('via') === 'GitHub itself' ? { ok: true, words: 'None needed' } : h('via') ? { ok: true, words: 'Yes' } : { ok: false, words: 'Not told' };
    draw();
    const t = now();
    const c = await checkReady(bytes, { project: project.repo, version: READY_VERSION, part: which, commit: set ? set.commit : h('commit'), run: h('run'), made_at: h('at'), sha256: h('sha256') });
    r.match = c.ok ? { ok: true, words: `Yes, ${secs(now() - t)}` } : { ok: false, words: `No: ${c.why}` };
    return { commit: h('commit') };
  } catch {
    return r.came ? null : no(ctl.signal.aborted ? 'Over 90 s' : 'Connection lost');
  } finally {
    clearTimeout(limit);
    draw();
  }
}

async function start() {
  const host = location.hostname;
  if (host !== PREVIEW && !host.endsWith(`.${PREVIEW}`) && host !== 'localhost' && host !== '127.0.0.1') {
    document.getElementById('trial').replaceChildren(el('h1', {}, 'Desk trial'), el('p', {}, 'This page works on the preview only.'));
    return;
  }
  draw();
  try {
    await countToday();
  } catch {
    run.count = { bad: true, words: 'The desk’s code did not load, so nothing was counted.' };
  }
  run.code = codeWords();
  draw();
  for (const project of CONFIG.projects) {
    const set = await part(project, 'list', null);
    if (set) await part(project, 'reads', set);
    else run.rows.push({ project: project.name, part: 'reads', came: { ok: false, words: 'Not asked' } });
  }
  run.to = new Date();
  run.state = 'Done. Please take a screenshot of this page.';
  draw();
}
start();
