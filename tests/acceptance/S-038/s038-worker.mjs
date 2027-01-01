// The desk's own worker with the lent opener in it, started from the desk's own address, as a phone starts it. S-033's and
// S-037's openers start a worker from an address of the page's own making ("blob:"), which the page's rule on scripts
// ("script-src 'self'") refuses: the worker then never runs and the page builds all by itself. Neither file is changed.
// Their words for a worker are taken from them here and put, by the desk's stand-in, before the worker's own file as it goes
// out; the page starts its worker untouched. Check author, 30 December 2026. Not a test file; s038-grey.test.mjs tries it.
import vm from 'node:vm';
import { lend } from '../S-037/s037-opener.mjs';

// What the lent openers put before a worker's own code, S-033's first, as one text.
export async function openerOf(o) {
  const scripts = []; await lend({ exposeBinding: async () => {}, on() {}, addInitScript: async (f, a) => { scripts.push(`(${f})(${a === undefined ? '' : JSON.stringify(a)})`); } }, o);
  const files = new Map(); let started = null; const AT = 'https://s038.invalid/'; class Address extends URL { static createObjectURL(b) { const n = `${AT}made/${files.size + 1}`; files.set(n, b.said); return n; } }
  const box = { document: { baseURI: AT }, URL: Address, Blob: class { constructor(l) { this.said = l.join(''); } }, Worker: class { constructor(u) { started = String(u); } }, BroadcastChannel: class { postMessage() {} close() {} }, DecompressionStream: class { constructor() { throw new TypeError('none'); } } }; box.window = box; box.self = box;
  vm.createContext(box); for (const s of scripts) vm.runInContext(s, box); vm.runInContext("new window.Worker('/its-own.js', { type: 'module' })", box);
  const out = []; const read = (n) => { const t = files.get(n); if (t === undefined) return; const m = t.match(/^import (".*?");import (".*?");$/); if (m) { read(JSON.parse(m[1])); read(JSON.parse(m[2])); } else out.push(t); }; read(started);
  // S-033's asks for the worker's own files from the script's address: that is now the worker's own.
  let code = out.join('\n'); for (const n of files.keys()) code = code.replaceAll(JSON.stringify(n), 'self.location.href'); if (out.length < (o && o.whole ? 1 : 2) || code.includes(AT)) throw new Error('the setting: the lent openers\' words for a worker couldn\'t be taken from s037-opener.mjs'); return `${code}\nself.__s038Opener = true;\n`;
}
// The page's own Worker is left as it is, and the opener lent to the page alone.
export async function lendPage(context, o) { await context.addInitScript(() => { Object.defineProperty(window, '__s038Worker', { value: window.Worker, configurable: true }); }); await lend(context, o); await context.addInitScript(() => { window.Worker = window.__s038Worker; delete window.__s038Worker; }); }
// The script a page starts as a worker goes out with `desk.workers`, the opener's text, before it, where there is one. The
// modules it imports go out as they are: a browser asks for them as for a worker too, but not in the mode "same-origin".
export function servesWorkers(desk) {
  const [own, ...more] = desk.server.listeners('request'); if (!own || more.length) throw new Error('the setting: the desk\'s server is no longer one listener'); desk.server.removeAllListeners('request'); desk.workers = null; desk.lentTo = [];
  desk.server.on('request', (req, res) => { if (desk.workers && req.headers['sec-fetch-dest'] === 'worker' && req.headers['sec-fetch-mode'] === 'same-origin') { const head = res.writeHead.bind(res); res.writeHead = (status, ...a) => { const r = head(status, ...a); if (status === 200) { desk.lentTo.push(req.url); res.write(desk.workers); } return r; }; } return own(req, res); }); return desk;
}
