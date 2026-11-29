"""Build mockup v53 from v52: a layer only. The owner's round 9, answers 14 to 17 (decisions/questions/P-005-design-round-9.md):
answer 15, "I feel like the plan shouldn't be a completely separate tab. I feel like it should be the intersection of completed, in
progress and future work"; answer 16, "Yeah that's exactly what I mean"; answer 17, to option A of docs/design/mockups/options-r9-ahead/
with the Plan tab removed: "I agree with your recommendations". A project's page carries on past Now into Ahead and the map card turns
with it to the plan ahead (source/ahead.js, source/ahead.css); the Plan tab is removed at its source (the tab bar, the Needs-you tab's
handler), Desk lit on home and on a project's page; and the options page's fixes: home keeps its priority list on coming back from a
project, the list reads oldest first again, the planned map's names legible. The library's cards: AheadSection, PlanAheadMap, AheadSheets.
python3 v53.py ../timeline-v52-craft.html ../timeline-v53-craft.html"""
import os, sys
SRC, DST = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
s = open(SRC, encoding="utf-8").read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:80], s.count(a)); s = s.replace(a, b)
rd = lambda n: open(os.path.join(H, 'source', n), encoding="utf-8").read()
rep("<title>Desk Timeline v52</title>", "<title>Desk Timeline v53</title>")
rep("Mockup, version 52 (", "Mockup, version 53 (v52 with the plan as each project page's Ahead, below Now, the map carrying on into it, and the Plan tab removed; then version 52: ")

# the Plan tab removed: Desk, Needs you and the round Now button (answer 17). The tab bar in force is v40's (tab()); the two earlier
# tab bars it replaced are dead code, cleared too, so nothing is left that points at a Plan tab.
rep("    t.innerHTML = tab('desk', 'Desk', UI.home, UI.homeOn, where === 'desk', false) +\n"
    "      tab('plan', 'Plan', UI.plan, UI.planOn, where === 'proj', where !== 'proj') +\n",
    "    t.innerHTML = tab('desk', 'Desk', UI.home, UI.homeOn, where === 'desk' || where === 'proj', false) +\n")
rep("      '<button type=\"button\" class=\"tab\" data-tab=\"plan\" aria-current=\"' + (where === 'proj') + '\"' + (where === 'proj' ? '' : ' disabled') + '>' + UI.plan + 'Plan</button>' +\n", "")
rep("      '<button type=\"button\" class=\"tab\" data-tab=\"plan\" aria-label=\"Plan\" aria-current=\"' + (where === 'proj') + '\"' + (where === 'proj' ? '' : ' disabled') + '>' + UI.plan + '</button>' +\n", "")
rep(" if (k === 'plan' && !b.disabled) b.disabled = true; }", " }")
# a phase after the current one is in Ahead now: v31's "go to the phase" (the phase pill's menu and the phase row) goes there
rep("    var b = +p.dataset.b, sk = fk('ph:' + b) + ':shut';\n",
    "    var b = +p.dataset.b, sk = fk('ph:' + b) + ':shut';\n    if (window.__ahPhase && window.__ahPhase(b)) return;\n")
assert 'data-tab="plan"' not in s and "tab('plan'" not in s and "k === 'plan'" not in s

# the functions and names the layer wraps or replaces must be there, as v52 has them
for f in ["function ordFix() {", "function r8Centre(el, smooth) {", "function ctCentre() {", "function tabbar(where) {"]:
    assert s.count(f) >= 1, (f, s.count(f))

i = s.rindex("</style>"); s = s[:i] + rd('ahead.css') + '\n' + s[i:]
a = "\n})();\n</script>"; i = s.rindex(a)
s = s[:i] + "\n" + rd('ahead.js') + s[i:]
open(DST, "w", encoding="utf-8").write(s)
print("ok", len(s))
