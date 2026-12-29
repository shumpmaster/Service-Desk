# sum40.py [out folder]: the result of RULE-40.md's run, from its saved rows. Counts and names of cases only. A case counts as passed only where it bites:
# wrong without its own key alone, for a case made for a key, else without every guard or with the notes ignored, a do-nothing push's errors taken off.
import collections as C, glob, json, os, sys
O = sys.argv[1] if len(sys.argv) > 1 else 'out'
R = [json.loads(l) for f in sorted(glob.glob(f'{O}/*.jsonl')) for l in open(f)]
print('ended at', open(f'{O}/STOP').read().strip() if os.path.exists(f'{O}/STOP') else 'no stop')
L = [r for r in R if r['id'].startswith('list ')]; P = [r for r in R if r['id'].startswith('point ')]
print('lists', len(L), 'the same word for word', sum(1 for r in L if r['same']))
sd = [r for r in L if r['key'] == 'sd']
if sd:
  for k in ('records', 'notes', 'marks', 'today', 'together'): m = max(sd, key=lambda r: r[k]); print('largest', k, m[k], 'at', m['i'])
  print('fewer than 14 days at', [(r['i'], r['days']) for r in sd if r['days'] < 14]); m = max(sd, key=lambda r: r['everything'] / max(1, r['newest'])); print('most "everything"', m['everything'], 'of', m['newest'], 'at', m['i'])
for r in L:
  if r.get('everyBound'): print(r['key'], r['id'], {k: r.get(k) for k in ('days', 'records', 'notes', 'marks', 'today', 'together', 'five', 'everything', 'newest', 'named')})
for k in (1, 5, 17, 50):
  x = [r for r in P if r['k'] == k]
  if x: print(k, 'ahead: judged', len(x), 'confirmed', sum(r['here']['ok'] for r in x), 'of', sum(r['here']['n'] for r in x), 'wrong', sum(r['wrong'] if isinstance(r['wrong'], int) else len(r['wrong']) for r in x), 'lines placed', sum(r['lines'] for r in x), 'wrongly', sum(r['linesWrong'] for r in x), 'newer confirmed', sum(r['newer']['ok'] for r in x), 'of', sum(r['newer']['seen'] for r in x), 'requests', sorted(sum(r['asked'].values()) for r in x if r['key'] == 'sd'))
print('real points: wrong without guards and notes', [(r['key'], r['i'], r['k'], r['control']) for r in P if r.get('control')], 'notes ignored', [(r['key'], r['i'], r['k'], r['noNotes']) for r in P if r.get('noNotes')])
for f in ('groups', 'single', 'guards'): print('real points', f, dict(C.Counter(g for r in P for g in r.get(f, {})).most_common()))
for r in P:
  if r.get('half') or r['i'] in (337, 357, 1127) and r['k'] in (1, 5): print(r['key'], r['id'], r['sets'], f"{r['share']}%", r['all'] or '')
A = [r for r in R if 'name' in r]; ran = [r for r in A if not r.get('none')]
bites = lambda r: bool(r['single'].get(r['needs'])) if r.get('needs') else bool(r['guardOff'] or r['notesOff'])
yes = C.defaultdict(list); no = C.defaultdict(list)
for r in ran: (yes if bites(r) else no)[r['name']].append((r['key'], r['i']))
names = list(dict.fromkeys(r['name'] for r in A)); where = lambda x, toy: [a for a in yes[x] if (a[0] == 'toy') == toy]
print('cases', len(names), 'results', len(ran), 'wrong', sum(1 for r in ran if r['wrong']), 'steps confirmed', sum(r['ok'] for r in ran), 'of', sum(r['of'] for r in ran), 'lines placed', sum(r['lines'] for r in ran))
print('BITE:', len([x for x in names if yes[x]]), 'on real history', len([x for x in names if where(x, False)]), 'on the made-up project', len([x for x in names if where(x, True)]))
for x in names:
  if yes[x]: print('  ', x, '| made up' if where(x, True) else '|', C.Counter(a for a, _ in where(x, False)) and dict(C.Counter(a for a, _ in where(x, False))) or '')
print('NEVER BIT:', len([x for x in names if no[x] and not yes[x]])); [print('  ', x, len(no[x]), 'times') for x in names if no[x] and not yes[x]]
print('NEVER MADE:'); [print('  ', x) for x in names if not yes[x] and not no[x]]
for f in ('groups', 'single', 'guards'): print(f, dict(C.Counter(g for r in ran for g in r[f]).most_common()))
print('all grey', dict(C.Counter(r['all'] for r in ran if r['all'])))
for r in R:
  if r['id'].startswith('back '): print(r['id'], r['files'], 'as judged before', r['sameAsTrial'], r['lost'])
