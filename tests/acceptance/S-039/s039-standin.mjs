// S-039's proof: today's page with the two faults mended by a few words laid into src/public/timeline.js as it is served, and
// one fault of that mend at a time, so each check is seen to pass the one and fail the other before the build exists.
// Used only when S039_DESK is set ("right", or a fault's name; README.md, "The proof"). It is no design for the build and
// no part of it. Where today's words are no longer there it stops and says so. Check author. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-027/s027-desk.mjs';

const WHICH = process.env.S039_DESK || '';
// The same two faults laid over the build itself, whose words are another's: `early` the grey gone while the list is built,
// `soon` gone in a drawing of its own just before the new list is put in.
const BUILT = { current: 'const current = whole || (', keep: '      keep({ events: d.events,' };
export function broken(text, which) {
  for (const x of Object.values(BUILT)) if (text.split(x).length !== 2) throw new Error(`S-039's planted fault no longer fits src/public/timeline.js: "${x}"`);
  if (which === 'early') return text.replace(BUILT.current, () => 'const current = whole || (sure && r && r.building && !pullsUnread(snap)) || (');
  const i = text.indexOf(BUILT.keep); const end = text.indexOf('\n    });', i); const body = text.slice(i, end);
  return `${text.slice(0, i)}      const put039 = () => {\n${body}\n      };\n      globalThis.__soon039 = true; desk.redraw(); globalThis.__soon039 = false; queueMicrotask(() => queueMicrotask(put039));${text.slice(end)}`.replace(BUILT.current, () => 'const current = whole || globalThis.__soon039 || (');
}
export const FAULTS = ['naive', 'onlymain', 'onlygrey', 'blink', 'asof', 'greylate', 'endlate', 'early', 'soon', 'round', 'twice', 'mute', 'nomark', 'marklate', 'marktwo'];
const UNREAD = 'Object.assign(unread, { plan: !whole && !sure, records: !whole && !sure, branches: !whole && !sure });';
const ROUND = "const key = (x) => JSON.stringify(x.map((y) => [y.name, y.commit && y.commit.sha]));";
const DRAWN = 'node: domOf(tree) }';
export function patched(text, which = WHICH) {
  for (const x of [UNREAD, DRAWN]) if (text.split(x).length !== 2) throw new Error(`S-039's stand-in no longer fits src/public/timeline.js: "${x.slice(0, 40)}…" is there ${text.split(x).length - 1} times`);
  const F = (...n) => n.includes(which); const parts = F('onlymain') ? '[k[0]]' : '[k[0], k[1], k[2], k[3], k.slice(6).join("|")]';
  const rest = F('naive') ? 'false' : F('early') ? '(pr && pr.done && v && !pullsUnread(snap))' : `(() => { const h = (pageReadCache.get(desk) || new Map()).get(repo); const cut = (x) => { const k = String(x).split('|'); return JSON.stringify(${parts}); }; return Boolean(${F('onlymain') ? '' : 'pr && pr.done && r && r.building && !pullsUnread(snap) && '}h && h.key && (!h.pending || cut(h.key) === cut(h.pending))${F('onlymain') ? ' && pr.head === h.key.split("|")[0]' : ''}); })()`;
  const blink = F('blink') ? ' || Math.floor(nowMs / 60000) % 4 === 0' : '';
  // greyed only from the second drawing's time on; or kept greyed two seconds more
  const late = F('greylate') ? ' const z039 = globalThis.__late039 ||= {}; if (!s039 || !sure) z039[repo] = 0; else { z039[repo] ||= nowMs; if (nowMs - z039[repo] < 900) s039 = false; }' : F('endlate') ? ' const z039 = globalThis.__late039 ||= {}; if (s039 && sure) z039[repo] = -1; else if (z039[repo] === -1) { z039[repo] = nowMs; setTimeout(() => desk.redraw(), 2050); } if (z039[repo] > 0 && nowMs - z039[repo] < 2000) s039 = true;' : '';
  const mute = F('mute') ? ' if (sure && globalThis.__heard039) { s039 = false; if (whole && pr.head === globalThis.__heard039) globalThis.__heard039 = null; }' : '';
  const grey = F('onlygrey') ? UNREAD : `let s039 = (!whole && !(sure && ${rest}))${blink};${late}${mute} Object.assign(unread, { plan: s039, records: s039, branches: s039 });${F('asof') ? ' if (s039 && sure && !pages[repo].asOf) pages[repo].asOf = { at: isoOf(nowMs), cant: false };' : ''}`;
  const mark = F('nomark') ? DRAWN : 'node: s039Mark(domOf(tree)) }';
  return `${text.replace(UNREAD, () => grey).replace(DRAWN, () => mark)}
function s039Mark(node) {
  const key = (e) => e.dataset.event || e.dataset.ahk || e.dataset.row; const old = document.querySelector('.tl-list .is-centre'); const root = Array.isArray(node) ? node[0] : node;
  if (!old || !root || !root.querySelectorAll) return node;
  const put = (at) => { const e = [...at.querySelectorAll('[data-event],[data-ahk],[data-row]')].find((x) => key(x) === key(old)); if (!e) return; ${F('marktwo') ? '' : 'for (const x of at.querySelectorAll(".is-centre")) if (x !== e) x.classList.remove("is-centre");'} e.classList.add('is-centre'); };
  ${F('marklate') ? 'const k = key(old); requestAnimationFrame(() => { const l = document.querySelector(".tl-list"); if (!l) return; for (const x of l.querySelectorAll(".is-centre")) x.classList.remove("is-centre"); const e = [...l.querySelectorAll("[data-event],[data-ahk],[data-row]")].find((x) => key(x) === k); if (e) e.classList.add("is-centre"); });' : 'put(root);'}
  return node;
}
`;
}
// The branches' own round (src/lib/scheduler.js): main's tip there is no news, for the check of main reads it. `round`: it is
// news all the same; `twice`: it is until the page has read that commit; `mute`: a push found there first greys nothing at all.
export function heard(text, which = WHICH) {
  if (text.split(ROUND).length !== 2) throw new Error('S-039\'s stand-in no longer fits src/lib/scheduler.js'); if (which === 'round') return text;
  return text.replace(ROUND, () => `const key = (x) => JSON.stringify(x.filter((y) => !(y.name === 'main' && ${which === 'twice' ? 'y.commit && s.commits.has(y.commit.sha)' : 'true'})).map((y) => [y.name, y.commit && y.commit.sha]));${which === 'mute' ? " { const m = list.find((y) => y.name === 'main'); if (s.branches.list && m && m.commit && !s.commits.has(m.commit.sha)) globalThis.__heard039 = m.commit.sha; }" : ''}`);
}
export async function install(context) {
  if (!WHICH) return; if (WHICH !== 'right' && !FAULTS.includes(WHICH)) throw new Error(`S039_DESK=${WHICH} is none of right, ${FAULTS.join(', ')}`);
  const page = fs.readFileSync(path.join(ROOT, 'src/public/timeline.js'), 'utf8'); if (page.includes(BUILT.current) && ['early', 'soon'].includes(WHICH)) { await context.route((u) => u.pathname === '/timeline.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: broken(page, WHICH) })); return; }
  if (WHICH === 'soon') throw new Error('S039_DESK=soon is laid over the build alone');
  const body = patched(page);
  const js = heard(fs.readFileSync(path.join(ROOT, 'src/lib/scheduler.js'), 'utf8')); await context.route((u) => u.pathname === '/lib/scheduler.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body: js }));
  await context.route((u) => u.pathname === '/timeline.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body }));
}
