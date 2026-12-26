// S-028 AC7, J2 and AC8: a row's colour from its record alone, the line of a rolled-up row, and the glass's values in the
// page's styles. The Builder's own tests; the locked checks (tests/acceptance/S-028/) read them off the picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageModel, pageNode, rowColour } from '../../src/lib/tl-page.js';
import { toHtml } from '../../src/lib/tl-shell.js';
import { rolledWords } from '../../src/lib/tl-sheets.js';
import { GLASS, AMBER, RED, KINDS, STATES } from '../acceptance/S-028/s028-values.mjs';

const REPO = 'shumpmaster/Service-Desk';
const ev = (kind, state, o = {}) => ({ id: `${REPO}/${kind}/${o.source || 'x'}`, project: REPO, kind, state, title: 'A sample', waits_on_owner: false, ...o });

// join-test: S-028/J2
test('S-028 J2: amber for what waits, whatever its kind; red for a failed check or deploy alone, but never the owner-verdict status', () => {
  for (const k of [...KINDS, 'a kind added later']) {
    for (const s of STATES) assert.equal(rowColour(ev(k, s)), s === 'waiting on you' ? ' c-wait' : s === 'failed' && (k === 'check' || k === 'deploy') ? ' c-bad' : '', `${k}, ${s}`);
    assert.equal(rowColour(ev(k, 'failed', { waits_on_owner: true })), ' c-wait', `${k}: amber wins`);
  }
  const status = (title, source = 'status-11') => rowColour(ev('check', 'failed', { title, source }));
  assert.deepEqual(['owner-verdict', 'owner-verdict: Owner requested changes', 'owner-verdict: error'].map((t) => status(t)), ['', '', '']);
  assert.deepEqual(['owner-questions: error', 'ci: owner-verdict could not be read', 'owner-verdicts'].map((t) => status(t)), [' c-bad', ' c-bad', ' c-bad']);
  assert.equal(status('owner-verdict', 'run-17'), ' c-bad', 'a run of that name is no status');
});

test('S-028 AC7: a rolled-up line says what failed or waits before the rest, after the checks where it gives them', () => {
  const c = (s) => ev('commit', s, { title: 'Six fixes' });
  assert.equal(rolledWords([ev('review', 'failed'), c('done')]), '1 failed · 1 change: Six fixes · A sample');
  assert.equal(rolledWords([ev('research', 'failed'), ev('review', 'failed'), c('done'), c('done')]), '2 failed · 2 changes · 2 more steps');
  assert.equal(rolledWords([ev('gate', 'waiting on you'), c('done')]), '1 waiting on you · 1 change: Six fixes · A sample');
  assert.equal(rolledWords([ev('check', 'failed'), ev('check', 'passed')]), '1 of 2 checks passed');
  assert.equal(rolledWords([ev('check', 'passed'), ev('review', 'failed'), ev('research', 'done')]), 'checks passed · 1 failed · 2 more steps');
  assert.equal(rolledWords([c('done'), ev('check', 'passed')]), '1 change: Six fixes · checks passed');
});

test('S-028 AC7, AC8: the page\'s styles hold the approved glass and the rows\' colours, light and dark, letter for letter', () => {
  const flat = (v) => v.toLowerCase().replace(/\s*([,()])\s*/g, '$1').replace(/\s+/g, ' ').trim();
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const dark = css.indexOf('@media (prefers-color-scheme: dark)');
  const held = (name, from) => { const at = css.indexOf(`--${name}:`, from); return flat(css.slice(at + name.length + 3, css.indexOf(';', at))); };
  for (const [theme, from] of [['light', 0], ['dark', dark]]) {
    for (const [k, v] of Object.entries(GLASS[theme])) assert.equal(held(`glass-${k}`, from), flat(v), `${theme}: ${k}`);
    assert.deepEqual([held(AMBER.tokens[0], from), held(AMBER.tokens[1], from), held(RED.tokens[0], from)], [AMBER.fill[theme], AMBER.line[theme], RED.fill[theme]], theme);
  }
});

test('S-028 AC7: the row of the commit that filed a step is amber, with its words, for as long as a step it filed waits; rolled into another row, that row\'s line counts it', () => {
  const at = (k) => new Date(Date.parse('2026-12-20T00:00:00Z') + k * 3_600_000).toISOString();
  const sha = (k) => String(k).padStart(40, 'a');
  const row = (kind, k, o = {}) => ({ id: `${REPO}/${kind}/${sha(k)}`, project: REPO, kind, state: 'done', state_word: 'done', title: `Work ${k}`, occurred_at: at(k), recorded_at: at(k), number: String(k), writer: 'Chief of Staff', source: `https://github.com/${REPO}/commit/${sha(k)}`, waits_on_owner: false, ...o });
  const events = [row('commit', 1), row('commit', 2, { rolls_into: `${REPO}/merge/${sha(3)}` }), row('merge', 3), row('commit', 4), row('merge', 5)];
  const wait = (id, kind, k) => ({ id, project: REPO, kind, name: 'Question', title: `About ${id}`, due_at: at(k), changed_at: at(k), open_key: id, holds_up: 'not recorded', event: `${REPO}/commit/${sha(k)}` });
  const html = (waiting, view = {}) => toHtml(pageNode(pageModel({ now: at(30), project: REPO, events, levels: [], files: {}, sessions: [], runsActive: [], read: { ok: at(30), failed: null }, projects: [], waiting, view })));
  const of = (h, k) => { const i = h.indexOf(`data-event="${REPO}/${[3, 5].includes(k) ? 'merge' : 'commit'}/${sha(k)}"`); const from = h.lastIndexOf('<div', i); const to = h.indexOf('data-row=', i); return h.slice(from, to < 0 ? undefined : to); };
  const look = (h, k) => { const x = of(h, k); return [/class="[^"]*\bc-wait\b/.test(x.slice(0, x.indexOf('>'))), (x.match(/Waiting for your decision/g) || []).length]; };
  const none = html([]);
  for (const k of [1, 3, 4, 5]) assert.deepEqual(look(none, k), [false, 0], `${k}, nothing waiting`);
  assert.doesNotMatch(none, /waiting on you ·/);

  for (const kind of ['question', 'hold', 'merge', 'missing card']) assert.deepEqual(look(html([wait('a', kind, 1)]), 1), [true, 1], kind);
  const h = html([wait('a', 'question', 1), wait('b', 'question', 1), wait('c', 'hold', 5)]);
  assert.deepEqual([look(h, 1), look(h, 4), look(h, 5)], [[true, 1], [false, 0], [true, 1]]);
  const small = (x) => /<span class="num ln1">(.*?)<a class="t"/.exec(x)[1].replace(/<span class="tl-you.*?<\/span>/, '');
  for (const k of [1, 5]) assert.equal(small(of(h, k)), small(of(none, k)), `${k}: its first line, but for the tag, is the one a greyed list drew before anyone knew that it waits (S-027 AC2)`);
  assert.match(of(h, 5), /class="mk wait"/, 'a merge\'s mark says so too, never a check');
  assert.deepEqual(look(html([wait('b', 'question', 1)]), 1), [true, 1], 'one of the two answered');

  const r = html([wait('a', 'question', 2)]);
  assert.deepEqual(look(r, 3)[0], false, 'the row it is rolled into keeps its own colour');
  assert.match(of(r, 3), /1 waiting on you · 1 change: Work 2/);
  assert.deepEqual(look(html([wait('a', 'question', 2)], { rolls: new Map([[`${REPO}/merge/${sha(3)}`, 1]]) }), 2), [true, 1], 'shown, it takes its own');
});

test('S-028 AC1, L-0164: in a card\'s top line nothing is cut: a long project\'s name takes a second line, and the kind is never split', () => {
  const css = readFileSync(new URL('../../src/public/timeline.css', import.meta.url), 'utf8');
  const rule = (part) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((x) => x[1].trim().endsWith(`.tl-prl-row ${part}`)).map((x) => x[2]).join(' ');
  assert.match(rule('.top'), /flex-wrap: wrap/);
  assert.doesNotMatch(rule('.top') + rule('.chip'), /nowrap|ellipsis|overflow: hidden/);
  assert.match(rule('.ev'), /white-space: nowrap/);
});
