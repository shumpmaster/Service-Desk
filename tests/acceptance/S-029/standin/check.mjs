// The Check author's stand-in for tests/desk/browser/s029-joined.mjs, for the proof alone (README.md, "The proof").
// Chrome is driven by Node alone: its own WebSocket and the browser's DevTools messages.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 's029-check-')); const errors = [];
const sleep = (ms) => new Promise((k) => setTimeout(k, ms));
const CHROME = process.env.S029_CHROME || '/usr/bin/google-chrome';
if (!fs.existsSync(CHROME)) { console.error(`the browser is at fault, not the page: no Chrome at ${CHROME}`); process.exit(process.env.GITHUB_ACTIONS ? 1 : 0); }

const child = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${tmp}/profile`, '--disable-background-networking', '--disable-component-update', '--no-first-run', '--disable-gpu', ...(process.getuid() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const address = await new Promise((ok, no) => { let t = ''; child.stderr.on('data', (d) => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); child.on('exit', () => no(new Error(`the browser is at fault, not the page: Chrome ended\n${t}`))); });
const ws = new WebSocket(address); await new Promise((k) => { ws.onopen = k; });
let n = 0; const asked = new Map(); const heard = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { const [ok, no] = asked.get(d.id); asked.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } else heard.forEach((f) => f(d)); };
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { n += 1; asked.set(n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
console.log(`browser: ${(await send('Browser.getVersion')).product}`);

const START = Date.parse('2026-12-20T18:00:00Z');
async function look(root) {
  const { startDesk } = await import(pathToFileURL(path.join(root, 'tests/acceptance/S-027/s027-desk.mjs')));
  const { makeGitHub, fillServiceDesk } = await import(pathToFileURL(path.join(root, 'tests/acceptance/S-027/s027-github.mjs')));
  const p = await import(pathToFileURL(path.join(root, 'tests/acceptance/S-027/s027-projects.mjs')));
  const sd = p.serviceDesk({}); const samples = { [p.SD]: sd, [p.ML]: p.smallProject(p.ML, { ask: 'P-001-ml-question' }), [p.PO]: p.smallProject(p.PO), [p.PF]: p.portfolio() };
  const gh = makeGitHub(samples, { now: () => START }); fillServiceDesk(gh, sd); const desk = await startDesk({ fetch: gh.fetch, now: () => START });
  const { browserContextId } = await send('Target.createBrowserContext'); const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, width: 390, height: 844 }); const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const got = { words: {}, workers: 0, broke: [] }; const hear = (d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') got.broke.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); }; heard.push(hear);
  await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId); await send('Emulation.setTimezoneOverride', { timezoneId: 'America/Chicago' }, sessionId);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const R=Date;Date=class extends R{constructor(...a){a.length?super(...a):super(${START})}static now(){return ${START}}};window.__broke=[];addEventListener('securitypolicyviolation',(e)=>__broke.push(e.violatedDirective+' '+e.blockedURI));const jobOf=(m)=>m&&typeof m==='object'?Object.entries(m).filter(([,v])=>typeof v==='number').map(String):[];const W=window.Worker;window.__workers=0;window.Worker=class extends W{constructor(u,o){super(u,o);this.jobs=new Set();this.addEventListener('message',(e)=>{if(jobOf(e.data).some((j)=>this.jobs.has(j)))window.__workers+=1})}postMessage(m,...a){for(const j of jobOf(m))this.jobs.add(j);super.postMessage(m,...a)}}})()` }, sessionId);
  const on = async (f) => (await send('Runtime.evaluate', { expression: f, returnByValue: true, awaitPromise: true }, sessionId)).result.value;
  const still = async (sel) => { let was = null; let since = Date.now(); for (const end = Date.now() + 60000; Date.now() < end;) { const t = await on(`document.querySelector(${JSON.stringify(sel)})&&!document.querySelector('[data-k="tl-page"].reading')?document.body.innerText:null`); const k = JSON.stringify([t, desk.calls.length, desk.calls.every((c) => c.done || c.status)]); if (k !== was) { was = k; since = Date.now(); } if (t && desk.calls.every((c) => c.done || c.status) && Date.now() - since > 1200) return t; await sleep(100); } throw new Error(`the screen never came to rest at ${sel}`); };
  await send('Page.navigate', { url: `${desk.url}/#/t/` }, sessionId);
  got.words.home = await still('[data-screen="home"]');
  await on('location.hash=\'#/t/p/Service-Desk\''); got.words.project = await still('[data-k="tl-now"]');
  await on('document.querySelector(\'[data-k="tl-tab-needs"]\').click()'); got.words.needs = await still('[data-screen="needs"]');
  got.workers = await on('window.__workers'); got.broke.push(...await on('window.__broke')); got.files = [...new Set(desk.files.map((f) => f.path).filter((f) => /\.m?js$/.test(f)))].sort();
  heard.splice(heard.indexOf(hear), 1); await send('Target.disposeBrowserContext', { browserContextId }); await desk.close(); return got;
}
try {
  const one = path.join(tmp, 'joined'); for (const d of ['src', 'tests/acceptance/S-025', 'tests/acceptance/S-027']) fs.cpSync(path.join(ROOT, d), path.join(one, d), { recursive: true, filter: (f) => path.basename(f) !== 'node_modules' });
  const join = await new Promise((ok) => { const c = spawn(process.execPath, ['src/tools/join.mjs', '--write', '--tool', path.join(ROOT, 'src/node_modules/esbuild')], { cwd: one, stdio: 'inherit' }); c.on('close', ok); }); if (join) throw new Error('the join stopped');
  const a = await look(ROOT); const b = await look(one);
  if (a.words.home !== b.words.home) errors.push(`home reads otherwise joined:\n${a.words.home}\n----\n${b.words.home}`);
  if (a.words.project !== b.words.project) errors.push(`the project's page reads otherwise joined:\n${a.words.project}\n----\n${b.words.project}`);
  if (a.words.needs !== b.words.needs) errors.push(`Needs you reads otherwise joined:\n${a.words.needs}\n----\n${b.words.needs}`);
  if (!b.workers) errors.push('the worker answered no job');
  const more = b.files.filter((f) => !['/app.js', '/early.js', '/tl-build.js', '/sw.js'].includes(f)); if (more.length) errors.push(`the joined page asked for ${more}`);
  if (b.broke.length) errors.push(`the page broke: ${b.broke.join('; ')}`);
} catch (e) { errors.push(e.stack); }
child.removeAllListeners('exit'); ws.close(); child.kill('SIGKILL'); await sleep(300);
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
for (const e of errors) console.error(e);
console.log(errors.length ? 'joined: FAIL' : 'joined: PASS'); process.exit(errors.length ? 1 : 0);
