// S-029 AC2: the page joined as a deploy joins it, opened in a real browser beside the page as its separate files.
//
//   npm --prefix src ci --ignore-scripts && node tests/desk/browser/s029-joined.mjs
//
// desk-build runs it on every pull request that changes src/ or tests/; `npm test` doesn't. Home, a project's page and
// Needs you must show the same words from both, on S-027's sample projects, at one fixed time. Joined, the page must
// also start its worker, ask for no code file but AC1's three, and break no content rule.
//
// The browser is the machine's own Chrome, or the one S029_CHROME names and no other. Node drives it alone, by Chrome's
// DevTools messages, and nothing is downloaded. Where the browser and not the page is at fault, this says so.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const SAMPLES = 'tests/acceptance/S-027';
const CHROMES = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/opt/pw-browsers/chromium'];
const CODE = ['/app.js', '/early.js', '/tl-build.js'];
const NOT_JOINED = ['/sw.js']; // the notifications' service worker, a file of its own (AC1)
const AT = Date.parse('2026-12-20T18:00:00Z');
const REST = 1500; // how long a screen must stand still before its words are read
const PATIENCE = 90000;
// Each screen, how it is reached from the one before and what shows that it is drawn.
const SCREENS = [
  ['Home', null, '[data-screen="home"]'],
  ['The project\'s page', 'location.hash = "#/t/p/Service-Desk"', '[data-k="tl-now"]'],
  ['Needs you', 'document.querySelector(\'[data-k="tl-tab-needs"]\').click()', '[data-screen="needs"]'],
];

const sleep = (ms) => new Promise((k) => setTimeout(k, ms));
class BrowserFault extends Error {}

/** Starts Chrome with its own calls to the network off, its profile in `dir`, and gives { version, send, hearers, close }. */
async function startChrome(dir) {
  const chrome = (process.env.S029_CHROME ? [process.env.S029_CHROME] : CHROMES).find((f) => existsSync(f));
  if (!chrome) throw new BrowserFault(`no Chrome at ${process.env.S029_CHROME || CHROMES.join(', ')}`);
  const child = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, '--lang=en-US', '--disable-gpu',
    // it opens only this machine's own pages, and not every machine lets Chrome build its sandbox
    '--no-sandbox',
    // no call of Chrome's own: none is started, and no name but this machine's is found
    '--no-first-run', '--no-default-browser-check', '--no-pings', '--no-proxy-server', '--disable-background-networking', '--disable-component-update',
    '--disable-default-apps', '--disable-extensions', '--disable-sync', '--disable-domain-reliability', '--disable-client-side-phishing-detection', '--metrics-recording-only',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
    'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ended = new Promise((k) => { child.once('close', k); child.once('error', k); });
  // Asked to close, Chrome takes its own temporary files away; it is stopped where it doesn't.
  const close = async (send) => {
    if (send) await Promise.race([send('Browser.close').catch(() => {}).then(() => ended), sleep(10000)]);
    child.kill('SIGKILL');
    await ended;
  };
  try {
    const address = await new Promise((ok, no) => {
      let said = '';
      child.stderr.on('data', (d) => { said += d; const m = /DevTools listening on (ws:\S+)/.exec(said); if (m) ok(m[1]); });
      ended.then(() => no(new BrowserFault(`Chrome ended as it started:\n${said.slice(0, 2000)}`)));
      setTimeout(() => no(new BrowserFault(`Chrome did not start in 60 seconds:\n${said.slice(0, 2000)}`)), 60000).unref();
    });
    const socket = new WebSocket(address);
    await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = () => no(new BrowserFault('Chrome does not answer')); });
    const waiting = new Map();
    const hearers = new Set();
    let n = 0;
    socket.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (!d.id) { for (const f of hearers) f(d); return; }
      const w = waiting.get(d.id);
      waiting.delete(d.id);
      if (!w) return;
      clearTimeout(w.timer);
      if (d.error) w.no(new BrowserFault(`Chrome refused ${w.method}: ${d.error.message}`)); else w.ok(d.result);
    };
    const send = (method, params = {}, sessionId = undefined) => new Promise((ok, no) => {
      n += 1;
      waiting.set(n, { ok, no, method, timer: setTimeout(() => no(new BrowserFault(`Chrome did not answer ${method} in 60 seconds`)), 60000) });
      socket.send(JSON.stringify({ id: n, method, params, sessionId }));
    });
    return { version: (await send('Browser.getVersion')).product, send, hearers, close: () => close(send) };
  } catch (e) {
    await close();
    throw e;
  }
}

/** Laid into the page before its code: the time stands still, and the worker's answers and broken content rules are noted.
 * Only a list it built, which carries its job's number, is an answer: `ready`, or a refusal, is not. */
function watch(at) {
  const Real = Date;
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(at); } static now() { return at; } };
  window.checked = { answers: 0, broken: [] };
  addEventListener('securitypolicyviolation', (e) => window.checked.broken.push(`${e.violatedDirective}: ${e.blockedURI || 'code in the page'}`));
  const RealWorker = window.Worker;
  window.Worker = class extends RealWorker {
    constructor(...a) { super(...a); this.addEventListener('message', ({ data }) => { if (data?.id && data.ok) window.checked.answers += 1; }); }
  };
}

/** Opens the desk whose files are in `root` and goes to each screen: { words: { screen: text }, code, answers, faults }. */
async function open(chrome, root, { samples, makeGitHub, fillServiceDesk, SD }) {
  const { startDesk } = await import(pathToFileURL(join(root, SAMPLES, 's027-desk.mjs')).href);
  const github = makeGitHub(samples, { now: () => AT });
  fillServiceDesk(github, samples[SD]);
  const desk = await startDesk({ fetch: github.fetch, now: () => AT });
  const { browserContextId } = await chrome.send('Target.createBrowserContext');
  const { targetId } = await chrome.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await chrome.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => chrome.send(method, params, sessionId);
  const faults = [];
  const hear = (d) => { if (d.sessionId === sessionId && d.method === 'Runtime.exceptionThrown') faults.push(`an error on the page: ${d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text}`); };
  chrome.hearers.add(hear);
  const read = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (r.exceptionDetails) throw new Error(`the page could not be read: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  };
  // The words of a drawn screen, once neither they nor the desk's calls have moved for REST and no call is still out.
  const atRest = async (name, drawn) => {
    const end = Date.now() + PATIENCE;
    let [last, since] = [null, 0];
    for (;;) {
      const words = await read(`document.querySelector(${JSON.stringify(drawn)}) && !document.querySelector('[data-k="tl-page"].reading') ? document.body.innerText : null`);
      const out = desk.calls.filter((c) => c.status === null || (c.done === null && typeof c.status === 'number')).length;
      const now = JSON.stringify([words, desk.calls.length, out]);
      if (now !== last) [last, since] = [now, Date.now()];
      else if (words && !out && Date.now() - since > REST) return words;
      if (Date.now() > end) throw new Error(`${name} did not come to rest in ${PATIENCE / 1000} seconds. The page reads:\n${await read('document.body.innerText.slice(0, 1500)')}\n${faults.join('\n')}`);
      await sleep(100);
    }
  };
  try {
    for (const domain of ['Page', 'Runtime']) await send(`${domain}.enable`);
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await send('Emulation.setTimezoneOverride', { timezoneId: 'America/Chicago' });
    await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${watch})(${AT})` });
    await send('Page.navigate', { url: `${desk.url}/#/t/` });
    const words = {};
    for (const [name, go, drawn] of SCREENS) {
      if (go) await read(`void (${go})`);
      words[name] = await atRest(name, drawn);
    }
    const { answers, broken } = await read('window.checked');
    const isCode = (f) => /\.m?js$/.test(f.path) || ['script', 'worker', 'sharedworker'].includes(f.dest);
    return { words, answers, faults: [...faults, ...broken.map((b) => `a content rule broken: ${b}`)], code: [...new Set(desk.files.filter(isCode).map((f) => f.path))].sort() };
  } finally {
    chrome.hearers.delete(hear);
    await chrome.send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
    await desk.close();
  }
}

/** The lines two texts differ in, first ones first. */
function difference(apart, joined) {
  const [a, b] = [apart.split('\n'), joined.split('\n')];
  const i = a.findIndex((l, k) => l !== b[k]);
  const at = i < 0 ? a.length : i;
  return `from line ${at + 1}, separate:\n    ${a.slice(at, at + 4).join('\n    ')}\n  joined:\n    ${b.slice(at, at + 4).join('\n    ')}`;
}

/** A copy of the desk with the join written into it, by the deploy's own command. */
async function joinedCopy(to) {
  const tool = join(ROOT, 'src/node_modules/esbuild');
  if (!existsSync(tool)) throw new Error('the joining tool is not installed; run `npm --prefix src ci`');
  for (const d of ['src', SAMPLES]) cpSync(join(ROOT, d), join(to, d), { recursive: true, filter: (f) => basename(f) !== 'node_modules' });
  const child = spawn(process.execPath, ['src/tools/join.mjs', '--write', '--tool', tool], { cwd: to, stdio: 'inherit' });
  if (await new Promise((k) => { child.once('close', k); child.once('error', k); }) !== 0) throw new Error('the join stopped');
  return to;
}

const tmp = mkdtempSync(join(tmpdir(), 's029-joined-'));
const errors = [];
let chrome = null;
try {
  chrome = await startChrome(tmp);
  console.log(`browser: ${chrome.version}`);
  const { makeGitHub, fillServiceDesk } = await import(pathToFileURL(join(ROOT, SAMPLES, 's027-github.mjs')).href);
  const { SD, ML, PO, PF, serviceDesk, smallProject, portfolio } = await import(pathToFileURL(join(ROOT, SAMPLES, 's027-projects.mjs')).href);
  const world = { makeGitHub, fillServiceDesk, SD, samples: { [SD]: serviceDesk(), [ML]: smallProject(ML, { ask: 'P-001-ml-question' }), [PO]: smallProject(PO), [PF]: portfolio() } };

  const apart = await open(chrome, ROOT, world);
  const joined = await open(chrome, await joinedCopy(join(tmp, 'joined')), world);
  if (apart.code.length <= CODE.length) errors.push(`the separate files are not separate: the page asked only for ${apart.code.join(', ')}`);
  for (const [name] of SCREENS) if (joined.words[name] !== apart.words[name]) errors.push(`${name} reads otherwise once joined, ${difference(apart.words[name], joined.words[name])}`);
  if (!joined.answers) errors.push('joined, the worker never built a list');
  const more = joined.code.filter((f) => !CODE.includes(f) && !NOT_JOINED.includes(f));
  if (more.length) errors.push(`joined, the page asked for more code files: ${more.join(', ')}`);
  const never = CODE.filter((f) => !joined.code.includes(f));
  if (never.length) errors.push(`joined, the page never asked for ${never.join(', ')}`);
  for (const f of joined.faults) errors.push(`joined, ${f}`);
  console.log(`code files asked for: ${apart.code.length} separate, ${joined.code.length} joined`);
} catch (e) {
  errors.push(e instanceof BrowserFault ? `the browser is at fault, not the page: ${e.message}` : e.stack);
} finally {
  if (chrome) await chrome.close();
  rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
for (const e of errors) console.error(`joined: ${e}`);
console.log(errors.length ? 'joined: FAIL' : `joined: PASS (${SCREENS.map(([name]) => name).join(', ')})`);
process.exit(errors.length ? 1 : 0);
