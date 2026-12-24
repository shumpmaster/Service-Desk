// Spec S-033, "Part 2's first step": what packing Service-Desk's records takes on GitHub's own machines, at level 11 and at
// level 9, told before any project's job is changed: AC5 stops a level 11 at two minutes. desk-build runs this on every pull
// request, and the lines below are read there. Other tests run beside it, so it reads high: under two minutes here is
// under two minutes in the job. Skipped elsewhere, as it takes a minute; `DESK_PACK_TIME=1` runs it.
//
// The words are the real ones: every record the timeline reads, as this copy of the repository holds it, in the form of a
// set's second part. The other parts of that file (the commits, the branches, the files' dates) are made up here, and are a
// fifth of it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { pageFileClass } from '../../src/lib/scheduler.js';
import { LEVEL, LONGEST_MS, QUICK_LEVEL, opensTo, packAt } from '../../src/tools/ready-pack.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const here = process.env.GITHUB_ACTIONS === 'true' || process.env.DESK_PACK_TIME === '1';
const sha = (s) => createHash('sha1').update(s).digest('hex');

/** Records like Service-Desk's: this copy's own, and as many commits as the real file holds, of made-up names and the records' own first lines. */
function records() {
  const paths = execFileSync('git', ['-C', ROOT, 'ls-files', '-z'], { maxBuffer: 1 << 28 }).toString('utf8').split('\0').filter((p) => p && pageFileClass(p) != null).sort();
  const texts = Object.fromEntries(paths.map((p) => { const t = readFileSync(join(ROOT, p), 'utf8'); return [sha(`blob ${Buffer.byteLength(t)}\0${t}`), t]; }).sort());
  const words = Object.values(texts).flatMap((t) => t.split('\n').filter((l) => l.length > 40).slice(0, 12));
  const commits = Array.from({ length: 5200 }, (_, i) => ({ sha: sha(`c${i}`), parents: [{ sha: sha(`c${i + 1}`) }], commit: { message: `${words[(i * 7919) % words.length]}\n\n${words[(i * 104729) % words.length]}`, author: { name: 'builder', email: 'builder@agents.invalid', date: new Date(1.79e12 - i * 9e5).toISOString() } } }));
  return Buffer.from(JSON.stringify({ kind: 'desk-ready-list', part: 'reads', keep: { commits, files: Object.fromEntries(paths.map((p, i) => [p, sha(`f${i}`)])), texts } }));
}

test('S-033: how long level 11 and level 9 take on records like the real ones', { skip: here ? false : 'on GitHub, or with DESK_PACK_TIME=1' }, (t) => {
  const text = records();
  const mb = (n) => `${(n / 1e6).toFixed(2)} MB`;
  t.diagnostic(`the records: ${mb(text.length)} of text, ${mb(gzipSync(text, { level: 9 }).length)} as today's file; ${availableParallelism()} processors, load ${loadavg()[0].toFixed(1)}`);
  for (const level of [LEVEL, QUICK_LEVEL]) {
    const r = packAt(text, level, 4 * 60_000);
    t.diagnostic(`level ${level}: ${r.bytes ? `${r.seconds} seconds, ${mb(r.bytes.length)}` : `stopped after ${r.seconds} seconds`}${level === LEVEL ? `; the job stops it at ${LONGEST_MS / 1000}` : ''}`);
    if (r.bytes) assert.ok(opensTo(r.bytes, text));
  }
});
