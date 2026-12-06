# The Critic's check of the timeline plan's new milestone line, M11 (P-005)

*Recorded by the Chief of Staff (session_01QBwHGLdzSj8fxqDRpSFrkZ), 6 December 2026: a fresh Critic's return, verbatim, on the line added to docs/projects/P-005.md section 3 by the owner's ruling decisions/questions/P-005-s021-milestone.md. The three non-blocking notes were taken in the commit that added the line: line 68 names M11 as extending D2, the owner's acceptance row reads M6 to M11, and section 8 defines "Branch map" and "a slide".*

---

Verdict: PASS
Outcome: The new M11 line in section 3 reads as a Build achievement with an observable done-when and a plain why, and it leaves M7 untouched.

The line checked, as it stands in section 3:

The branch map leads the list (M11) · done when a tap, a slide or a key on a project's branch map lands the list on the event the map names, on the desk's preview · phase: Build · why: the owner asked to pick events from the map and have the list follow

Findings (/home/claude/service-desk/docs/projects/P-005.md):

- **Line 77, the line in full:** "The branch map leads the list (M11) · done when a tap, a slide or a key on a project's branch map lands the list on the event the map names, on the desk's preview · phase: Build · why: the owner asked to pick events from the map and have the list follow".
- **Form:** it has the same parts in the same order as M6 to M10 (name, id, done when, phase, why). The name is plain English with no codes. There is no ` · for:`, which is right because P-005 has its own plan. There is no ` · ` inside the why. It matches word for word the wording the ruling records (decisions/questions/P-005-s021-milestone.md, line 17).
- **Done-when:** it names something achieved (the list lands on the event the map names) and where it is shown (the desk's preview). It is not something someone does, and it can be checked.
- **No overlap with M7 (line 73):** M7's done-when says nothing about a branch map or the list following it. M7 reads as the ruling says it should: "M7's done-when is unchanged".
- **Why:** it is plain, and it gives the reason in the owner's request, the same way M10 does.

Not blocking, for the Chief of Staff to look at:
- "Branch map" and "a slide" are not defined anywhere in the plan. Sections 1 and 8 never mention a branch map, so someone reading only this plan cannot tell what it is. Consider adding a term to section 8.
- Line 68 lists which milestone delivers each deliverable and does not include M11.
- Line 123 still says "the acceptance of M6 to M10".

I edited nothing. I did not run `python3 governance/checks/v3_checks.py milestones` or read the git diff, because I hold no shell tool, and I did not read AGENTS.md or my charter file. So I could not confirm that M7's text matches the committed version. That M7 is unchanged rests on reading line 73 against what the ruling says.
