"""Build mockup v56 from v55: a layer only, the last before the design is frozen. The owner's ruling on the outside review
(decisions/questions/P-005-freeze.md): "All as reccomended". The review: docs/design/audit-2026-11-29-v55-outside.md, its blockers B1 to B8
and majors 3 and 9, each as its "Smallest fix" says; B1 as an example (the open gate in "Other kinds of ask · examples", counted nowhere;
counts 2 on home, the badge and Needs you, 1 on the timeline's pill), B7 by taking the magnifier out.
A layer: source/freeze.css before v55's last </style>, source/freeze.js before its last })();</script>, and rep() changes to the words
the earlier layers write (each asserted to match as many times as named), for B4 (one name per thing) and major 9 (plain answers first).
python3 v56.py ../timeline-v55-craft.html ../timeline-v56-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v55</title>", "<title>Desk Timeline v56</title>")
rep("Mockup, version 55 (", "Mockup, version 56 (v55 with the outside review's blockers fixed; the design frozen here: the open Design gate an uncounted example, "
    "the new count read from the bell everywhere, the words sheet and every name in the card map's words, the checking, can't-read, nothing-waiting and first-open states "
    "told truly, search taken out, the widget's map cleared, “Can’t be undone” on the card, and answered rows in plain words first; then version 55: ")

# ---- B1: the open Design gate is an example in Needs you's "Other kinds of ask", counted nowhere (freeze.js adds its row there).
# v49 drew it open (GR.open): the list's row, the map's line, home's row 1 and the project's count +1. Off, they read as v35 has them: passed.
rep("  var GR = { open: true };", "  var GR = { open: false };   /* v56: the open gate is an example, counted nowhere (P-005-freeze, B1) */")
rep("  function grHome() {\n    var list", "  function grHome() {\n    if (!GR.open) return;\n    var list")
rep("var n = NEEDS.filter(function (x) { return x.p === 'tl'; }).length + 1;", "var n = NEEDS.filter(function (x) { return x.p === 'tl'; }).length + (GR.open ? 1 : 0);")

# ---- B4: a spec is a spec; one session name; the stop's choices (B3's relabel too)
rep("'The spec writer wrote the first plan and wrote down two experiments'", "'The spec writer wrote the first spec and wrote down two experiments'")
rep("'A check of the first plan failed'", "'The first spec failed a spec review'")
rep("Work stopped: the first plan failed three checks", "Work stopped: the first spec failed three spec reviews", 2)
rep("'You said: write a fresh plan'", "'You said: start a fresh spec'")
rep("the plan numbers, and the files", "the spec numbers, and the files")
rep("'A fresh plan was started, as you asked'", "'A fresh spec was started, as you asked'")
rep("pointed at the old plan", "pointed at the old spec", 4)
rep("'Work stopped: the plan failed its third check. Your call.'", "'Work stopped: the spec failed its third spec review. Your call.'")
rep("'The spec writer revises the plan again'", "'The spec writer revises the spec again'")
rep("'The plan’s fourth check'", "'Spec review 4'")
rep("'You approve the plan and it is locked'", "'You approve the spec and it is locked'")
rep("['Second plan for the records work', 'S-011', 'The written plan for changing", "['Second spec for the records work', 'S-011', 'The written spec for changing")
rep("['First plan for the records work', 'S-010', 'The first version of that plan, replaced by the second.']", "['First spec for the records work', 'S-010', 'The first version of that spec, replaced by the second.']")
rep("'Start a fresh plan', 'The count of failed checks goes back to zero, and it is not held against the project.'",
    "'Start a fresh spec', 'The count of failed spec reviews goes back to zero, and it is not a strike.'")
rep("['Start a fresh plan, counted against the project', 'Counted as a strike. What a strike costs is not recorded.']",
    "['Start a fresh spec, as a strike', 'A strike: a mark in the team’s track record that the spec writer’s work was at fault. These records show no other consequence.']")
rep("'start a fresh plan; failed checks back to zero'", "'start a fresh spec; failed spec reviews back to zero'")
rep("[/ S-011$/, ' Second plan'], [/ S-010$/, ' First plan']", "[/ S-011$/, ' Second spec'], [/ S-010$/, ' First spec']")
rep("{ 'Second plan': 'S-011', 'First plan': 'S-010',", "{ 'Second spec': 'S-011', 'First spec': 'S-010',")
rep("'replaced by the second plan'", "'replaced by the second spec'")
rep("The plan for the records work failed its third check", "The spec for the records work failed its third spec review", 4)
rep("'<p class=\"pw-what\">What a stop is: after three failed checks of a plan, work stops and asks you what to do.</p>'",
    "'<p class=\"pw-what\">What a stop is: after three failed rounds of a check, work stops and asks you what to do.</p>'")
rep("The plan failed three checks in a row", "The spec failed three spec reviews in a row")
rep("'The AI team is writing the plan for changing the records, so the desk can draw every event from what really happened (the second plan, S-011).'",
    "'The AI team is writing the spec for changing the records, so the desk can draw every event from what really happened (the second spec, S-011).'")
rep("'That plan failed its third check, so the work has stopped and waits on your decision.'", "'That spec failed its third spec review, so the work has stopped and waits on your decision.'")
rep("'Once a plan passes, the Build gate is yours;", "'Once a spec passes, the Build gate is yours;")
rep("wait: ['Work stopped: the plan failed its third check',", "wait: ['Work stopped: the spec failed its third spec review',")
rep("Following the second plan through its checks", "Following the second spec through its reviews", 2)

# ---- B7: the magnifier out (v40's button in home's capsule; the base renderer's field, hidden since v40)
rep("    if (de.classList.contains('fh-sA') && band) { var cap = band.querySelector('.capsule');", "    if (false && de.classList.contains('fh-sA') && band) { var cap = band.querySelector('.capsule');   /* v56: search taken out (P-005-freeze, B7) */")
rep("    if (!inProj) h += '<label class=\"search\">' + UI.search + '<input type=\"search\" id=\"q\" placeholder=\"Search projects and what needs you\" value=\"' + esc(state.query) + '\" autocomplete=\"off\"></label>';\n", "", 2)

# ---- B8: a map with one lane takes a wider gap to main (freeze.js sets FZ_MAP.force)
rep("mapData = function () { FITLANE = fitKey() ? WH_FL : 40; return _mapDataWh.apply(this, arguments); };",
    "mapData = function () { FITLANE = (typeof FZ_MAP !== 'undefined' && FZ_MAP && FZ_MAP.force) || (fitKey() ? WH_FL : 40); return _mapDataWh.apply(this, arguments); };")

# what the layer wraps, replaces or reads must be there, as v55 has them
for f in ["var NY_KINDS = [", "function nyKindRow(", "function nySheet(", "function nyCount(", "function nyWaitRows(", "function nyHtml(", "function nyTabs(", "function grGate(",
          "function blCount(", "function blBellInner(", "var PWGL = [", "var NY_ANS = [", "function mapData(", "function fitSVG(", "NP_CANT = ", "var AHD = {", "var DCC = {",
          "'sum:ml': {", "ml: { name: 'Model-Lab', code: 'Model-Lab', none: true,", "pp-newc", "data-sgq", "sl-chip", "class=\"pw-key\"", "data-jump-needs"]:
    assert s.count(f) >= 1, (f, s.count(f))

i = s.rindex("</style>"); s = s[:i] + rd('freeze.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('freeze.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
