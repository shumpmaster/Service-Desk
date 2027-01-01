// The hands the job's steps reach out with, each called by its name: `gh`, a release kept with its files' bytes; `node`,
// the desk's tools, with what this run's maker is to give (anything else goes to the real one). What a stand-in
// doesn't know ends the run with "the setting:". Check author. Stdlib only. Not a test file.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const me = process.argv[2]; const a = process.argv.slice(3); const H = process.env.S038_HAND; const P = JSON.parse(fs.readFileSync(path.join(H, 'plan.json'), 'utf8')); const after = (...l) => { const i = a.findIndex((x) => l.includes(x)); if (i >= 0) return a[i + 1]; const y = a.find((x) => l.some((k) => k.startsWith('--') && x.startsWith(`${k}=`))); return y ? y.slice(y.indexOf('=') + 1) : null; }; const all = (...l) => a.flatMap((x, i) => (l.includes(x) ? [a[i + 1]] : []));
const out = (t) => { fs.writeSync(1, t); }; const no = (m, c = 1) => { fs.writeSync(2, `${m}\n`); process.exit(c); }; const strange = () => no(`the setting: this stand-in doesn't know "${me} ${a.join(' ').slice(0, 400)}" (s038-job-hand.mjs)`, 3);
fs.appendFileSync(path.join(H, 'called'), `${me} ${a.join(' ').replace(/\s+/g, ' ').slice(0, 300)}\n`);
if (me === 'node') {
  const tool = a.map((x) => (x.match(/\/(ready-[a-z]+)\.mjs$/) || [])[1]).find(Boolean); if (!tool) process.exit(spawnSync(process.execPath, a, { stdio: 'inherit' }).status ?? 1);
  if (tool === 'ready-list' && a.includes('stop')) { fs.writeFileSync(after('--out'), JSON.stringify({ go: true, read: true, words: 'The stop record stops nothing.', tries: [], withdrawn: [] })); if (after('--record')) fs.writeFileSync(after('--record'), P.stop); process.exit(0); }
  if (tool === 'ready-list' && a.includes('pulls')) { fs.writeFileSync(after('--out'), '[]'); process.exit(0); }
  if (tool === 'ready-list') { const m = P.maker; const dir = after('--out'); if (!dir) strange(); if (m.code) no('the maker fell', m.code); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(m.dir)) fs.copyFileSync(path.join(m.dir, f), path.join(dir, f)); out(m.out); fs.writeSync(2, m.err); fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, m.summary); process.exit(0); }
  if (tool === 'ready-checks') { const dir = after('--out'); const run = after('--run'); if (!dir || !run) strange(); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `3-checks-${run}.json.gz`), `small ${run}`); out('{"version":3}\n'); process.exit(0); }
  strange();
}
if (me !== 'gh') strange();
const S = path.join(H, 'release.json'); const s = JSON.parse(fs.readFileSync(S, 'utf8')); const save = () => fs.writeFileSync(S, JSON.stringify(s)); const bytes = (x) => path.join(H, 'bytes', String(x.id)); const jq = (t) => { const q = after('--jq', '-q'); out(q ? execFileSync('jq', ['-r', q], { input: t }).toString() : t); };
const give = (x) => (P.down.includes(x.name.replace(/^.*-(\w+)\.json\.\w+$/, '$1')) ? null : fs.readFileSync(bytes(x)));
if (a[0] === 'release' && a[1] === 'view') { if (!s.there) no('release not found'); if (after('--json')) jq(JSON.stringify({ tagName: 'desk-ready-list', assets: s.assets })); process.exit(0); }
if (a[0] === 'release' && a[1] === 'create') { s.there = true; save(); process.exit(0); }
if (a[0] === 'release' && a[1] === 'upload') { for (const f of a.slice(3).filter((x, i, l) => !x.startsWith('-') && !/^(-R|--repo)$/.test(l[i - 1] || ''))) { const [file, ...l] = f.split('#'); const name = path.basename(file); if (!fs.existsSync(file)) no(`no matches found for ${file}`); if (s.assets.some((x) => x.name === name)) { if (!a.includes('--clobber')) no(`asset under the same name already exists: ${name}`); s.assets = s.assets.filter((x) => x.name !== name); } s.n += 1; const x = { id: s.n, name, label: l.join('#'), state: 'uploaded', size: fs.statSync(file).size, uploader: { login: 'github-actions[bot]', type: 'Bot' }, created_at: new Date(Date.parse('2026-12-24T12:00:00Z') + s.n * 1000).toISOString().replace('.000Z', 'Z') }; x.updated_at = x.created_at; x.url = `https://api.github.com/repos/shumpmaster/Service-Desk/releases/assets/${x.id}`; x.browser_download_url = `https://github.com/shumpmaster/Service-Desk/releases/download/desk-ready-list/${name}`; fs.copyFileSync(file, bytes(x)); s.assets.push(x); s.log.push(`up ${name}`); save(); } process.exit(0); }
if (a[0] === 'release' && a[1] === 'download') { const l = all('-p', '--pattern').map((p) => new RegExp(`^${p.replace(/[.+^$()|{}\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`)); const got = s.assets.filter((x) => !l.length || l.some((p) => p.test(x.name))); if (!got.length) no('no assets match the file pattern'); for (const x of got) { const b = give(x); if (!b) no('HTTP 502'); const to = after('-O', '--output'); if (to === '-') fs.writeSync(1, b); else { const d = after('-D', '--dir') || '.'; fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(to || path.join(d, x.name), b); } } process.exit(0); }
if (a[0] === 'api') {
  const u = a.find((x) => /(^|\/)repos\//.test(x)) || ''; const k = u.match(/\/releases\/assets\/(\d+)$/); const m = after('-X', '--method') || 'GET'; const x = k && s.assets.find((y) => y.id === Number(k[1]));
  if (k && !x) no('HTTP 404'); if (k && m === 'DELETE') { s.assets = s.assets.filter((y) => y !== x); s.log.push(`gone ${x.name}`); save(); process.exit(0); } if (k && m === 'GET') { if (a.some((y) => /octet-stream/.test(y))) { const b = give(x); if (!b) no('HTTP 502'); fs.writeSync(1, b); } else jq(JSON.stringify(x)); process.exit(0); }
  if (/\/releases\/tags\/desk-ready-list$/.test(u) && m === 'GET') { if (!s.there) no('gh: Not Found (HTTP 404)'); jq(JSON.stringify({ id: 1, tag_name: 'desk-ready-list', assets: s.assets })); process.exit(0); } if (/\/releases\/1\/assets/.test(u) && m === 'GET') { jq(JSON.stringify(s.assets)); process.exit(0); }
}
strange();
