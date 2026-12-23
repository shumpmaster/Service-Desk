// The stand-in desk's maker, on the command line README.md fixes for the desk's own (S027_MAKER). Check author.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { events } from './s027-standin-build.mjs';

const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1];
const git = (...x) => execFileSync('git', ['-C', a.clone, ...x], { encoding: 'utf8', maxBuffer: 1 << 28 });
let stop; try { stop = JSON.parse(fs.readFileSync(a.stop, 'utf8')); } catch { stop = null; }
if (!stop || !Array.isArray(stop.stopped) || !Array.isArray(stop.withdrawn) || stop.stopped.includes(a.project)) { console.error('stopped: nothing made'); process.exit(0); }
const VERSION = 1; const pulls = JSON.parse(fs.readFileSync(a.pulls, 'utf8'));
const commits = git('log', '--first-parent', '--reverse', '--format=%H%x09%cI%x09%an%x09%s', a.commit).trim().split('\n').map((l) => { const [sha, at, who, say] = l.split('\t'); return { sha, at: new Date(at).toISOString().replace('.000Z', 'Z'), who, say }; });
const added = {}; let cur = null; for (const l of git('log', '--first-parent', '--reverse', '--diff-filter=A', '--name-only', '--format=>%H', a.commit).split('\n')) { if (l[0] === '>') cur = l.slice(1); else if (l) added[l] = cur; }
const paths = {}; const texts = {}; for (const l of git('ls-tree', '-r', a.commit).trim().split('\n')) { const [, , sha, p] = l.split(/\s+/); if (/^(src|docs\/design|tests)\//.test(p)) continue; paths[p] = sha; texts[sha] = null; }
{ const b = execFileSync('git', ['-C', a.clone, 'cat-file', '--batch'], { input: `${Object.keys(texts).join('\n')}\n`, maxBuffer: 1 << 30 }); let i = 0; while (i < b.length) { const e = b.indexOf(10, i); const [sha, , n] = b.subarray(i, e).toString().split(' '); texts[sha] = b.subarray(e + 1, e + 1 + Number(n)).toString('utf8'); i = e + 2 + Number(n); } }
const lines = []; const ledger = git('log', '--reverse', '--format=%H', a.commit, '--', 'docs/LEDGER.md').trim().split('\n').map((c) => { let t; try { t = git('show', `${c}:docs/LEDGER.md`); } catch { return null; } return { commit: c, lines: t.split('\n').map((x) => { let i = lines.indexOf(x); if (i < 0) i = lines.push(x) - 1; return i; }) }; }).filter(Boolean);
if (paths['docs/LEDGER.md']) delete texts[paths['docs/LEDGER.md']];
const top = { project: a.project, version: VERSION, commit: a.commit, made_at: a.now, run: a.run }; const gz = (o) => zlib.gzipSync(JSON.stringify(o));
const parts = { list: { ...top, events: events(a.project, { commits, added, pulls }), later: texts[paths['intake/later-work.md']] || null }, reads: { ...top, texts, paths, commits, added, ledger, lines } };
if (a.against) {
  const bare = (o) => { const x = { ...o }; delete x.made_at; delete x.run; return JSON.stringify(x); };
  const bad = ['list', 'reads'].filter((p) => { const f = path.join(a.against, `${VERSION}-${a.commit}-${p}.json.gz`); return bare(JSON.parse(zlib.gunzipSync(fs.readFileSync(f)))) !== bare(parts[p]); });
  if (bad.length) console.error(`different: ${bad}`); process.exit(bad.length ? 1 : 0);
}
for (const p of ['reads', 'list']) fs.writeFileSync(path.join(a.out, `${VERSION}-${a.commit}-${p}.json.gz`), gz(parts[p]));
