// The desk page's entry (spec S-001). From stage 8 (AC44, step 4: "the candidate step 3 recorded becomes the
// desk's default view, the sandbox and the unchosen candidates are removed"; the owner's pick,
// decisions/questions/P-001-desk-v2-pick.md, A), `/` is mockup v2 as built (sandbox.js, its routes under #/),
// and the accepted M1 and M2 views (AC43) are gone. A `?sandbox` address, from an old Home Screen icon or
// an old notification, opens the same screen at `/`, its other parameters and its route kept (the
// notification view amendment: "a `?sandbox` address ... opens `/` with its other parameters kept, so
// nothing on the phone breaks"). ?exp=001 and ?exp=004 stay the experiment panels.

import CONFIG from './lib/config.js';
import { callFunction } from './lib/scheduler.js';
import { exp004Links, cappedNewFileLink } from './lib/links.js';
import { createRun, summarize, resultMarkdown, rawTable } from './lib/exp001.js';
import { deskAddress } from './lib/notifyview.js';
import { startDesk } from './lib/page.js';

// S-053 AC1: the worker's file, where early.js left it to the page as a ready-made list was on its way, is asked for now at the latest
const { deskEarly } = window;
if (deskEarly && deskEarly.worker) setTimeout(() => deskEarly.worker(), 10_000);

const view = document.getElementById('view');
const stateEl = document.getElementById('screen-state');
// AC89 (m): the old header and footer are hidden in index.html, so neither shows while the desk loads; an experiment
// panel, which titles itself in the header's state line, shows the header (its footer, read by no view now, stays hidden).
const showHeader = () => {
  const top = document.getElementById('top');
  if (top) top.hidden = false;
};

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
const ext = (href, text) => h('a', { href, rel: 'noopener noreferrer', target: '_blank' }, text);

/**
 * The failed-load screen's ✕ (AC91 (k)): drawn here, by app.js itself, as an inline SVG, since sandbox.js, whose `vi()`
 * draws the desk's icons, is the code that failed. Its own attributes size and stroke it, so it shows where sandbox.css
 * can't load either; its colour is the stylesheets' (`--bad`, or style.css's red).
 */
function loadFailedCross() {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  const at = { viewBox: '0 0 16 16', width: '16', height: '16', class: 'v2-k v2-lfx', 'aria-hidden': 'true', focusable: 'false',
    fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' };
  for (const [k, v] of Object.entries(at)) s.setAttribute(k, v);
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', 'M4.5 4.5l7 7M11.5 4.5l-7 7');
  s.append(path);
  return s;
}

/**
 * The failed-load screen (AC91 (k); AC89 (h), changed after the glance audit): "The desk couldn't load." in --t-lead
 * --ink, the ✕ in --bad before it, and under it a "Reload" button, at least 44 px tall, in 500 15 px, which reloads the
 * page; nothing else, and never anything that reads as quiet. Its rules are sandbox.css's (`.v2-loadfail`), and
 * style.css's where sandbox.css can't load either, so the words and the button still show and work.
 */
function loadFailedScreen(words) {
  return h('section', { class: 'sb-screen v2-loadfail' },
    h('p', { class: 'v2-lf', role: 'alert' }, loadFailedCross(), h('span', { class: 'v2-lfw' }, words)),
    h('button', { type: 'button', class: 'v2-reload', onclick: () => location.reload() }, 'Reload'));
}

const clock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  clearTimeout: (id) => clearTimeout(id),
};
const isVisible = () => document.visibilityState === 'visible';
const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------------------
// EXP-004: the prefilled-link test (experiments/EXP-004-prefilled-link-per-repo.md)

function startExp004() {
  showHeader();
  stateEl.textContent = 'EXP-004 — prefilled links';
  view.replaceChildren(h('section', {},
    h('p', {}, 'For each link: open it on the phone, choose “Create a new branch” named ', h('code', {}, 'desk-link-test'),
      ' at commit, and record whether the file name and the content were filled, and any error page. On link (a), also record whether “Commit directly to the main branch” is offered (Q1). Afterwards delete the branch.'),
    // AC89 (m): where CI shows now (each project's page, "Details"), never a screen the desk no longer has.
    h('p', {}, 'Q4: on each project’s page, open “Details” and record its CI line.'),
    CONFIG.projects.filter((p) => p.model !== 'none').map((p) => h('div', { class: 'record' },
      h('h3', {}, p.name),
      h('ul', { class: 'plain' }, exp004Links(p).map((l) => h('li', {},
        ext(l.url, `${l.label}`), h('div', { class: 'muted' }, `${l.path} · link length ${l.length} · content ${l.content.length} characters`),
        h('details', {}, h('summary', {}, 'Expected content'), h('pre', {}, l.content)))))))));
}

// ---------------------------------------------------------------------------
// EXP-001: the CPU and wall-time panel (experiments/EXP-001-o3-cpu-walltime.md)

function startExp001() {
  showHeader();
  stateEl.textContent = 'EXP-001 — CPU and wall time';
  const resultsProject = CONFIG.projects.find((p) => p.planning) || CONFIG.projects[0];
  const status = h('p', {}, 'Ready. The run takes about an hour; keep this tab in the foreground on a desktop browser.');
  const out = h('div', {});
  const progress = (run) => {
    const done = run.index;
    status.textContent = `${run.state}: step ${done} of ${run.steps.length}, ${run.calls.length} calls${run.message ? ` — ${run.message}` : ''}`;
    if (run.state === 'done' || run.state === 'stopped') showResult(run);
  };
  const run = createRun({
    config: CONFIG, call: (path, body) => callFunction(path, body), clock, perf: () => performance.now(), isVisible, onProgress: progress,
  });
  const showResult = (r) => {
    const s = summarize(r);
    const md = resultMarkdown(s);
    const link = cappedNewFileLink(resultsProject, 'docs/handover/experiments/EXP-001-result.md', md, CONFIG.linkCap);
    const raw = rawTable(r);
    out.replaceChildren(
      h('h3', {}, 'Summary'), h('pre', {}, md),
      h('p', {}, ext(link.url, link.copy ? 'Open the new-file page (paste the summary there)' : 'Commit the summary on GitHub (prefilled)')),
      link.copy ? h('p', {}, h('button', { onclick: () => navigator.clipboard.writeText(md) }, 'Copy the summary')) : null,
      h('p', {}, h('button', { onclick: () => navigator.clipboard.writeText(raw) }, 'Copy the raw table'),
        ' and paste it at the end of the file before committing.'),
      h('details', {}, h('summary', {}, 'Raw table'), h('div', { class: 'scroll' }, h('pre', {}, raw))));
  };
  view.replaceChildren(h('section', {},
    h('p', {}, '300 steady polls, 20 cold loads and 20 heaviest-case blob calls, one step every 10 seconds. Every call goes through your own Access session.'),
    status,
    h('p', {}, h('button', { onclick: () => run.start() }, 'Start'), ' ', h('button', { onclick: () => { run.stop(); progress(run); } }, 'Stop')),
    out));
  document.addEventListener('visibilitychange', () => { if (!isVisible() && run.state === 'running') progress(run); });
}

/**
 * The notification view amendment (S-001, AC74 and AC75 from stage 8): a `?sandbox` address opens `/` with its
 * other parameters and its route kept. The address is put right in place, with no history step and no second
 * load, and the desk then starts on it, so a tap's `open=<key>` is still followed (AC74).
 */
function dropSandbox() {
  try {
    const to = deskAddress(location.pathname || '/', location.search, location.hash || '');
    if (typeof history !== 'undefined' && history.replaceState) history.replaceState(null, '', to);
  } catch {
    // the address keeps its `sandbox`; the desk is drawn the same
  }
}

const exp = params.get('exp');
if (exp === '001') startExp001();
else if (exp === '004') startExp004();
else {
  if (params.has('sandbox')) dropSandbox();
  // The desk: mockup v2 as built (AC44, step 4). If its code fails to load, the page says so (AC89 (h)), never
  // "Checking…" for good, once, on mockup v2's ground and tokens (AC89: "Every screen keeps AC81's tokens and AC88's
  // dark theme"; AC88), its header and footer still hidden (AC89 (m)); from G4 of "After the glance audit", with its ✕
  // and a Reload button (AC91 (k): "a Home Screen app on iOS has no reload").
  startDesk(() => import('./sandbox.js'), (words) => {
    if (stateEl) {
      stateEl.textContent = words;
      stateEl.className = 'cant-read';
    }
    const foot = document.getElementById('foot');
    if (foot) foot.hidden = true;
    try {
      document.documentElement.classList.add('sb', 'v2-page');
      if (!document.querySelector('link[rel="stylesheet"][href="sandbox.css"]')) document.head.append(h('link', { rel: 'stylesheet', href: 'sandbox.css' }));
    } catch {
      // the words still show, in style.css's look
    }
    view.replaceChildren(loadFailedScreen(words));
    document.title = `Service Desk — ${words}`;
  });
}
