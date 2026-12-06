// join-test: S-020/J11
// S-020 locked check. Check author, written from specs/S-020.md (frozen 2026-12-06 at draft 4) before any work
// exists. Stdlib only. No adapter: this runs now.
// J11 — the experiments -> this spec (specs/S-020.md:715): "`join-test: S-019/J11` reads E1 for this spec and E2 for
// S-018, and otherwise checks what S-018's J11 test checks", written for S-020 as `join-test: S-020/J11` by the
// supersession note (specs/S-020.md:17). E1 is re-pointed to S-020 (specs/S-020.md:61: "line 3, and the rule's
// references on lines 13, 21, 26, 28, 30 and 36"; :791: "E1's names specs/S-020.md, and its rule's references name
// S-020"). It supersedes, for S-020, tests/acceptance/S-018/s018-j11-experiments.test.mjs:26 (line 3 of each names
// specs/S-018.md -> E1's names specs/S-020.md, E2's stays S-018's) and :42, :47, :52, :58, :63, :73 (E1's rule
// heading, "S-020 AC40 uses the same rule", and its citations name this spec) (specs/S-020.md:791); :32 (E2's six
// waiting kinds, M6's) and :68 (E1's output, line 33) stand and run from S-018. Real-on-real: the two registrations
// as they stand in the checkout, experiments/P-005-E1.md and experiments/P-005-E2.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-018/s018-lib.mjs';

function reg(id) {
  const p = path.join(ROOT, 'experiments', `${id}.md`);
  assert.ok(fs.existsSync(p), `experiments/${id}.md is not in the checkout`);
  return fs.readFileSync(p, 'utf8').split('\n');
}
const E1 = reg('P-005-E1');
const E2 = reg('P-005-E2');
const HEAD = '## Rule (fixed before the run; S-020 AC40 uses the same rule)';
const section = (L, heading) => {
  const i = L.findIndex((l) => l.trim() === heading);
  assert.ok(i >= 0, `no "${heading}" heading (specs/S-020.md:61: E1's rule, line 13, names S-020 AC40)`);
  let j = L.findIndex((l, k) => k > i && /^## /.test(l));
  if (j < 0) j = L.length;
  return { start: i + 1, lines: L.slice(i + 1, j), text: L.slice(i + 1, j).join('\n') };
};

// supersedes s018-j11-experiments.test.mjs:26
test('J11: line 3 of E1 names this spec, specs/S-020.md; line 3 of E2 still names specs/S-018.md (E2 is M6\'s, run and accepted under S-018)', () => {
  assert.match(E1[2], /\bspec: specs\/S-020\.md\b/, `P-005-E1 line 3: ${E1[2]}`);
  assert.match(E2[2], /\bspec: specs\/S-018\.md\b/, `P-005-E2 line 3: ${E2[2]}`);
});

// supersedes :42
test('J11: E1\'s rule says what AC40 says on the proxy, by the rule "Who decided" (S-020, "Words used throughout")', () => {
  const rule = section(E1, HEAD).text;
  assert.match(rule, /proxy exactly when the rule "Who decided" \(S-020, "Words used throughout"\) shows its ending record By proxy, and as the owner's otherwise/);
});

// supersedes :47
test('J11: E1\'s rule lists a time with an unknown offset (-00:00) with its wait, out of the medians, with a count', () => {
  const rule = section(E1, HEAD).text;
  assert.match(rule, /unknown offset \(written `-00:00`\) is listed, with its wait, but left out of the medians, with a count of those left out/);
});

// supersedes :52
test('J11: E1\'s rule counts a pull request the code would have listed at any moment while open, each spell its own wait', () => {
  const rule = section(E1, HEAD).text;
  assert.match(rule, /would have put on its waiting list at any moment while it was open/);
  assert.match(rule, /each spell its own wait|Each spell from ready for review to back to draft, merged or closed is its own wait/);
});

// supersedes :58
test('J11: E1\'s rule leaves the handover kind out of E1 and V7 as a kind the records cannot time', () => {
  const rule = section(E1, HEAD).text;
  assert.match(rule, /a kind the records cannot time, left out of E1 and V7/);
});

// supersedes :63
test('J11: E1\'s rule lists an owner question with no question file untimed, with its reason, out of the medians', () => {
  const rule = section(E1, HEAD).text;
  assert.match(rule, /listed untimed, in the output's list of untimed waits \(below\), with the reason "asked only in a session; no question file", and left out of the medians/);
});

// S-018's :68 (E1's output, line 33) stands and runs from S-018.
// supersedes :73
test('J11: E1\'s rule lines (13-30) cite this spec, S-020, never S-019, S-018, S-017, S-016 or S-015', () => {
  const lines = E1.slice(12, 30).join('\n');
  assert.match(lines, /S-020/);
  const old = lines.match(/\bS-01[56789]\b/g) || [];
  assert.deepEqual(old, [], 'E1 lines 13-30 still cite an earlier spec');
});
