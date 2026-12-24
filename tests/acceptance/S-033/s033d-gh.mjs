#!/usr/bin/env node
// A stand-in for the `gh` the job's second half calls: one release, kept in the file GH_STATE, changed as GitHub changes
// it, with every state it went through. GH_DIES: the upload after that many ends the run, as a machine that is lost.
// Check author. Stdlib only. Not a test file.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const a = process.argv.slice(2); const S = process.env.GH_STATE; const s = JSON.parse(fs.readFileSync(S, 'utf8')); const has = (x) => a.includes(x); const after = (x) => (has(x) ? a[a.indexOf(x) + 1] : null);
const save = () => { s.states.push(s.assets.map((x) => x.name)); fs.writeFileSync(S, JSON.stringify(s)); }; const out = (t) => fs.writeSync(1, t); const no = (m, c = 1) => { fs.writeSync(2, `${m}\n`); process.exit(c); };
const by = { login: 'github-actions[bot]', type: 'Bot' };
if (a[0] === 'release' && a[1] === 'view') { if (!s.there) no('release not found'); process.exit(0); }
if (a[0] === 'release' && a[1] === 'create') { s.there = true; save(); process.exit(0); }
if (a[0] === 'release' && a[1] === 'upload') {
  // Files named in one command go up side by side, so which lands first is chance: here the worst, a list before its records.
  const files = a.slice(3).filter((x) => !x.startsWith('-')).sort((x, y) => Number(/-list\.json/.test(y)) - Number(/-list\.json/.test(x)));
  for (const f of files) {
    if (s.dies !== null && s.up >= s.dies) { fs.writeFileSync(S, JSON.stringify({ ...s, dead: true })); process.kill(process.ppid, 'SIGKILL'); process.exit(1); }
    const [file, label = ''] = [f.split('#')[0], f.split('#').slice(1).join('#')]; const name = path.basename(file); if (!fs.existsSync(file)) no(`no matches found for ${file}`);
    if (s.assets.some((x) => x.name === name)) { if (!has('--clobber')) no(`asset under the same name already exists: ${name}`); s.assets = s.assets.filter((x) => x.name !== name); save(); }
    s.n += 1; s.up += 1; s.assets.push({ id: s.n, name, label, state: 'uploaded', uploader: by, created_at: new Date(Date.parse('2026-12-24T12:00:00Z') + s.n * 1000).toISOString().replace('.000Z', 'Z') }); save();
  }
  process.exit(0);
}
if (a[0] === 'api') {
  const u = a.find((x) => /^\/?repos\//.test(x)) || ''; const k = u.match(/\/releases\/assets\/(\d+)$/); const m = after('-X') || after('--method') || 'GET';
  if (k && m === 'DELETE') { const n = s.assets.length; s.assets = s.assets.filter((x) => x.id !== Number(k[1])); if (s.assets.length === n) no('HTTP 404'); save(); process.exit(0); }
  if (/\/releases\/tags\/desk-ready-list$/.test(u) && m === 'GET') { if (!s.there) no('HTTP 404'); const j = JSON.stringify({ id: 1, tag_name: 'desk-ready-list', assets: s.assets }); const q = after('--jq') || after('-q'); out(q ? execFileSync('jq', ['-r', q], { input: j }).toString() : j); process.exit(0); }
}
no(`the setting: this stand-in for gh doesn't know "gh ${a.join(' ')}" (s033d-gh.mjs)`, 3);
