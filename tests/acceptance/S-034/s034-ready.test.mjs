// S-034 AC6: when a waiting release's wait begins is no part of a ready-made list: the whole list and its records are the
// same, byte for byte, made with that start in what GitHub answers and without it. Until S-036 this was held to the lists
// of 25 December 2026 by fingerprint, at version 1; S-036 and S-037 change what a list holds and raise its version, so the
// two lists are now made side by side. Check author. Green before and after, but where the start leaks in.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { makeSet } from '../S-027/s027-set.mjs';
import { smallProject } from '../S-027/s027-projects.mjs';
import { KIND } from './s034-trial.mjs';
import { service, at628, show, ready, RELEASE, ORDINARY, ML, NOW, HOUR } from './s034-lib.mjs';

// The proof (README.md): `leaks` lets the new start of the wait into what the list is made of.
const without = ({ from, events, files, refuse, ...p }) => p;
const withIt = ({ from, files, refuse, ...p }) => (KIND === 'leaks' && p.events?.length ? { ...p, created_at: p.events.filter((e) => e.event === 'ready_for_review').at(-1)?.created_at || p.created_at } : p);
const RECORDS = {
  'Service-Desk, #628 ready beside an ordinary one and a draft release': [() => service(), () => [at628('ready'), show(841, { ref: ORDINARY, opened: NOW - HOUR, ms: 'M1' }), show(842, { ref: 'item/P-002', draft: true })]],
  'Service-Desk, #628 with its verdict in': [() => service(), () => [at628('verdict')]],
  'Service-Desk, no pull request open': [() => service(), () => []],
  'Model-Lab, a release drafted, then ready': [() => smallProject(ML, { ask: 'P-001-ml-question' }), () => [show(130, { repo: ML, ref: RELEASE, ms: 'M1', events: [ready(NOW - HOUR)], updated: NOW - HOUR })]],
};
const print = (b) => crypto.createHash('sha256').update(zlib.gunzipSync(b)).digest('hex');
for (const [name, [sample, pulls]] of Object.entries(RECORDS)) {
  test(`AC6: ${name}: the list is the same with the start of the wait and without it, byte for byte`, async () => {
    const r = sample(); const [a, b] = await Promise.all([withIt, without].map((f) => makeSet(r, { pulls: pulls().map(f), run: '900001', at: '2026-12-25T14:20:00Z' }))); assert.ok(!a.placeholder, 'the setting: no list was made');
    assert.equal(a.version, b.version); assert.deepEqual({ list: print(a.list), reads: print(a.reads) }, { list: print(b.list), reads: print(b.reads) });
  });
}
