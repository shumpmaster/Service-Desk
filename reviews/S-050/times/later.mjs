// --import: S-037's locked tool, with a record of each opening beside it. Nothing it times is changed.
import { registerHooks } from 'node:module'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const OUT = process.env.PROBE_OUT; const TREE = process.env.PROBE_TREE;
globalThis.__probe = async (page, edge, t0, first, gone) => {
  const p = await page.evaluate(() => ({ origin: performance.timeOrigin, paint: performance.getEntriesByType('paint').map((e) => [e.name, Math.round(e.startTime)]), res: performance.getEntriesByType('resource').map((e) => ({ n: e.name.replace(/^https:\/\/[^/]+/, ''), s: Math.round(e.startTime), f: Math.round(e.responseStart), e: Math.round(e.responseEnd), b: e.encodedBodySize })), long: window.__long || [] }));
  fs.appendFileSync(OUT, `${JSON.stringify({ tree: TREE, first, gone, ...p, origin: p.origin - t0, sent: edge.sent.map((x) => [x.path, x.bytes, x.raw]) })}\n`);
};

const first = globalThis.__probe;
globalThis.__probe = async (page, edge, t0, f, gone) => {
  const c = page.context(); const url = page.url(); await page.waitForTimeout(4000);
  for (const n of [2, 3]) {
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); }); await page.waitForTimeout(1500); await page.close(); // as an app is closed
    page = await c.newPage(); const cdp = await c.newCDPSession(page); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 300, downloadThroughput: 187500, uploadThroughput: 187500 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const s = edge.sent.length; await page.goto(url, { waitUntil: 'commit' }); await page.waitForTimeout(9000);
    const o = await page.evaluate(() => { const p = performance.timeOrigin; const t = window.__s037t || {}; const r = performance.getEntriesByType('resource'); const app = r.find((e) => /app\.js/.test(e.name)); const polls = r.filter((e) => /api\/poll/.test(e.name)).map((e) => Math.round(e.startTime)); return { rows: (t.whole || t.head) - p, app: Math.round(app.responseEnd), polls, long: (window.__long || []).filter((x) => x[0] < 9000) }; });
    fs.appendFileSync(OUT, `${JSON.stringify({ tree: TREE, opening: n, ...o })}\n`);
  }
};
registerHooks({ load: (u, c, next) => {
  if (!/s027-measure\.mjs$/.test(u)) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8');
  const put = (a, b) => { if (t.split(a).length !== 2) throw new Error(`probe: ${a}`); t = t.replace(a, () => b); };
  put('await c.addInitScript(lookScript, steps.counts);', "await c.addInitScript(lookScript, steps.counts); await c.addInitScript(() => { window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none */ } });");
  put('await c.close(); await edge.close(); await desk.close();', 'await globalThis.__probe(page, edge, t0, first, gone); await c.close(); await edge.close(); await desk.close();');
  return { format: 'module', source: t, shortCircuit: true };
} });
