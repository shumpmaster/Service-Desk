*Recorded verbatim by the Orchestrator from the helper's return (critic-citations), session session_01QBwHGKhdwRfXMZn4KWkxwf.*

Verdict: PASS
Outcome: The Definer changed only citation text, 20 lines across the four Facts sections, and clears 16 of the 21 findings. Every new citation names the file the short form meant, and the cited lines say what the fact claims. The Definer is right that the five lines left unchanged have no short citation to write out, so those five facts-check findings still stand after this change.

**How I checked, and the limit of it.** I have no shell, so I could not run `git diff` or `git show`. I compared two existing worktrees instead:
- the base, /tmp/claude-0/s/249873984055/scratchpad/ca-base (HEAD 2188963d06c1…)
- the branch, /tmp/claude-0/s/249873984055/scratchpad/wt-def (on build/definer/S-021-24-citations)

I read all of S-021, S-022, S-023 and S-024 in both and compared them line by line. Line counts match (92/202/165/388), and the count of lines holding a short form drops only by the lines changed. Status lines, frozen_at, criteria, joins, the locked-check items, Risks and rulings are all identical. I opened each cited line in the branch worktree (v56, v57 and S-020 are frozen files), the base worktree (S-020, S-023, P-005.md) and wt-item (the dispatch log). The limit: I checked the end state of the branch, not each of the four commits separately, and I assumed both worktrees are clean.

**What the facts check counts** (governance/checks/spec_check.py:280-320, 385-402). It counts each top-level Facts item, not each line. On the base I re-derived exactly 21 findings:
- S-021: 9 (:58 to :66)
- S-022: 4 (:141, :164, :167, :168)
- S-023: 4 (:118, :119, :128, :137)
- S-024: 4 (:303, :317, :322, :323)

S-024's :323 item runs over five lines (:324-328), so 20 changed lines clear 16 findings.

| Spec | Line | Supports the fact | Note |
|---|---|---|---|
| S-021 | 58 | yes | timeline-v56-craft.html:1011 is `.v13vp { … touch-action: pan-y; }` |
| S-021 | 59 | yes | v56 :4291-4296 is the swipe: pointerdown/up, >60 and >1.5×dy at :4295 |
| S-021 | 60 | yes | v56 :7471-7475 is `r8Centre`; :11813-11825 is `blLand` using r8Centre and `.bl-hit`; :3553 is `.bl-hit` |
| S-021 | 61 | yes | v56 :4931-4971 are fold buttons keyed ph/it/sp; :5078-5085 is the fold click; :5731 sets fitSel on opening; build-v57/README.md:13 says "Opening a milestone selects it in v56" |
| S-021 | 62 | yes | v56 :4865-4872 is `mapData`: one phase, planned sprints skipped at :4868, events carry b/i/g |
| S-021 | 63 | yes | v56 :5021-5037 is `pan13`, `v13sync` |
| S-021 | 64 | yes | mapleads.js :17 (26/8/24), :50 (2400), :89 (14), :106 (vibrate 4), :162 (name), :180 (value text) |
| S-021 | 65 | yes | build-v57/README.md:27 says 51 assertions at 360/393/414, light and dark, all passed |
| S-021 | 66 | yes | build-v57/README.md:22 says iPhone web views ignore the tick |
| S-022 | 141 | yes | specs/S-020.md:577 holds "-copying-job.md 6"; :576 is the match rule |
| S-022 | 165 | yes | dispatch-log/2026-12.jsonl:75 is route `build-to-checks`, :76 is result `error`, :77 is `ready-checks` at 01:21:50Z (read in wt-item; the log only appends) |
| S-022 | 168 | yes | specs/S-022.md:147 is the d2-j3 known limit ("the test itself could not be run"). :146 is about d2-ac47's :162, so :147 is the right line. It is a self-reference that writes out "above"; acceptable, not new evidence |
| S-023 | 118 | yes | specs/S-020.md:553 holds `never quiet, "nothing waiting" or "not recorded"` |
| S-023 | 119 | yes | specs/S-020.md:409 defines **due**; docs/projects/P-005.md:140 is V8 with "the time the desk's rules make them due" (same line at 2188963d) |
| S-023 | 128 | yes | specs/S-020.md:440 holds "Late: the last read was" |
| S-024 | 324 | yes | specs/S-020.md:708 holds the newest-hold-card clause, quoted |
| S-024 | 325 | yes | specs/S-023.md:59 is AC3, quoted words present |
| S-024 | 326 | yes | specs/S-020.md:553 holds "Until every part a place needs has been read…" |
| S-024 | 327 | yes | specs/S-020.md:719 holds "run waiting for the owner's deploy review" |
| S-024 | 328 | yes | specs/S-020.md:710 holds "a run past 30 days unapproved has failed by GitHub's rule" |

No line number changed, only the file part was written out, so every citation points where the short form pointed.

**The five lines left unchanged.** The Definer is right on all five.
- **S-022:167** cites folders with no line ("cases/ac8's", "cases/j1/S018-J1-log-lines, cases/d3-j4/*") and ends "Read for this draft". There is no short path:line to expand.
- **S-023:137** is a known limit that names "platform". Its only reference is "(CA)", a whole report with no line. That report is docs/reports/P-005-S-020-check-author-due-times.md; it is on item/P-005 (wt-item), not on this branch, and holds neither "19" nor "failing". So writing out a path and line would mean inventing a line. Writing the path alone would still fail the check, which needs a line. Picking a line is beyond the licence.
- **S-024:303** cites paths with no line or command ("S-018/, S-020/ and S-023/").
- **S-024:317** names a commit and a file but gives no command or line.
- **S-024:322** has no citation at all.

Clearing any of these five needs new evidence, which is outside L-0100 point 3.

**Notes, none blocking:**
1. After this change the facts check still reports these 5 findings, so it still does not pass on the timeline's merge to main. Whether the 5 block the deploy, and what clears them (new evidence under a further licence, or the owner's ruling), is for the Chief of Staff to put to the owner.
2. spec_check.py also has a "frozen" check ("no frozen spec changed since the base ref"). Editing four frozen specs may trip it, depending on the base ref it runs against. The licence covers the edit, but the Chief of Staff should confirm how that check reads this change.
3. This review does not implicate any earlier check of mine.

Nothing here came from memory.
