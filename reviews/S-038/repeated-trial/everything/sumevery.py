# python3 sumevery.py <the earlier run's out folder> : the run's rows against RULE-EVERYTHING.md, beside the earlier run's rows of the same points. Counts only.
import json,glob,sys,collections as C
def rows(d,pat): return [json.loads(l) for f in glob.glob(f'{d}/{pat}') for l in open(f)]
new=rows('out','*.jsonl'); old={(r['key'],r['id']):r for r in rows(sys.argv[1],'points-*.jsonl')}
mid=lambda x:(sorted(x)[(len(x)-1)//2]+sorted(x)[len(x)//2])/2 if x else 0
for p in ['sd','ml','po']:
  L=[r for r in new if r['key']==p and r['id'].startswith('list')]; sh=lambda r:100*r['everything']/r['newest'] if r['newest'] else 0
  was=[old[(p,r['id'])] for r in L]
  print(p,'lists',len(L),'same',all(r['same'] for r in L),'| everything over 1 in 20:',sum(sh(r)>5 for r in L),'was',sum(sh(r)>5 for r in was),'| middle',round(mid([sh(r) for r in L]),1),'was',round(mid([sh(r) for r in was]),1),'| most',round(max(sh(r) for r in L),1),'was',round(max(sh(r) for r in was),1),'| lost',sum(bool(r['lost']['notes'] or r['lost']['answers'] or r['lost']['marks'] or r['lost']['asked'] or r['lost']['untold']) for r in L))
  if p=='sd': print('  notes and marks at most',max(r['today'] for r in L),'was',max(r['today'] for r in was),'| together at most',max(r['together'] for r in L),'was',max(r['together'] for r in was),'| five',[(r['i'],r['five'],old[(p,r['id'])]['five']) for r in L if 'five' in r])
  for k in [1,5,17,50]:
    P=[r for r in new if r['key']==p and r['id'].startswith('point') and r['k']==k]; W=[old.get((p,r['id'])) for r in P]
    if not P: continue
    s=lambda r:100*r['two']['ok']/r['two']['n'] if r['two']['n'] else 0; two=[(a,b) for a,b in zip(P,W) if b]
    print(f'  {k} ahead:',len(P),'wrong',sum(r['wrong'] if isinstance(r['wrong'],int) else len(r['wrong']) for r in P),'lines wrong',sum(r['linesWrong'] for r in P),'still',sum(r['still'] for r in P),'| untouched yet otherwise',sum(r['silent']['otherwise'] for r in P),'of',sum(r['silent']['n'] for r in P),'| confirmed',sum(a['here']['ok'] for a,_ in two),'was',sum(b['here']['ok'] for _,b in two),'of',sum(a['here']['n'] for a,_ in two),'| middle',round(mid([s(a) for a,_ in two]),1),'was',round(mid([s(b) for _,b in two]),1),'| fewer than before at',sum(a['here']['ok']<b['here']['ok'] or a['two']['ok']<b['two']['ok'] for a,b in two),'| not in the earlier run',len(P)-len(two))
c=[r for r in new if 'name' in r]; ran=[r for r in c if not r.get('none')]
print('cases',len({r['name'] for r in c}),'results',len(ran),'steps confirmed',sum(r['ok'] for r in ran),'wrong',sum(r['wrong'] for r in ran),'still',sum(r['still'] for r in ran),'other list',sum(r.get('same') is False for r in c))
z=C.Counter()
for r in ran:
  for k in r['single']: z[k]+=1
print('kinds needed alone, by results',dict(z)); print('guards needed alone',dict(C.Counter(g for r in ran for g in r['guards'])))
for n in sorted({r['name'] for r in ran}):
  if n.startswith(('key q','key fz','ledger:','third 1','a recent spec frozen')): x=[r for r in ran if r['name']==n]; print('  ',n,'| ran',len(x),'| without the notes',sum(r['notesOff']>0 for r in x),'| without rule and notes',sum(r['guardOff']>0 for r in x),'| alone',dict(C.Counter(k for r in x for k in r['single'])))
