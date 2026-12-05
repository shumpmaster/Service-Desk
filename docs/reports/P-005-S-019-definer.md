# P-005: the Definer's return on S-019 draft 1 (brief docs/briefs/P-005-S-019-definer.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH). The Definer ran 4 December 2026, 14:13 to 14:27 UTC (reported: 319,660 tokens, 101 tool uses, 826,844 ms), on build/definer/S-019 from item/P-005 0e3c1676, tip a4be8078 (local). Its return follows unchanged.*

---

*One change only: the model's name in the return's first line is removed, as AGENTS.md §1 requires of committed files.*

Session: running on [model name removed]. Open sprint: docs/sprints/m1.1-first-sprint.md. Branch: build/definer/S-019, in the worktree /tmp/claude-0/s/010136313693/scratchpad/wt-definer, cut from origin/item/P-005 at 0e3c1676.

## 1. Changed (by file)
- /tmp/claude-0/s/010136313693/scratchpad/wt-definer/specs/S-019.md is new: draft 1, 1,090 lines. No other file changed. There are seven commits (634a530d to a4be8078), each authored as `definer <definer@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGLLmc6gr4PPrNT6sSH/definer-S019-1`, `Spec: S-019` and `Outcome:`. Nothing was pushed or merged.

## 2. Why
The brief /home/user/Service-Desk/docs/briefs/P-005-S-019-definer.md. Behind it are four owner answers: "Re-specify, M7 and M8 (Recommended)" (decisions/questions/P-005-s018-build-stop.md), the pace ruling's lever 2 (decisions/questions/P-005-pace.md), the alerts ruling (decisions/questions/P-005-alerts.md), and the Builder's sizing report (docs/reports/P-005-S-018-builder-sizing.md).

## 3. Verified
- `spec_check.py status`: OK. `spec_check.py facts --base origin/item/P-005`: OK. `spec_check.py frozen --base origin/item/P-005`: OK, so S-018 is untouched.
- `v3_checks.py trace`: OK. `joins`: OK. `scope --base origin/item/P-005`: OK, 7 spec-scoped commits. `milestones --base origin/item/P-005`: OK.
- `surface_guard.py diff --range origin/item/P-005..build/definer/S-019 --branch build/definer/S-019`: OK, 7 commits.
- `git diff --stat` shows only specs/S-019.md.

## 4. Undone
- The E1 and E2 registrations still name specs/S-018.md. Re-pointing E1 to S-019 is outside this draft (J11, line 469).
- No plan review has run. The draft says "Draft 1; not yet reviewed" (line 156).

## 5. Needed outside my surface
- Re-point E1's registration (experiments/P-005-E1.md) to specs/S-019.md before freeze.
- The Check author writes only the tests listed under "Locked checks whose meaning S-019 changes" (lines 520-545), plus the new checks named there.
- The owner needs to answer open questions 28 to 32 and set the ceiling at the Build gate.

## 6. Open questions
None of my own beyond 28 to 32 below. I added no recommendations.

## Brief items: what I did and where (S-019 line numbers)
1. **Start from S-018.** Copied word for word, the census section and every ruling included.
   - Header (lines 1-7): `status: draft`, lineage adds S-018, `milestones: M7, M8`.
   - Line 9: supersedes S-018 for M7 and M8 by the re-specify answer. M6 stays accepted, and AC46 and AC61 are not re-specified.
   - Line 15: what this spec covers. Line 156: Plan review reads "Draft 1; not yet reviewed".
   - "What changed from S-018" is at lines 21-52.
2. **J13, addresses.** The timeline's places move under `#/t/` (`#/t/`, `#/t/p/<repo>`, and so on). The core screens keep `#/` and `#/p/<name>` and every address they use today. Changed: AC10 (line 190), AC48 (line 199) and J13 (line 471). "So no server code changes" is removed.
3. **J1, server reads.** New "The reads (S-019)" at line 307:
   - src/lib/api.js and src/lib/github.js may read what J1 needs, as optional parts of the poll and blob calls.
   - The limit stays 30 requests a call. A part that would go over is answered `null` and read by further calls of the same kinds. Places not yet read show "Checking <project>…".
   - src/functions/** stays outside, and a new server address is a stop (line 666).
   - Both files are named in Areas touched (line 548). The no-server-change sentences are gone (lines 552, 558).
4. **J4, three more kinds** (line 462):
   - `hold`, named "Hold card", id `ci-hold-<12 hex>`.
   - `merge`, named "Merge by hand" or "Merge conflict", id `<item>-merge-by-hand` or `<item>-merge-conflict`.
   - `missing card`, named "Card not found", id `status:<item>`.
   - Each has its holds_up, order, rank and due_at, and leaves the list by today's desk rule. The names come from today's desk words and its records; the card map has no row for any of them, so no design was added.
   - Also changed: AC20 (line 221), the M8 reading (line 218), AC57 (line 228), J6 (line 464), AC41 (line 277) and AC40 (line 272).
   - The alerts ruling does not settle the sender's three differences from the desk's list. They are open question 28 (line 752), and meanwhile the spec keeps one list.
5. **Portfolio as a connected project.** Added in "Words used throughout" (line 165). src/config/projects.json and src/lib/configcheck.js are in the areas (lines 548, 558), with projects.json changes going through its risk path and the owner's verdict.
6. **J5, the phone alerts.** J5 is rewritten (line 463):
   - What was sent is kept in the alert job's sealed memory, using S-018's line forms. The clear log holds counts, reasons and keyed hashes only.
   - One named notice per step, never grouped, first run included.
   - Two urgency levels, with AC25's rule.
   - Coverage comes from src/config/projects.json.
   - src/notify/** is in the areas, and every pull request that changes it needs the Reviewer's and the owner's verdicts (line 558).
   - Also changed: AC23 (line 224) and AC50 (line 201). New AC62 (line 232) adds a fifth project in its check.
   - The Design gate's line (759) says what still goes to the owner there (the route's delay against V8's 5 minutes, J7, the Time Sensitive test) and what the ruling has settled.
7. **Read interval.** The frozen design fixes the figure: the Late banner says "The desk reads every 2 minutes" (timeline-v56-craft.html:3852, :4321, :4506). The spec keeps 2 minutes and says so (line 165).
8. **What a device may keep, and the read cost.** Open question 30 (line 754) gives the facts (4,562 commits, 1,737 record files, 209 branches, 30 requests a call) and the choices. AC38 points to it (line 257). Its meaning stays the owner's to change.
9. **The sender's shared files.**
   - New AC63 (line 258): the card-making code the sender runs makes no network call and reads no variable or secret, held by a test.
   - waiting.js and model.js are not made risk paths.
   - The Areas line naming the three risk-path files replaces S-018's guess (line 556).
10. **Size and ceiling** (line 666):
    - The Builder's measured size is in: about 14,500 to 26,500 lines and 550 to 1,100 tests, with 400 to 800 more lines for the live alert route.
    - Proposed ceiling: 33,000 lines. Basis: 27,300 at the top of the range, plus about a fifth for parts the Builder did not read and for rework.
    - Pieces built before the Build gate count against the ceiling, and a piece S-019 changes is reworked.
11. **Rounds rule.** Added to the stop rule (line 666): a plan or checks review that fails at round two or later on small faults only is fixed and confirmed by runs and the diff, with no further round. A fault of meaning goes to a fresh reviewer. The stop at round three holds.
12. **Rulings beside S-018.** Carried by reference (lines 735-743): spec-gaps K items 1-14 and C items 1-11; the two S points stay with the Reviewer and go to the M9 and M10 spec; checks-stop to stop-4. Where S-019 changes a criterion one of them reads:
    - K10 and C1: open question 28 touches them.
    - K14: now reaches the three new kinds.
    - C8: reads J4's pull-request kind, which open question 28 could change.
    - C9: reads AC40, which only lists the new kinds apart.
    - S2: reads AC41, whose source of what was sent changes.
    - checks-stop-3's `<repo>` form: kept, under `#/t/`.
    - checks-stop T and M: unaffected.
    - checks-stop-4: generalised by the rounds rule.
13. **Locked checks.** Listed in lines 520-545.

## Locked tests whose meaning S-019 changes (file:line: what changes)
**Addresses only** (`#/…` becomes `#/t/…`; what each place shows is unchanged):
- d2-lib.mjs:39, :66, :184-186.
- Through those builders: d2-ac11-paging:24, :36; d2-ac47-numbers:111; d2-j15-at-work:15, :107; d2-j3-screens:33, :43, :109.
- d2-j13-addresses: every test (:24, :32, :38, :44, :50, :57, :63, :72, :78, :89, :98, :110, :121, :134, :150). S-019 adds a case that the core addresses open the core screens.
- d2-ac9-14-16-54-home:24, :30, :32, :41, :50, :57, :66, :71, :74, :81, :84, :92, :103, :118, :127.
- d2-ac12-13-53-56-words:25, :49, :85, :88, :92, :102, :105, :114, :130, :167, :169-172, :176, :186, :219.
- d2-j14-last-look:39, :46, :57, :61, :66, :73, :78, :82, :88.
- d2-j17-not-recorded:121, :139, :142, :152, :157-158, :169, :188, :193, :198-202, :207, :228, :236, :246, :255, :260, :272, :290, :299, :319, :346, :352, :354, :375, :378, :383, :433, :438, :452.
- d2-j7-outside-check:19, :45, :57, :80-81.
- d3-j6-actions:102-126 (the address pattern at :115).
- The contracts' address lines: d3-README.md:23; d2-README.md:60, :64 and its "AC55's places" table.

**Nine waiting kinds instead of six:**
- d3-lib.mjs:72 (the closed six), :73-77 (names), :80-87 (id rule), :94-96.
- d3-j4-waiting:77-90 (one of each kind becomes nine); :149-172 (AC20 adds the three kinds to the comparison); :194-201 (AC44).
- d3-ac41-unseen-count:68-72.
- d2-ac12-13-53-56-words:193 (AC53's sample kinds).
- d3-ac57b-card:52 and d3-ac57-card:25, :40 (one card of each kind).

**Alerts:**
- d3-j5-alerts:127-140: no notice groups steps; each notice names exactly one step.
- The alert-run contract, d3-README.md:21: one step per notice; its lines are the sealed record's; S-019 adds the clear log to the contract.
- d3-j5-alerts:79 and :104 keep their logic and are re-held under S-019/J5.

**Registrations, once E1 is re-pointed:**
- s018-j11-experiments:26, :42, :47, :52, :58, :63, :73: the spec they name becomes S-019. :32 stands.

**New checks:** S-019/AC62, S-019/AC63, S-019/J6's three Open on GitHub pages, and AC40 cases for the three kinds listed apart.

## Locked tests that stand unchanged (by file)
- Part 1 and shared files: README.md, run.cjs, package.json, s018-lib.mjs, s018-ac1-8-event-record, s018-ac46-e2-coverage, s018-ac61-census, s018-j1-events, s018-j1-rows, s018-j2-states, s018-j8-copies, s018-j16-sessions, d2-t11.mjs, d3-trap.mjs.
- Part 3: d3-ac38-limits (until open question 30 is answered), d3-ac40-wait-count, d3-ac40b-wait-count (a case is added), d3-ac42-hand-check, d3-ac45-notes, d3-j9-device-log, d3-j10-widget, d3-j12-value, d3-j6b-actions.
- Except for the lines listed above: d3-ac41-unseen-count, d3-j5-alerts (:143 and :155 stand), d3-j6-actions, d3-j4-waiting, d3-ac57-card and d3-ac57b-card (apart from their kind cases), and every d2 file.

## Open questions (new in S-019)
- 28. The sender's own list: today it adds every waiting deploy and drops pull requests the merge job may still merge and questions held in a session. The spec says one list, made once.
- 29. Who may open the sealed record of what was sent: the unseen count (AC41), the bell (AC50) and More's "Alerts sent" all need it.
- 30. Whether a device may keep the records it has read, and if not, the longest first open allowed (the read cost; AC38).
- 31. How many projects the desk may connect: the build check caps it at 5, against the owner's "any project from here on out".
- 32. Whether AC40 times the three new waiting kinds or lists them apart, untimed (the E1 rule).
