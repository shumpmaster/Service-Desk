// --import: S-037's locked tool as it stands, with a record of each opening beside it and, with PROBE_TRACE=1, the browser's own
// recording of its work from before the page is asked for until 1.2 seconds after its first rows. Nothing the tool times is changed.
// PROBE_LOOK=1: the page as it stands, its text and a picture, at the rows and once the grey is gone.
// PROBE_COVER=1: which functions of app.js have run when the rows show. PROBE_LIGHT=1, a trial and never a figure for a limit: the lent opener
// hands the page the text of a packed file's start as a file from disk, as S-033's does, and not in a message of some megabytes.
import { registerHooks } from 'node:module'; import fs from 'node:fs'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const { PROBE_OUT: OUT, PROBE_NAME: NAME, PROBE_TRACE } = process.env; const TRACE = PROBE_TRACE === '1'; const COVER = process.env.PROBE_COVER === '1'; const LIGHT = process.env.PROBE_LIGHT === '1'; let n = 0; let rec = null; let cover = null; let covered = null; const LOOK = process.env.PROBE_LOOK === '1'; let looked = null;
const look = async (page, when) => { const html = await page.evaluate(() => document.getElementById('view').outerHTML + ' scroll ' + Math.round(window.scrollY)); fs.writeFileSync(`${OUT}.${NAME}.${when}.html`, html); await page.screenshot({ path: `${OUT}.${NAME}.${when}.png` }); };
const CATS = ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.stack', 'blink.user_timing', 'loading', 'v8', 'v8.execute', 'disabled-by-default-v8.compile', 'disabled-by-default-v8.cpu_profiler', 'toplevel'];
globalThis.__probe = {
  start: async (c, page) => {
    n += 1; if (COVER) { cover = await c.newCDPSession(page); await cover.send('Profiler.enable'); await cover.send('Profiler.startPreciseCoverage', { callCount: false, detailed: false }); }
    if (!TRACE) return; const s = await c.browser().newBrowserCDPSession(); const events = []; s.on('Tracing.dataCollected', (d) => { events.push(...d.value); });
    await s.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordAsMuchAsPossible', includedCategories: CATS, excludedCategories: ['*'] } }); rec = { s, events, over: null };
  },
  rows: (page) => { if (LOOK && !looked) looked = look(page, 'rows'); if (cover && !covered) covered = cover.send('Profiler.takePreciseCoverage'); if (rec && !rec.over) { const r = rec; r.over = new Promise((k) => { setTimeout(async () => { const done = new Promise((d) => r.s.once('Tracing.tracingComplete', d)); await r.s.send('Tracing.end'); await done; k(); }, 1200); }); } },
  end: async (page, edge, t0, first, gone) => {
    const p = await page.evaluate(() => ({ origin: performance.timeOrigin, paint: performance.getEntriesByType('paint').map((e) => [e.name, Math.round(e.startTime)]), res: performance.getEntriesByType('resource').map((e) => ({ n: e.name.replace(/^https:\/\/[^/]+/, ''), s: Math.round(e.startTime), f: Math.round(e.responseStart), e: Math.round(e.responseEnd * 10) / 10, b: e.encodedBodySize })), long: window.__long || [], work: window.__s037Work || [], trips: window.__s037Trips || [] }));
    const o = { name: NAME, at: new Date().toISOString(), load: Number(fs.readFileSync('/proc/loadavg', 'utf8').split(' ')[0]), traced: TRACE, light: LIGHT, first: first * 1000 + t0 - p.origin, gone: gone === null ? null : gone * 1000 + t0 - p.origin, rows: Math.round(first * 1000), ...p, sent: edge.sent.map((x) => [x.path, x.bytes, x.raw]) };
    if (LOOK) { await looked; await look(page, 'grey-gone'); looked = null; }
    if (cover) { const r = (await covered).result.filter((x) => /\/app\.js$/.test(x.url)); fs.writeFileSync(`${OUT}.${NAME}.cover.json`, JSON.stringify(r)); cover = covered = null; }
    if (rec) { if (rec.over) await rec.over; o.trace = `${OUT}.${NAME}.${Date.now()}.json.gz`; fs.writeFileSync(o.trace, zlib.gzipSync(JSON.stringify(rec.events), { level: 1 })); await rec.s.detach().catch(() => {}); rec = null; }
    fs.appendFileSync(`${OUT}.jsonl`, `${JSON.stringify(o)}\n`);
  },
};
const light = (t) => {
  const put = (a, b) => { if (t.split(a).length !== 2) throw new Error(`probe, light: ${a}`); t = t.replace(a, () => b); };
  put("const x = await window.__s037Start(sha); return x && { ...x, text: from64(x.text) }; }", "const boxes = (window.__s037Boxes ||= []); const box = document.createElement('input'); box.type = 'file'; const n = boxes.push(box) - 1; const came = new Promise((k) => { box.addEventListener('change', k, { once: true }); }); const x = await window.__s037Start(sha, n); if (!x) return x; await came; const text = new Uint8Array(await box.files[0].arrayBuffer()); boxes[n] = null; return { ...x, text }; }");
  put("async (_, sha) => { const l = starts.get(sha) || []; if (!l.length) return null;", "async (_, sha, n) => { const l = starts.get(sha) || []; if (!l.length) return null; const send = async (x) => { if (!x) return x; const f = `${process.env.TMPDIR}/start-${process.pid}-${sha.slice(0, 12)}-${n}`; (await import('node:fs')).writeFileSync(f, Buffer.from(x.text, 'base64')); const line = await context.newCDPSession(_.page); const { result } = await line.send('Runtime.evaluate', { expression: `window.__s037Boxes[${n}]` }); await line.send('DOM.setFileInputFiles', { files: [f], objectId: result.objectId }); return { ...x, text: null }; };");
  put('? told(l[0]) : null; });', '? send(await told(l[0])) : null; });'); return t;
};
registerHooks({ load: (u, c, next) => {
  if (LIGHT && /s037-opener\.mjs$/.test(u)) return { format: 'module', source: light(fs.readFileSync(fileURLToPath(u), 'utf8')), shortCircuit: true };
  if (!/s027-measure\.mjs$/.test(u)) return next(u, c); let t = fs.readFileSync(fileURLToPath(u), 'utf8');
  const put = (a, b) => { if (t.split(a).length !== 2) throw new Error(`probe: ${a}`); t = t.replace(a, () => b); };
  put('await c.addInitScript(lookScript, steps.counts);', "await c.addInitScript(lookScript, steps.counts); await c.addInitScript(() => { window.__long = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none */ } });");
  put('const t0 = Date.now(); await page.goto', 'await globalThis.__probe.start(c, page); const t0 = Date.now(); await page.goto');
  put('if (x) first = (x.t - t0) / 1000;', 'if (x) { first = (x.t - t0) / 1000; globalThis.__probe.rows(page); }');
  put('await c.close(); await edge.close(); await desk.close();', 'await globalThis.__probe.end(page, edge, t0, first, gone); await c.close(); await edge.close(); await desk.close();');
  return { format: 'module', source: t, shortCircuit: true };
} });
