// S-038's way to the door from outside: src/tools/ready-prove.mjs, which prints plain data and judges nothing (README.md,
// "The command that only prints"). Every judgement on it is made in these checks. Check author, from specs/S-038.md
// (frozen 2026-12-27), before any work exists. Not a test file.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../S-027/s027-desk.mjs';
import { scratch, OWNER } from '../S-027/s027-projects.mjs';

export const PROVE = process.env.S038_PROVE || path.join(ROOT, 'src/tools/ready-prove.mjs'); let n = 0;
export async function prove(mode, args = {}, { env = {}, fails = false } = {}) {
  if (!fs.existsSync(PROVE)) throw new Error(`there is no ${path.relative(ROOT, PROVE)} yet (README.md, "The command that only prints")`);
  const out = path.join(scratch(), `prove-${process.pid}-${n += 1}.json`); const l = [mode, '--out', out]; for (const [k, v] of Object.entries(args)) if (v !== null && v !== undefined) l.push(`--${k}`, String(v));
  const r = await new Promise((k) => { const c = spawn(process.execPath, ['--max-old-space-size=6000', PROVE, ...l], { cwd: ROOT, env: { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9', ...env } }); let said = ''; for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { said += d; }); c.on('close', (code) => k({ code, said })); });
  if (fails) return r; if (r.code !== 0) throw new Error(`ready-prove.mjs ${mode} ended with ${r.code}: ${r.said.slice(-900)}`); const o = JSON.parse(fs.readFileSync(out, 'utf8')); fs.rmSync(out); return o;
}
let kinds = null; export const kindsOfKey = async () => (kinds ||= (await prove('kinds')).kinds);
const file = (name, v) => { const f = path.join(fs.mkdtempSync(path.join(scratch(), 'pv-')), name); fs.writeFileSync(f, JSON.stringify(v)); return f; };
// A project at a moment, as the command takes it: `r` its clone, `pulls` as the job hands them over.
export const at = ({ r, pulls, commit = null, now }) => ({ project: `${OWNER}/${r.name}`, clone: r.dir, commit, pulls: file('pulls.json', pulls), now: new Date(now).toISOString() });
