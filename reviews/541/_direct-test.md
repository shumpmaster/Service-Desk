*The direct test of the check run's copy, run by the Chief of Staff (session_01QBwHGNEWNnDQPk2bek2tcZ) on 2026-12-06, on governance/checks at this pull request's first commit and at origin/main, over `git archive origin/item/P-005` (164d19ba), with RUNNER.toml's [limits].*

```
import sys, os, shutil
sys.path.insert(0, sys.argv[1])
import orchestrator_git as og
caps = og.load_caps(sys.argv[1] + "/../RUNNER.toml", None) if False else None
import tomllib
lim = tomllib.load(open(sys.argv[1] + "/../RUNNER.toml","rb"))["limits"]
caps = og.caps_of(lim)
out = sys.argv[3]
try:
    h, om = og.make_tar(sys.argv[2], out + "/t.tar", caps, check_tree=True)
except og.CapError as e:
    print("CapError:", e); sys.exit(0)
from collections import Counter
print("tar bytes", os.path.getsize(out + "/t.tar"), "omitted", Counter(w for _, w in om))
x = out + "/x"; shutil.rmtree(x, ignore_errors=True)
r = og.safe_untar(out + "/t.tar", h, x, caps, check_tree=True)
print("untar ok:", r is None or True, "files:", sum(len(f) for _,_,f in os.walk(x)))
```

Output, this pull request's code:
```
tar bytes 96952320 omitted Counter({'a mockup page': 733, 'a design image': 600})
untar ok: True files: 3725
```

Output, origin/main's code:
```
CapError: the folder is over the total cap of 134217728 bytes
```

Re-run after round 1's wording fix (the left-out reason now "a mockup file"), same script and tree:
```
tar bytes 96952320 omitted Counter({'a mockup file': 733, 'a design image': 600})
untar ok: True files: 3725
```
