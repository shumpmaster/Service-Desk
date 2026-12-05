# The Critic's check of the ten Build and Launch standard lines, round 1 (P-005)

*Recorded by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026: a fresh Critic's return, verbatim, on docs/briefs/P-005-build-launch-lines-critic.md. Round 2's PASS is decisions/questions/P-005-build-launch-lines-critic.md.*

---

Seven of the ten new lines are sound. Three need rewording before they go to the owner with the Build gate's case.

- **Build-1** promises that the visible tests come "before any work exists". Your own leave to build some pieces before the Build gate means that cannot be promised. It also says "the owner found" the desk has no hidden tests. In fact you agreed with what the Chief of Staff put to you.
- **Build-2** names only M7 and M8, but this one line covers the whole Build phase, and M9 and M10 are Build milestones too.
- **Launch-4** says the weekly count "is being written as a spec of its own". The record only allows it to be written, and no such spec exists yet.

None of the ten lines claims a milestone is reached. All ten follow the line form.

Verdict: FAIL
Outcome: Build-1, Build-2 and Launch-4 each say something the records do not support or that contradicts the plan, so all three need rewording and a fresh check before they go to the owner.

**The ten lines, each with its finding**

1. `- Build-1 (standard) · skipped · why: the desk has no hidden tests and its automated checks cannot run them, as the owner found for the card fix (decisions/questions/P-003-hidden-tests.md), so the timeline goes without them if the owner so rules at the Build gate; the Check author still writes the visible tests from each frozen spec before any work exists, and a Critic passes them before the build starts`
   FAIL. Three points:
   - (a) "before any work exists" contradicts the owner's ruling decisions/questions/P-005-pace.md line 23 (Lever 6). Before the Build gate, a Builder may build "the S-018 adapter's frame, J2's states and colours, the reader of GitHub's own kinds".
     - specs/S-019.md "Stop rule, rollback, cost" counts such pieces against the ceiling and has them reworked where S-019 changes them.
     - S-019's own new checks have their "path set at freeze" ("Brief for the surface owner").
     - So the line cannot promise that the tests come before any work. It could say "before the build starts".
   - (b) "as the owner found" overstates the record. The fact that the desk has none and cannot run them today is the Chief of Staff's wording in the question, and the owner chose option A. Something like "as the owner accepted in ruling on the card fix" would be accurate.
   - (c) The rest holds:
     - The line cites the card fix only as a precedent, and leaves the ruling to the owner at this gate.
     - "cannot run them" matches option B ("today those checks strip them out rather than run them").
     - It says what still happens instead: visible tests, then a Critic's pass, as reviews/S-018/_critic-checks.md shows for S-018.
   - Why the project can do without hidden tests is only implied by that. Acceptable, but it could be said outright.

2. `- Build-2 (standard) · taken on · why: M7 and M8 must be built to the frozen spec with its tests passing and within the size ceiling the Build gate sets, since the owner can trust only a timeline that does what was agreed`
   FAIL, narrowly.
   - Section 3 says "one line holds for every run of its phase". M9 and M10 are also `phase: Build` (P-005.md lines 75 and 76) and are built under a second spec (S-019 "What this spec covers").
   - Naming only M7 and M8, and only this gate's ceiling, reads as if Build-2 does not cover M9 and M10.
   - The reason itself ("the owner can trust only a timeline that does what was agreed") is plain and supported.
   - Fix: "each Build milestone (M7 to M10)", within the ceiling set for each build.

3. `- Build-3 (standard) · skipped · why: with no hidden tests the build cannot be held against them; the Reviewer still tries to break every piece, and the design reviewer checks the page's code against the frozen design, before any of it is accepted (section 4)`
   PASS.
   - Section 4 ("The build's review") supports the Reviewer and the design reviewer.
   - S-019's brief has the Design reviewer hold each screen to the library component its criterion names.
   - It says what still happens in its place, and it matches the card-fix precedent the owner chose (option A, not C).

4. `- Build-4 (standard) · taken on · why: E1's baseline sets V7's target and E2 settled what the records can hold, so each registered experiment must end with a recorded result before the timeline's value can be judged (section 7)`
   PASS.
   - V7's target is set against E1 (sections 2 and 6).
   - S-019 line 874: "E2 has run and the owner accepted its result … E1 has not run". So "E2 settled" is supported, and the line does not claim Build-4 reached.
   - Note: section 7 still says E1 "closes in Design", which S-019 has overtaken. The line does not repeat that, so it is not this line's fault. It is a stale passage for the Chief of Staff to note.

5. `- Build-5 (standard) · taken on · why: the timeline, what needs the owner, the phone alerts, the home-screen widget and the core screens beside them all read one list of waiting steps, so they must be checked working together before Build is done (Design-2, Design-5)`
   PASS.
   - Section 1 has both screens read the same list until the timeline replaces one.
   - S-019 AC37/J10 has the widget and timeline "give the same waiting list for the same records".
   - Note: AC37 also says the widget's copy does not exist until P-004 is built. If it is still absent at Build's join-up review, the review should say so rather than count the widget as checked.

6. `- Launch-1 (standard) · taken on · why: V7 to V9 are measured over the first 30 days after launch (section 6), so the timeline must go live on the desk, by the owner's ruling at the Launch gate`
   PASS. Section 6 and section 8 ("Launch") support it.

7. `- Launch-2 (standard) · taken on · why: once live, the Chief of Staff runs the weekly V7, V8 and V9 checks and reports each miss, and a reviewer who did not build the timeline checks V9's weekly sample (sections 4 and 6), so who does each must be set before launch`
   PASS. Section 4's table and section 6 ("How they are measured", "A miss") support every part.

8. `- Launch-3 (standard) · taken on · why: the owner approves the launch on a complete handover package, which must say how to read the timeline and its phone alerts and how to roll it back`
   PASS. The rollback is in S-019 "Stop rule, rollback, cost", and docs/handover/P-005/** is in its areas touched. The reason is plain.

9. `- Launch-4 (standard) · taken on · why: the timeline's own checks, the weekly hand check for V9, the device log and the weekly count for V8, and the outside check that catches a stopped feed, must be shown running at or just before the Launch gate (sections 6 and 7), and the weekly count is being written as a spec of its own`
   FAIL.
   - "is being written" claims work under way. docs/LEDGER.md L-0073 only "licenses_next … the weekly count's own spec, drafted by the Definer", and says "V8 is unmeasured until it is built".
   - No such spec exists in specs/ on main or in the item worktree. Every later ledger entry on the count concerns S-019's drafts.
   - Fix: "is to be written as a spec of its own (L-0073)".
   - Lesser point: the outside check goes to the owner in the Build gate's case (S-019 line 39, AC15/J7). Section 7 keeps a fallback if none fits. Saying it "must be shown running" holds only if the owner approves one; "if the owner approves one" would keep it true either way.

10. `- Launch-5 (standard) · taken on · why: the timeline becomes the desk itself, so at its Launch gate it passes to the desk's own running with the Chief of Staff's weekly checks, and the lessons of its many review rounds must be recorded for the operating model at handover`
    PASS. It matches M10 and the model's "Graduated" row, and S-019's review history supports "many review rounds".

**Six-part contract**
- **Changed (by file):** nothing. Read-only check.
- **Why:** this is the Critic's duty "Check milestone lines the Chief of Staff gives you", run on the ten new Build and Launch standard lines, per the brief /home/user/Service-Desk/docs/briefs/P-005-build-launch-lines-critic.md.
- **Verified:** I read these files:
  - /home/user/Service-Desk/docs/projects/P-005.md, in full; the lines checked are 96 to 105
  - /home/user/Personal-Org-Operating-Model/OPERATING_MODEL.md lines 153 to 180
  - /home/user/Service-Desk/decisions/questions/P-003-hidden-tests.md
  - /home/user/Service-Desk/docs/LEDGER.md L-0073, L-0074 and the "weekly count" entries
  - /home/user/Service-Desk/decisions/questions/P-005-pace.md line 23
  - /tmp/claude-0/s/792818640184/scratchpad/wt-review/specs/S-019.md: header, AC37, "Locked checks whose meaning S-019 changes", "Risks and mitigations", "Stop rule, rollback, cost", "Brief for the surface owner"
  - the file lists of specs/ and reviews/S-018, S-019 in the worktree

  No ` · ` appears inside any reason, and none of the ten lines claims a milestone reached.
- **Undone:** two things I could not settle.
  - Whether any Lever 6 piece has actually been built. The Build-1 finding rests on the ruling allowing it, not on a found build.
  - Whether the desk still has no hidden tests as of today. No record later than 2026-11-08 says otherwise.
- **Needed outside its surface:** the Chief of Staff rewords Build-1, Build-2 and Launch-4, then a fresh Critic checks the reworded lines before they go to the owner.
- **Open questions:**
  - Should section 7's "E1 closes in Design" be brought in line with S-019 (E1 not run, its baseline going with the Build gate's case)? That rewording would be in Part 1 and would need its own route.
  - Will the widget exist by Build's join-up review?