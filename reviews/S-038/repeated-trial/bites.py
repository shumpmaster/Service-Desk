# bites.py: writes BITES.md from the run's saved rows, after the run. A case bites as sum40.py says. The third project's points are counts.
import json, glob, collections as C
R = [json.loads(l) for f in sorted(glob.glob('out/*.jsonl')) for l in open(f)]; A = [r for r in R if 'name' in r]; ran = [r for r in A if not r.get('none')]
bites = lambda r: bool(r['single'].get(r['needs'])) if r.get('needs') else bool(r['guardOff'] or r['notesOff'])
names = list(dict.fromkeys(r['name'] for r in A)); by = C.defaultdict(list)
for r in ran: by[r['name']].append(r)
def spot(rs):
  o = []
  for k, n in (('sd', 'Service-Desk'), ('ml', 'Model-Lab')):
    p = sorted({r['i'] for r in rs if r['key'] == k})
    if p: o.append(f"{n} {', '.join(map(str, p))}")
  p = [r for r in rs if r['key'] == 'po']
  if p: o.append(f'the third project at {len(p)}')
  return '; '.join(o)
T = {n: any(r['key'] == 'toy' and bites(r) for r in by[n]) for n in names}; H = {n: [r for r in by[n] if r['key'] != 'toy' and bites(r)] for n in names}
need = {n: next((r['needs'] for r in by[n] if r.get('needs')), None) for n in names}
def how(n, toy=None):
  b = [r for r in by[n] if bites(r) and (toy is None or (r['key'] == 'toy') == toy)]
  if need[n]: return f'without `{need[n]}` alone'
  return 'with the notes ignored' if any(r['notesOff'] for r in b) else 'only with every guard off'
out = open('BITES.md', 'w'); p = lambda *x: print(*x, file=out)
toy = [n for n in names if T[n]]; hist = [n for n in names if H[n]]; never = [n for n in names if by[n] and not T[n] and not H[n]]
p('''# Which cases bite, and the final kinds of key

29 December 2026. Written by bites.py from the run's rows (RULE-40.md, RESULTS.md). For the Check author.

**A case bites where something would be confirmed wrongly without the rule:** without its own key alone, for a case made for a key; else with every guard off or with the notes ignored. What goes wrong after a push that does nothing is taken off.

## 1. The final kinds of key: 40, unchanged since the freeze
`s hs f a d i t vw fw card gk case x ms spr li ls lc lr l kr kc tl rx sp p pm ph b bh bc m in br be * up has head now`

**No case shows these seven to be needed:** `l`, `ph`, `bh`, `in`, `be`, `has`, `*`. The first six have a written reason in KEYS-20.md. **`*` has none there:** it was left out alone in every case, and nothing went wrong.
''')
p(f'## 2. The two lists\n\n**{len(names)} cases ran. {len(toy)} bite on the made-up project, {len(hist)} on real history, {len(set(toy) | set(hist))} on one or the other, {len(never)} never.**\n')
p(f'### On the made-up project: {len(toy)}\n\n| Case | Goes wrong |\n|---|---|')
for n in toy: p(f'| {n} | {how(n, True)} |')
p(f'\n### On real history: {len(hist)}\n\n| Case | Goes wrong | At these pushes |\n|---|---|---|')
for n in hist: p(f'| {n} | {how(n, False)} | {spot(H[n])} |')
a = [n for n in hist if not T[n]]; b = [n for n in toy if not H[n]]
p(f'\n**On real history alone, {len(a)}.** A test on the made-up project proves nothing for these:'); [p(f'- {n}') for n in a]
p(f'\n**On the made-up project alone, {len(b)}:**'); [p(f'- {n}') for n in b]
p(f'\n## 3. Ran and never bit: {len(never)}\n\nNothing went wrong, but nothing would have without the rule either. They don\'t count as passed. The number is of points, the made-up project among them.\n')
for n in never: p(f'- {n}: {len(by[n])}')
out.close(); print([n for n in toy if H[n] and how(n, True) != how(n, False)]); print(len(toy), len(hist), len(set(toy) | set(hist)), len(never), len(a), len(b))
g = [n for n in names if (T[n] or H[n]) and how(n).startswith('only')]; print(len(g), g)
