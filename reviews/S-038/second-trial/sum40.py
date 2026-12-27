# sum40.py [out folder]: the result of RULE-40.md's run, from its saved rows. Counts and names of cases only. A case counts as passed only where it bites:
# wrong without its own key alone, for a case made for a key, else without every guard or with the notes ignored, a do-nothing push's errors taken off.
import collections as C, json, os, sys
O = sys.argv[1] if len(sys.argv) > 1 else 'out'
rows = lambda f: [json.loads(l) for l in open(f'{O}/{f}.jsonl')] if os.path.exists(f'{O}/{f}.jsonl') else []
print('ended at', open(f'{O}/STOP').read().strip() if os.path.exists(f'{O}/STOP') else 'no stop')
for r in rows('trial'):
  if r['id'].startswith('size'): print(r['id'], 'days', r['days'], 'records', r['records'], 'today', r['today'], 'five', r['five'], 'five with old answers', r['fiveWithOldAnswersToo'], 'everything', r['everything'], 'of', r['newest'])
  if r['id'].startswith('point'): print(r['id'], 'bound' if r['bound'] else 'told only', 'wrong', len(r['wrong']), 'confirmed', r['two']['ok'], 'of', r['two']['n'], f"{r['share']}%", 'everything', r['everything'], 'of', r['newest'], 'without guards', r['control'], 'notes ignored', r['noNotes'], 'standing', r['standing'], 'asked', r['asked'])
R = [r for k in ('sd', 'ml', 'po', 'made-up') for r in rows(k) if 'name' in r]; ran = [r for r in R if not r.get('none')]
bites = lambda r: bool(r['single'].get(r.get('needs'))) if r.get('needs') else bool(r['guardOff'] or r['notesOff'])
yes = C.defaultdict(list); no = C.defaultdict(list)
for r in ran: (yes if bites(r) else no)[r['name']].append((r['key'], r['i']))
names = list(dict.fromkeys(r['name'] for r in R))
print('results', len(ran), 'wrong', sum(1 for r in ran if r['wrong']), 'steps confirmed', sum(r['ok'] for r in ran), 'of', sum(r['of'] for r in ran))
print('PASSED: cases that bite somewhere and are never wrong', len([x for x in names if yes[x] and not any(r['wrong'] for r in ran if r['name'] == x)]), 'of', len(names), '; results that bite', sum(map(len, yes.values())))
print('NOT COUNTED, never bit:'); [print('  ', x, len(no[x]), 'times') for x in names if no[x] and not yes[x]]
print('NEVER MADE:'); [print('  ', x) for x in names if not yes[x] and not no[x]]
print('without its own key, by project:'); [print('  ', x[:70], {k: f"{sum(a == k for a, _ in yes[x])}/{sum(a == k for a, _ in yes[x] + no[x])}" for k in ('sd', 'ml', 'po', 'toy')}) for x in names if any(r.get('needs') for r in ran if r['name'] == x)]
for f in ('groups', 'single', 'guards'): print(f, dict(C.Counter(g for r in ran for g in r[f]).most_common()))
print('all grey', dict(C.Counter(r['all'] for r in ran if r['all'])))
for r in rows('read-back'): print(r['id'], r['files'], 'as judged before', r['sameAsTrial'], r['lost'])
