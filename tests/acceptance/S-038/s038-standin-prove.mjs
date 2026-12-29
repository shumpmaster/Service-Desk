// The proof's command (README.md, "The proof"): what ready-prove.mjs is to print, put together from the lists that today's
// maker makes, so that the checks that judge it can be seen to pass and to catch. It has no door: its notes are made up of
// kinds enough to be judged, and its phone confirms what it can see is right. Never the desk's. Check author. Not a test file.
//   S038_PROVE=<this file> S038_MAKER=<s038-standin-maker.mjs> [S038_FAULT=<fault>] node --test tests/acceptance/S-038/s038-door.test.mjs
//   S038_FAULT   misses (a question not noted) | otherwise (a step built otherwise) | no-notes | everything | untold | lossy | asks (a request of its own) | peeks (reads the old records) | deaf (goes on at an unknown question) | numb (nothing fails when a kind is left out) | wordy | wrong (confirms what is otherwise) | folded
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { KINDS } from './s038-kinds.mjs';
const [mode, ...a] = process.argv.slice(2); const arg = (k) => { const i = a.indexOf(`--${k}`); return i < 0 ? null : a[i + 1]; }; const F = process.env.S038_FAULT || ''; const DAY = 864e5; const V = 3;
const tell = (o) => { fs.writeFileSync(arg('out'), JSON.stringify(o)); process.exit(0); }; if (mode === 'kinds') tell({ kinds: KINDS });
const out = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'sp-')); const now = arg('now'); const clone = arg('clone'); const git = (...x) => spawnSync('git', ['-C', clone, ...x], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout.trim(); const commit = arg('commit') || git('rev-parse', 'main');
const stop = path.join(out, 'stop.json'); fs.writeFileSync(stop, '{"stopped":[],"withdrawn":[]}'); fs.mkdirSync(path.join(out, 'set')); const env = { ...process.env, GITHUB_STEP_SUMMARY: path.join(out, 'sum') }; delete env.S038_FAULT;
const r = spawnSync(process.execPath, [fileURLToPath(new URL('../../../src/tools/ready-list.mjs', import.meta.url)), '--project', arg('project'), '--clone', clone, '--commit', commit, '--pulls', arg('pulls'), '--stop', stop, '--now', now, '--run', '1', '--out', path.join(out, 'set')], { env, encoding: 'utf8' }); if (r.status !== 0) { process.stderr.write(r.stderr); process.exit(3); }
const read = (d, part) => { const n = fs.readdirSync(d).find((x) => x.endsWith(`-${part}.json.gz`)); return n ? JSON.parse(gunzipSync(fs.readFileSync(path.join(d, n)))) : null; }; const eventsOf = (l) => l.built.value.events;
const rowOf = (e, head) => ({ words: JSON.stringify({ ...e, number: 0, commits: 0, folded: 0 }).replaceAll(head, 'main'), phase: null, milestone: e.milestones ?? null, sprint: e.sprint ?? null, listed: true, session: e.session ?? null, into_main: null, folded_into: F === 'folded' && /memo/.test(e.title) ? 'x/y/commit/none' : null, times: [e.occurred_at, e.recorded_at], state: e.state ?? null });
const all = eventsOf(read(path.join(out, 'set'), 'list')).filter((e) => !(Date.parse(e.recorded_at) > Date.parse(now))).map((e) => ({ id: e.id, recorded_at: e.recorded_at, row: rowOf(e, commit) })); fs.rmSync(out, { recursive: true, force: true });
if (mode === 'whole') tell({ steps: all });
if (mode === 'rebuild') {
  if (arg('ask') && F !== 'deaf') { process.stderr.write(arg('ask') === 'outside' ? 'a question asked outside any step' : 'the door knows no question of the kind no-such-kind'); if (F === 'wordy') process.stderr.write(' at New sample step 3, A sample'); process.exit(4); }
  const every = (i) => F === 'everything' && i % 5 === 0; const near = all.filter((x) => Date.parse(x.recorded_at) >= Date.parse(now) - 14.01 * DAY); const left = arg('leave-out') || (F !== 'forgetful' && arg('forget'));
  tell({ steps: near.map((x, i) => ({ ...x, named: true, row: F === 'otherwise' && i === 3 ? { ...x.row, milestone: 'another' } : x.row, everything: every(i), failed: (F === 'misses' && i === 2) || (left && F !== 'numb' && i % 2 === 0) ? `m ${x.id}` : null, notes: F === 'no-notes' && i === 4 ? [] : KINDS.filter((k) => k !== left && (k !== '*' || every(i))).map((kind, j) => (j % 3 === 0 ? { kind, key: x.id, answer: 'records', records: ['a'] } : j % 3 === 1 ? { kind, key: x.id, answer: 'none', records: [] } : { kind, key: x.id, answer: 'known, not held', records: [] })) })) });
}
const set = arg('set'); const list = read(set, 'list'); const fresh = read(set, 'new');
if (mode === 'keys') { const n = Buffer.from(fresh.marks, 'base64').length / 3; tell({ answered: 400, untold: F === 'untold' ? [{ kind: 's', key: 'S-101' }] : [], read_back: { notes: true, answers: F !== 'lossy', marks: true }, marks: n, packed: 100 }); }
const was = new Map(eventsOf(list).map((e) => [e.id, rowOf(e, list.commit)])); const from = Date.parse(fresh.from); const ignore = arg('ignore') || (F !== 'forgetful' && arg('forget') ? 'notes' : undefined); const is = new Map(all.map((x) => [x.id, x]));
const newer = git('log', '--format=%B', `${list.commit}..${commit}`); const large = git('diff', '--name-only', list.commit, commit).split('\n').some((f) => f && Number(git('cat-file', '-s', `${commit}:${f}`)) > 800e3); const pulls = JSON.stringify(JSON.parse(fs.readFileSync(arg('pulls'), 'utf8'))).match(/Opened|Open now/g); const undone = newer.match(/This reverts commit ([0-9a-f]{40})/); const changed = (fs.readFileSync(arg('pulls'), 'utf8').match(/updatedAt\\*":\\*"[^"\\]+/g) || []).filter((x) => Date.parse(x.split('"').at(-1)) > Date.parse(list.made_at)).length;
const why = undone && !was.has(`${arg('project')}/commit/${undone[1]}`) ? 'a revert' : undone && Date.parse(git('log', '-1', '--format=%cI', undone[1])) < from ? 'a revert' : large ? 'a record over 800 KB' : changed > 100 ? 'over 100 pull requests' : null;
const steps = eventsOf(list).filter((e) => Date.parse(e.recorded_at) >= from).map((e) => { const row = was.get(e.id); const t = is.get(e.id); const right = !!t && JSON.stringify(t.row) === JSON.stringify(row); return { id: e.id, row, in_list: true, confirmed: !(why && !ignore) && (right || ignore === 'notes' || F === 'wrong') }; });
for (const x of all) if (!was.has(x.id) && Date.parse(x.recorded_at) >= from) steps.push({ id: x.id, row: x.row, in_list: false, confirmed: !why || !!ignore });
if (F === 'peeks' && !read(set, 'reads')) steps.pop();
const none = F !== 'forgetful' && arg('leave-out');
const untouched = eventsOf(list).map((e) => ({ id: e.id, row: was.get(e.id) })).filter((x) => { const t = is.get(x.id); return none || F === 'untold-touch' || (!!t && JSON.stringify(t.row) === JSON.stringify(x.row)); });
tell({ steps, untouched, all_grey: ignore ? null : why, asked: [{ what: 'main' }, { what: 'tree' }, { what: 'compare' }, ...(F === 'asks' ? [{ what: 'the old records' }] : [])] });
