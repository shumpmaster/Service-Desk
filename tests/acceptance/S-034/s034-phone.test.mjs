// S-034 on a phone: what a person sees of a release pull request and of one whose moves to ready GitHub will not give:
// on Needs you, in home's own list and on the project's page. A real browser, S-027's sample projects and real desk.
// Everything a clock or a text can settle is in the other files, without a browser. Check author, from the frozen spec,
// before any work exists. Red today: the release is not there, and the other shows its opening time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { world, phone, SD, P, sleep } from '../S-028/s028-lib.mjs';
import { show, ready, RELEASE, ORDINARY, HOUR, NOW, OWNER } from './s034-lib.mjs';
import { trial, KIND } from './s034-trial.mjs';

// 841 is a release, ready 3 hours ago; 840 was opened a day before and its events are refused. Their titles are as long.
const PULLS = [show(841, { ref: RELEASE, opened: NOW - 20 * HOUR, updated: NOW - 3 * HOUR, events: [ready(NOW - 3 * HOUR)] }), show(840, { ref: ORDINARY, opened: NOW - 44 * HOUR, refuse: 403 })];
const EVENTS = { 841: PULLS[0].events };
// GitHub's answers on the moves, kept back until the list has been seen without them (L-0217): shut() before a list is opened, open() once it was seen.
let gate = null; const shut = () => { let open; gate = new Promise((k) => { open = k; }); gate.open = open; }; const open = () => { if (gate) gate.open(); gate = null; };
const reach = ({ gh }) => {
  for (const { events, refuse, files, from, ...p } of PULLS) gh.p[SD].pulls.push({ ...p, files });
  const real = gh.fetch; gh.fetch = async (input, init, call) => { const m = String(input.url || input).match(/\/issues\/(84\d)\/events/); if (!m) return real(input, init, call); if (gate) await gate; return m[1] in EVENTS ? Response.json(EVENTS[m[1]]) : Response.json({ message: 'Forbidden' }, { status: 403 }); };
};
const cards = (kind) => {
  const X = window.__x; if (kind) for (const e of X.all('[data-wait] *')) if (X.words(e) === 'waiting 0 min') e.style[kind === 'gap' ? 'visibility' : 'display'] = kind === 'gap' ? 'hidden' : 'none'; // the trial's own (s034-trial.mjs)
  return X.all('[data-wait]').filter(X.shown).map((c) => { const texts = X.all('*', c).filter((e) => X.shown(e) && !e.children.length && X.words(e)); const r = c.getBoundingClientRect();
    return { id: c.dataset.wait, text: X.words(c), h: r.height, out: r.right > innerWidth + 0.5 || r.left < -0.5, empty: X.all('*', c).filter((e) => X.shown(e) && !e.closest('svg') && !e.children.length && !X.words(e) && e.tagName !== 'BR' && e.getBoundingClientRect().height > 8 && getComputedStyle(e).backgroundImage === 'none').map((e) => e.outerHTML.slice(0, 120)), n: texts.length }; });
};
// The list once every project is read (until then a card may take its place as its facts come in) and while neither has
// a line yet: its order, #840 first by its number. Then the answers may come.
async function early(s, where, all = 12) {
  const end = Date.now() + 20000; let l; for (;;) { const busy = await s.x(() => !document.body || /Checking [\w-]+…/.test(document.body.innerText)); l = await s.x(cards, KIND); if ((l.length === all && !busy) || Date.now() > end) break; await sleep(50); }
  const pr = l.filter((c) => /^pr:84/.test(c.id)); assert.deepEqual(pr.map((c) => c.id), ['pr:840', 'pr:841'], `${where}, with no time yet: ${l.map((c) => c.id)}`); assert.ok(pr.every((c) => !/waiting/.test(c.text)), `a time was in already on ${where}, so this shows nothing`); open(); return l.map((c) => c.id);
}
// A list as the proof's wrong desk that never re-orders has it (S034_ORDER=never).
const again = (l, was) => (process.env.S034_ORDER === 'never' ? was.map((id) => l.find((c) => c.id === id)) : l);
// Looks until both are there, or for 4 seconds after #840 is and 20 at most; then what the cards are.
async function seen(s) {
  let end = Date.now() + 20000; let near = false; const has = (l, n) => l.some((c) => c.id === `pr:${n}`);
  for (;;) { const l = await s.x(cards, KIND); const a = l.find((c) => c.id === 'pr:841'); if ((a && has(l, 840) && /waiting 3 h/.test(a.text)) || Date.now() > end) { await s.settled(4000); return s.x(cards, KIND); } if (has(l, 840) && !near) { near = true; end = Math.min(end, Date.now() + 4000); } await sleep(150); }
}
// The proof (README.md): the trial stands between this page and the desk's server.
async function trialOn(ph, w) {
  const t = trial((u) => w.gh.fetch(u, {}), OWNER); if (!t) return;
  await ph.context.route('**/api/poll', async (r) => { const sent = r.request().postDataJSON(); if (sent.target) return r.continue(); const a = await r.fetch({ postData: JSON.stringify(t.before(sent)) }); if (a.status() !== 200) return r.fulfill({ response: a }); return r.fulfill({ response: a, body: JSON.stringify(t.after(sent.project, await a.json())) }); });
}
// `was`: the order the list had before the time landed, which it keeps while it is open; without it, the list was opened again.
function judge(l, where, was = null) {
  const a = l.find((c) => c.id === 'pr:841'); const b = l.find((c) => c.id === 'pr:840'); assert.ok(a, `the release is on ${where}: ${l.map((c) => c.id)}`); assert.ok(b, `#840 is on ${where}`);
  assert.match(a.text, /Pull request .*Sample pull request 841 .*waiting 3 h/, where); assert.doesNotMatch(b.text, /waiting|not recorded|NaN|undefined/, where); if (was) assert.deepEqual(l.map((c) => c.id), was, `the time landed with ${where} open: no card moves`); else assert.ok(l.findIndex((c) => c === b) > l.findIndex((c) => c === a), `#840 comes after it on ${where}, opened again`);
  assert.deepEqual(b.empty, [], `an empty place where the line would be, ${where}`); assert.ok(a.h - b.h >= 8 && a.h - b.h <= 30, `#840's card is one line shorter on ${where}: ${b.h} px beside ${a.h}`); assert.ok(!l.some((c) => c.out), `a card runs off the screen on ${where}`);
}
// Needs you left for home and come back to.
const back = async (s) => { for (const h of ['#/t/', '#/t/needs']) { await s.x((x) => { location.hash = x; }, h); await s.settled(4000); } };
test('Needs you, home\'s list and the project\'s page show the release with its wait, and the other with no line and no gap', async (t) => {
  const w = await world(t, { before: reach }); w.all = 12; const ph = await phone(w); await trialOn(ph, w);
  shut(); let s = await ph.open('#/t/needs', { speed: 20, wait: false }); let was = await early(s, 'Needs you'); judge(await seen(s), 'Needs you', was); await back(s); judge(again(await seen(s), was), 'Needs you'); await s.page.close();
  // Home's list on a phone that holds nothing, so that its times land with the panel open.
  const p2 = await phone(w, { kept: false }); await trialOn(p2, w); shut(); s = await p2.open('#/t/', { speed: 1 }); await s.openPanel(); was = await early(s, 'home\'s list'); await s.pace(20); judge(await seen(s), 'home\'s list', was);
  await s.pace(1); await s.tapClose(); await s.shut(); await s.full(); await s.openPanel(); judge(again(await seen(s), was), 'home\'s list'); assert.match(await s.x(() => document.body.innerText.replace(/\s+/g, ' ')), /12 things need you/); await s.page.close();
  s = await ph.open(P(SD), { speed: 1 }); const row = await s.x(() => { const e = window.__x.all('main [data-event]').find((x) => /Sample pull request 841/.test(x.textContent)); if (!e) return null; e.scrollIntoView({ block: 'center' }); return window.__x.words(e); }); assert.match(row || 'no row', /Waiting (for|on) you/); await s.page.close();
  assert.deepEqual([...ph.errors, ...p2.errors], []);
});
test('on a 360 px screen, in the dark: the same two cards on Needs you', async (t) => {
  const w = await world(t, { before: reach }); w.all = 12; const ph = await phone(w, { size: { width: 360, height: 740 } }); await trialOn(ph, w); shut(); const s = await ph.open('#/t/needs', { speed: 20, dark: true, wait: false }); const was = await early(s, 'Needs you'); judge(await seen(s), 'Needs you', was); await back(s); judge(again(await seen(s), was), 'Needs you'); assert.deepEqual(ph.errors, []);
});
