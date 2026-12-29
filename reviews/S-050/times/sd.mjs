import fs from 'node:fs'; const O='/tmp/claude-0/s/833008158648/scratchpad/s047-measured/';
const m=(a)=>{a=[...a].sort((x,y)=>x-y);const n=a.length;return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2};
const t=fs.readFileSync(O+'service-desk-turns.txt','utf8').split('\n');
for(const g of ['weak','normal']){const l=fs.readFileSync(O+`service-desk-${g}-each-opening.jsonl`,'utf8').trim().split('\n').map(JSON.parse);
for(const n of ['b','c']){const x=l.filter(o=>o.tree===n);const w=t.filter(s=>s.split(' ')[1]===n&&s.includes(` ${g} Serv`)).map(s=>+s.match(/whole list ([\d.]+)/)[1]);const r=x.map(o=>Math.round(o.first*1000));const y=x.map(o=>Math.round(o.gone*1000));console.log(g,n,'rows',r.join(' '),'mid',m(r),'| whole',w.join(' '),'mid',m(w).toFixed(2),'| grey',y.join(' '),'mid',m(y))}}
const l=fs.readFileSync(O+'later-openings-unfinished.jsonl','utf8').trim().split('\n').map(JSON.parse);
for(const n of ['b','was','c']){const x=l.filter(o=>o.tree===n);console.log('later',n,'rows',x.map(o=>Math.round(o.rows)).join(' '),'mid',m(x.map(o=>Math.round(o.rows))),'long before rows',m(x.map(o=>o.long.filter(z=>z[0]<o.rows).reduce((s,z)=>s+z[1],0))),'first poll',m(x.map(o=>Math.min(...o.polls))))}
