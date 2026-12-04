"""Build mockup v54 from v53: a layer only. The owner's round 9, answers 18 and 19 (decisions/questions/P-005-design-round-9.md):
answer 18, to the Chief of Staff's recommendation that sessions and handovers live inside each project (not a tab, not a Team screen),
the phase pill keep the current phase and the map's filter button hide while the map shows the plan ahead: "I agree with your
recommendations"; answer 19, to docs/design/mockups/options-r9-sessions/: "A". Each AI session is an item on its project's list at its
time, oldest first: its start ("Set out to:", the handover it started from) and its handover card (outlook and marks, Got done, You ruled,
Still open, Next starts with, It took; Read the handover in the record reader; Open in Claude); At work now opens the project's sessions,
newest first; the operating model gets its session items and its "At work now · no AI session here" row; Needs you's "Start the next
session" (v48's example, counted nowhere) shows the handover's parts; the filter button hidden on the plan ahead (source/sessions.js,
source/sessions.css). For the timeline design this sets aside P-001-cos-sessions-on-desk ("A. Team screen only (Recommended)", 17 October).
The library's cards: SessionItem, SessionList.
python3 v54.py ../timeline-v53-craft.html ../timeline-v54-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v53</title>", "<title>Desk Timeline v54</title>")
rep("Mockup, version 53 (", "Mockup, version 54 (v53 with each AI session an item on its project's list, its start and its handover card, At work now opening the project's sessions newest first, and the map's filter button hidden on the plan ahead; then version 53: ")

# what the layer wraps, replaces or reads must be there, as v53 has them (sessions.js finds them by name)
for f in ["function ppWork(", "function ppSheet(", "function ppClose(", "function grRead(", "function grOpenPage(", "function grBackLabel(", "function grFoot(",
          "function dcCard(", "function dcPart(", "function dcPill(", "function dcMarks(", "function dcUl(", "function r8Centre(el, smooth) {", "function fhPanel(open) {",
          "var SN = ", "var SN_TAG", "var DCC", "var NPD", "var TL_HEAD", "var GRI"]:
    assert s.count(f) >= 1, (f, s.count(f))
# the hooks it relies on: v53's map card marks the plan ahead on <html> (ah-mapon); v44's At-work-now row carries data-sn
assert "document.documentElement.classList.add('ah-mapon')" in s and "dataset.sn" in s

i = s.rindex("</style>"); s = s[:i] + rd('sessions.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('sessions.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
