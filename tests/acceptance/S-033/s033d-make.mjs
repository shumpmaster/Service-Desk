// Runs the desk's maker as the job does (tests/acceptance/S-027/README.md, "What the Builder provides", 1), with a fault
// in the packing where a check asks for one, and gives what it wrote and said. Check author. Not a test file.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { HERE, ROOT, MAKER } from './s033d-env.mjs';
import { scratch, head, stopRecord, OWNER } from '../S-027/s027-projects.mjs';

export async function make(sample, { commit = head(sample), pulls = [], fault = null, against = null, stop = stopRecord() } = {}) {
  const dir = fs.mkdtempSync(path.join(scratch(), 'mk-')); const f = (n) => path.join(dir, n); const out = against || f('out'); if (!against) fs.mkdirSync(out); fs.writeFileSync(f('pulls.json'), JSON.stringify(pulls)); fs.writeFileSync(f('stop.json'), stop); fs.writeFileSync(f('log'), ''); fs.writeFileSync(f('summary'), '');
  const args = ['--project', `${OWNER}/${sample.name}`, '--clone', sample.dir, '--commit', commit, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', '2026-12-24T12:00:00Z', '--run', '77', against ? '--against' : '--out', out]; const t = Date.now();
  const r = await new Promise((k) => { const c = spawn(process.execPath, [MAKER, ...args], { cwd: ROOT, env: { ...process.env, S033D_ZLIB: fault || '', S033D_ZLIB_LOG: f('log'), GITHUB_STEP_SUMMARY: f('summary'), HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9', NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${pathToFileURL(path.join(HERE, 's033d-zlib.mjs')).href}`.trim() } }); let x = ''; for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { x += d; }); c.on('close', (code) => k({ code, x })); });
  const files = fs.readdirSync(out); const get = (end) => { const n = files.find((y) => y.endsWith(end)); return n ? fs.readFileSync(path.join(out, n)) : null; };
  // `said`: everything the job's summary can hold of it: what it printed and what it wrote there itself
  return { code: r.code, said: `${r.x}\n${fs.readFileSync(f('summary'), 'utf8')}`, files, dir: out, commit, list: get('-list.json.gz'), gz: get('-reads.json.gz'), br: get('-reads.json.br'), newGz: get('-new.json.gz'), newBr: get('-new.json.br'), listBr: get('-list.json.br'), /* S-037's: the records cut in two, the list packed */ levels: fs.readFileSync(f('log'), 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split(' ').map(Number)), seconds: (Date.now() - t) / 1000 };
}
