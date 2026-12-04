"""Build mockup v51 from v50: a layer only. The owner's round 9, answers 7 to 12 (decisions/questions/P-005-design-round-9.md), ending with
answer 12: "Yes perfect, please record it for the building session and additionally begin building the full mockup", read as: the card map
(docs/design/cards/) is approved, and the mockup is built with its cards throughout. Every sheet that opens from a row or an event shows the
full decoded card for its kind, keeping its working controls; home's priority list, the Needs-you tab and the event list show the short form
with the outlook mark; commits and check runs roll up into one line on the step they serve. dc.js and dc.css hold the layer; the content is
cards.json's, matched to the mockup's own events and kept to its clock (14 Nov, 11:25 am CT); what the map has no example for is written
from the event's own data and marked EXAMPLE. The library's cards: DecodedCard, OutlookMark, ShortCard, RolledUp.
python3 v51.py ../timeline-v50-craft.html ../timeline-v51-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v50</title>", "<title>Desk Timeline v51</title>")
rep("Mockup, version 50 (", "Mockup, version 51 (v50 with every card decoded in plain words: the idea, what is established and not yet, your choices and what each brings, the outlook; then version 50: ")
# the functions the layer wraps or replaces must be there, once each, as v50 has them
for f in ["function grGateA() {", "function grGate() {", "function knOpen(id) {", "function nySheet(k) {", "function npRow(id, e) {",
          "function sm46Sheet() {", "function ppSheet(h) {", "var GR_CH = [", "var NEEDS = [", "var knSheetEl = null;", "var nyShEl"]:
    assert s.count(f) == 1, (f, s.count(f))
i = s.rindex("</style>"); s = s[:i] + rd('dc.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('dc.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
