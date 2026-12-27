// S-039's proof: today's page with the two faults mended by a few words laid into src/public/timeline.js as it is served, and
// one fault of that mend at a time, so each check is seen to pass the one and fail the other before the build exists.
// Used only when S039_DESK is set ("right", or a fault's name; README.md, "The proof"). It is no design for the build and
// no part of it. Where today's words are no longer there it stops and says so. Check author. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-027/s027-desk.mjs';

const WHICH = process.env.S039_DESK || '';
export const FAULTS = ['naive', 'onlymain', 'onlygrey', 'blink', 'asof', 'nomark', 'marklate', 'marktwo'];
const UNREAD = 'Object.assign(unread, { plan: !whole && !sure, records: !whole && !sure, branches: !whole && !sure });';
const DRAWN = 'node: domOf(tree) }';
export function patched(text, which = WHICH) {
  for (const x of [UNREAD, DRAWN]) if (text.split(x).length !== 2) throw new Error(`S-039's stand-in no longer fits src/public/timeline.js: "${x.slice(0, 40)}…" is there ${text.split(x).length - 1} times`);
  const F = (...n) => n.includes(which); const parts = F('onlymain') ? '[k[0]]' : '[k[0], k[1], k[2], k[3], k.slice(6).join("|")]';
  const rest = F('naive') ? 'false' : `(() => { const h = (pageReadCache.get(desk) || new Map()).get(repo); const cut = (x) => { const k = String(x).split('|'); return JSON.stringify(${parts}); }; return Boolean(${F('onlymain') ? '' : 'pr && pr.done && r && r.building && !pullsUnread(snap) && '}h && h.key && (!h.pending || cut(h.key) === cut(h.pending))${F('onlymain') ? ' && pr.head === h.key.split("|")[0]' : ''}); })()`;
  const blink = F('blink') ? ' || Math.floor(nowMs / 60000) % 4 === 0' : '';
  const grey = F('onlygrey') ? UNREAD : `const s039 = (!whole && !(sure && ${rest}))${blink}; Object.assign(unread, { plan: s039, records: s039, branches: s039 });${F('asof') ? ' if (s039 && sure && !pages[repo].asOf) pages[repo].asOf = { at: isoOf(nowMs), cant: false };' : ''}`;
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
export async function install(context) {
  if (!WHICH) return; if (WHICH !== 'right' && !FAULTS.includes(WHICH)) throw new Error(`S039_DESK=${WHICH} is none of right, ${FAULTS.join(', ')}`);
  const body = patched(fs.readFileSync(path.join(ROOT, 'src/public/timeline.js'), 'utf8'));
  await context.route((u) => u.pathname === '/timeline.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript; charset=utf-8', body }));
}
