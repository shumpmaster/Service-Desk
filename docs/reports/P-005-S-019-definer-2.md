# P-005: the Definer's return on S-019 draft 2 (brief docs/briefs/P-005-S-019-definer-2.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH). The Definer ran 4 December 2026, 23:26 to 23:38 UTC (reported: 258,111 tokens, 74 tool uses, 696,994 ms), on build/definer/S-019 (local), tip 3c686f28. Its return follows unchanged.*

---

S-019 is revised to draft 2 at build/definer/S-019, tip 3c686f28. The draft answers all 14 findings of plan review round 1 and adds open questions 33 to 37. Only specs/S-019.md changed. Nothing is pushed or merged.

## Six-part contract
- **Changed:** /tmp/claude-0/s/010136313693/scratchpad/wt-definer/specs/S-019.md, from 1,090 to 1,130 lines, in two commits (ffa4a040 and 3c686f28). Both are by `definer <definer@agents.invalid>` with the trailers `Agent-Session: session_01QBwHGLLmc6gr4PPrNT6sSH/definer-S019-2`, `Spec: S-019` and `Outcome:`. They carry no model name or co-author line, because the project's CLAUDE.md forbids them.
- **Why:** the plan review round 1 FAIL (/home/user/Service-Desk/reviews/S-019/_plan-review-round1-critic.md), following /home/user/Service-Desk/docs/briefs/P-005-S-019-definer-2.md and the first brief, which still holds.
- **Verified:**
  - Every new citation was checked against the code or records in the worktree and on Service-Desk main: sender.mjs, run.mjs, desk-notify.yml, state.mjs, waiting.js, model.js, github.js, scheduler.js, configcheck.js, projects.json, portfolio.js, board.js, sandbox.js, words.mjs and manifest.webmanifest; dor-3.md, m6-build-needs.md and the alerts ruling; the Glossary, KindSheet, AskSheets, YoursMark and KindRows READMEs, the inventory, v56 (`PWX`, `SL`) and tokens.json; and the other three repositories' workflows at origin/main.
  - `spec_check.py status` and `facts --base 0e3c1676` print OK.
  - `surface_guard.py diff --range 0e3c1676..HEAD` prints OK (9 commits).
- **Undone:**
  - I ran no locked test or census script.
  - The registration E1 is still not re-pointed to S-019; that is outside this spec's file.
  - One possible inconsistency is not fixed. J11 (line 496, S-018's text) says E1's baseline "sets V7's target at the Design gate", but that gate has passed and E1 has not run. No record I read settles where the target is set now. Round 1 did not raise it.
- **Needed outside my surface:**
  - The owner's answers to open questions 28 to 37.
  - E1 re-pointed to S-019.
  - Any widening to .github/** that the owner's answer to open question 29 or 33 calls for.
- **Open questions:** see the last section.

## Findings 1 to 14
1. **The alert job cannot read the other projects.** Added open question 33 (line 792). AC23 (251), AC62 (259) and J5 (490) now say the job reads Service-Desk alone until it is answered, and that AC62's check proves only the run logic meanwhile. AC38 (284), the areas note (587: .github/** is outside), the stop rule (701), the facts (604 onward) and the risks also name it.
2. **The Design gate has passed.** The route's delay, the outside check and the Time Sensitive test now go to the owner in the Build gate's case. This is said in AC23 (251), AC25 (253), AC15 (222), J5 (490), J7 (492) and the closing lines (799). J5's route is now today's alert job, the GitHub Actions job with its sealed memory. The plan's other routes are dropped, and the job's concurrency group and 7-day keeping are stated.
3. **The three new kinds need design.** Added open question 34. AC53 (231), AC57 (255) and AC20 (248) no longer say "no design is added", and reach S-018's six kinds until it is answered. The missing card is now named "Card file not found", the desk's own words (J4, 489).
4. **Open question 29 was not neutral.** It is restated (788) with each choice's credential, whether it needs .github/**, and what it gives. It now says AC41 cannot run meanwhile, and AC41 (304) says so too.
5. **Where opening the desk lands.** Added open question 35. AC9 (216) points to it, and its test opens `#/t/` meanwhile.
6. **Open question 30's cost.** Restated (789) in GitHub requests and minutes against the key's 5,000 an hour. J1's "The reads" (334) keeps today's cap of 6 blob calls a cycle and gives the spend's figures.
7. **Open question 28's deploy fact.** Corrected (787): the deploy difference adds notices against the desk's model. J4 (489) states that each waiting deploy run is an entry of its own.
8. **The portfolio as a project.** "Words used throughout" (192) states the configuration's shape: the portfolio is one entry of `projects`, the top-level key is removed, and 4 projects are connected. It also makes the portfolio's queue cards J4's `card` kind. J4's id rule and its test add them.
9. **The read interval.** One reader per project, shared by both sets of screens, at most 2 minutes apart (192). The spec says it settles the Builder's open question 5 itself, because no criterion's meaning changes.
10. **Inconsistent or missing lines.**
    - The flood risk is restated without grouping (681).
    - J4's test sentence is repaired (489).
    - Lines for AC53, AC60 and J11's test are added to "What changed from S-018".
    - `join-test: S-019/J11` is added to the new checks (547 onward).
11. **Locked-check gaps.** Added d3-README.md:19, :38, :85 and :124, and d2-ac12-13-53-56-words.test.mjs:190 (section at 547).
12. **Citation drift.** Corrected:
    - model.js:813 (the hold card's title)
    - github.js:382-383 (the portfolio quote)
    - waiting.js:79-117 and :96-114
    - risk-paths.toml:22-24 (AC63)
    - the missing card: model.js:752 as the read model's key, waiting.js:67-69 as the notice key
13. **Merge cards' census form.** The census note (829) says the first merge card or portfolio queue card on a main branch will fail AC61's check, as expected.
14. **How the owner's words are shown.** AC23, J5 and Owner's rulings (769) now separate three things: the option offered, the owner's own words, and the ruling as recorded ("A, with an addition", alerts.md:1).

## Items of brief 2
- **Finding 2:** done as the Chief of Staff decided (Build gate's case; J5 matches the alerts ruling's route).
- **Finding 4:** done as decided (each choice's credential and area need; AC41 cannot run meanwhile).
- **Findings 6 to 14:** done as listed above.
- **Open questions 33 to 37:** added at lines 792 to 796. Each gives the facts both ways, says what the spec does meanwhile, and makes no recommendation.
- **Where the changes are recorded:**
  - A new section, "What changed from S-019's draft 1" (line 58), has one line per finding and per new question.
  - "What changed from S-018" is restated to hold as of draft 2.
  - "Plan review" (183) and the header record draft 2 after round 1.

## Open questions
- 28: the sender's own list (restated)
- 29: who may open the sealed record of what was sent (restated)
- 30: what a device may keep, and the read cost (restated)
- 31: how many projects the desk may connect
- 32: timing the three kinds J4 adds
- 33: how the alert job reads the other connected projects
- 34: the three new kinds and the frozen design
- 35: where opening the desk lands
- 36: "Yours · waiting" against v56
- 37: a pull request's own states