*The direct test of superseded_spec, run by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ) after round 1, on governance/checks at this pull request's second commit. Each case: the status file's superseded list, the spec files present with their status words, and what the runner briefs to be marked.*

```
import os,sys,tempfile
sys.path.insert(0,sys.argv[1]); import session_runner as sr
def run(lst,statuses,spec="S-103"):
    d=tempfile.mkdtemp(); os.makedirs(d+'/status'); os.makedirs(d+'/specs')
    open(d+'/status/P-1.toml','w').write('superseded = [%s]\n'%", ".join('"%s"'%x for x in lst))
    for sid,st in statuses.items():
        open(d+'/specs/%s.md'%sid,'w').write('# Spec %s — t\n\nstatus: %s   frozen_at: x   workstream: w\n'%(sid,st))
    return sr.superseded_spec(d,{"item":"P-1","spec":spec})
cases=[(["S-101","S-102"],{"S-101":"frozen","S-102":"frozen"},"S-102"),
 (["S-101","S-102"],{"S-101":"frozen","S-102":"superseded"},None),
 (["S-101","S-102"],{"S-101":"superseded","S-102":"superseded"},None),
 (["S-101","S-102"],{"S-101":"frozen"},"S-101"),
 (["S-101","S-102"],{"S-101":"superseded"},None),
 ([],{},None)]
ok=True
for l,s,want in cases:
    got=run(l,s); print(l,s,"->",got,"want",want); ok&=got==want
print("ALL OK" if ok else "MISMATCH")
```

Output:
```
['S-101', 'S-102'] {'S-101': 'frozen', 'S-102': 'frozen'} -> S-102 want S-102
['S-101', 'S-102'] {'S-101': 'frozen', 'S-102': 'superseded'} -> None want None
['S-101', 'S-102'] {'S-101': 'superseded', 'S-102': 'superseded'} -> None want None
['S-101', 'S-102'] {'S-101': 'frozen'} -> S-101 want S-101
['S-101', 'S-102'] {'S-101': 'superseded'} -> None want None
[] {} -> None want None
ALL OK
```
