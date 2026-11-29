"""Build mockup v55 from v54: a layer only. The owner's round 9, answer 20 (decisions/questions/P-005-design-round-9.md), to the options
page docs/design/mockups/options-r9-bell/ (recommended there: A for the bell, A for More): "Go with all of your recommendations".
The bell opens a sheet, "Since you last looked" (since when, an EXAMPLE; what happened since, grouped by project, oldest first, two lines
each, a tap landing on the event; nothing that waits on you, a line pointing to Needs you; Mark as seen), and its dot means "new since you
looked", its label saying so with the count. More opens a sheet: Notifications (a switch, the phone's ask an EXAMPLE step, what sends an
alert), Usage (only recorded numbers; "Not recorded yet"), Words (the glossary sheet) and Mockup only (v54's feed preview and four states).
With them, the faults found on the options page: home's "9 new since you looked" reads the bell's count for that project and clears with
Mark as seen; the operating model's home row names its latest event (handover part 11, 6:05 am); the glossary sheet says spec review and
the reviewer (answer 13) (source/bell.js, source/bell.css). The library's cards: BellSheet, MoreSheet.
python3 v55.py ../timeline-v54-craft.html ../timeline-v55-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v54</title>", "<title>Desk Timeline v55</title>")
rep("Mockup, version 54 (", "Mockup, version 55 (v54 with the bell opening what happened since you last looked, its dot meaning new since you looked, More opening notifications, usage, the words and the mockup's previews, home's new count read from the bell, the operating model's row naming its latest event, and the glossary in the card map's words; then version 54: ")

# what the layer wraps, replaces or reads must be there, as v54 has them (bell.js finds them by name)
for f in ["function pwGloss(", "var PWGL = [", "var PWDOT = ", "function closeLayers(", "function knClose(", "function r8Centre(el, smooth) {", "function seGo(",
          "function npSet(", "var NP_STATES = ", "function render(", "var REDUCED = ", "function esc(",
          "['Plan reviewer', 'Checks the plan.", "['Plan review, round', ", "['Spec writer', ", "['Spec', 'The written plan", "['Freeze', ", "['S-011', ", "['Stop card', ",
          "UI.bellOn", "UI.check", "UI.feed", "UI.eye"]:
    assert s.count(f) >= 1, (f, s.count(f))
# the hooks it relies on: the bell and More carry data-jump-needs and data-menu (v8's top buttons); home's project line carries .fh-pline .new (v40);
# v54's session items carry data-se and the events data-pwn on .no4; home's rows data-sgp, the quiet list's strip after its row; v54's switch .br-sw
for h in ["data-jump-needs aria-label=\"Needs you: ' + waiting + '\"", "data-menu aria-label=\"More\"", "fh-pline", "data-se=\"", "dataset.pwn = num", "no4 ",
          "data-sgp", "sg-quiet-list", "sg-strip", ".br-sw", "kn-sheet", "pw-glsheet", "#tabbar", "data-tab"]:
    assert s.count(h) >= 1, (h, s.count(h))

i = s.rindex("</style>"); s = s[:i] + rd('bell.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('bell.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
