# The Critic's check of the timeline plan's ten Build and Launch standard lines, round 2 (P-005)

*Recorded by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026: a fresh Critic's return, verbatim, on docs/briefs/P-005-build-launch-lines-critic.md, round 2. Round 1 (FAIL on Build-1, Build-2 and Launch-4) is recorded verbatim in reviews/P-005/_build-launch-lines-critic-r1.md. The ten lines as checked are listed at the end, each exactly as the Critic quoted it.*

---

All three reworded lines now hold up, and the other seven are word for word what round 1 passed. Build-1 no longer promises that the tests come "before any work exists". It no longer says the owner "found" that the desk has no hidden tests: it says the owner accepted this when ruling on the card fix, which is what the record shows. It now says outright why the timeline can do without hidden tests, and what happens in their place. Build-2 now covers every Build milestone, M7 to M10, not only M7 and M8. Launch-4 now says the weekly count "is to be written" as a spec of its own, citing L-0073, rather than claiming that work is under way. It also makes the outside check conditional on your approving one. One small wording point on Build-1 is noted below. It does not block. None of the ten lines claims a milestone is reached, and all ten follow the line form, with no ` · ` inside any reason.

Verdict: PASS
Outcome: Build-1, Build-2 and Launch-4 now say only what the records support, the other seven are unchanged since round 1, and all ten can go to the owner with the Build gate's case.

**The ten lines** (P-005.md lines 96 to 105)

1. `- Build-1 (standard) · skipped · why: the desk has no hidden tests and its automated checks cannot run them, as the owner accepted in ruling on the card fix (decisions/questions/P-003-hidden-tests.md), so the timeline goes without them if the owner so rules at the Build gate; it can, because the Check author still writes the visible tests from each frozen spec before the build starts and a Critic passes them, and the Reviewer and the design reviewer then try to break the work (Build-3)`
   PASS (reworded). Checked against round 1's findings:
   - (a) "before any work exists" is now "before the build starts". This no longer clashes with Lever 6 in decisions/questions/P-005-pace.md (line 23), which lets some pieces be built before the Build gate, count against the ceiling, and be reworked where the spec changes them. The build under the frozen spec starts only on its own condition (S-019, "Brief for the surface owner": "Starts: only once version 3.8 batch 1 is in force…").
   - (b) "as the owner found" is now "as the owner accepted in ruling on the card fix". This matches P-003-hidden-tests.md. The fact was the Chief of Staff's wording in the question ("The desk has none and can't run them today"), and the owner chose option A. The ruling is still cited only as a precedent, and this project's ruling is left to the owner at the Build gate.
   - (c) Why the project can do without hidden tests is now said outright ("it can, because…"), and so is what still happens instead: visible tests from each frozen spec, a Critic's pass, then two reviews. This matches option A ("the visible tests, locked before the work, and the two reviews").
   - Note, not blocking: "the Reviewer and the design reviewer then try to break the work" credits both reviewers with trying to break the work. In the records, that is the Reviewer's role (OPERATING_MODEL.md line 173). The design reviewer checks the page's code against the frozen design: Build-3 itself, section 4 ("The build's review"), and S-019's brief ("Each screen is held to the library component its criterion names, by the Design reviewer"). Because the line points to Build-3, which states the roles exactly, and P-003's option A speaks only of "the two reviews", I do not fail it. A sharper wording would be "the Reviewer then tries to break the work and the design reviewer checks it against the frozen design (Build-3)". Rewording it would need a Critic's check of its own (section 3).

2. `- Build-2 (standard) · taken on · why: each Build milestone, M7 to M10, must be built to its frozen spec with its tests passing and within the size ceiling set for its build, since the owner can trust only a timeline that does what was agreed`
   PASS (reworded).
   - It now covers all four Build milestones (P-005.md lines 73 to 76), which fits "one line holds for every run of its phase".
   - "its frozen spec" and "the size ceiling set for its build" match the records:
     - S-019 covers only M7 and M8 (header `milestones: M7, M8`), and its budget is "the ceiling the owner sets at the Build gate, in two rounds by milestone".
     - "M9 and M10 are a second spec" (S-019, Risks, line 863).
   - Correction to round 1: it said M9 and M10 are built under S-019. They are not. They have a spec of their own, not yet written. The reworded line fits the records either way.
   - The reason is plain and has a record behind it.

3. `- Build-3 (standard) · skipped · why: with no hidden tests the build cannot be held against them; the Reviewer still tries to break every piece, and the design reviewer checks the page's code against the frozen design, before any of it is accepted (section 4)`
   Unchanged since round 1 (identical to its quoted line). Round 1 passed it.

4. `- Build-4 (standard) · taken on · why: E1's baseline sets V7's target and E2 settled what the records can hold, so each registered experiment must end with a recorded result before the timeline's value can be judged (section 7)`
   Unchanged since round 1. Round 1 passed it.

5. `- Build-5 (standard) · taken on · why: the timeline, what needs the owner, the phone alerts, the home-screen widget and the core screens beside them all read one list of waiting steps, so they must be checked working together before Build is done (Design-2, Design-5)`
   Unchanged since round 1. Round 1 passed it.

6. `- Launch-1 (standard) · taken on · why: V7 to V9 are measured over the first 30 days after launch (section 6), so the timeline must go live on the desk, by the owner's ruling at the Launch gate`
   Unchanged since round 1. Round 1 passed it.

7. `- Launch-2 (standard) · taken on · why: once live, the Chief of Staff runs the weekly V7, V8 and V9 checks and reports each miss, and a reviewer who did not build the timeline checks V9's weekly sample (sections 4 and 6), so who does each must be set before launch`
   Unchanged since round 1. Round 1 passed it.

8. `- Launch-3 (standard) · taken on · why: the owner approves the launch on a complete handover package, which must say how to read the timeline and its phone alerts and how to roll it back`
   Unchanged since round 1. Round 1 passed it.

9. `- Launch-4 (standard) · taken on · why: the timeline's own checks, the weekly hand check for V9, the device log and the weekly count for V8, and the outside check that catches a stopped feed if the owner approves one, must be shown running at or just before the Launch gate (sections 6 and 7), and the weekly count is to be written as a spec of its own (L-0073)`
   PASS (reworded).
   - "is being written" is now "is to be written … (L-0073)". This matches docs/LEDGER.md L-0073, which says only that the count's own spec is to be drafted by the Definer ("licenses_next: … the weekly count's own spec, drafted by the Definer") and that "V8 is unmeasured until it is built".
   - Round 1's lesser point is also met. "if the owner approves one" keeps the outside check true either way, in line with section 7's fallback ("if no outside check fits within section 5's limits…").
   - The line fits the model's row "confirmed running at, or just before, the Launch gate" (OPERATING_MODEL.md line 179).

10. `- Launch-5 (standard) · taken on · why: the timeline becomes the desk itself, so at its Launch gate it passes to the desk's own running with the Chief of Staff's weekly checks, and the lessons of its many review rounds must be recorded for the operating model at handover`
    Unchanged since round 1. Round 1 passed it.

**Six-part contract**
- **Changed (by file):** nothing. This was a read-only check.
- **Why:** the Critic's duty "Check milestone lines the Chief of Staff gives you", round 2 of /home/user/Service-Desk/docs/briefs/P-005-build-launch-lines-critic.md: check the three reworded lines against round 1's findings, and confirm the other seven are unchanged.
- **Verified:** I read these files:
  - /home/user/Service-Desk/docs/projects/P-005.md, in full (lines checked: 96 to 105)
  - /tmp/claude-0/s/792818640184/scratchpad/returns/lines-critic-1.md, compared line by line with the current Build-3, Build-4, Build-5, Launch-1, Launch-2, Launch-3 and Launch-5. All seven are identical.
  - /home/user/Personal-Org-Operating-Model/OPERATING_MODEL.md lines 150 to 184
  - /home/user/Service-Desk/decisions/questions/P-003-hidden-tests.md
  - /home/user/Service-Desk/decisions/questions/P-005-pace.md
  - /home/user/Service-Desk/docs/LEDGER.md L-0073 (and L-0074's reference to it)
  - /tmp/claude-0/s/792818640184/scratchpad/wt-review/specs/S-019.md: header, Risks line 863, "Stop rule, rollback, cost", "Brief for the surface owner", and the Design reviewer passages
- **Undone:**
  - I did not check whether any Lever 6 piece has actually been built. Build-1 now holds either way.
  - No record later than 2026-11-08 says whether the desk still has no hidden tests. I did not look further.
- **Needed outside its surface:** nothing has to change. If the Chief of Staff takes up the optional Build-1 wording on the design reviewer, the reworded line needs a fresh Critic's check before it is committed (section 3's instruction).
- **Open questions:**
  - Round 1's two questions are still open: section 7's stale "E1 closes in Design", and whether the widget will exist by Build's join-up review.
  - Round 1 misread S-019 as covering M9 and M10. That does not change any verdict, but the round 1 record should not be cited for that point.

## The ten lines as checked (copied from docs/projects/P-005.md; identical to the lines quoted above)

- Build-1 (standard) · skipped · why: the desk has no hidden tests and its automated checks cannot run them, as the owner accepted in ruling on the card fix (decisions/questions/P-003-hidden-tests.md), so the timeline goes without them if the owner so rules at the Build gate; it can, because the Check author still writes the visible tests from each frozen spec before the build starts and a Critic passes them, and the Reviewer and the design reviewer then try to break the work (Build-3)
- Build-2 (standard) · taken on · why: each Build milestone, M7 to M10, must be built to its frozen spec with its tests passing and within the size ceiling set for its build, since the owner can trust only a timeline that does what was agreed
- Build-3 (standard) · skipped · why: with no hidden tests the build cannot be held against them; the Reviewer still tries to break every piece, and the design reviewer checks the page's code against the frozen design, before any of it is accepted (section 4)
- Build-4 (standard) · taken on · why: E1's baseline sets V7's target and E2 settled what the records can hold, so each registered experiment must end with a recorded result before the timeline's value can be judged (section 7)
- Build-5 (standard) · taken on · why: the timeline, what needs the owner, the phone alerts, the home-screen widget and the core screens beside them all read one list of waiting steps, so they must be checked working together before Build is done (Design-2, Design-5)
- Launch-1 (standard) · taken on · why: V7 to V9 are measured over the first 30 days after launch (section 6), so the timeline must go live on the desk, by the owner's ruling at the Launch gate
- Launch-2 (standard) · taken on · why: once live, the Chief of Staff runs the weekly V7, V8 and V9 checks and reports each miss, and a reviewer who did not build the timeline checks V9's weekly sample (sections 4 and 6), so who does each must be set before launch
- Launch-3 (standard) · taken on · why: the owner approves the launch on a complete handover package, which must say how to read the timeline and its phone alerts and how to roll it back
- Launch-4 (standard) · taken on · why: the timeline's own checks, the weekly hand check for V9, the device log and the weekly count for V8, and the outside check that catches a stopped feed if the owner approves one, must be shown running at or just before the Launch gate (sections 6 and 7), and the weekly count is to be written as a spec of its own (L-0073)
- Launch-5 (standard) · taken on · why: the timeline becomes the desk itself, so at its Launch gate it passes to the desk's own running with the Chief of Staff's weekly checks, and the lessons of its many review rounds must be recorded for the operating model at handover
