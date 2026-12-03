// join-test: S-018/J11
// J11 — the experiments -> this spec (specs/S-018.md line 428). Real-on-real: it reads the two
// registrations as they stand in the checkout (experiments/P-005-E1.md, experiments/P-005-E2.md) and
// holds them to what J11 says they must say. No adapter: this runs now.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './s018-lib.mjs';

function reg(id) {
  const p = path.join(ROOT, 'experiments', `${id}.md`);
  assert.ok(fs.existsSync(p), `experiments/${id}.md is not in the checkout`);
  return fs.readFileSync(p, 'utf8').split('\n');
}
const E1 = reg('P-005-E1');
const E2 = reg('P-005-E2');
const section = (L, heading) => {
  const i = L.findIndex((l) => l.trim() === heading);
  assert.ok(i >= 0, `no "${heading}" heading`);
  let j = L.findIndex((l, k) => k > i && /^## /.test(l));
  if (j < 0) j = L.length;
  return { start: i + 1, lines: L.slice(i + 1, j), text: L.slice(i + 1, j).join('\n') };
};

test('J11: line 3 of each registration names this spec, specs/S-018.md', () => {
  for (const [id, L] of [['P-005-E1', E1], ['P-005-E2', E2]]) {
    assert.match(L[2], /\bspec: specs\/S-018\.md\b/, `${id} line 3: ${L[2]}`);
  }
});

test('J11: E2\'s output names a row for each of J4\'s six waiting kinds (card, question, gate, pull request, deploy, handover)', () => {
  const out = section(E2, '## Output (fixed form)').text;
  assert.match(out, /docs\/handover\/experiments\/P-005-E2-result\.md/, 'E2\'s output is not its result file');
  assert.match(out, /row per kind/, 'E2\'s output has no row per kind');
  const m = /each waiting kind:([^;)]*)/.exec(out);
  assert.ok(m, 'E2\'s output lists no waiting kinds');
  const kinds = m[1].split(',').map((s) => s.trim()).filter(Boolean);
  assert.deepEqual(kinds, ['card', 'question', 'gate', 'pull request', 'deploy', 'handover']);
});

test('J11: E1\'s rule says what AC40 says on the proxy, by the rule "Who decided"', () => {
  const rule = section(E1, '## Rule (fixed before the run; S-018 AC40 uses the same rule)').text;
  assert.match(rule, /proxy exactly when the rule "Who decided" \(S-018, "Words used throughout"\) shows its ending record By proxy, and as the owner's otherwise/);
});

test('J11: E1\'s rule lists a time with an unknown offset (-00:00) with its wait, out of the medians, with a count', () => {
  const rule = section(E1, '## Rule (fixed before the run; S-018 AC40 uses the same rule)').text;
  assert.match(rule, /unknown offset \(written `-00:00`\) is listed, with its wait, but left out of the medians, with a count of those left out/);
});

test('J11: E1\'s rule counts a pull request the code would have listed at any moment while open, each spell its own wait', () => {
  const rule = section(E1, '## Rule (fixed before the run; S-018 AC40 uses the same rule)').text;
  assert.match(rule, /would have put on its waiting list at any moment while it was open/);
  assert.match(rule, /each spell its own wait|Each spell from ready for review to back to draft, merged or closed is its own wait/);
});

test('J11: E1\'s rule leaves the handover kind out of E1 and V7 as a kind the records cannot time', () => {
  const rule = section(E1, '## Rule (fixed before the run; S-018 AC40 uses the same rule)').text;
  assert.match(rule, /a kind the records cannot time, left out of E1 and V7/);
});

test('J11: E1\'s rule lists an owner question with no question file untimed, with its reason, out of the medians', () => {
  const rule = section(E1, '## Rule (fixed before the run; S-018 AC40 uses the same rule)').text;
  assert.match(rule, /listed untimed, in the output's list of untimed waits \(below\), with the reason "asked only in a session; no question file", and left out of the medians/);
});

test('J11: E1\'s output (line 33) has the list of untimed waits, each entry with its reason', () => {
  assert.match(E1[32], /^docs\/handover\/experiments\/P-005-E1-result\.json/, `E1 line 33 is not its output: ${E1[32].slice(0, 80)}`);
  assert.match(E1[32], /a list of untimed waits, each a wait the records hold but cannot time, one entry each, `\{ "project", "kind", "id", "end_record", "reason" \}`/);
});

test('J11: E1\'s rule lines (13-30) cite this spec, never S-017, S-016 or S-015', () => {
  const lines = E1.slice(12, 30).join('\n');
  assert.match(lines, /S-018/);
  const old = lines.match(/\bS-01[567]\b/g) || [];
  assert.deepEqual(old, [], 'E1 lines 13-30 still cite an earlier spec');
});
