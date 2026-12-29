# rows.py: writes the run's saved rows as tables, after the run. It judges nothing. The third project's rows are left out; sum40.txt has its counts.
import json, glob, os, statistics as st
R = [json.loads(l) for f in sorted(glob.glob('out/*.jsonl')) for l in open(f)]
os.makedirs('account/results', exist_ok=True); num = lambda w: w if isinstance(w, int) else len(w)
P = sorted((r for r in R if r['id'].startswith('point ')), key=lambda r: (r['key'], r['i'], r['k'])); L = sorted((r for r in R if r['id'].startswith('list ')), key=lambda r: (r['key'], r['i']))
def table(name, head, rows):
  with open(f'account/results/{name}', 'w') as f:
    print(*head, sep='\t', file=f)
    for r in rows: print(*r, sep='\t', file=f)
table('points.tsv', ['project', 'push', 'ahead', 'sets', 'steps of the newest two weeks', 'confirmed', '%', 'of them newer than the list', 'confirmed', 'confirmed wrongly', 'checks and deploys placed', 'placed wrongly', 'wrong, every guard off', 'wrong, notes ignored', 'asked of GitHub', 'all grey'],
  [(r['key'], r['i'], r['k'], '+'.join(r['sets']), r['two']['n'], r['two']['ok'], r['share'], r['newer']['seen'], r['newer']['ok'], num(r['wrong']), r['lines'], r['linesWrong'], r.get('control', ''), r.get('noNotes', ''), sum(r['asked'].values()), r['all'] or '') for r in P if r['key'] != 'po'])
table('sizes.tsv', ['project', 'push', 'days', 'list the same', 'steps named by the job', 'of the newest', 'everything', 'records', 'notes', 'marks', 'together'],
  [(r['key'], r['i'], r['days'], r['same'], r['named'], r['newest'], r['everything'], r.get('records', ''), r.get('notes', ''), r.get('marks', ''), r.get('together', '')) for r in L if r['key'] != 'po'])
for s in ('old', 'rule-3', 'december', 'drawn'):
  for k in (1, 5):
    v = sorted(100 * r['two']['ok'] / r['two']['n'] for r in P if r['key'] == 'sd' and r['k'] == k and s in r['sets'])
    print(f'{s}, {k} ahead: {len(v)} points, middle {st.median(v):.2f}%, under half {sum(x < 50 for x in v)}, lowest {v[0]:.1f}%')
