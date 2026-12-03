// AC38 — Limits (specs/S-018.md line 219), with AC39's "no setting, schedule or step" (line 223).
// What code can show: the desk's code reaches for no network and holds no key when it reads, lists, sends,
// counts, exports or answers. Every part 3 kind is run here once on a real case with the network refused
// (d3-trap.mjs), and the event reader (part 1's `read` kind) too. The rest of AC38 (the read key and its
// two added permissions, no App, no paid service, Cloudflare holding no copies, what stays on a device)
// and AC39 are judged by the Reviewer from review-rubric-d3.md D3-R9 and D3-R10.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadCases, runD3, caseByName, clone } from './d3-lib.mjs';

const KINDS = [
  ['read', () => ({ ...clone(caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17')), case: 'S018-D3-AC38-read', kind: 'read' })],
  ['waiting-list', () => caseByName('d3-j4', 'S018-D3-J4-sd-2026-11-17')],
  ['action-page', () => caseByName('d3-j6', 'S018-D3-J6-stop-card')],
  ['value-targets', () => caseByName('d3-j12', 'S018-D3-J12-sample-record')],
  ['unseen-count', () => loadCases('d3-ac41')[0].data],
];

for (const [kind, make] of KINDS) {
  test(`AC38: the desk's code for kind ${kind} runs with no network and no key (a read key is not handed in: the adapter reads only the case)`, () => {
    assert.ok(runD3(make()), `${kind} ran`); // runD3 fails the case on any attempt to reach the network
  });
}
