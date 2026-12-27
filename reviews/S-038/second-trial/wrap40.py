# wrap40.py: written after the freeze, while the run went on. It reads the saved rows and judges nothing: S-037's 63 cases, the
# cases that never bite, and a table without the third project.
import json, os, collections as C
R = [json.loads(l) for k in ('sd', 'ml', 'po', 'made-up') if os.path.exists(f'out/{k}.jsonl') for l in open(f'out/{k}.jsonl')]
R = [r for r in R if 'name' in r]; ran = [r for r in R if not r.get('none')]; names = list(dict.fromkeys(r['name'] for r in R))
pt = C.defaultdict(C.Counter); n = C.Counter(); rows = []
for f in ('sd-a', 'sd-b', 'ml', 'po'):
  for l in open(f'../s37p/out/v6/cases-{f}.jsonl'):
    r = json.loads(l)
    if 'read' in r: rows.append(r); n[(r['key'], r['i'])] += 1; pt[(r['key'], r['i'])].update(x['id'] for x in r['bare']['wrong'])
old = C.defaultdict(set)
for r in rows:
  k = (r['key'], r['i']); st = {i for i, q in pt[k].items() if q > n[k] * .6}
  if any(x['id'] not in st for x in r['bare']['wrong']): old[r['name']].add(k)
off = C.defaultdict(set); notes = C.defaultdict(set); did = C.defaultdict(set)
for r in ran:
  k = (r['key'], r['i']); did[r['name']].add(k)
  if r['guardOff']: off[r['name']].add(k)
  if r['notesOff']: notes[r['name']].add(k)
bite = {x for x in names if off[x] or notes[x]}
print('the 63:', len(old), 'wrong again', sum(1 for x in old if x in bite), '; by guards off', sum(1 for x in old if off[x]), '; by notes ignored', sum(1 for x in old if notes[x]))
for x in old:
  if x not in bite: print('  NOT AGAIN', x, '| was at', len(old[x]), '| ran at', len(did[x]))
print('fewer points than then:'); [print('  ', x, len(off[x] & old[x]), 'of', len(old[x])) for x in old if x in bite and old[x] - off[x]]
print('new since, of the 112:', [x for x in names if x in bite and x not in old])
print('only with every guard off:'); [print('  ', x) for x in names if off[x] and not notes[x]]
print('neither:'); [print('  ', x, len(did[x])) for x in names if x not in bite]
print('do-nothing errors', C.Counter(r['standing'] for r in ran), 'rows none', len(R) - len(ran), 'by project', C.Counter(r['key'] for r in ran), 'biting by project', C.Counter(r['key'] for r in ran if r['guardOff'] or r['notesOff']))
for f in ('groups', 'single', 'guards'):
  G = C.defaultdict(lambda: [0, set()])
  for r in ran:
    for g in r[f]: G[g][0] += 1; G[g][1].add(r['name'])
  print(f, {g: (v[0], len(v[1])) for g, v in sorted(G.items(), key=lambda z: -z[1][0])})
os.makedirs('account/results', exist_ok=True)
with open('account/results/cases.tsv', 'w') as f:
  f.write('project\tpoint\tcase\tconfirmed\tof\twrong\tall grey\twrong, every guard off\twrong, notes ignored\twrong, one kind left out\twrong, one key left out\n')
  for r in ran:
    if r['key'] != 'po': f.write('\t'.join(map(str, [r['key'], r['i'], r['name'], r['ok'], r['of'], r['wrong'], 'yes' if r['all'] else '', r['guardOff'], r['notesOff'], ' '.join(f'{a}:{b}' for a, b in r['groups'].items()), ' '.join(f'{a}:{b}' for a, b in r['single'].items())])) + '\n')
print('points tried', sorted({(r['key'], r['i']) for r in R}))
tried = {(r['key'], r['i'], r['name']): bool(r.get('none')) for r in R}
print('of the 63, at a point tried here where it went wrong then:'); [print('  ', x, [(k, 'nothing of its kind' if tried[(*k, x)] else 'wrong again' if k in off[x] else 'RAN, NOT WRONG') for k in old[x] if (*k, x) in tried]) for x in old if any((*k, x) in tried and k not in off[x] for k in old[x])]
