// S-053 AC1 before app.js runs: early.js by itself, on S-027's page without a browser (s027-early.mjs, unchanged), whose GitHub-side
// answer is here lost or cut. Check author, from specs/S-053.md (frozen 2026-12-30), written blind to the build. Not a test file.
import { begin, WORKER } from '../S-027/s027-early.mjs';

// What stands before early.js: the answer to the request for the list comes, and is then lost on the way, or cut after its first part.
const over = (then) => `(function () { var f = window.fetch; function g(u, i) { return f(u, i).then(function (r) { if (!/\\/api\\/ready/.test(String((u && u.url) || u))) return r; ${then} }); } window.fetch = g; fetch = g; }());\n`;
const LOST = over('throw new TypeError("Failed to fetch");');
const CUT = over('var b = r.body.getReader(); return new Response(new r.body.constructor({ pull: function (c) { return b.read().then(function (x) { if (!window.__cut && x.value) { window.__cut = 1; c.enqueue(x.value); return; } c.error(new TypeError("network error")); }); } }), { status: 200, headers: r.headers });');
const P = '#/t/p/Service-Desk';
// Everything wrong with when `text` (an early.js) asks; [] where it is right.
export async function early(text) {
  const errs = []; const ways = { 'fails': [LOST, (d) => d.head()], 'breaks off': [CUT, (d) => { d.head(); d.piece(); d.piece(); }], 'is answered that there is none': ['', (d) => d.head(), 404] };
  for (const [what, [before, go, status = 200]] of Object.entries(ways)) {
    const d = begin({ text: before + text, hash: P, status }); if (!await d.until(d.lists)) { errs.push(`the setting, where the request ${what}: no list asked for`); continue; } await d.still(); if (d.worker()) errs.push(`the request for the list still out: ${WORKER} is asked for already`);
    go(d); if (!await d.until(d.worker)) errs.push(`the request for the list ${what} before app.js runs: ${WORKER} is not asked for early`); await d.still(); if (d.worker() > 1) errs.push(`the request for the list ${what}: ${WORKER} is asked for ${d.worker()} times`);
  }
  return errs;
}

// ---------- the proof: an early.js of the Check author's, whole; right, or with one fault ----------
const mine = ({ first = '', lost = 'ask();', cut = 'ask();', none = 'ask();' }) => `(function () { function ask() { var l = document.createElement('link'); l.rel = 'modulepreload'; l.href = 'tl-build.js'; document.head.appendChild(l); }
  if (location.hash.indexOf('#/t/p/') !== 0) { ask(); return; } ${first}
  fetch('/api/ready?project=x&version=3&part=list').then(function (r) { if (r.status !== 200) { ${none} return; } var b = r.body.getReader(); (function on() { b.read().then(function (x) { if (!x.done) on(); }, function () { ${cut} }); }()); }, function () { ${lost} }); }());`;
export const EARLIES = { right: mine({}), 'a lost request is forgotten': mine({ lost: '' }), 'a cut answer is forgotten': mine({ cut: '' }), 'a plain "none" is forgotten': mine({ none: '' }), 'asked at once, a list on its way': mine({ first: 'ask();' }), 'asked twice after a cut': mine({ cut: 'ask(); ask();' }) };
