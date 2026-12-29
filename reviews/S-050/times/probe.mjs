// --import: S-037's locked tool, with a record of each opening beside it. Nothing it times is changed.
import { registerHooks } from 'node:module'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const OUT = process.env.PROBE_OUT; const TREE = process.env.PROBE_TREE;
globalThis.__probe = async (page, edge, t0, first, gone) => {
  const p = await page.evaluate(() => ({ origin: performance.timeOrigin, paint: performance.getEntriesByType('paint').map((e) => [e.name, Math.round(e.startTime)]), res: performance.getEntriesByType('resource').map((e) => ({ n: e.name.replace(/^https:\/\/[^/]+/, ''), s: Math.round(e.startTime), f: Math.round(e.responseStart), e: Math.round(e.responseEnd), b: e.encodedBodySize })), long: window.__long || [] }));
  fs.appendFileSync(OUT, `${JSON.stringify({ tree: TREE, first, gone, ...p, origin: p.origin - t0, sent: edge.sent.map((x) => [x.path, x.bytes, x.raw]) })}\n`);
};
registerHooks({ load: (u, c, next) => {
  if (!/s027-measure\.mjs$/.test(u)) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8');
  const put = (a, b) => { if (t.split(a).length !== 2) throw new Error(`probe: ${a}`); t = t.replace(a, () => b); };
  put('await c.addInitScript(lookScript, steps.counts);', "await c.addInitScript(lookScript, steps.counts); await c.addInitScript(() => { window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none */ } });");
  put('await c.close(); await edge.close(); await desk.close();', 'await globalThis.__probe(page, edge, t0, first, gone); await c.close(); await edge.close(); await desk.close();');
  return { format: 'module', source: t, shortCircuit: true };
} });
