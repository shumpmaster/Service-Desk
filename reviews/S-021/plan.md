*Recorded by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ), 6 December 2026: a fresh Critic's plan review of specs/S-021.md on build/definer/S-021, verbatim below. Kept on main until S-021 lands on item/P-005.*

Verdict: PASS
Outcome: Draft 2 fixes the round-1 block by naming M11, which the owner approved and which is now in the plan at docs/projects/P-005.md:77, and it settles N1 to N5; what remains is non-blocking.

**Blocking**
None.

**Non-blocking (file:line)**
1. specs/S-021.md:13 pins the plan at c3821ba and gives V7 to V9 as "lines 138-140". The current plan has V7 to V9 at 139-141 and M11 at :77, one line added. So c3821ba looks older than the M11 line. Re-pin the plan to the commit that holds :77 and renumber the line references.
2. specs/S-021.md:16 cites reviews/S-021/_plan-review-round1-critic.md. That file is not in /home/claude/wt-definer-s021 or /home/claude/service-desk. Record it, or cite where it actually is.
3. specs/S-021.md:88: the brief still says "(draft 1; …)".
4. AC10 (specs/S-021.md:38): the fallback chain does not match js:173-177. In the code, when the event the map last led to is no longer drawn (for example, filtered out since), the control takes the drawn event nearest it (js:176), not the event at the pointer. The pointer is used only when nothing was led to. Suggested wording: "the event the map last led to, or with none, the event at the pointer; if that event is not drawn, the drawn event nearest it on the map; else the first drawn event."
5. AC9 (specs/S-021.md:35): in the third test case (first move vertical), the press's final position should also pass v56's own swipe test: more than 60 points sideways and more than 1.5 times the vertical move (v56:4295). Without that, the case passes even if the build does nothing.
6. AC4 (specs/S-021.md:26) covers only "has selected a milestone". In v57, a tap with nothing selected also stays with nothing selected (js:55, :58, :65-69), and README:13 says the selection is "put back" in every case. A build that selects the opened milestone when none was selected would pass AC4. Say "the selection, or none, stays as it was."
7. specs/S-021.md:73 calls its rollback "as S-020's rollback" but reverses its order. S-020 AC45 (specs/S-020.md:513) redeploys the previous production deployment first, then reverts the merge.

**Checked and holding**
- **B1:** the header's `milestones: M11` (:7) matches docs/projects/P-005.md:77. The line quoted at :77 of S-021 matches the plan word for word. The ruling is in decisions/questions/P-005-s021-milestone.md:10, :14, :17, and the line check passed (P-005-m11-line-critic.md). M7 at :73 is unchanged.
- **N1:** AC9 openly goes beyond v57's code (js:119-141), and its three test cases are named.
- **N2:** AC6's x0 + (x − fx) and its x0 rule match js:84-86, :89 and :131-132. The clamp matches js:95-96 and the pan matches js:91-94.
- **N3:** AC10 now has the last fallback (js:177), and the resets at js:121, :150 and :191 hold.
- **N4:** under Known limits (:65), the screen-reader swipe rests on the control being a slider, and AC11's test checks key events only.
- **N5:** v56:5731 shows that opening a milestone with sprints sets fitSel, and README:13 says the same.
- **Ceiling:** :73 and :88 use the owner's "1,000 lines (Recommended)", code only.
- **Cited lines I opened, each says what the spec claims:**
  - js:17, :24, :30-46, :50, :52, :75, :106, :122, :129-130, :145, :152-155, :162, :167, :180
  - css:5, :8-10, :12-14
  - v56:1011, :1766, :3553, :3651, :4291-4296, :4865-4872, :4931-4971, :5021-5037, :5078-5085, :7471-7475, :10707, :11813-11825 (6000 ms, against the map's 2.4 s)
  - README:3, :5, :8, :13-17, :20-24, :27
  - S-020:19, :393, :400, :403, :410, :431, :471-513, :672, :682, :763
- **Owner's rulings:** P-005-map-leads.md:8, :10 (size "a few hundred lines"; built after the first build) and P-005-map-leads-v57.md:10, :14, :19-20 are quoted and applied correctly. That includes AC12 leaving out the mockup's first-look note.
- **Form:** the header follows specs/_TEMPLATE.md. Every criterion is a When/then scenario traced to V7 or V9. There are three join sheets, each with awkward cases and a join-test. The areas touched lie inside S-020's (S-020:763). The stop rule sends the work back to the owner if any S-020 criterion or locked check would have to change.
- **Join-up:** S-021 adds no new screen. It is a layer on the v56 project page and draws nothing v56 does not (README:5), so there are no side-by-side screen differences to rate.

**Open questions**
- Before freeze: the three rulings S-021 rests on are on branch claude/chief-of-staff-p005-45 (pull request #529, at 1b3ed2b9 and d144a33), not on main, as :9 and :76 say. The Orchestrator should make sure they land on main before S-021 is frozen.
- I checked the M11 line against the plan's current working copy, not against a commit, because I have no git access.
