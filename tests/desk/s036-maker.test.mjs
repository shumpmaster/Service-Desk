// Spec S-036 AC2, AC5, AC6 and J2, the data side: what the project's job reads in Git and the phone can't (which commit froze
// each spec, the word each record was filed with, every commit of an open branch, every pull request), how the set keeps it,
// and that a phone brought up to date from an older set asks GitHub only for what has moved. S-037: when a list gets a head.
// join-test: S-036/J2
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { keptReadOf } from '../../src/lib/ready.js';
import { HEAD_FROM, makeSet, packSet } from '../../src/tools/ready-list.mjs';
import { fixedPulls, makeRepo } from './ready-records.mjs';
import { POOM, SD } from './helpers.mjs';

const dirs = [];
after(() => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); });
const at = (day, hour = 9) => `2026-10-${String(day).padStart(2, '0')}T${String(hour).padStart(2, '0')}:00:00Z`;
const spec = (id, status, more = '') => `# Spec ${id} — A sample\n\nstatus: ${status}   workstream: P-001\n${more}`;
const NOW = at(20);
function repo(more) {
  const dir = mkdtempSync(join(tmpdir(), 's036-maker-'));
  dirs.push(dir);
  const git = makeRepo(dir, more);
  return { dir, git, sha: (ref) => git(['rev-parse', ref]).trim(), make: (o = {}) => makeSet({ project: SD, dir, commit: git(['rev-parse', 'main']).trim(), pulls: fixedPulls(SD, git), at: NOW, run: '7', ...o }) };
}
const main = (day, message, files, over = {}) => ({ on: 'main', by: 'definer', at: at(day), message, files, ...over });
const events = (set, re) => set.list.built.value.events.filter((e) => re.test(e.id));

test('S-036 AC2: a spec is frozen at the first commit on main\'s own line whose text says so: reworded since, frozen on a branch, filed frozen, and taken out and put back', () => {
  const r = repo([
    main(7, 'File three', { 'specs/S-011.md': spec('S-011', 'draft   frozen_at: —'), 'specs/S-013.md': spec('S-013', 'draft   frozen_at: —'), 'specs/S-014.md': spec('S-014', 'frozen   frozen_at: 2026-10-07') }),
    main(8, 'Freeze S-011', { 'specs/S-011.md': spec('S-011', 'frozen   frozen_at: 2026-10-01') }),
    { on: 'build/twelve', from: 'main', by: 'definer', at: at(8, 10), message: 'S-012 on its branch', files: { 'specs/S-012.md': spec('S-012', 'draft   frozen_at: —') } },
    { on: 'build/twelve', by: 'definer', at: at(8, 11), message: 'S-012 frozen there', files: { 'specs/S-012.md': spec('S-012', 'frozen   frozen_at: 2026-10-08') } },
    { on: 'main', merge: 'build/twelve', by: 'orchestrator', at: at(10), message: 'Merge pull request #12 from o/build/twelve' },
    main(11, 'Reword', { 'specs/S-011.md': spec('S-011', 'frozen   frozen_at: 2026-10-01', '\nMore.\n'), 'specs/S-012.md': spec('S-012', 'frozen   frozen_at: 2026-10-08', '\nMore.\n') }),
    main(12, 'Take S-014 out', {}, { gone: ['specs/S-014.md'] }),
    main(13, 'S-014 again, as a draft', { 'specs/S-014.md': spec('S-014', 'draft   frozen_at: —') }),
    main(14, 'S-014 frozen again', { 'specs/S-014.md': spec('S-014', 'frozen   frozen_at: 2026-10-14') }),
  ]);
  const set = r.make();
  const when = (id, name) => events(set, new RegExp(`specs/${id}\\.md@`)).filter((e) => e.kind_name === name).map((e) => [e.recorded_at, e.state_word]);
  assert.deepEqual(['S-011', 'S-012', 'S-013', 'S-014'].map((s) => when(s, 'A spec is frozen')), [[[at(8), 'frozen']], [[at(10), 'frozen']], [], [[at(7), 'frozen']]]);
  assert.deepEqual(['S-011', 'S-012', 'S-013'].map((s) => when(s, 'A spec is drafted').map((x) => x[1])), [['draft'], ['frozen'], ['draft']]);
  const { facts } = set.reads.keep;
  assert.equal(facts.at, r.sha('main'));
  assert.equal(facts.frozen['specs/S-012.md'], r.sha('main~4'), 'the merge that brought it, not the branch\'s commit');
  assert.ok(!('specs/S-013.md' in facts.frozen));
  assert.deepEqual([facts.words['specs/S-014.md'], keptReadOf(set.reads).facts], ['frozen', facts]);
});

test('S-036 AC5: every commit of an open branch main has not is folded into its row, oldest first in what is kept; a merged branch has none', () => {
  const r = repo([
    ...[1, 2, 3].map((i) => ({ on: 'build/three', ...(i === 1 ? { from: 'main' } : {}), by: 'builder', at: at(8, 9 + i), message: `Part ${i}`, files: { 'src/three.js': `${i}\n` } })),
  ]);
  const set = r.make();
  const row = events(set, /build\/three$/)[0];
  const inside = set.list.built.value.events.filter((e) => e.rolls_into === row.id).map((e) => e.title);
  assert.deepEqual(inside.sort(), ['Part 1', 'Part 2', 'Part 3']);
  assert.deepEqual(Object.fromEntries(Object.entries(set.reads.keep.branchCommits).map(([k, v]) => [k, v.commits.map((c) => c.commit.message.split('\n')[0])])), { 'build/bell': ['A quieter bell'], 'build/three': ['Part 1', 'Part 2', 'Part 3'] });
  assert.equal(set.reads.keep.branchCommits['build/three'].head, r.sha('build/three'));
});

test('S-036 AC6: every pull request is in the set, also in a v2.5 project; two pages that hold one twice give it once, in its newer form; a list not read to its end is not told as whole', () => {
  const r = repo([]);
  const base = fixedPulls(SD, r.git);
  const [page] = base.pages.map((p) => JSON.parse(p));
  const nodes = page.data.repository.pullRequests.nodes;
  const many = Array.from({ length: 330 }, (_, i) => ({ ...nodes[0], number: 400 + i, title: `Sample ${i}`, state: 'CLOSED', closedAt: at(5), headRefName: `build/s${i}`, updatedAt: at(5) }));
  const pages = (more = false) => [[...many.slice(0, 200)], [{ ...many[199], title: 'An older form' }, ...many.slice(200), ...nodes]].map((l, i, all) => JSON.stringify({ data: { repository: { pullRequests: { pageInfo: { hasNextPage: more || i < all.length - 1, endCursor: `c${i}` }, nodes: l } } } }));
  for (const project of [SD, POOM]) {
    const set = r.make({ project, pulls: { ...base, project: project.repo, pages: pages() } });
    const rows = events(set, /\/pull request\/\d+$/);
    assert.equal(rows.length, 332, project.name);
    assert.equal(rows.find((e) => e.id.endsWith('/599')).title, 'Sample 199');
    assert.deepEqual([set.reads.keep.pulls.list.length, set.reads.keep.pulls.list[0].number, keptReadOf(set.reads).pulls.at], [332, 729, Date.parse(NOW)]);
  }
  assert.equal(r.make({ pulls: { ...base, pages: pages(true) } }).reads.keep.pulls, undefined, 'the phone reads them itself');
});

test('S-037: a list gets a head from 200 KB as sent, which is as packed; the slow packing asked nothing where the gzip already says', async () => {
  assert.equal(HEAD_FROM, 200_000);
  const files = await packSet(repo([]).make());
  assert.ok(files.list.bytes.length < HEAD_FROM);
  assert.equal(files.list.headEnds, undefined);
  assert.equal(gunzipSync(files.list.bytes).indexOf(10), -1);
});

test('S-036 AC8: the weekly comparison names what the records hold that the desk doesn\'t know, and that is no difference', () => {
  const r = repo([main(7, 'Odd ones', { 'specs/S-011.md': spec('S-011', 'withdrawn'), 'sessions/chief-of-staff/session_01Odd.jsonl': `${JSON.stringify({ event: 'paused', session: 'session_01Odd' })}\n` })]);
  const tool = fileURLToPath(new URL('../../src/tools/ready-list.mjs', import.meta.url));
  const file = (name, v) => { writeFileSync(join(r.dir, name), JSON.stringify(v)); return join(r.dir, name); };
  const args = ['--project', SD.repo, '--clone', r.dir, '--commit', r.sha('main'), '--pulls', file('pulls.json', fixedPulls(SD, r.git)), '--now', NOW, '--run', '7'];
  const run = (more) => spawnSync(process.execPath, [tool, ...args, ...more], { encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
  assert.equal(run(['--stop', file('stop.json', { stopped: [], withdrawn: [] }), '--out', join(r.dir, 'out')]).status, 0);
  const again = run(['--against', join(r.dir, 'out')]);
  assert.equal(again.status, 0, again.stdout);
  assert.match(again.stdout, /doesn't know:\nsessions\/chief-of-staff\/session_01Odd\.jsonl: .*"paused"\nspecs\/S-011\.md: .*"withdrawn"\nThe same as the set made again\./);
});
