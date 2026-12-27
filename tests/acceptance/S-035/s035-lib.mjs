// S-035's checks' one way in. Records are handed to the desk's own screens (S-018's `view` case) and what those draw is put
// in the real page, under the desk's own styles, by this tree's code and by the code before the build (PIN) side by side.
// Rows are found by `data-event` alone, a card by its number and its heading's name, a colour by the picture: never by a
// name of the Builder's. Check author, from specs/S-035.md (frozen 2026-12-26, L-0230). Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { world, phone, SD, ML, PO, P, OWNER, ROOT, token, over, far, contrast, rgb, png } from '../S-028/s028-lib.mjs';
import { scratch } from '../S-027/s027-projects.mjs';
import { makeSet, read } from '../S-027/s027-set.mjs';
import { frozen, ofMain, put, paged, forMaker } from '../S-027/s027-pulls.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { filed, titleOf } from './s035-names.mjs';
export { world, phone, SD, ML, PO, P, OWNER, ROOT, token, over, far, contrast, rgb, png, titleOf };

export const PIN = '9b5bab13160383ec553f5acb4f4d35ade1e9680b'; // the last commit before the build: "today" in the plan's comparisons
export const REPO = `${OWNER}/${SD}`; const NR = 'not recorded'; const said = (x) => typeof x === 'string' && x !== '' && x !== NR;
const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// ---------- the rule ("What makes a card"), from the plan's words ----------
const pullOf = (u) => Number((String(u).match(/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/(\d+)$/) || [])[1]) || null;
const commitOf = (u) => (String(u).match(/\/commit\/([0-9a-f]{40})$/) || [])[1] || null;
const one = (l) => { const s = [...new Set(l.filter(Boolean))]; return s.length === 1 ? s[0] : null; };
export function belongs(events) { // -> (event) => its pull request's number, or null
  const merge = new Map(); for (const e of events) if (e.kind === 'merge') { const n = one(e.links.map(pullOf)); const c = commitOf(e.source); if (n && c) merge.set(c, n); }
  return (e) => {
    if (e.kind === 'session start' || e.kind === 'handover') return null; if (e.kind === 'pull request') return pullOf(e.source);
    if (e.kind === 'review') { const f = filed(e); if (f && /^\d+$/.test(f[1])) return Number(f[1]); }
    if (e.links.some(pullOf)) return one(e.links.map(pullOf)); return one(e.links.map((u) => merge.get(commitOf(u))));
  };
}
export const headingOf = (events, n) => { const e = events.find((x) => x.kind === 'pull request' && pullOf(x.source) === n); const t = e && titleOf(e); return said(t) ? bare(t) : null; };
// `**` round words is taken off; one inside a path stays (AC6).
export const bare = (t) => t.replace(/(^|[\s(“"'‘—–-])\*\*(?=\S)([^*]*[^*\s])\*\*(?=$|[\s.,;:!?)”"'’—–-])/g, '$1$2');

// ---------- drawing ----------
let pinned = null; // the code before the build, out of git, kept for one run
export function before() { if (!pinned) { pinned = fs.mkdtempSync(path.join(scratch(), 's035-pin-')); const f = path.join(pinned, 'x.tar'); execFileSync('git', ['-C', ROOT, 'archive', '-o', f, PIN, 'src', 'tests/desk', 'docs/design/library/tokens.json']); execFileSync('tar', ['-xf', f, '-C', pinned]); fs.rmSync(f); } return pinned; }
export function drawn(events, { repo = REPO, root = ROOT, loads = 8, now = '2026-12-23T12:00:00Z', address = null, acts = [], levels = [], sessions = [], offMain = [], plans = null } = {}) {
  const dir = fs.mkdtempSync(path.join(scratch(), 's035-')); const f = path.join(dir, 'case.json'); const out = path.join(dir, 'out.json');
  try {
    fs.writeFileSync(f, JSON.stringify({ case: 'S035', kind: 'view', now, projects: plans ? [{ project: repo, files: plans }] : [], events, levels, sessions, offMain, address: address || `#/t/p/${encodeURIComponent(repo)}`, do: ['open folds', ...Array(loads).fill('load earlier'), ...acts], device: { last_look: null } }));
    const p = spawnSync(process.execPath, ['--import', new URL('./s035-levels.mjs', import.meta.url).href, path.join(root, 'tests/desk/S-018/adapter.mjs'), f, out], { encoding: 'utf8', cwd: root }); if (!fs.existsSync(out)) throw new Error(`the adapter wrote nothing: ${p.stderr.slice(-400)}`);
    const o = JSON.parse(fs.readFileSync(out, 'utf8')); if (!(o.result && o.result.html)) throw new Error(`the adapter drew nothing: ${o.error}`); return o.result;
  } finally { fs.rmSync(dir, { recursive: true }); }
}
// A phone with the desk's page as it stands, its styles kept and its scripts taken out: `show(result, {size, dark, media,
// old, css})` puts what was drawn in it; `old` with the styles of the code before the build.
// The browser now and then opens a page zoomed in 1.71 times, as after a pinch, when its screen is made tall: once in about a
// hundred openings, on the code before the build as on the build. The page's own measures don't show it, but a picture then
// matches none of them. So `show` opens such a page again, before anything is judged, five times at most, and a picture is
// taken only of a page that isn't zoomed and has settled: two in a row alike. Past the limit it is red, as "the setting". A
// judgement is never made twice; and a page zoomed out, which one too wide for the screen would be, is a fault at once.
const zoomOf = (s) => s.x(() => window.visualViewport.scale);
const settled = (s, take, size) => async () => {
  let was = null; for (let k = 0; k < 10; k += 1) {
    const img = await take(); const zoom = await zoomOf(s); if (Math.abs(zoom - 1) > 0.001 || img.w !== size.width * 2 || img.h !== size.height * 2) throw new Error(`the setting: a picture of ${img.w} by ${img.h}, zoomed ${zoom.toFixed(2)} times, not of the ${size.width} by ${size.height} px asked for`);
    if (was && Buffer.compare(was.px, img.px) === 0) return img; was = img; await s.page.waitForTimeout(100);
  } throw new Error('the setting: the page never came to rest: no two of ten pictures in a row were alike');
};
export async function studio(t) {
  const w = await world(t); const ph = await phone(w); const d = await ph.open(P(ML)); const bodies = new Map(); let at = 0;
  const shell = await d.x(() => { const a = (e) => [...e.attributes].map((x) => `${x.name}="${x.value.replace(/"/g, '&quot;')}"`).join(' '); const m = document.querySelector('main'); return { html: a(document.documentElement), body: a(document.body), main: a(m), links: [...document.querySelectorAll('link[rel="stylesheet"],meta[name]')].map((l) => l.outerHTML).join(''), more: [...document.querySelectorAll('style')].map((e) => e.textContent).join('\n') }; }); await d.page.close();
  await ph.context.route('**/s035-shown-*', (r) => r.fulfill({ contentType: 'text/html', body: bodies.get(new URL(r.request().url()).pathname.slice(1)) }));
  await ph.context.route('**/s035-old/**', (r) => { const f = path.join(before(), 'src/public', decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/s035-old\//, ''))); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort(); });
  await ph.context.addInitScript(reader);
  const show = async (result, { size = { width: 390, height: 844 }, dark = false, media = {}, old = false, css = '' } = {}) => {
    const links = old ? shell.links.replace(/href="\/?(?!\/|https?:)([^"]*)"/g, 'href="/s035-old/$1"') : shell.links; at += 1; const name = `s035-shown-${at}`;
    bodies.set(name, `<!doctype html><html ${shell.html}><head><meta charset="utf-8">${links}<style>${shell.more}</style><style>${css}</style></head><body ${shell.body}><main ${shell.main}>${result.html}</main></body></html>`);
    for (let k = 1; ; k += 1) {
      const s = await ph.open(name, { dark, media, wait: false, speed: 1 }); await s.page.setViewportSize(size); await s.page.waitForLoadState('load'); await s.x(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))))); await s.page.waitForTimeout(250);
      await s.page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } }); /* makes the browser draw: until it has, it may not say it is zoomed */ const zoom = await zoomOf(s); if (Math.abs(zoom - 1) < 0.001) { bodies.delete(name); s.pixels = settled(s, s.pixels, size); return s; }
      await s.page.close(); if (zoom < 1 || k === 5) throw new Error(zoom < 1 ? `the browser zoomed out to ${zoom.toFixed(2)} to fit the page in` : `the setting: five openings in a row came up zoomed in, ${zoom.toFixed(2)} times`);
    }
  };
  return { w, ph, show };
}

// ---------- what is read off a page ----------
export const reader = () => {
  const box = (r) => ({ x: r.x, y: r.y + scrollY, w: r.width, h: r.height, r: r.right, b: r.bottom + scrollY }); const flat = (t) => t.replace(/[’]/g, '\'').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  const list = () => document.querySelector('main [data-k="tl-list"]'); const X = () => window.__x;
  const isHead = (e) => /^H[1-6]$/.test(e.tagName) || e.getAttribute('role') === 'heading'; const cardHead = (e) => isHead(e) && !e.closest('[data-event]') && /^Pull request\b/.test(X().name(e));
  // Each piece of text an element shows, with its box, size, weight and colour; a line's pieces apart where they are drawn apart.
  // What is seen of a text: a part hidden by a box that cuts what runs over it (a heading's "…", details of three lines) is no part of it. `cut`: how much of it is cut away at its right; `under`: above or below.
  const meet = (r, c) => { const x = Math.max(r.left, c.x); const y = Math.max(r.top, c.y); const w = Math.max(0, Math.min(r.right, c.r) - x); const h = Math.max(0, Math.min(r.bottom, c.b) - y); return new DOMRect(x, y, w, h); };
  const clip = (p, e) => { const c = { x: -1e6, y: -1e6, r: 1e6, b: 1e6 }; for (let q = p; q; q = q.parentElement) { const o = getComputedStyle(q); if (o.display !== 'inline') { const r = q.getBoundingClientRect(); if (o.overflowX !== 'visible') { c.x = Math.max(c.x, r.left); c.r = Math.min(c.r, r.right); } if (o.overflowY !== 'visible') { c.y = Math.max(c.y, r.top); c.b = Math.min(c.b, r.bottom); } } if (q === e) break; } return c; };
  const runs = (e) => { const out = []; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const p = n.parentElement; if (!n.textContent.trim() || p.closest('svg') || !X().shown(p)) continue; if (p.closest('[data-event]') !== e.closest('[data-event]')) continue; const g = document.createRange(); g.selectNodeContents(n); const c = clip(p, e); const all = [...g.getClientRects()].filter((r) => r.width > 1.5 && r.height > 1.5); const l = all.map((r) => meet(r, c)).filter((r) => r.width > 1.5 && r.height > 1.5); if (!l.length) continue; const whole = meet(g.getBoundingClientRect(), c); const s = getComputedStyle(p); out.push({ t: flat(n.textContent), box: box(whole), cut: Math.max(0, Math.max(...all.map((r) => r.right)) - whole.right), under: Math.max(0, Math.max(...all.map((r) => r.bottom)) - whole.bottom, whole.top - Math.min(...all.map((r) => r.top))), first: box(l[0]), lines: new Set(l.map((r) => Math.round(r.y))).size, size: parseFloat(s.fontSize), weight: Number(s.fontWeight), color: s.color }); } return out; };
  const LINE = 'What it changed:';
  window.__c = {
    list, runs, cardHead, box, flat,
    // The list from its top: sections' names, cards' headings, rows, and lines that say something is still loading.
    items() {
      const root = list(); const out = []; if (!root) return out; const level = (e) => { const p = e.parentElement.closest('.tl-lv'); return p ? p.dataset.row || p.className : ''; };
      for (const e of root.querySelectorAll('*')) {
        if (e.matches('.tl-lv > .hd')) out.push({ is: 'section', name: flat(e.textContent), level: level(e), kind: ['phase', 'milestone', 'sprint'].find((k) => e.parentElement.classList.contains(k)) });
        else if (cardHead(e)) out.push({ is: 'heading', name: X().name(e), text: flat(e.textContent), level: level(e), in: null });
        else if (e.dataset.event) { const up = e.parentElement.closest('[data-event]'); const nums = [...e.querySelectorAll('*')].filter((x) => !x.children.length && /^#\d+$/.test(flat(x.textContent)) && x.closest('[data-event]') === e && x.getClientRects().length).map((x) => flat(x.textContent)); const own = [...e.querySelectorAll('*')].flatMap((x) => [...x.childNodes].filter((n) => n.nodeType === 3)).map((n) => flat(n.textContent)).filter((x) => /^#\d+$/.test(x)); out.push({ is: 'row', id: e.dataset.event, no: e.dataset.row || null, inside: up ? up.dataset.event : null, level: level(e), nums: [...new Set([...nums, ...own])] }); }
        else if (!e.children.length && /still loading|loading earlier/i.test(e.textContent)) out.push({ is: 'loading', level: level(e) });
      }
      return out;
    },
    // One row's parts by what they say, not by what they are called.
    row(id) {
      const e = [...document.querySelectorAll('main [data-event]')].find((x) => x.dataset.event === id && X().shown(x)); if (!e) return null; const link = [...e.querySelectorAll('a')].find((a) => /\/s\/event\//.test(a.getAttribute('href') || '')); const bs = [...e.querySelectorAll('button')].filter((b) => X().shown(b) && b.closest('[data-event]') === e);
      const icon = [...e.querySelectorAll('svg')].find(X().shown); const mark = icon && icon.getBoundingClientRect();
      return { box: box(e.getBoundingClientRect()), runs: runs(e), title: link ? { t: flat(link.textContent), box: box(link.getBoundingClientRect()), size: parseFloat(getComputedStyle(link).fontSize), weight: Number(getComputedStyle(link).fontWeight), color: getComputedStyle(link).color } : null, icon: mark ? { ...box(mark), color: getComputedStyle(icon).color } : null, buttons: bs.map((b) => ({ t: X().name(b), box: box(b.getBoundingClientRect()) })), words: X().words(e) };
    },
    heads: () => [...document.querySelectorAll('main *')].filter((e) => cardHead(e) && X().shown(e)).map((e) => ({ name: X().name(e), text: flat(e.textContent), box: box(e.getBoundingClientRect()), runs: runs(e), stops: e.tabIndex >= 0 || !!e.querySelector('a,button,[tabindex]') })),
    sections: () => [...document.querySelectorAll('main .tl-lv > .hd')].filter(X().shown).map((e) => { const n = e.querySelector('.t'); const s = getComputedStyle(n); return { kind: ['phase', 'milestone', 'sprint'].find((k) => e.parentElement.classList.contains(k)), name: flat(n.textContent), size: parseFloat(s.fontSize), weight: Number(s.fontWeight), box: box(e.getBoundingClientRect()), words: flat(e.textContent) }; }),
    boxes: () => [...document.querySelectorAll('main [data-event]')].filter(X().shown).map((e) => ({ id: e.dataset.event, box: box(e.getBoundingClientRect()) })),
    wide: () => document.documentElement.scrollWidth - document.documentElement.clientWidth, LINE,
  };
};

// ---------- the cards of a list, judged ----------
// The cards the rule gives over the rows as drawn: [{n, rows, at}], a row in no card given null.
export function wanted(items, events) {
  const by = new Map(events.map((e) => [e.id, e])); const pr = belongs(events); const out = []; let cur = null; let level = null;
  for (const [i, x] of items.entries()) { if (x.is === 'heading') continue; if (x.is !== 'row') { cur = null; continue; } if (x.inside) continue; const e = by.get(x.id); const n = e ? pr(e) : null; if (!n) { cur = null; out.push({ n: null, rows: [x], at: i }); continue; } if (cur && cur.n === n && level === x.level) cur.rows.push(x); else { cur = { n, rows: [x], at: i }; level = x.level; out.push(cur); } }
  return out;
}
// Every way the drawn list breaks the rule.
export function cardErrs(items, events) {
  const errs = []; const used = new Set(); const flat = (x) => x.replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim(); const label = (x) => `${x.no || ''} ${x.id.split('/').slice(2).join('/').slice(0, 60)}`;
  for (const c of wanted(items, events)) {
    const up = items[c.at - 1]; const head = up && up.is === 'heading' ? up : null; if (head) used.add(up); const name = `#${c.n}'s card at ${label(c.rows[0])}`;
    const stray = c.rows.slice(1).filter((r) => { const u = items[items.indexOf(r) - 1]; return u && u.is === 'heading'; }); if (stray.length) errs.push(`${name}: a heading inside it, before ${label(stray[0])}`);
    if (!c.n) { if (head) errs.push(`${label(c.rows[0])}, of no pull request, has the heading "${head.text}"`); if (c.rows[0].nums.length) errs.push(`${label(c.rows[0])}, of no pull request, shows ${c.rows[0].nums.join(' ')}`); continue; }
    if (c.rows.length === 1) { if (head) errs.push(`${name}: one row, and a heading "${head.text}"`); if (c.rows[0].nums.join() !== `#${c.n}`) errs.push(`${name}: one row, which shows ${c.rows[0].nums.join(' ') || 'no number'}, not #${c.n}`); continue; }
    const t = headingOf(events, c.n); if (!head) { errs.push(`${name}: ${c.rows.length} rows and no heading`); continue; }
    if (flat(head.name) !== flat(t ? `Pull request ${c.n}, ${t}` : `Pull request ${c.n}`)) errs.push(`${name}: its heading is read "${head.name}", not "Pull request ${c.n}${t ? `, ${t}` : ''}"`);
    if (!new RegExp(`#${c.n}(?!\\d)`).test(head.text) || !flat(head.text).includes(flat(t || 'Pull request'))) errs.push(`${name}: its heading shows "${head.text}", not "${t || 'Pull request'}" and #${c.n}`);
    const own = c.rows.filter((r) => r.nums.length); if (own.length) errs.push(`${name}: ${label(own[0])} shows ${own[0].nums.join(' ')} itself, under a heading that has it`);
  }
  for (const x of items) if (x.is === 'heading' && !used.has(x)) errs.push(`a heading "${x.text}" with none of its rows after it`);
  return errs;
}
// Where a step's time and a lone card's number stand (the plan's "What makes a card" and AC3): what and state, then the time,
// last and at the right, its end 30 px in from the row's box (L-0239). It stands on the line where the states end if it fits
// there, else on the next line, at the right all the same. A lone card's number stands just before the time; where the two
// don't both fit, under the kind, the time staying up; where the time doesn't fit either, both on the next line, the time last. A state stands beside the kind, or the state before it, where it fits.
// `g` is a row as `row` reads it. With less than ROOM px to spare either is right: the plan names no gap.
const TIME = /^\d{1,2} \w{3}(?: \d{4})?, \d{1,2}:\d\d [ap]m$/; const ROOM = 16; const TAG = 24; /* a tag's face stands round its words, which are what is measured */
export function placeErrs(g) {
  const errs = []; const mid = (r) => r.first.y + r.first.h / 2; const level = (a, b) => Math.abs(mid(a) - mid(b)) <= 6; const at = g.title ? g.runs.findIndex((r) => r.t === g.title.t) : -1; const head = at < 0 ? g.runs : g.runs.slice(0, at);
  const time = head.find((r) => TIME.test(r.t)); if (!time) return [`no time of its own above its title: ${head.map((r) => r.t).join(' | ').slice(0, 80)}`]; const num = head.find((r) => /^#\d+$/.test(r.t)); const states = head.filter((r) => r !== time && r !== num && r.box.w > 2 && /\w/.test(r.t)); if (!states.length) return ['no kind or state above its title'];
  const last = states.reduce((a, b) => (mid(b) > mid(a) + 6 ? b : a)); const row = states.filter((r) => level(r, last)); const end = Math.max(...row.map((r) => r.box.r)); const limit = g.box.r - 30; const between = 3; const room = (w) => limit - w - end; const px = (v) => v.toFixed(0);
  if (Math.abs(time.box.r - limit) > 2) errs.push(`its time ends ${px(g.box.r - time.box.r)} px in from the row's box, not 30`); if (g.title && mid(time) > g.title.box.y) errs.push('its time stands under its title\'s top');
  for (const [i, b] of states.entries()) { const a = states[i - 1]; if (!a || mid(b) <= mid(a) + 6) continue; const spare = limit - b.box.w - Math.max(...states.filter((r) => level(r, a)).map((r) => r.box.r)); if (spare >= ROOM + TAG) errs.push(`"${b.t}" stands on a line of its own with ${px(spare)} px to spare beside "${a.t}"`); }
  const up = level(time, last); if (!up && mid(time) < mid(last)) errs.push('its time stands above its state'); const t = room(time.box.w); const pair = num ? room(time.box.w + num.box.w + between) : null; const stray = head.find((r) => r !== time && level(r, time) && r.box.r > time.box.x + 0.5); if (stray) errs.push(`"${stray.t}" stands after the time, or under it`);
  if (up && t < 0) errs.push('its time stands over its state'); if (!up && t >= ROOM) errs.push(`its time stands on a line of its own with ${px(t)} px to spare beside its state`); if (!num) return errs;
  const together = level(num, time); if (together) { if (num.box.r > time.box.x + 0.5 || time.box.x - num.box.r > 24) errs.push(`its number stands ${px(time.box.x - num.box.r)} px before its time, not just before it`); if (up && num.box.x < end - 0.5) errs.push('its number stands over its state'); if (!up && t >= ROOM) errs.push('its number and its time stand together on the next line, where the time alone fits above'); return errs; }
  if (pair >= ROOM) errs.push(`its number stands on another line than its time, with ${px(pair)} px to spare`); if (!up) errs.push('its number and its time stand on two lines, the time not beside its state'); if (mid(num) < mid(time)) errs.push('its number stands above its time'); if (g.title && mid(num) > g.title.box.y) errs.push('its number stands under its title\'s top'); if (Math.abs(num.box.x - states[0].box.x) > 4) errs.push(`its number stands ${px(num.box.x - states[0].box.x)} px from under the kind`); return errs;
}
export const few = (errs, n = 12) => (errs.length > n ? [...errs.slice(0, n), `and ${errs.length - n} more`] : errs);

// ---------- real lists ----------
// A project's list made by the desk's own maker from its real records, as at 22 December 2026, out of the frozen copies.
// `under(v)`: what `drawn` needs to draw it under its own phases, milestones and sprints.
export const AT = '2026-12-22T15:30:00Z';
export const under = (v) => ({ levels: v.levels, sessions: v.sessions, offMain: v.offMain, plans: v.plans });
export async function realList(name) {
  if (!process.env.S018_CLONES) throw new Error('set S018_CLONES to the folder that holds the clones of the three projects: without them this goes unseen (README.md)');
  const s = frozen(process.env.S018_CLONES, name); const gh = paged(makeGitHub({ [name]: s }, { now: () => Date.parse(AT) })); put(gh, name, ofMain(s.dir)); const m = await makeSet(s, { pulls: forMaker(gh, name, s.dir, s.head), at: AT }); return read(m.list);
}
// Records made for a check, in S-018 J1's form.
let made = 0;
export function rec(kind, x = {}) { made += 1; const { title = `Sample ${kind} ${made}`, state = 'done', ...rest } = x; const n = rest.pull; delete rest.pull; return { id: `${REPO}/${kind}/${n || rest.source || `s035-${made}`}`, project: REPO, kind, kind_name: kind === 'other' ? 'note' : null, title, plain_title: NR, outcome: 'A sample outcome, said in one line.', state, state_word: { 'waiting on you': 'Waiting on you', failed: 'Failed', passed: 'Passed', done: 'Done' }[state] || state, who: 'builder', on_behalf_of: null, writer: 'GitHub', occurred_at: NR, recorded_at: NR, offset_known: true, piece: NR, milestones: NR, session: NR, number: null, source: n ? `https://github.com/${REPO}/pull/${n}` : `https://github.com/${REPO}/commit/${made.toString(16).padStart(40, '0')}`, links: [], reconstructed: false, supported_by: [], kept: 'kept', waits_on_owner: state === 'waiting on you', follows: [], rolls_into: null, ...rest }; }
export const pullLink = (n) => `https://github.com/${REPO}/pull/${n}`;
// In a row, ten minutes apart, on 1 December 2026.
export const inOrder = (l) => l.map((e, i) => { const at = new Date(Date.parse('2026-12-01T16:00:00Z') + i * 6e5).toISOString().replace('.000', ''); return { ...e, occurred_at: at, recorded_at: e.recorded_at === NR ? at : e.recorded_at }; });
export { esc };
