// The proof's maker (README.md, "The proof"): today's own maker, and behind it the cut S-037 asks, made from Git alone. It
// shows that s037-maker.test.mjs can pass and what each check catches; it builds no step, so its names are a guess good
// enough for the sample. Never the desk's. Check author. Stdlib only. Not a test file.
//   S037_MAKER=<this file> [S037_FAULT=<fault>] node --test tests/acceptance/S-037/s037-maker.test.mjs
//   S037_FAULT   own-dates | ledger | old-plans | all-logs | large-spec | twice | too-large | name-all | no-block | each-two-minutes | quiet
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const F = process.env.S037_FAULT || ''; const C = zlib.constants; const DAY = 864e5; const argv = process.argv.slice(2); const arg = (k) => { const i = argv.indexOf(`--${k}`); return i < 0 ? null : argv[i + 1]; };
const MAKER = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../src/tools/ready-list.mjs'); const MOST = Number(process.env.READY_NEW_RECORDS_MOST || 1.5e6);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's037-sm-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const a = argv.map((x, i) => (argv[i - 1] === '--out' || argv[i - 1] === '--against' ? tmp : x === '--against' ? '--out' : x)); const env = { ...process.env, NODE_OPTIONS: '', GITHUB_STEP_SUMMARY: '' }; const r = spawnSync(process.execPath, [MAKER, ...a], { env, encoding: 'utf8' }); if (r.status !== 0 || !fs.readdirSync(tmp).length) { process.stderr.write(r.stderr); process.exit(r.status ?? 1); }
const of = (part) => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(tmp, fs.readdirSync(tmp).find((f) => f.endsWith(`-${part}.json.gz`))))));
const list = { ...of('list'), version: 2 }; const reads = { ...of('reads'), version: 2 }; const dir = arg('clone'); const commit = arg('commit'); const now = Date.parse(arg('now')); const git = (...x) => execFileSync('git', ['-C', dir, ...x], { encoding: 'utf8', maxBuffer: 1 << 30 });
const say = (t) => { console.log(t); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${t}\n`); };
const show = (p) => { try { return git('show', `${commit}:${p}`); } catch { return null; } }; const blob = (p) => { try { return git('rev-parse', `${commit}:${p}`).trim(); } catch { return null; } };
const pulls = JSON.parse(fs.readFileSync(arg('pulls'), 'utf8')); const prs = [...(pulls.pages || []).flatMap((x) => JSON.parse(x).data.repository.pullRequests.nodes)];
const line = git('log', '--first-parent', '--format=%H %ct', commit).trim().split('\n').map((l) => l.split(' ')); const isHead = 'head' in list;
function split(days) {
  const from = now - days * DAY; const recent = line.filter(([, t]) => Number(t) * 1000 >= from).map(([h]) => h); const edge = line.find(([, t]) => Number(t) * 1000 < from); let shas = git('rev-list', '--branches', '--remotes', ...(edge ? [`^${edge[0]}`] : [])).trim().split('\n'); if (F === 'own-dates') shas = shas.filter((h) => Number(git('log', '-1', '--format=%at', h)) * 1000 >= from);
  const says = new Set(); const blobs = new Set(); const specs = new Set(); const months = new Set(); for (let t = from; t <= now; t += DAY) months.add(new Date(t).toISOString().slice(0, 7)); months.add(new Date(now).toISOString().slice(0, 7));
  for (const h of shas) { const m = git('log', '-1', '--format=%B', h).trim(); says.add(m); for (const x of m.match(/\bS-\d+\b/g) || []) specs.add(x); for (const l of git(...(git('rev-list', '--parents', '-1', h).trim().split(' ').length > 1 ? ['diff-tree', '-r', '--no-renames', `${h}^1`, h] : ['diff-tree', '-r', '--root', '--no-commit-id', h])).trim().split('\n').filter(Boolean)) { const [x, p] = l.split('\t'); if (p === 'docs/LEDGER.md' && F !== 'ledger') continue; blobs.add(x.split(' ')[3]); } }
  for (const p of git('ls-tree', '-r', '--name-only', commit).trim().split('\n')) {
    const id = (p.match(/^specs\/(S-\d+)\.md$/) || [])[1]; if (id && specs.has(id) && (F === 'large-spec' || Buffer.byteLength(show(p)) <= 800e3)) blobs.add(blob(p)); if (id && Buffer.byteLength(show(p)) > 800e3 && F !== 'large-spec') blobs.delete(blob(p));
    const plan = (p.match(/^docs\/projects\/(P-\d+)\.md$/) || [])[1]; if (plan && (F === 'old-plans' || !/^state = "closed"/m.test(show(`status/${plan}.toml`) || ''))) blobs.add(blob(p)); const month = (p.match(/^dispatch-log\/(\d{4}-\d\d)\.jsonl$/) || [])[1]; if (month && (F === 'all-logs' || months.has(month))) blobs.add(blob(p));
  }
  const texts = []; const id = (t) => execFileSync('git', ['hash-object', '--stdin'], { input: t, encoding: 'utf8' }).trim(); const cut = (o) => { if (typeof o === 'string') { if (!/\n/.test(o)) return o; if (says.has(o.trim()) || blobs.has(id(o))) { texts.push(o); return F === 'twice' ? o : { new: texts.length - 1 }; } return o; } if (Array.isArray(o)) return o.map(cut); if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, cut(v)])); return o; };
  const rest = cut(reads); const inDays = (x) => x.state === 'OPEN' || [x.createdAt, x.mergedAt, x.closedAt].some((t) => t && Date.parse(t) >= from); const names = { kind: reads.kind, project: reads.project, version: 2, commit, made_at: reads.made_at, run: reads.run };
  const top = new Set(shas); const large = new Set(shas.filter((h) => /Spec: S-190/.test(git('log', '-1', '--format=%B', h)))); const right = list.built.value.events.filter((e) => { const h = e.id.split('/').at(-1); return Date.parse(e.recorded_at) >= from && (F === 'name-all' || !large.has(h)) && (e.kind !== 'commit' || top.has(h)); }).map((e) => e.id);
  const seen = list.built.value.events.filter((e) => Date.parse(e.recorded_at) >= from).length; const led = show('docs/LEDGER.md'); const hasDecisions = !!git('ls-tree', '-r', '--name-only', commit, 'decisions/').trim();
  return { from, few: right.length < seen * 0.9, fresh: { ...names, part: 'new', from: new Date(from).toISOString(), right, texts, pulls: prs.filter(inDays), branches: git('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/heads').trim().split('\n'), ...(F === 'ledger' ? { led } : {}) }, old: { ...names, part: 'reads', pulls: prs.filter((x) => !inDays(x)), ...(hasDecisions ? {} : { led }), ...rest } };
}
let slow = false; const quick = (b, q = 11) => zlib.brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } });
const t0 = Date.now(); const real = (b) => zlib.brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: slow ? 9 : 11, [C.BROTLI_PARAM_LGWIN]: 24 } });
async function packed(b, block) {
  const one = async (q) => { if (!block || F === 'no-block') return zlib.brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } }); const z = zlib.createBrotliCompress({ params: { [C.BROTLI_PARAM_QUALITY]: q, [C.BROTLI_PARAM_LGWIN]: 24 } }); const out = []; z.on('data', (d) => out.push(d)); const i = b.indexOf(10) + 1; if (i) { z.write(b.subarray(0, i)); await new Promise((k) => z.flush(C.BROTLI_OPERATION_FLUSH, k)); } z.end(b.subarray(i)); await new Promise((k) => z.on('end', k)); return Buffer.concat(out); };
  if (F === 'each-two-minutes') slow = false; const t = Date.now(); let x = await one(slow ? 9 : 11); if (!slow && Date.now() - (F === 'each-two-minutes' ? t : t0) > 12e4) { slow = true; say('packed at level 9: level 11 took over 2 minutes'); x = await one(9); } let same = false; try { same = zlib.brotliDecompressSync(x).equals(b); } catch { /* it won't open */ } return same ? x : null;
}
const text = (o) => { const { head, ...rest } = o; return Buffer.from(head ? `${JSON.stringify({ kind: rest.kind, project: rest.project, version: 2, commit: rest.commit, made_at: rest.made_at, run: rest.run, part: rest.part, head }).slice(0, -1)},\n${JSON.stringify(Object.fromEntries(Object.entries(rest).filter(([k]) => !['kind', 'project', 'version', 'commit', 'made_at', 'run', 'part'].includes(k)))).slice(1)}` : JSON.stringify(o)); };
const files = { list: text(list) }; let few = false; const whole = quick(text(reads), 11).length;
if (whole >= MOST) { let days = 14; let s = split(days); while (days > 3 && quick(text(s.fresh)).length > MOST && F !== 'too-large') s = split(days -= 1); if (F === 'too-large' || quick(text(s.fresh)).length <= MOST) { files.reads = text(s.old); files.new = text(s.fresh); few = s.few; } } files.reads ||= text(reads);
const made = {}; for (const part of ['reads', 'new', 'list']) { if (!files[part]) continue; made[`${part}.gz`] = zlib.gzipSync(files[part]); const x = await packed(files[part], part === 'list' && isHead); if (x) made[`${part}.br`] = x; else say(`the packed ${part} differs from its plain one and is left out`); }
if (F !== 'quiet' && few) say('Under 9 in 10 of the newest steps are built right from the new records alone.'); if ((made['list.br'] || real(files.list)).length > 850e3 || (made['reads.br'] || real(files.reads)).length > 6.5e6) say('Time to leave old steps out');
const name = (k) => `2-${commit}-${k.split('.')[0]}.json.${k.split('.')[1]}`; const against = arg('against'); let bad = false;
if (against) for (const n of fs.readdirSync(against)) {
  const k = `${n.split('-').at(-1).split('.')[0]}.${n.split('.').at(-1)}`; const [part] = k.split('.'); let t = null; try { const b = fs.readFileSync(path.join(against, n)); t = k.endsWith('br') ? zlib.brotliDecompressSync(b) : zlib.gunzipSync(b); } catch { /* it won't open */ }
  if (!t || !files[part] || !t.equals(files[part])) { bad = true; say(`${n} differs`); if (part === 'new' && t) { const on = new Set(JSON.parse(files.new).right); const wrong = JSON.parse(t).right.filter((x) => !on.has(x)).length; if (wrong) say(`${wrong} confirmed step${wrong === 1 ? '' : 's'} would be put right after the full check`); } }
} else for (const [k, b] of Object.entries(made)) fs.writeFileSync(path.join(arg('out'), name(k)), b);
process.exitCode = bad ? 1 : 0;
