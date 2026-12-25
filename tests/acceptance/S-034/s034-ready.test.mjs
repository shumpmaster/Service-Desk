// S-034 AC6: a ready-made list is the same, byte for byte, before and after this change, a waiting release pull request
// among its records or not; its version stays 1. "Before" is what main's maker made of the same records on 25 December 2026
// (21375b97, before any work), kept here as fingerprints of the two files unpacked: the packing is Node's, not the desk's.
// Check author, from the frozen spec, before any work exists. Green before and after.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { makeSet } from '../S-027/s027-set.mjs';
import { smallProject } from '../S-027/s027-projects.mjs';
import { service, at628, show, ready, RELEASE, ORDINARY, ML, NOW, HOUR } from './s034-lib.mjs';

const strip = ({ from, events, files, refuse, ...p }) => p;
const RECORDS = {
  'Service-Desk, #628 ready beside an ordinary one and a draft release': [() => service(), () => [at628('ready'), show(841, { ref: ORDINARY, opened: NOW - HOUR, ms: 'M1' }), show(842, { ref: 'item/P-002', draft: true })]],
  'Service-Desk, #628 with its verdict in': [() => service(), () => [at628('verdict')]],
  'Service-Desk, no pull request open': [() => service(), () => []],
  'Model-Lab, a release drafted, then ready': [() => smallProject(ML, { ask: 'P-001-ml-question' }), () => [show(130, { repo: ML, ref: RELEASE, ms: 'M1', events: [ready(NOW - HOUR)], updated: NOW - HOUR })]],
};
const BEFORE = {
  'Service-Desk, #628 ready beside an ordinary one and a draft release': { list: '427ceb68e86b905f99c464ae90870bb3ef597f2188b0c6bc6ebbf16c9907bd51', reads: '91cb629d1670bb56c7f8f496f9b89460e70606e0c27846f6f7d1f8873141576c' },
  'Service-Desk, #628 with its verdict in': { list: 'b9474d18186f829893cfe25ebb028b4c17b1e6c6a47b48141d26a75479c348fa', reads: '91cb629d1670bb56c7f8f496f9b89460e70606e0c27846f6f7d1f8873141576c' },
  'Service-Desk, no pull request open': { list: '02fb5a954b1376346b9f1d6ef38bb2faf50c0026ffbd9abb1ffc2c04d8db6065', reads: '91cb629d1670bb56c7f8f496f9b89460e70606e0c27846f6f7d1f8873141576c' },
  'Model-Lab, a release drafted, then ready': { list: 'c5ca4e9920d166da445a6971c91607ac0229504fff9cb746b1d2e02fbc2eb648', reads: 'ffbbd58520db5ace43d31715429c93f015c8bc57a5170138a0fafb4b34fb8e08' },
};
const print = (b) => crypto.createHash('sha256').update(zlib.gunzipSync(b)).digest('hex');
for (const [name, [sample, pulls]] of Object.entries(RECORDS)) {
  test(`AC6: ${name}: the list is the one main made, byte for byte`, async () => {
    const s = await makeSet(sample(), { pulls: pulls().map(strip), run: '900001', at: '2026-12-25T14:20:00Z' }); assert.equal(s.version, 1, 'the list\'s version'); assert.equal(JSON.parse(zlib.gunzipSync(s.list)).version, 1);
    assert.deepEqual({ list: print(s.list), reads: print(s.reads) }, BEFORE[name]);
  });
}
