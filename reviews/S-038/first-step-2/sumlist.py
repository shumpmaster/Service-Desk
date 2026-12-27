# sumlist.py: the listing run told in tables. A dropped kind counts only what goes wrong beside the rule's own wrong steps.
import json,os,collections as C
R=[]
for k in('sd','ml','po'):
  f=f'out/list/{k}.jsonl'
  if os.path.exists(f): R+=[json.loads(l) for l in open(f)]
seen={}
for r in R: seen[(r['key'],r['i'],r['name'])]=r
R=list(seen.values()); W={}
for f in('WRONG-1','WRONG'):
  if os.path.exists('out/list/'+f):
    for l in open('out/list/'+f):
      w=json.loads(l); W[(w['key'],w['i'],w['name'])]=w['wrong']
ran=[r for r in R if 'none' not in r]
base=lambda r:len(W.get((r['key'],r['i'],r['name']),[]))
print('rows',len(R),'ran',len(ran),'confirmed',sum(r['ok'] for r in ran),'of',sum(r['of'] for r in ran),'results wrong',sum(1 for r in ran if base(r)),'steps wrong',sum(base(r) for r in ran))
print('by project',{k:(sum(r['key']==k for r in ran),sum(base(r)>0 for r in ran if r['key']==k)) for k in('sd','ml','po')})
print('WRONG by case'); c=C.defaultdict(list)
for (k,i,n),w in W.items(): c[n].append((k,i,[(x['id'].split('/',2)[2][:70] if k!='po' else x['id'].split('/')[2],x['why']) for x in w]))
for n,v in c.items(): print(len(v),n); [print('    ',x) for x in v[:3]]
# the 63
import re
old=C.defaultdict(set); rows=[]
for f in['sd-a','sd-b','ml','po']:
  for l in open(f'../s37p/out/v6/cases-{f}.jsonl'):
    r=json.loads(l)
    if 'read' in r: rows.append(r)
pt=C.defaultdict(C.Counter);n=C.Counter()
for r in rows:
  k=(r['key'],r['i']);n[k]+=1
  for x in r['bare']['wrong']: pt[k][x['id']]+=1
for r in rows:
  k=(r['key'],r['i']); st={i for i,q in pt[k].items() if q>n[k]*.6}
  if any(x['id'] not in st for x in r['bare']['wrong']): old[r['name']].add(k)
old={k:v for k,v in old.items() if v}; EM=set()
print('S-037 wrong without a guard',len(old))
off=C.defaultdict(set);notes=C.defaultdict(set);did=C.defaultdict(set)
for r in ran:
  k=(r['key'],r['i']);did[r['name']].add(k)
  if r['guardOff']: off[r['name']].add(k)
  if r['notesOff']: notes[r['name']].add(k)
allnames=list(dict.fromkeys(r['name'] for r in R))
print('cases',len(allnames),'never ran',[x for x in allnames if not did[x]])
print('of the 63 not wrong again',[ (x,len(old[x])) for x in old if not off[x]])
print('points unlike S-037',[(x,sorted(old.get(x,EM)-off[x]),sorted(off[x]-old.get(x,EM))) for x in allnames if old.get(x,EM)!=off[x] and not x.startswith('new') and not x.startswith('the edge')])
print('wrong with notes ignored',sum(1 for x in allnames if notes[x]),'of 63:',sum(1 for x in old if notes[x]))
print('ONLY all guards off'); [print('   ',x) for x in allnames if off[x] and not notes[x]]
print('NEITHER'); [print('   ',x,len(did[x])) for x in allnames if not off[x] and not notes[x]]
for f in('groups','single'):
  G=C.defaultdict(lambda:[0,0,set()])
  for r in ran:
    for g,q in r[f].items():
      q-=base(r)
      if q>0: G[g][0]+=1;G[g][1]+=q;G[g][2].add(r['name'])
  print(f); [print('  ',g,'results',v[0],'steps',v[1],'cases',len(v[2]),sorted(v[2])[:4] if len(v[2])<5 else '') for g,v in sorted(G.items(),key=lambda z:-z[1][0])]
print('NEW'); [print('  ',x,'ran',len(did[x]),'off',len(off[x]),'notes',len(notes[x])) for x in allnames if x.startswith('new ') and x[4].isdigit()]
print('all grey',C.Counter(r['all'] for r in ran if r['all']))
if os.path.exists('out/list/readback.jsonl'): print(open('out/list/readback.jsonl').read())
O=[x for x in allnames if off[x]]; Q=[x for x in allnames if notes[x]]
print('--- counts: cases',len(allnames),'off',len(O),'notes',len(Q),'old',len(old),'old&off',len(set(O)&set(old)),'old&notes',len(set(Q)&set(old)),'neither',len([x for x in allnames if not off[x] and not notes[x]]),'only off',len(set(O)-set(Q)))
right=[x for x in allnames if not any((k,i,x) in W for k,i in did[x])]
print('right with the rule everywhere',len(right))
al=[r for r in ran if r['name'].startswith('all of them')]; print('all in one:',len(al),'all grey',sum(bool(r['all']) for r in al))
print('kinds beside the wrong ones: distinct results where a single kind is enough',sum(1 for r in ran if r['notesOff']>base(r)), 'none enough',[ (r['key'],r['i'],r['name']) for r in ran if r['notesOff']>base(r) and all(q-base(r)<=0 for q in r['groups'].values())][:3], sum(1 for r in ran if r['notesOff']>base(r) and all(q-base(r)<=0 for q in r['groups'].values())))

# a table without the third project: project, point, case, confirmed, of, wrong with the rule, every guard off, notes ignored, by dropped kind
os.makedirs('account/results',exist_ok=True)
with open('account/results/list.tsv','w') as f:
  f.write('project\tpoint\tcase\tconfirmed\tof\tall grey\twrong with the rule\twrong, every guard off\twrong, notes ignored\twrong beside the rule, one kind left out\n')
  for r in ran:
    if r['key']=='po': continue
    b=base(r); g=' '.join(f"{k}:{v-b}" for k,v in r['groups'].items() if v>b)
    f.write('\t'.join(map(str,[r['key'],r['i'],r['name'],r['ok'],r['of'],'yes' if r['all'] else '',b,r['guardOff'],r['notesOff'],g]))+'\n')
with open('account/results/list-wrong.jsonl','w') as f:
  for (k,i,n),w in W.items():
    if k!='po': f.write(json.dumps({'project':k,'point':i,'case':n,'wrong':w},ensure_ascii=False)+'\n')
print('wrong by project and case',{k:dict(C.Counter()+C.Counter({n:len(w) for (kk,i,n),w in W.items() for _ in [0] if kk==k})) for k in ['sd']})
S=C.Counter()
for (k,i,n),w in W.items(): S[n]+=len(w)
print('steps by case',S)
