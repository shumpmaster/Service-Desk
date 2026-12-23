// S-028 AC7, J2 and AC8: a row's colour from its record alone, the line of a rolled-up row, and the glass's values in the
// page's styles. The Builder's own tests; the locked checks (tests/acceptance/S-028/) read them off the picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rowColour } from '../../src/lib/tl-page.js';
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
