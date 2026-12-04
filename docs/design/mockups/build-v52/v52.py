"""Build mockup v52 from v51: a layer only. The owner's round 9, answer 13 ("Go with your reccomendation on those",
decisions/questions/P-005-design-round-9.md): one name per thing, the card map's glossary: "spec review" where the
records say "plan review" or "check of the plan", its role "the reviewer". The parts' order and home's taller first
row stay as v51 drew them. python3 v52.py ../timeline-v51-craft.html ../timeline-v52-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rep("<title>Desk Timeline v51</title>", "<title>Desk Timeline v52</title>")
rep("Mockup, version 51 (", "Mockup, version 52 (v51 with one name per thing: spec review, the reviewer; then version 51: ")
js = open(os.path.join(H, 'source', 'words.js'), encoding="utf-8").read()
a = '\n})();\n</script>'; i = s.rindex(a); s = s[:i] + '\n' + js + s[i:]
open(DST, 'w', encoding="utf-8").write(s)
print('ok', len(s))
