// trace.mjs: one recorded opening, read: the page's main thread as tasks, and each profile sample with its call path, named by source file.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { SourceMap } from 'node:module';
export const J = process.env.B50 || '/dev/shm/b50'; const maps = {};
export function read(o) {
  const copy = o.name.split('-')[0]; const map = maps[copy] ||= new SourceMap(JSON.parse(fs.readFileSync(`${J}/${copy}.map.json`, 'utf8'))); const ev = JSON.parse(zlib.gunzipSync(fs.readFileSync(o.trace)));
  const N = ev.find((e) => e.name === 'navigationStart' && /127\.0\.0\.1/.test(e.args.data?.documentLoaderURL)); const at = (ts) => (ts - N.ts) / 1000;
  const main = ev.filter((e) => e.pid === N.pid && e.tid === N.tid && e.ph === 'X').map((e) => ({ name: e.name, a: at(e.ts), z: at(e.ts + (e.dur || 0)), args: e.args || {} })).sort((x, y) => x.a - y.a || y.z - x.z);
  // the profile of the main thread
  const start = ev.find((e) => e.name === 'Profile' && e.pid === N.pid && e.tid === N.tid); const nodes = new Map(); const samples = []; let t = start ? start.args.data.startTime : 0; const cache = new Map();
  const place = (f) => { const k = `${f.url}:${f.lineNumber}:${f.columnNumber}`; if (cache.has(k)) return cache.get(k); let src = f.url ? f.url.replace(/^https:\/\/[^/]+\//, '') : f.codeType === 'other' ? 'browser' : ''; let line = f.lineNumber; if (/app\.js$/.test(src)) { const m = map.findEntry(f.lineNumber, f.columnNumber); if (m?.originalSource) { src = m.originalSource.replace(/^.*public(\.src)?\//, '').replace(/^\.\.\//, ''); line = m.originalLine + 1; } } const v = { fn: f.functionName || '(anonymous)', src, line }; cache.set(k, v); return v; };
  for (const e of ev.filter((x) => x.name === 'ProfileChunk' && start && x.id === start.id && x.pid === start.pid).sort((a, b) => a.ts - b.ts)) {
    const p = e.args.data.cpuProfile || {}; for (const n of p.nodes || []) nodes.set(n.id, { ...place(n.callFrame), parent: n.parent }); const d = e.args.data.timeDeltas || []; (p.samples || []).forEach((id, i) => { t += d[i]; samples.push([at(t), id]); });
  }
  const paths = new Map(); const path = (id) => { if (!paths.has(id)) { const l = []; for (let n = nodes.get(id); n; n = nodes.get(n.parent)) l.push(n); paths.set(id, l); } return paths.get(id); }; // innermost first
  samples.sort((a, b) => a[0] - b[0]); return { o, main, samples: samples.map(([ms, id]) => ({ ms, path: path(id) })), app: o.res.find((r) => /^\/app\.js/.test(r.n)), list: o.res.find((r) => /part=list/.test(r.n)), all: ev, at, N };
}
