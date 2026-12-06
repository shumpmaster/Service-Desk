"""Build mockup v57 from v56: a layer only. The owner's ruling on the branch map leading the list (decisions/questions/P-005-map-leads.md):
"B, and I'm going to run the critic now": the timeline is built to the frozen design first; the map leading the list (a tap on an event,
a sideways drag) is drawn as v57 for the owner to try after the Build gate, then specified as the timeline's first extension.
v56 stays the frozen design the first build is checked against; v57 changes nothing v56 draws.
A layer: source/mapleads.css before v56's last </style>, source/mapleads.js before its last })();</script>.
python3 v57.py ../timeline-v56-craft.html ../timeline-v57-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v56</title>", "<title>Desk Timeline v57</title>")
rep("Mockup, version 56 (", "Mockup, version 57 (v56 with the branch map leading the list too: tap an event on the map and the list lands it at the pointer; "
    "slide along the map and the list follows, one side leading at a time; a trial of the timeline's first extension, the frozen design unchanged; then version 56: ")
# what the layer wraps or reads must be there, as v56 has them
for f in ["function r8Centre(", "function v13sync(", "var pan13 = 0;", "function __vpIn(", "var KL = {", "function mapData(", "function drawMap(", "function v13on(",
          ".bl-hit {", "function ctSoon(", "data-v13fold=", "dcroll", "dcinto", "ctMap.className = 'ct-map ct-'", "touch-action: pan-y"]:
    assert s.count(f) >= 1, (f, s.count(f))
i = s.rindex("</style>"); s = s[:i] + rd('mapleads.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('mapleads.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
