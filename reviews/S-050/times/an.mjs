import fs from 'node:fs';
const l = fs.readFileSync('/dev/shm/bu47/probe.jsonl','utf8').trim().split('\n').map(JSON.parse); const mid = (x) => [...x].sort((a,b)=>a-b)[Math.floor(x.length/2)];
const by = {}; for (const o of l) (by[o.tree] ||= []).push(o);
console.log(l[0].res.slice(0,14).map((r)=>`${r.n.slice(0,60)} ${r.s}-${r.f}-${r.e} ${r.b}`).join('\n'));
for (const [t, rs] of Object.entries(by)) { const row = rs.map((o) => { const T = o.first*1000 - o.origin; const has = (re) => o.res.find((r) => re.test(r.n)) || {}; const done = o.res.filter((r) => r.e <= T); const long = o.long.filter(([s]) => s < T); const b = (re) => (o.sent.filter((x) => re.test(x[0])).reduce((n,x)=>n+x[1],0));
  const app = has(/app\.js/), list = has(/part=list/); const busyAfter = (from) => long.filter(([s]) => s >= from).reduce((n,[s,d]) => n + Math.min(d, T-s), 0);
  return { rows: o.first, app_kb: app.b/1000, css_kb: b(/\.css$/)/1000, early_html: b(/early|^\/$/)/1000, list_kb: list.b/1000, small_kb: 0, all_kb_before: done.reduce((n,r)=>n+r.b,0)/1000, polls: o.res.filter((r)=>r.s<T&&/api\/(poll|blobs)/.test(r.n)).length, first_css: mid(o.res.filter(r=>/css/.test(r.n)).map(r=>r.e)), app_end: app.e, list_end: list.e, longBefore: long.reduce((n,[,d])=>n+d,0), codeRun: long.filter(([s])=>s<app.e+0).reduce((n,[,d])=>n+d,0), after_app: T-app.e, busy_after_app: busyAfter(app.e-50) }; });
  console.log(t, Object.fromEntries(Object.keys(row[0]).map((k) => [k, Number(mid(row.map((r)=>r[k])).toFixed(2))]))); }
for (const t of ['b','c']) for (const o of by[t].slice(1,3)) { const T=o.first*1000-o.origin; console.log(t, o.first, 'T', Math.round(T), 'long', JSON.stringify(o.long.filter(([s])=>s<T)), o.res.filter(r=>r.s<T&&/api/.test(r.n)).map(r=>`${r.n.slice(0,40)} ${r.s}-${r.f}-${r.e}`).join(' | ')); }
