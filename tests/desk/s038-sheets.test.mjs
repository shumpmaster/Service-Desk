// S-038: over the list too, what a checked step's row doesn't answer for stays grey until all is read: in its sheet the session behind it and
// what is rolled up in it, the sheet of the project's sessions, "Show … more steps" and the reader's line on who recorded a file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { textOf } from '../../src/lib/tl-shell.js';
import { pageModel, pageNode } from '../../src/lib/tl-page.js';

const REPO = 'shumpmaster/Service-Desk'; const URL_ = `https://github.com/${REPO}`; const NR = 'not recorded'; const NOW = '2026-12-30T12:00:00Z'; const SID = 'session_01AAAA'; const SHA = 'a'.repeat(40);
const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const ev = (kind, k, o = {}) => ({ id: `${REPO}/${kind}/${k}`, project: REPO, kind, state: 'done', state_word: 'done', title: `Work ${k}`, plain_title: NR, outcome: NR, writer: 'GitHub', who: NR, source: `${URL_}/x/${k}`, links: [],
  occurred_at: new Date(Date.parse('2026-12-28T00:00:00Z') + k * 60_000).toISOString(), recorded_at: null, number: String(k), milestones: [], waits_on_owner: false, ...o });
const FILE = 'reviews/S-038/a.md'; const HOST = ev('commit', 1, { session: { id: SID }, writer: 'Claude' }); const REVIEW = ev('review', 2, { source: `${REPO}:${FILE}@${SHA}` }); const IN = Array.from({ length: 45 }, (_, i) => ev('commit', i + 3, { rolls_into: HOST.id }));
const SESSION = { session: SID, name: 'The builder', doing: 'mend the rows', started_at: '2026-12-28T00:00:00Z', ended_at: '2026-12-28T02:00:00Z', role: 'builder', projects: [REPO] };
const GREY = { at: '2026-12-30T08:00:00Z', cant: false }; const EVENTS = [HOST, REVIEW, ...IN];
const model = (view, whole = false) => pageModel({ now: NOW, project: REPO, events: EVENTS, levels: [], files: { [FILE]: '# A review\n\nWords.\n' }, sessions: [SESSION], runsActive: [], offMain: [], read: { ok: NOW, failed: null }, projects: [], waiting: [],
  ...(whole ? {} : { asOf: GREY, early: { ok: new Set(EVENTS.map((e) => e.id)), from: '2026-12-16T00:00:00Z' } }), ...view });
/** Every node under the page with the classes of those round it, itself first. */
const walk = (x, up = [], out = []) => { if (Array.isArray(x)) x.forEach((c) => walk(c, up, out)); else if (x && typeof x === 'object') { const me = [{ tag: x.tag, k: x.attrs && x.attrs['data-k'], c: String((x.attrs && x.attrs.class) || '').split(/\s+/) }, ...up]; out.push([x, me]); walk(x.children || [], me, out); } return out; };
/** Whether a selector of tags and classes, one inside the other, takes a node. */
const takes = (sel, me) => { const want = sel.trim().split(/\s+/).reverse(); const is = (w, n) => { const [, tag, ...cs] = /^([a-z0-9]*)(.*)$/.exec(w).slice(0, 2).concat((w.match(/\.[\w-]+/g) || []).map((c) => c.slice(1))); return (!tag || n.tag === tag) && cs.every((c) => n.c.includes(c)); };
  if (!is(want[0], me[0])) return false; let i = 1; for (const w of want.slice(1)) { while (i < me.length && !is(w, me[i])) i += 1; if (i >= me.length) return false; i += 1; } return true; };
/** The page's own grey for what is still being read, over the list: its selectors. */
const GREYS = [...CSS.matchAll(/\nhtml\.tl-page \.tl \.tl-pp\.reading :is\(([^)]*)\) \{ color: var\(--text-2-on-field\); \}/g)].flatMap((m) => m[1].split(','));
const grey = ([, me]) => me.some((n) => n.c.includes('reading') && n.c.includes('tl-pp')) && GREYS.some((s) => takes(s, me));
const at = (m) => walk(pageNode(m)); const cls = (c) => ([, me]) => me[0].c.includes(c);

const sheet = (o) => ({ sheet: o });
test('a checked step\'s sheet: the session behind it, "Set out to", "It took" and what is rolled up in it are grey until all is read', () => {
  for (const whole of [false, true]) {
    const all = at(model(sheet({ kind: 'event', id: HOST.id }), whole)); const [tag] = all.filter(cls('tl-stag')); const [bb] = all.filter(cls('bb')); assert.match(textOf(bb[0]), /The builder.*Set out to: mend the rows.*It took: 2 h 00 min/s);
    const heads = all.filter(([x, me]) => x.tag === 'b' && me.some((n) => n.c.includes('tl-slink') ) && me[1].c.includes('sl')); assert.ok(heads.length);
    const links = all.filter(([x, me]) => x.tag === 'a' && me.some((n) => n.c.includes('tl-rollpart'))); assert.equal(links.length, IN.length);
    for (const x of [tag, bb, ...heads, ...links]) assert.equal(grey(x), !whole, textOf(x[0]).slice(0, 40));
  }
});
test('the session\'s tag in that grey stands on its card\'s ground, as its own is too light for it in dark; its size is its own', () => {
  const rule = CSS.match(/\nhtml\.tl-page \.tl \.tl-pp\.reading \.tl-slink \.tl-stag\.claude \{([^}]*)\}/); assert.ok(rule); assert.equal(rule[1].trim(), 'background: none;'); assert.match(CSS, /\n\.tl-slink \{[^}]*background: var\(--fill\);/);
});
test('the sheet of the project\'s sessions, from a start\'s title: each one is grey until all is read', () => {
  for (const whole of [false, true]) { const all = at(model(sheet({ kind: 'sessions', id: SID }), whole)); const ps = all.filter(([x, me]) => x.tag === 'p' && me[1].c.includes('tl-ses')); assert.equal(ps.length, 4); for (const x of ps) assert.equal(grey(x), !whole); }
});
test('"Show … more steps" and the reader\'s line on who recorded a file are drawn in that grey as they are', () => {
  assert.match(CSS, /html\.tl-page \.tl \.tl-earlier \{[^}]*color: var\(--text-2-on-field\)/); assert.match(CSS, /\n\.tl-reader \.fl \{[^}]*color: var\(--text-2-on-field\)/);
  const line = at(model({ reader: FILE })).filter(([x]) => x.attrs && x.attrs['data-k'] === 'tl-reader-top'); assert.equal(line.length, 1); assert.ok(cls('fl')(line[0]) && line[0][1].some((n) => n.c.includes('tl-reader')));
});
