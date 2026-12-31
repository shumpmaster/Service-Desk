// S-055: a step still being checked while the newest are done carries a dashed circle of its own, in its row but in none of the row's
// lines; the map card's line says what it means. Where it stands on a screen is tests/acceptance/S-055's to see.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { textOf } from '../../src/lib/tl-shell.js';
import { pageModel, pageNode } from '../../src/lib/tl-page.js';

const REPO = 'shumpmaster/Service-Desk'; const URL_ = `https://github.com/${REPO}`; const NR = 'not recorded'; const NOW = '2026-12-30T12:00:00Z';
const CSS = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
const ev = (kind, k, o = {}) => ({ id: `${REPO}/${kind}/${k}`, project: REPO, kind, state: 'done', state_word: 'done', title: `Work ${k}`, plain_title: NR, outcome: NR, writer: 'GitHub', who: NR, source: `${URL_}/x/${k}`, links: [],
  occurred_at: new Date(Date.parse('2026-12-28T00:00:00Z') + k * 3_600_000).toISOString(), recorded_at: null, number: String(k), milestones: [], waits_on_owner: false, ...o });
const pull = (k) => `${URL_}/pull/${k}`;
const PULL = ev('pull request', 3, { source: pull(9), title: 'The pull request' }); const BRANCH = ev('branch', 2, { links: [pull(9)] }); const LATER = ev('branch', 4, { links: [pull(9)] }); const ALONE = ev('commit', 1);
const GREY = { at: '2026-12-30T08:00:00Z', cant: false };
const model = (o = {}) => pageModel({ now: NOW, project: REPO, events: [ALONE, BRANCH, PULL, LATER], levels: [], files: {}, sessions: [], runsActive: [], offMain: [], read: { ok: NOW, failed: null }, projects: [], waiting: [], ...o });
const half = (ok, o = {}) => model({ asOf: GREY, early: { ok: new Set(ok.map((e) => e.id)), from: '2026-12-16T00:00:00Z' }, ...o });
const all = (x, f, out = []) => { if (x && typeof x === 'object') { if (f(x)) out.push(x); for (const c of x.children || []) all(c, f, out); } return out; };
const byK = (k) => (x) => x.attrs && x.attrs['data-k'] === k; const has = (c) => (x) => x.attrs && String(x.attrs.class || '').split(/\s+/).includes(c);
const page = (m) => all(pageNode(m), () => true)[0];

const still = (x) => x.attrs && 'data-still' in x.attrs;

test('S-055 AC1: the steps still being checked each carry one circle, by itself in the row; the checked ones, and any before or after, carry none', () => {
  const rows = (m) => all(page(m), (x) => x.attrs && x.attrs['data-event'] && has('tl-ev')(x));
  const m = half([PULL, ALONE]); const l = rows(m); assert.equal(l.length, 4);
  for (const r of l) { const c = all(r, still); assert.equal(c.length, [PULL.id, ALONE.id].includes(r.attrs['data-event']) ? 0 : 1, r.attrs['data-event']); if (c.length) { assert.ok(r.children.includes(c[0]), 'of the row, in none of its lines'); assert.equal(c[0].tag, 'svg'); assert.equal(c[0].attrs['aria-hidden'], 'true'); } }
  assert.equal(all(page(m), still).length, 2, 'and none anywhere else');
  for (const whole of [model({ asOf: GREY }), model()]) assert.equal(all(page(whole), still).length, 0);
});

test('S-055 AC1: it takes no room, no tap, and does not fade with the icons', () => {
  const rule = CSS.match(/\n\.tl-ev > \.tl-dash \{([^}]*)\}/); assert.ok(rule); assert.match(rule[1], /position: absolute;/); assert.match(rule[1], /width: 14px; height: 14px;/); assert.match(rule[1], /pointer-events: none/); assert.doesNotMatch(rule[1], /opacity/);
  const c = all(page(half([])), still)[0]; assert.ok(!has('i')(c) && !has('tl-ki')(c), 'named as none of what fades');
});

test('S-055, for S-037 AC4: the line says what the circle means, and no longer that the grey steps are the ones being checked', () => {
  const words = textOf(page(half([PULL]))); assert.match(words, /Newest steps checked, back to 16 December\. Those with a dashed circle are still being checked\./); assert.doesNotMatch(words, /Those in grey/);
  const guide = readFileSync(new URL('../../docs/handover/P-005/ready-made-lists.md', import.meta.url), 'utf8'); assert.match(guide, /Those with a dashed circle are still being checked\./); assert.doesNotMatch(guide, /Those in grey/);
});
