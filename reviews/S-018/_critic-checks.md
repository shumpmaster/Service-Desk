# S-018 — the Critics' review of the locked checks

*Recorded by the Chief of Staff (session_01QBwHGLvA3CDc4eWNRUY8GQ) as `orchestrator`. The owner's start prompt for this session: "S-018 is frozen: brief the Check author to write its locked checks, the join tests included, from the frozen spec before any building; have them reviewed". Brief: docs/briefs/P-005-S-018-critic-checks.md (on main by pull request). The checks were written in three parts by three Check author sessions and reviewed in three parts by three fresh Critics side by side, each read-only, with no access to src/, docs/handover/, docs/reports/, docs/briefs/ or tests/desk/. Each Critic's return verbatim under its heading; the latest round first. At most three rounds; a third failed round goes back to the owner. A round passes only when all three parts pass.*

## Round 6's finding confirmed fixed by runs, by the owner's fourth ruling (2026-12-03)

*Recorded by the Chief of Staff as `orchestrator`. The owner ruled (decisions/questions/P-005-s018-checks-stop-4.md): "Confirm by runs, no review (Recommended)". No Critic reviewed this change; the confirmation below is the Chief of Staff's, by runs.*

Verdict: PASS
Outcome: C2-AR is fixed by one line and confirmed by the stand-in runs, so S-018's locked checks are accepted.

- The change: commit 5191ef90 (brief 2g), tests/acceptance/S-018/d2-j17-not-recorded.test.mjs:176-179, one line out and four in. The drawn project name must be the repository name the desk records, written as `<repo>` or `<owner>/<repo>`; any other name, the plan's id, "not recorded" or null still fails.
- The whole d2 suite run against the Check author's stand-in desk five ways: the correct desk with full names, with short names (short-project-ok), and with short names recorded and the full name drawn (short-record-long-name-ok), each 118 pass, 0 fail; short names with "not recorded" everywhere (short-project-nr), 1 fail, the T11 test; another name drawn (wrong-project-name), 1 fail, the J17 no-plan test.
- The full set of earlier deliberate breaks (brief 2f's run, finished): every break fails at least one test; only the correct variants (summary-null-ok, session-project-long-ok, short-project-ok, trailers-git-ok) fail none.
- With no build: the whole set's every failure says "does not exist yet"; AC46 and AC61 pass on the real records; every join of the frozen spec has a marked test.
- With part 3's pass in round 3, part 1's in round 5 and part 2's here, every part of S-018's locked checks is accepted.

## Round 6, a line-only re-check, by the owner's third ruling — FAIL (2026-12-03)

*Recorder's note: after round 5 passed, a consistent stand-in desk writing projects by their short name failed eight part 2 tests, and the owner ruled (decisions/questions/P-005-s018-checks-stop-3.md): "Fix the eight, re-check (Recommended)". One fresh Critic checked only the lines brief 2f changed, at 25a274e7. The verdict follows, the Critic's text unchanged. A failure goes back to the owner.*

Verdict: FAIL
Outcome: The eight tests are fixed, but one changed line of the J17 no-plan test is now too strict on a project's drawn name (C2-AR), so it goes back to the owner.

### Part 2, changed lines — at 25a274e7, dispatched 2026-12-03T13:15Z

For the owner: this round checked only the lines changed so the timeline checks accept a desk that writes a project as "Service-Desk" or as "shumpmaster/Service-Desk". Almost all of the fix is right. The new helpers find the desk's own name for a project and compare names by the repository part. Each of the eight tests now uses them, and each still fails a desk that gets its criterion wrong. No other part 2 test compares a test-data project name with what the desk returns. One changed line went too far the other way. In the "project with no plan" test, the check on the project's drawn name now accepts only the exact name the desk uses inside its own records. So a desk that keeps "Service-Desk" in its records but shows "shumpmaster/Service-Desk" on the page fails. The checks' own table (d2-README row 11) and the spec allow that desk. The fix is one line.

Verdict: FAIL
Outcome: The eight tests now accept either form of a project's name and still catch broken desks, but the changed J17 no-plan test now rejects a correct desk that writes "Service-Desk" in its records and shows "shumpmaster/Service-Desk" as the project's name.

## What was checked (round 6, changed lines only)
I read the files in /home/user/wt-review-S018-r6 at 25a274e7. I had no shell, so I could not run the diff against 69210cbd. I worked out which lines changed from where the new helpers are used, from the brief and from the ruling's list of eight tests.

**The new helpers** in /home/user/wt-review-S018-r6/tests/acceptance/S-018/d2-lib.mjs:36-45:
- `repoName` and `sameRepo` compare the last part of the path, so both forms match.
- `deskProject` takes the desk's own name from its events: the "read" kind, or the view's events when a case hands events in. If the desk gives no event for the project, it fails loudly ("throw"); it never passes quietly.
- `deskKey` finds the bell's key by repository name. If there is no key it returns undefined, and the count check then fails. Nothing here can pass a desk that gives nothing.

**The eight tests:**
- **AC16**, d2-ac9-14-16-54-home.test.mjs:65, :71, :74, :117, :120, :131, :137. The broken project is now the desk's own name: from `names()`, and in the waiting world from J4's `project`. Test data is matched with `sameRepo`, and the step-by-step comparison at :120 compares desk output with desk output. It still fails a desk that drops the waiting steps, leaves out the as-of mark, shows "Nothing needs you", or has no sentence saying the project cannot be read. Sound.
- **J13 tests 62 and 63**, d2-j13-addresses.test.mjs:136-138 and :154-159. Addresses and the `about` id are built from `deskProject`. They still assert the screen, the project, the sheet's kind and id, the "done" wording and the record. Sound.
- **J14 "not recorded" test**, d2-j14-last-look.test.mjs:89-91. `deskKey` finds the desk's key. The expected count of 2 comes from the case's two timed events, and a missing key fails as undefined ≠ 2. Sound.
- **J15 awkward**, d2-j15-at-work.test.mjs:105-107. J4's deploy entries are matched with `sameRepo`, and the page is opened at the desk's own address. Sound.
- **J17 no-plan**, d2-j17-not-recorded.test.mjs:166-207, and **J17 plans**, :221-234. All addresses come from `deskProject`. The Personal-Org-Operating-Model lookups use a regex anchored at the end of the name, which accepts both forms. Sound, apart from C2-AR below.
- **J3 awkward**, d2-j3-screens.test.mjs:108-109. The page is opened at the desk's own address. The row-order and mark assertions are unchanged. Sound.
- **d2-README D2-2** (:196) says the contract keeps `<repo>` and accepts both forms, in line with the ruling.

**No other d2 test compares a case's project name with the desk's output.** I searched every d2-*.mjs file for `projects[n].project`, `.repo`, `shumpmaster`, `=== …project`, `counts[` and regex tests on `.project`:
- d2-ac9:40 compares by short name only.
- d2-j13:73 uses a project that is not connected, so it is not found in either form.
- d2-j17:113/:115/:202/:203 use regexes anchored at the end of the name.
- d2-j17:414 is J16's P-005, not a repository.
- d2-lib:138-140 compares test data with test data.
- d2-t11.mjs compares by `repoOf`.
- ac11, ac12, ac47 and j7 build everything from the desk's own events.

Nothing is left.

**Check log** (/tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/check-log-r6.txt): 398 tests, 22 pass, 374 fail, 2 skipped. All 374 failures are "does not exist yet".

## Findings
**C2-AR (blocking; the fix is small).** d2-j17-not-recorded.test.mjs:166-168 and :176: `check(r, 'project name', { anyOf: [short, p] }, …)`, where `p` is now `deskProject(...)`.
- **The spec:** specs/S-018.md:170 says the plain name is "the repository's or the plan's" until T12 exists. The checks' own d2-README row 11 says the words are "the repository's name (`<repo>` or `<owner>/<repo>`)". The owner's third ruling lets a desk write a project's `<repo>` either way.
- **What goes wrong:** `anyOf` must match exactly (:41). When the desk writes its records with the short name, both options become "Service-Desk".
- **A correct build that now fails:** a desk whose records say "Service-Desk" and whose page shows "shumpmaster/Service-Desk" as the name. That meets both the spec and row 11, but fails at :176. Before brief 2f, `p` was most likely the test data's full name, so both forms were accepted. I could not run the diff to confirm.
- **A broken build:** one that shows another name, the plan's id, or "not recorded" must still fail.
- **Fix for the Check author:** accept the repository name with or without an owner prefix, for example `anyOf: [short, p, x.project]`, keeping the test data's real `<owner>/<repo>` as an accepted drawn value. Or check that `repoName(got) === short` and that `got` is either `short` or `<something>/short`. Both keep the failure for any other name.

No non-blocking findings. I raised nothing on lines this change did not touch.

## Six-part contract
1. **Verdict:** FAIL. One blocking finding, C2-AR, small.
2. **What was reviewed:**
   - The d2-lib.mjs helpers at :32-45 and their use in d2-ac9-14-16-54-home, d2-j13-addresses, d2-j14-last-look, d2-j15-at-work, d2-j17-not-recorded and d2-j3-screens.
   - d2-README D2-2 and row 11.
   - A search for leftover comparisons between test-data names and desk output across every d2-*.mjs file.
   - The r6 check log.
3. **Evidence:** the file:line references above; specs/S-018.md:170; d2-README.md:82 (row 11) and :196 (D2-2); d2-j17:41, which defines `anyOf` as an exact match; the check log summary (374 failures, all "does not exist yet").
4. **Limits:**
   - I had no shell, so I did not run the 69210cbd..25a274e7 diff. I found the changed lines from where the helpers are used and from the brief's list, and judged C2-AR on the line as it stands now.
   - I did not run the stand-in desks.
   - I did not read src/, docs/handover/, docs/reports/, docs/briefs/ or tests/desk/.
5. **Who acts next:** the Check author fixes C2-AR, a one-line change to d2-j17-not-recorded.test.mjs:176. By the brief, a FAIL goes back to the owner. The Chief of Staff can show that the fault is a single line that is too strict, not a gap in the fix as a whole.
6. **Self-implication flag:** none. I did no earlier check on these lines.

## Round 5, a line-only re-check, by the owner's second ruling — PASS (2026-12-03)

*Recorder's note: the owner ruled (decisions/questions/P-005-s018-checks-stop-2.md): "Fix, re-check those lines (Recommended)". One fresh Critic checked only the lines changed by briefs 2e and 1i, at 69210cbd. The verdict follows, the Critic's text unchanged. With part 3's round 3 pass, every part of the locked checks has now passed review.*

Verdict: PASS
Outcome: The line-only re-check passed, so every part of S-018's locked checks has passed review.

### Parts 1 and 2, changed lines — at 69210cbd, dispatched 2026-12-03T13:02Z

**For the owner, in plain words.** I re-checked only the lines changed after your second ruling, and all three faults are fixed. First, part 2 now recognises the desk's project by its repository name, the same way part 1 does. So a desk that writes "Service-Desk" or "shumpmaster/Service-Desk" gets the same answer from both parts. Second, the made-up "Spec:" line in the altered case now sits in its own closing block, where git reads these tags. Third, the "other projects show not recorded" check can now fail. It runs on three real Personal-Org-Operating-Model pull requests, #65, #66 and #69, and each really has its own Purpose section. A desk that wrongly gives their titles fails both parts, because part 1 now holds #65 and #66 as well. I compared the two parts line by line. They give the same plain title and outcome on every record both read. The optional tidy-ups (verdict files read the same way in both parts, pull requests looked up only in their own project, an outcome being exactly one sentence, and the stale note) are done and break nothing. The check log is clean: every failure is only "the adapter does not exist yet". Two small notes are below; neither blocks.

Verdict: PASS
Outcome: C1-V/C2-AL, C2-AM and C2-AN are fixed as a class, the at-will changes C2-AO, C2-AP, C1-X and C1-Y hold, and parts 1 and 2 give the same plain title and outcome on every record both read.

**The faults, checked (at 69210cbd)**
- **C1-V / C2-AL: fixed.**
  - d2-t11.mjs:24-26 has `FORM_REPOS = ['Service-Desk']`, `repoOf` (the part after any "/") and `sameProject`. The project gate at :103 is `FORM_REPOS.includes(repoOf(e.project))`, and `PR_OUTCOMES` is keyed by repository name (:34-35, :71).
  - This is the same as part 1: s018-ac1-8-event-record.test.mjs:51-54, where `TOOK` is keyed by `repoOf`.
  - Fixed as a class: no exact "owner/repo" comparison is left in the T11 code. Grep finds no remaining `FORM_PROJECTS`.
- **C2-AM: fixed.**
  - cases/d2/S018-D2-first-record-altered.json:194 now reads `"…(#497)\n\nSpec: S-014\n"`, so `Spec:` is a git trailer paragraph.
  - The `altered` note (:359) says a trailer paragraph was added after a blank line, and that `verification.payload` keeps the real message (round 4's side note).
  - As a class: no case in cases/ has a `Spec:`, `Agent-Session:` or `Outcome:` line straight after a subject line (searched).
- **C2-AN: fixed.**
  - cases/d2/S018-D2-t11-forms.json now holds Personal-Org-Operating-Model's #65, #66 and #69. Each body has its own `## Purpose` (:605, :744, :883), created 2026-11-30T00:08:47Z, 2026-11-30T13:07:56Z and 2026-12-01T00:31:32Z.
  - d2-j17-not-recorded.test.mjs:112-116:
    - fails if any of the three is missing or lacks `## Purpose`;
    - requires the build to draw each one as an event, with the expected value "not recorded".
  - The build's own values are held to that at :84-90.
  - A broken build fails :88-89 if it gives #66 its title, for example by applying the form from that project's own uptake (#65). It also fails part 1, where S018-J1-other-project-forms pins `plain_title` and `outcome` "not recorded" for #65 and #66 (:2558-2582), checked exactly by s018-j1-events.test.mjs:23-28. A correct build passes both.
  - D2-24 and d2-README:146 are corrected: Model-Lab #69 is dropped as having no `## Purpose`, and Personal-Org-Operating-Model's #64-#69 are named.
- **At will:**
  - **C2-AO:** `verdictT11` (:77-88) now reads only `review` events (:106), in the event's own project, using the earliest adding commit on that project's `commits`. This matches part 1's :92-104.
  - **C2-AP:** `pullOf` (:90-98) searches only the event's own project.
  - **C1-X:** `outcomeMeets` (:113-117) now accepts exactly one sentence, split as part 1 splits it (:110 = part 1 :75).
  - **C1-Y:** README open point 17 no longer lists C1-S, and now names S018-J1-other-project-forms and C1-X.

**The two parts agree.** I compared part 2's `t11Of` with part 1's `t11Of` (:78-106) for each form:
- Gate: both use the repository name and the 2026-12-01T02:20:43Z cutoff.
- Commit: both find it by a sha prefix of 7 or more in any project (`allCommits` = `commitIn`), and both require `Agent-Session:` and `Outcome:` in the last paragraph.
- Pull request: both look in the event's own project, require `## Purpose` and use `created_at`. Both take one sentence of the "What this means for you" paragraph; part 2 pins #494 and #497, and part 1's case pins #497's sentence word for word.
- Verdict file: both read only `review` events, in their own project, using the earliest adding commit on main, with plain_title "not recorded".
- Other projects: both give "not recorded".
- Records both read: reviews/490/reviewer.md, #497, ff94249b and the other trailer commits, #44, #407, #483, and now #65 and #66 all get the same value from both. The new j1 case's pull-request commits hold no `Outcome:` (searched), and both parts give them "not recorded" anyway.

**Sampling (Personal-Org-Operating-Model #65, #66, #69)**
- The #65 and #66 bodies' `## Purpose` lines are the same in the j1 case (:80, :219), the d2 case and part 3's independent copy (d3-ac40 po-29nov-1dec :55, :194). Their created_at times match what round 4 read from that copy.
- #69's `merge_commit_sha` ee166218 is Personal-Org-Operating-Model's main (.git/refs/heads/main and origin/main).
- Its main holds reviews/66/_reviewer-round1.md (FAIL), reviews/66/reviewer.md and owner.md (PASS), and reviews/69/reviewer.md and owner.md (PASS), as the bodies' task lists say.
- None of those verdict files has an `Outcome:` line, which agrees with D2-24.
- Privacy: the three changed or new cases hold only `@agents.invalid`, noreply and `redacted@invalid` addresses.

**Check log** (check-log-r5.txt): 398 tests; 22 pass, 374 fail, 2 skipped. All 374 errors say "does not exist yet". The three new tests are the new j1 case's per-case tests (for example, AC47 S018-J1-other-project-forms at :711).

**Non-blocking notes (on touched lines)**
- **C5-A (question for the Chief of Staff).** Take a Service-Desk pull request made after the cutoff that has `## Purpose` but no "What this means for you" paragraph. Part 2's `outcomeMeets` (`sentenceOf: null`, :115) and part 1's `oneOf: []` (:90, :113) both reject every value, "not recorded" included. The owner's "anything else: not recorded" may mean "not recorded" there. The two parts agree, and no case holds such a record, so no build is affected today.
- **C5-B (a limit of the records, not a fault).** No other project has a record with the form made after the cutoff: #64-#69 all come before it, as D2-24 says after searching. So a build that applies the form in every project from the desk's own time is not caught by a case. D2-24 sends the rest to rubric D2-18.

---

**Six-part contract**
1. **Changed:** nothing. I hold no write tool.
2. **Why:** the round 5 line-only re-check of S-018's locked checks, by the owner's ruling (ruling-checks-stop-2.md, "Fix, re-check those lines (Recommended)"; critic-brief-r5.md, "Round 5").
3. **Verified:**
   - Read in /home/user/wt-review-S018-r5: d2-t11.mjs (whole, and diffed by eye against /home/user/wt-review-S018-r4's copy); d2-j17-not-recorded.test.mjs:1-161; s018-ac1-8-event-record.test.mjs:1-122; s018-lib.mjs `commitIn`, `sourcePath`, `instant` and `matches`; s018-j1-events.test.mjs.
   - The cases: S018-D2-t11-forms (header, sources, the Personal-Org-Operating-Model pulls), S018-D2-first-record-altered (:120-219, :359) and S018-J1-other-project-forms (header, bodies, expect).
   - README:40-58 and open point 17; d2-README rows 7-9, :145-146 and D2-23 to D2-25; round 4's findings.
   - Searched all cases for non-trailer `Spec:` lines, and the changed cases for e-mail addresses.
   - Personal-Org-Operating-Model's refs and reviews/{65,66,69}; the check log's totals and error lines.
4. **Undone:**
   - I have no shell or web access, so I could not re-fetch #65, #66 or #69 from GitHub or run `git show`. I sampled them against part 3's independent copy and Personal-Org-Operating-Model's main instead.
   - Per the brief, I did no full pass and raised nothing on untouched lines. For context only: both parts' "What this means for you" pattern reads only that paragraph's first line, and the no-plan test's project address (j17:166-168) is unchanged.
5. **Needed outside my surface:** the Orchestrator records this verdict in reviews/S-018/_critic-checks.md. The Chief of Staff routes C5-A and asks for the push again.
6. **Open questions:** C5-A. When a pull request has the form but no "What this means for you" paragraph, should its outcome be "not recorded"?

Files:
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/d2-t11.mjs
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/cases/d2/S018-D2-t11-forms.json
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/cases/d2/S018-D2-first-record-altered.json
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/cases/j1/S018-J1-other-project-forms.json
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/README.md
- /home/user/wt-review-S018-r5/tests/acceptance/S-018/d2-README.md
- /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/check-log-r5.txt

## Round 4, focused, by the owner's ruling — FAIL in parts 1 and 2 (2026-12-03)

*Recorder's note: the owner allowed one focused round beyond the three (decisions/questions/P-005-s018-checks-stop.md): "Fix, one focused review (Recommended)". Two verdicts follow, each the Critic's text unchanged, both at d23036c1 (parts 1 and 2's answers to round 3 merged, briefs 1h and 2d). Part 3 stands as passed in round 3. A failure here goes back to the owner.*

Verdict: FAIL
Outcome: Parts 1 and 2 failed the focused round on small faults in part 2's fixes (C1-V; C2-AL to C2-AN), so the checks go back to the owner.

### Part 1 — at d23036c1, dispatched 2026-12-03T04:28Z

**For the owner, in plain words.** I checked whether part 1's last blocking gap is closed. That gap was plain titles and outcomes for pull requests and review verdicts. Part 1 now requires your reading: a commit's subject and its Outcome line, a pull request's title and outcome sentence once it has a Purpose section, and a verdict file's Outcome line. All three count only on Service-Desk records made after the desk took the form. The real records behind it are right: pull request #497's title and sentence, and the #490 verdict's Outcome line. The old pull requests #44, #407 and #483 correctly show "not recorded". Parts 1 and 2 now agree on every record in the cases, with one exception that still blocks. Part 2's new code recognises Service-Desk only when the desk writes the project as "shumpmaster/Service-Desk". The spec writes the project as just the repository name, and part 1 accepts either. So if a correctly built desk writes "Service-Desk", part 1 passes it and part 2 fails it on every record that has the form. The fix is one line in part 2's new file. This was the focused round you allowed, so the call comes back to you.

Verdict: FAIL
Outcome: C1-R and C1-T are fixed as a class in part 1, but part 2's new T11 code recognises Service-Desk only by its full "owner/repo" name, so the two parts give different values on the same records for a build that writes the project as the spec's "<repo>" (C1-V).

**Round 3's findings, checked**
- **C1-R: fixed in part 1, as a class.** s018-ac1-8-event-record.test.mjs:51-121.
  - **Commits:** `Agent-Session:` and `Outcome:` must both be in the last paragraph.
  - **Pull requests:** need their own `## Purpose` and a `created_at` at or after 2026-12-01T02:20:43Z.
  - **Verdict files:** need `Outcome:` on the line straight after `Verdict:`, and an adding commit at or after that time. `plain_title` is NR.
  - **Everything else:** NR. The test requires the value, not just allows it (line 112: NR exactly where no record exists; line 114: the value where one does).
  - **Not vacuous:** lines 119-121 fail if no case yields one of the three forms.
  - **Cases:**
    - S018-J1-merge-none:493-504 pins #497's title and the "The merge brings …" sentence exactly. The J1 expectation test checks it with exact equality (s018-lib checkValue :216).
    - S018-J1-review-pr:480-503 adds reviews/490/reviewer.md with its adding commit ff94249b. It pins the verdict's outcome with `plain_title` NR, and the commit's subject and Outcome.
    - #44, #407 and #483 each now expect NR.
- **The laxness noted under C1-R: closed on every part-1 record.**
  - Pull requests from before batch 1 now give NR in both directions.
  - For pull requests with the form, AC1 still accepts any one sentence of the paragraph. But the only such record in part 1's cases (#497) is pinned word for word by its case. See C1-X.
- **C1-T: fixed.** Lines 55-64 read `Outcome:` only from the last paragraph, as part 2 (d2-t11.mjs:48-58) does.

**Blocking finding**
- **C1-V. Part 2's T11 code recognises Service-Desk by exact "owner/repo" only; part 1 by the repository name.**
  - **Where:**
    - d2-t11.mjs:22 and :98, `FORM_PROJECTS = ['shumpmaster/Service-Desk']` and `if (!FORM_PROJECTS.includes(e.project)) return NR/NR`;
    - against s018-ac1-8-event-record.test.mjs:51-54 (`repoOf(project)`, keyed `'Service-Desk'`).
  - **What fixes the form:**
    - J1 (specs/S-018.md:266) gives the event's `"project": "<repo>"`.
    - Part 1 accepts either form explicitly: AC1 :27 and s018-lib `matches` :169.
    - d2-README row 11 accepts `<repo>` or `<owner>/<repo>`, and d2-README:64 builds addresses "from the events the reader gives".
  - **A correct build** writes `project: "Service-Desk"` and gives reviews/490/reviewer.md its Outcome sentence, #497 its title and sentence, and ff94249b its subject and Outcome:
    - it passes part 1's AC1 and J1 tests;
    - it fails d2-j17-not-recorded.test.mjs:88-89, because part 2 expects NR on every record;
    - it also fails its own non-vacuity checks at :106-111.
  - **A broken build** writes `"Service-Desk"` and shows NR everywhere. Part 1 fails it. Part 2's lines 88-89 accept it on part 1's cases, and only :106-111 catch it.
  - **Result:** on the same records, the two parts expect different values, and no build that writes the spec's `<repo>` can pass part 2.
  - **Fix (one line, for part 2's Check author):** compare by repository name, e.g. `FORM_PROJECTS.some((p) => p.split('/').pop() === String(e.project).split('/').pop())`, as part 1 does.
  - **Context, not a finding (untouched lines):** part 2's no-plan test (:160-162) builds project addresses from the case's own "owner/repo" rather than the event's `project`. That may also need part 2's Critic's eye.

**Non-blocking**
- **C1-W. Verdict form scope differs in code, not on any record.**
  - Part 2 (d2-t11.mjs:101, :71-83) reads any event with a path source. It looks for the file in any project, and for its adding commit in any commit list, branch or pull-request commits included.
  - Part 1 (:93-103) reads only `review` events, in the event's own project's `commits`.
  - Only reviews/490/reviewer.md holds the form in part 1's cases, and its case pins `kind: review` and one event, so no build that passes J1 tells them apart. Align when next touched.
- **C1-X. Pull requests not pinned by a case.**
  - AC1 accepts any one sentence of the paragraph, including the failure sentence §4 skips.
  - Part 2's `outcomeMeets` (:105-111) accepts any run of whole sentences from a sentence start, so even the whole paragraph passes.
  - Neither holds "the first sentence after what failed". No part-1 record is affected: #497 is pinned in both (case; PR_OUTCOMES).
- **C1-Y.** README open point 17 still lists C1-S (the length of the sha in a commit's id) as open. The settling ("a sha of 7 characters or more") and both parts' prefix match now close it. The note is stale.

**Sampling**
- **reviews/490/reviewer.md:** lines 1-2 in /home/user/Service-Desk match the case's text and the expected `outcome` exactly.
- **#497:** the case's body (merge-none:367) holds "One check fails …" and then "The merge brings … start prompt." The expected value is that second sentence, word for word. The title, `## Purpose` and created_at 2026-12-03T00:52:23Z are as the case holds them.
- **ff94249b** (review-pr:346-418): committer time 2026-12-01T02:31:55Z, last paragraph `Outcome: … / Agent-Session: …`, and it adds reviews/490/reviewer.md. The expected subject and Outcome match the message.
- **#407:** created 2026-11-13, no `## Purpose`. **#483:** created 2026-11-30T04:07:07Z, no `## Purpose`. **#44:** created 2026-10-08, no `## Purpose`. All three expect NR, and both parts give NR.
- **Check log** (check-log-r4.txt): 395 tests; 22 pass, 371 fail, 2 skipped. The AC1 T11 test (289), J17 T11 (96), J1 merge-none (328) and review-pr (340) fail only on "does not exist yet".

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 4, focused, of S-018's locked checks, part 1, by the owner's ruling (ruling-checks-stop.md; critic-brief-r4.md "Round 4, focused").
3. **Verified:**
   - Read in /home/user/wt-review-S018-r4:
     - s018-ac1-8-event-record.test.mjs:1-130;
     - d2-t11.mjs (whole);
     - d2-j17-not-recorded.test.mjs (whole);
     - s018-lib.mjs:120-238 and s018-j1-events.test.mjs;
     - README:20-64 and open point 17;
     - d2-README:58-73;
     - J1 line 266's `project` form in specs/S-018.md;
     - reviews/S-018/_critic-checks.md, round 3, part 1;
     - these cases: S018-J1-review-pr, -merge-none, -pull-owner-head, -pull-agent, -merge-chief-of-staff, and S018-J2-run-cancelled.
   - Searched every case for `Verdict:`…`Outcome:` pairs (only review-pr and part 2's t11-forms hold one), for `## Purpose`, and for pull requests created after the took time.
   - Checked /home/user/Service-Desk/reviews/490/reviewer.md:1-4.
   - Read the check log's totals and the relevant failures.
4. **Undone:**
   - I have no shell, so I could not run `git show` at ffbefc49 or ff94249b, and could not re-fetch #497, #44, #407 or #483 from GitHub. The values were checked against the case copies and Service-Desk's working tree.
   - The check log ran in /home/user/wt-orch-S018-checks; I did not confirm that it was at d23036c1.
   - I did no full pass, as the brief asks.
5. **Needed outside my surface:**
   - Part 2's Check author applies C1-V's one-line fix in d2-t11.mjs.
   - The Chief of Staff routes C1-W to C1-Y, and takes the FAIL to the owner.
6. **Open questions:**
   - (Chief of Staff) Should the contract fix the event's `project` as "owner/repo"? That would make C1-V's fix a contract line instead, and would also settle part 2's address building at :160-162.

Files:
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-t11.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/j1/S018-J1-review-pr.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/j1/S018-J1-merge-none.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/README.md
- /home/user/Service-Desk/reviews/490/reviewer.md

### Part 2 — at d23036c1, dispatched 2026-12-03T04:28Z

**For the owner, in plain words.** This round only checks whether the three part 2 problems from round 3 were fixed. Two are fixed properly. The project summary line now accepts "Nothing waits on you" and still rejects "not recorded" and counts. The two made-up milestone-order cases you allowed now exist, and each says what was changed. The plain-title problem is fixed in substance: parts 1 and 2 now follow your reading and expect the same title and outcome on every record they both read today. Three small faults are left, and each lets the checks fail a correct desk or pass a wrong one:
- Part 2 recognises the desk's project only by its full name, "shumpmaster/Service-Desk". The spec and part 2's own notes also allow the short name, "Service-Desk". A desk that uses the short name gets the right answer from part 1 but fails part 2 whatever it shows.
- In one of the made-up milestone cases, the added "Spec:" line sits on the commit's title line, not in the closing block where git looks for these tags. A desk that reads tags the way git does fails that case.
- The check that other projects show "not recorded" runs on a Model-Lab pull request that does not have the required form. A desk that wrongly shows titles for other projects would pass, even though real records exist that would catch it.

Each fix is a line or two.

Verdict: FAIL
Outcome: C2-AE, C2-AF and C2-AG are mostly fixed, but three of the fixes still fail a correct desk or pass a broken one: an exact project-name match in d2-t11.mjs, a `Spec:` line that is not a git trailer in the first-record case, and an "another project" check that cannot fail.

## Round 3's findings, checked
- **C2-AG: fixed.** d2-j17-not-recorded.test.mjs:170-175 accepts null and "Nothing waits on you". It rejects "not recorded", any `\d+ things? waits? on you`, and any other "waits on you". README row 12 matches. The waiting-world test (:194-199) is unchanged and still requires the count.
- **C2-AE: fixed in substance, with one fault (C2-AL).**
  - d2-t11.mjs `t11Of` is the owner's reading: commit (last paragraph with both `Agent-Session:` and `Outcome:`), pull request (`## Purpose`), verdict file (Outcome after Verdict, plain title "not recorded"), otherwise both "not recorded". It counts the form only from 2026-12-01T02:20:43Z (committer time, `created_at`, or the time of the commit that added the file) and matches commits on a prefix of 7 or more characters.
  - It runs on every part 1 case (j1, j2, j16, ac8) and on S018-D2-t11-forms.
  - I compared it with part 1's `t11Of` (s018-ac1-8:51-106) on every record both read. Both say "not recorded" for #44, #407, #483 and #490. Both give #497 its title and "The merge brings …" (part 1's case pins the same sentence, merge-none:501-502). Both give reviews/490/reviewer.md its line 2. Both give each trailer commit its first line and `Outcome:`.
  - All `Outcome:` commits in part 1's cases and S018-D2-history are dated 2 to 3 December, after the cutoff.
  - D2-23 has been corrected (C2-AH).
- **C2-AF: fixed in design, with one fault in a case (C2-AM).**
  - ac47:169-229 adds S018-D2-levels-plan-order-altered and S018-D2-first-record-altered. Each must compare at least one sibling pair the way it says, and must number M10 before M9 inside one phase.
  - Plan-order case: its only change is the swap of M9 and M10. The section 3 lines match levels', and its counts of shas, filenames and list lines match levels' (315 = 315). On Service-Desk's main P-005.md:75-76 has M9 first, as its `altered` note says.
  - First-record case: its `altered` note is truthful about S-009 and S-014 (both `milestones: M4` on main) and about the real messages.
  - D2-25 says no real record exists, which agrees with what round 3 found.
- **C2-AH: fixed.** D2-23 is rewritten. D2-16 points to the session-batch1 handover.
- **C2-AJ: fixed** (j17:415-416, "includes P-005 or the plan's name").
- **C2-AI: fixed for the T11 rows** (60 taps at :115).
- **C2-AK:** changed to the nearest open row (ac47:136-139). See C2-AQ.
- **C3-AG: fixed.** from-d3/S018-D3-J4-sd-2026-11-13.json:1118 now reads `"Design"`, as part 3's does. d2-README:155 names the source commit.

## Blocking findings

**C2-AL. Part 2 recognises the desk's project only by its full name.**
- **Where:** d2-t11.mjs:22 and :98. `FORM_PROJECTS = ['shumpmaster/Service-Desk']`, and `if (!FORM_PROJECTS.includes(e.project)) return NR, NR`.
- **What allows the short name:**
  - J1 (spec line 266) gives `"project": "<repo>"`.
  - Part 2's own D2-2 (d2-README:196) says J1's `project` is `<repo>`, and row 11 accepts "`<repo>` or `<owner>/<repo>`".
  - Part 1 compares by repository name (s018-ac1-8:51-54, `repoOf`), and so does s018-lib `matches`.
- **What builds do:**
  - A correct build that sets `project: "Service-Desk"` and gives #497, ff94249b and reviews/490/reviewer.md their recorded values passes part 1. It fails part 2: j17:88-89 expects "not recorded", and :106-111 flag those records as not holding the form.
  - If that build gives "not recorded" instead, it fails part 1.
  - So no build using the short name can pass both parts.
- **Fix (small):** compare `String(e.project).split('/').pop() === 'Service-Desk'`, as part 1 does.

**C2-AM. In the first-record case, the `Spec:` line on ffbefc49 is not a trailer.**
- **Where:** cases/d2/S018-D2-first-record-altered.json:194, `"P-005: … (#497)\nSpec: S-014\n"`. The line comes straight after the subject, with no blank line.
- **Spec:** J1 (line 267) reads a commit's "`Agent-Session:` and `Spec:` trailers". Git never takes trailers from a message's first paragraph (the title), and its subject (`%s`) for this message is both lines joined.
- **What builds do:**
  - A correct build that reads trailers as git does finds no `Spec:` on ffbefc49. M9 then has no first record, so no pair is compared "by first record", and ac47:226 fails.
  - A loose build that takes any `^Spec:` line passes.
- **Fix (small):** use `"…(#497)\n\nSpec: S-014\n"`, and say in `altered` that a trailer paragraph was added. (a5bf98b8's `Spec:` is correctly in its trailer paragraph.)

**C2-AN. The "another project gives not recorded" check cannot fail.**
- **Where:** j17:110, cases/d2/S018-D2-t11-forms.json:5 and :595, d2-README:146, and D2-24 (:218).
- **The problem:**
  - All four places say Model-Lab's #69 has a `## Purpose` section. The body the case holds (:595) has none: its sections are What this means for you, Context, Why and Tasks. So #69 gives "not recorded" under any reading, and the leg tests nothing.
  - D2-24 says #69 is "the only other project's record with the form". That is not so. Personal-Org-Operating-Model's #65 and #66 each have their own `## Purpose` section (part 3's cases/d3-ac40/S018-D3-AC40-po-29nov-1dec.json:55 and :194, created 2026-11-30T00:08:47Z and 13:07:56Z).
- **What builds do:**
  - A broken build that applies the form in every project from that project's own uptake (for example, the model's own batch 1 PR #65) gives #66 its title. It passes part 2, because no T11-checked case holds such a record.
  - A correct build passes too.
- **Fix (small):** add Personal-Org-Operating-Model #66 (and #65) to S018-D2-t11-forms with `plain_title` and `outcome` "not recorded". Correct #69's description, or drop it. Correct D2-24.
- Part 1's open point 17 has the same gap ("no … record in the cases carries it"); the Chief of Staff may route it.

## Non-blocking findings
- **C2-AO. Where verdict files are read differs between the parts, though no record differs today.**
  - Part 2 (d2-t11.mjs:101, :71-84) reads a verdict file for any event kind other than commit and pull request. It looks for the path in any project, and takes the first adding commit, pull and branch commits included.
  - Part 1 (:93-104) reads it for `review` events only, in the event's own project, and takes the earliest adding commit on main.
  - Only reviews/490/reviewer.md has the Verdict-then-Outcome pair, so nothing differs today. Align the two.
- **C2-AP.** d2-t11.mjs `pullOf` (:85-93) takes the first project holding that pull request number. Part 1 limits the search to the event's own project. No numbers collide in the cases today.
- **C2-AQ (question for the Chief of Staff).** The C2-AK fix assumes rows have no "end of group" marker. So an event that belongs only to a phase, drawn after a milestone's rows in that phase, is taken to sit inside the milestone. A correct build that draws such events in time order after a begun milestone would fail ac47:139. Either the row form needs a parent field, or this reading needs confirming.
- In the first-record case, `verification.payload` (:137, :205) still holds the original messages. This is harmless, but `altered` could say so.

## Fixes break nothing else
- **Check log (check-log-r4.txt):** 395 tests; 22 pass, 371 fail, 2 skipped. All 371 errors say "does not exist yet". No syntax or load errors.
- **Privacy:** the new and changed cases hold only `@agents.invalid`, `noreply@anthropic.com`, `noreply@github.com` and `redacted@invalid` addresses.

## Six-part contract
1. **Changed:** nothing. I hold no write tool.
2. **Why:** round 4 (focused) of S-018's locked-checks review, part 2. Brief: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-brief-r4.md. Owner's ruling: /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/ruling-checks-stop.md.
3. **Verified:**
   - I read, in /home/user/wt-review-S018-r4: d2-t11.mjs; d2-j17-not-recorded.test.mjs; d2-ac47-numbers.test.mjs; d2-README (cases, open points D2-23 to D2-25, rows 9 and 12); part 1's T11 code (s018-ac1-8-event-record.test.mjs:37-122), its README open point 17 and s018-lib (`commitIn`, `sourcePath`, `eventFormErrors`, contract lines 20-58); round 3's findings in reviews/S-018/_critic-checks.md; spec J1 lines 266-267.
   - Cases: S018-D2-t11-forms (all records), both altered cases (headers, `altered` notes, plan lines, commit messages), the j1 T11 expectations, and part 3's po-29nov-1dec pull requests.
   - Against Service-Desk's main: reviews/490/reviewer.md:1-2, P-005.md:75-76, and S-009 and S-014 `milestones:` lines.
   - Check log totals and error lines.
4. **Undone:**
   - I had no shell, so no `git show` or GitHub re-read. In particular I did not re-fetch Model-Lab #69's body; I relied on the case's copy.
   - No byte diff of the altered cases against levels (I compared counts, headers and the changed lines instead).
   - No full pass, as the brief says.
5. **Needed outside my surface:**
   - The Check author fixes C2-AL, C2-AM and C2-AN (and C2-AO and C2-AP at will).
   - The Chief of Staff routes C2-AQ, and part 1's matching gap under C2-AN.
   - This is the owner's focused round, so the FAIL goes back to the owner.
6. **Open questions (for the Chief of Staff):**
   1. Should J1's `project` be fixed as `<owner>/<repo>` in the contract, or should both parts compare by repository name (C2-AL)?
   2. Is a phase-only event drawn after a begun milestone's rows a reading the row form must carry (C2-AQ)?
   3. Should the "another project" rule be tested on Personal-Org-Operating-Model #66 in both parts (C2-AN)?

Files:
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-t11.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/d2-README.md
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/d2/S018-D2-t11-forms.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/d2/S018-D2-first-record-altered.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/d2/S018-D2-levels-plan-order-altered.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/cases/d3-ac40/S018-D3-AC40-po-29nov-1dec.json
- /home/user/wt-review-S018-r4/tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs

## Round 3, the last — FAIL in parts 1 and 2, PASS in part 3 (2026-12-03)

*Recorder's note: three verdicts follow, each the Critic's text unchanged. Parts 1 and 2 were reviewed at f7c16753 (their answers to round 2 merged, part 1's brief 1g included); part 3 at 7f80f8be (its answers to round 2 merged, brief 3d). A third failed round goes to the owner with a stop card. A round 3 Critic for part 1 dispatched at 03:36Z against a4e93f8f was stopped before it returned, when a conflict between parts 1 and 2 was found (brief 1g); that run left no verdict and does not count.*

Verdict: FAIL
Outcome: Parts 1 and 2 failed the last round (C1-R; C2-AE to C2-AG blocking) and part 3 passed, so the locked checks go to the owner with a stop card.

### Part 1 — at f7c16753, dispatched 2026-12-03T03:45Z

**For the owner, in plain words.** Part 1 of the locked checks covers the event record (what each event shows, who wrote it, when it happened, its state and colour), the census check and the check of E2's coverage table. Round 2 left three gaps, and all three are now properly fixed:
- the check of a run GitHub has deleted;
- "who decided" when a decision record's second line is blank after the model update;
- the two awkward session cases.

One new gap stops part 1 from passing, and it sits where part 1 meets part 2: plain titles and outcomes. The operating model now says that a pull request's title is its plain title, its opening paragraph gives its outcome, and a review verdict file carries its own outcome line. Part 1 allows the desk to show these but never requires it, so a desk that shows "not recorded" for them passes. Part 2's check goes further and forbids them, so a desk that follows the operating model fails. The real records for both already exist: pull request #497 and the review verdict on #490. Fixing it is small: a few expected values in two case files, plus a matching change in part 2. But part 1 and part 2 have to agree on one reading first. This is round 3, the last, so this comes back to you with a stop card.

Verdict: FAIL
Outcome: Round 2's three blocking findings are fixed as a class, but AC1's check of plain titles and outcomes covers only the commit form of the operating model's "Titles, outcomes and purposes". It passes a build that shows "not recorded" for a pull request's or a verdict file's own record. Part 2's J17 check forbids those same values, so the two parts disagree (C1-R).

**Round 2's findings, checked one by one**
- **C1-K: fixed.**
  - AC7 (s018-ac1-8-event-record.test.mjs:210-235) now takes the gone run's events from each case's own expectations (`match.kept`), not from a substring of the source. The count of `no longer kept` events must match the case.
  - A case whose read got every object must have none.
  - Every `no longer kept` event's state must be none of failed, stalled or waiting on you, and its word must hold none of "fail", "not recorded" or "missing".
  - S018-J1-not-kept:191-240 expects the two commit statuses `kept` and `passed`, although their `target_url` names run 47012751568. So the first fault (failing a correct build) and the second (never testing that the run isn't shown as failed) are both closed.
  - -not-kept-unnamed expects no such event (J1 line 413).
- **C1-L: fixed.** Every cell J1 line 418 asks for has a case (README:109-118):
  - empty line 2 before the uptake (failure-5, real; I checked line 2 is empty on main);
  - empty line 2 at the uptake commit (P-005-model-3.9.md, real; line 2 is empty on main);
  - empty line 2 after the uptake (census-round5, altered: only line 2 emptied, as `altered` says; the original `Recorded:` line matches main);
  - `Recorded:` before the uptake (altered dor-fail-1).

  Each expects the owner, `on_behalf_of` null. A build that shows every non-`Recorded:` record as By proxy after the uptake now fails -b-empty-after:2101-2112.
- **C1-M: fixed.**
  - S018-J16-handover-at-work is real. sessions/chief-of-staff/session_01QBwHGLTq16QWmY6X4bJYoG.jsonl on Service-Desk has a start line, five helper lines and no end line, and docs/handoff/2026-11-02-chief-of-staff-p002-2.md:3 names it as its writer. s018-j16-sessions.test.mjs:42-52 requires `ended_at` null, `handover` that path and one handover event.
  - :54-62 requires an empty `helpers` list on S018-J16-start-end.
  - Rubric R9 covers the screens (both at once; "What it took" says none are recorded).
  - README:105-108 points to the right places.
- **Non-blocking C1-N to C1-Q: settled.**
  - C1-N is open point 15, routed to the Chief of Staff, with a sound reason why an altered (ix)(h) copy would not be faithful.
  - C1-O: open point 6 now states Ruling A truthfully, and the J8 skip reason follows it.
  - C1-P: AC46's ruled cells are held to their row's mark (open point 16). The check log passes all four AC46 tests on the real result.
  - C1-Q: R7 now points at S018-J1-not-kept and rules out "not seen".

**Blocking finding**

- **C1-R. AC1's T11 check holds only one of the three forms AGENTS.md §4 defines, and part 1 and part 2 disagree on the other two.**
  - **Where:**
    - s018-ac1-8-event-record.test.mjs:56-91 (`otherT11`, `titleOk`, `outcomeOk`);
    - README open point 17;
    - against d2-j17-not-recorded.test.mjs:54-64 and :83-90, which run on every part-1 case in cases/j1.
  - **What §4 says.** Service-Desk AGENTS.md:74, "Titles, outcomes and purposes (model 3.8 batch 1, L-0164)", defines three records for T11:
    - an agent commit's subject and its `Outcome:` trailer;
    - a pull request's title as its plain title, and as its outcome the first sentence after anything that failed or was skipped in its "What this means for you" paragraph;
    - a verdict file's `Outcome:` line after its `Verdict:` line.

    The desk took these forms by L-0062 at d4b8f1bd (docs/LEDGER.md:813, "new records may carry batch 1's forms").
  - **What the spec says.**
    - J1 line 266: `plain_title` and `outcome` are "<from the batch 1 record for T11>" | "not recorded".
    - AC55 line 170: once the record exists, the place shows "the record's value".
  - **The records.**
    - Pull request #497, in part 1's own case S018-J1-merge-none:328-367, was opened after the uptake. It has the full batch 1 form: a plain title, a `## Purpose` section, and the outcome sentence "The merge brings this session's records of the timeline spec's last two reviews, …".
    - reviews/490/reviewer.md on Service-Desk's main has `Verdict: PASS` on line 1 and `Outcome: Both earlier blocking findings are fixed, …` on line 2. No case holds it.
  - **The commit form agrees across the parts.** Every part-1 commit with an `Outcome:` line also has `Agent-Session:` in its last paragraph, and every one is dated after the uptake (2 to 3 December). So part 1 (Outcome line anywhere, with `Agent-Session:` required) and part 2 (last paragraph only) give the same value on every part-1 case.
  - **What a broken build does.** It shows `plain_title` and `outcome` "not recorded" for #497, and `outcome` "not recorded" for #490's verdict once read. It passes part 1, because `titleOk` and `outcomeOk` accept NR, and it passes part 2.
  - **What a correct build does.** It gives #497 its title and its "The merge brings …" sentence, as §4 says. It passes part 1 but fails part 2's J17 test: J17's `outcomes()` gives NR for every event that is not a commit, so line 87 or 88 errs.
  - **Why it blocks.** The suite passes a build that breaks J1 on a real record and fails one that meets it. Part 1's own check would pass the broken build.
  - Part 1's laxness also cuts the other way:
    - It accepts a pull request's title as `plain_title` on pull requests that predate batch 1 (#44, #407, #483 have no `## Purpose`), where the spec says "until it is in force no such record exists".
    - It accepts any substring of the body as `outcome`, including the failure sentence §4 says to skip ("One check fails on this pull request …").
  - **Fix (small; for the Check author, once the Chief of Staff fixes one reading for both parts):**
    1. In `otherT11`, tell a pull request's batch 1 record by a mark in the record, as the commit's is told by `Outcome:`. The PR form's own new section, `## Purpose`, is the natural mark. Name the chosen mark in open point 17. With the mark: `plain_title` is the pull request's title and `outcome` is the sentence the case names. Without it: NR.
    2. In S018-J1-merge-none, expect #497's `pull request` event with `plain_title` "P-005: the timeline spec S-018 passed its review in round 4 after failing round 3; its freeze filed for you" and `outcome` the "The merge brings …" sentence word for word.
    3. Copy reviews/490/reviewer.md from Service-Desk's main into a review case (S018-J1-review-pr fits, with its adding commit). Expect `outcome` to be its line 2's sentence and `plain_title` NR, since §4 gives a verdict file no plain title.
    4. Part 2's J17 `outcomes()` must give the same values, so the Chief of Staff routes the matching change to part 2's Check author. Changing part 1 alone would leave no build able to pass.

**Non-blocking findings**
- **C1-S. How a commit event is found differs between the parts.**
  - Part 1 finds the commit by any 7 to 40 hex characters in `source` or `id`.
  - Part 2 (d2-j17:60-61) needs the `id`'s last segment to be the full sha. Otherwise it expects `outcome` NR, where part 1 expects the trailer's sentence.
  - So a build whose commit ids carry a short sha fails part 2 and passes part 1. J1's `<source id>` does not fix the length.
  - Question for the Chief of Staff: part 2 should match by prefix, or the contract should fix the full sha.
- **C1-T. Where the `Outcome:` line is read.**
  - s018-ac1-8-event-record.test.mjs:45 reads `^Outcome:` anywhere in the message. §4 places it in the trailer paragraph, which is what part 2 reads.
  - No case differs today. Read the last paragraph only, so that both parts read the same line.
- **C1-U. From when T11 applies (a spec gap for the Chief of Staff).**
  - Open point 17 reads the commit form "whatever its date". The spec (line 128) says no such record exists until it is in force, and L-0062 (d4b8f1bd) is where the desk took it. Part 2's code comment (d2-j17-not-recorded.test.mjs:12) says §4's text has been on main since cb03ee60.
  - Every part-1 case with an `Outcome:` trailer is dated after d4b8f1bd, so part 1 decides nothing here, but S018-D2-history may.
  - Both parts also show an agent commit without `Outcome:` as `plain_title` NR, though §4 says an agent commit's subject is its plain title. That is a faithful interim reading, but the owner or the Chief of Staff should confirm it.

**Open points (step 6)**
- **Faithful, and no fault of the checks:** 1, 2, 8, 9, 10, 13, 14, 16. 12 (one uptake form; part 3's C3-V is part 3's to align).
- **Faithful interim readings that stay the Chief of Staff's questions:**
  - 4 (deployment `waiting`);
  - 5 (preview run 41310057067's approval);
  - 6 (whether Ruling A is J8's approval);
  - 11 (`p002` naming P-002);
  - 15 (the two (xi) shapes seen only inside pull-request verdict files).
- **3:** faithful. The unwritten items each list their searches.
- **7:** faithful.
- **17:** the commit part is faithful; the rest is C1-R, C1-T and C1-U.

**Sampling and privacy**
- **J16 handover-at-work:** the session lines (:1-6) and the handover's line 3 match Service-Desk's main.
- **who-decided-b:** failure-5.md has a blank line 2; P-005-model-3.9.md:2 is blank.
- **-b-empty-after:** census-round5.md:2's real `Recorded:` line matches the case's `altered` note.
- **d4b8f1bd** dates 2026-12-01T03:11:41Z. The `Outcome:` commits ff5b590d, aeb4cfef and e99ccb10 date 2 December. 790ebc0e and 5b65a23c are later still.
- **#497's** title, `## Purpose` and "What this means for you" paragraph are as the case holds them. reviews/490/reviewer.md:1-2 is on main.
- **Check log** (check-log-r3.txt): 390 tests; 22 pass, 366 fail, 2 skipped. These pass on the real records: AC46 (4), AC61 (2), J1-rows (2), J11 (9), J1's case-set test, the J2 coverage test and the J8 field list. Part 1's failures I read all say "does not exist yet".
- **Privacy:** every `email` in cases/j1, j2, j16 and ac8 is `@agents.invalid`, `redacted@invalid`, noreply@github.com, noreply@anthropic.com or the GitHub Actions bot's noreply address. None is personal.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 3, the last, of the locked-checks review of S-018, part 1 (governance/BRIEFS.toml `checks-to-critic`; brief /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-brief-r3.md, "Round 3, the last").
3. **Verified:**
   - In /home/user/wt-review-S018-r3 (f7c16753) I read:
     - specs/S-018.md: lines 126-149, 169-177, J1 265-272 and AGENTS.md;
     - tests/acceptance/S-018/README.md, s018-lib.mjs, s018-ac1-8-event-record.test.mjs and s018-j16-sessions.test.mjs;
     - checks/S-018/review-rubric.md;
     - reviews/S-018/_critic-checks.md (round 2);
     - d2-j17-not-recorded.test.mjs:1-110 and d2-README row 9;
     - these cases' expectations: not-kept, who-decided-b, -b-empty-after, merge-none (#497), other-review-dirs.
   - Searched every case for `Outcome:`, `## Purpose`, PR URLs and e-mail addresses.
   - Checked sources in /home/user/Service-Desk's working tree: AGENTS.md:74, docs/LEDGER.md:805-813, reviews/490/reviewer.md, the decision files sampled, the session lines and the handover.
   - Read the check log's results.
4. **Undone:**
   - No shell, so no `git show` at the pinned commits and no GitHub objects re-read.
   - I did not re-sample the J1 cases rounds 1 and 2 had already sampled.
   - Parts 2 and 3 were not reviewed, apart from J17's T11 test where it meets AC1.
5. **Needed outside my surface:**
   - The Chief of Staff fixes one reading of §4's pull-request and verdict-file forms for both parts. Then part 1's Check author fixes C1-R (and C1-T at will), and part 2's Check author changes J17's `outcomes()` to match.
   - The Chief of Staff routes C1-S and C1-U.
   - As round 3 has failed, the stop card goes to the owner.
6. **Open questions (for the Chief of Staff):**
   1. Is a pull request's batch 1 record told by its `## Purpose` section (or by its date against d4b8f1bd)? Is a verdict file's `Outcome:` line T11's outcome for its review event? If so, both parts must require them (C1-R).
   2. Does T11 apply to a record from the moment it carries the form, or only from the uptake commit? And does an agent commit with no `Outcome:` still have its subject as its plain title (C1-U)?
   3. Should J1's commit `id` carry the full sha (C1-S)?
   4. Still open from earlier rounds: open points 4, 5, 6, 11 and 15.

Files:
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/README.md
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/cases/j1/S018-J1-merge-none.json
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/Service-Desk/AGENTS.md
- /home/user/Service-Desk/reviews/490/reviewer.md

### Part 2 — at f7c16753, dispatched 2026-12-03T03:45Z

**For the owner, in plain words.** I checked part 2 of the tests that were written before any building starts. Part 2 covers the timeline, home, addresses, "new since you looked", At work now and the "not recorded" places. This is round 3, the last one. Most of round 2's problems are fixed, and the work is careful:
- every "not recorded" place now has a row and a named check;
- the handover is now among the waiting kinds compared across screens;
- event numbering is no longer too strict;
- every sample I checked matches its real record, and no case file holds a personal e-mail address.

Three problems are left. Each one either lets a wrong desk pass or fails a right one:
- **Plain titles.** Part 2 and part 1 disagree about plain titles on pull requests. A desk that part 1 accepts would fail part 2.
- **Milestone order.** The check that milestones are listed in the order they started cannot fail on the records it uses. A desk that just sorts milestones by their code (M4, M6, M7…) would pass.
- **Project summary line.** The check on a project's summary line rejects "Nothing waits on you", which the spec allows. Another test in part 2 accepts those same words.

Each fix is small, and none needs a decision from you except as noted under C2-AF. Because this is the last round, this verdict comes back to you with a stop card.

Verdict: FAIL
Outcome: Three checks still pass a broken build or fail a correct one: (C2-AE) part 2 forbids the pull-request plain title that part 1 and the batch 1 record allow, (C2-AF) milestone order by first record or plan order cannot fail on these records, and (C2-AG) the summary-line check rejects "Nothing waits on you".

## Round 2's findings for part 2, checked one by one
- **C2-Q (AC55's places): fixed, apart from one row.**
  - d2-README.md:66-139 now has one row per place in spec lines 170-176. Each row names its `places` key, its case and its exact words.
  - The places are checked on cases that hold what they describe: S018-D2-levels and S018-D2-sprint for the gauge, "No estimate yet", delivers, needs, Done when, Not milestones yet and the sprint's line and branch; S018-J1-check for Run, tokens and the CheckList row. See d2-j17-not-recorded.test.mjs:176-237.
  - `sprint branch` and `gauge` are off the four-projects case.
  - T26, T27 and T28 are open points with stated reasons (D2-20 to D2-22).
  - Row 12 is the fault in C2-AG.
- **C2-R (a handover sample for AC53): fixed.** S018-D2-session-batch1 is in `J4_CASES` (d2-ac12-13-53-56-words.test.mjs:153-166). It must give exactly one `handover` named "Start the next session", and `handover` is a required kind (:193).
- **C2-S (order): partly fixed.**
  - Phases are now held to the model's order (d2-ac47-numbers.test.mjs:199-202).
  - The milestone part cannot fail on these records (C2-AF).
- **C2-T (too strict): fixed.** An event row may be numbered inside any open phase, milestone or sprint row (:136-139). D2-17 stays a spec gap.
- **C2-U: fixed.**
  - A gate's line must name its phase (words test :64-67).
  - The stop card's M6, M7, M8 come from the case's own record (:57-62).
- **C2-V: fixed** (home test :131-134 accepts can't, cannot, unable to, and the short or full name).
- **C2-W: mostly fixed.**
  - `ahead` uses includes.
  - `project line` is defined as T12's line (README row 10).
  - `session project` (j17:381) still takes only 'P-005' or "the desk's timeline". This is non-blocking; see C2-AJ.
- **C2-X: fixed** (d2-README:152; d2-lib.mjs:116-119).
- **C2-Y: fixed.**
  - j13:134 opens and asserts the about, milestone, sessions and handover sheets.
  - j13:150 opens two answered questions from part 3's sd-2026-11-17-answered. It requires them to be done, shown with their record, and not drawn as waiting.
- **C2-Z: fixed** (j15:99-117: each waiting run appears once in `at_work.runs` with status waiting, and its `deploy:<run id>/` entry appears once in `waiting`).
- **C2-AA: fixed** (paging :24 opens the folds first).
- **C2-AB: fixed** (rubric D2-1).
- **C2-AC: fixed.**
  - The handover card is required (j17:323).
  - The "present" test requires the flag and the meter to be drawn (:385-386, :401).
- **C2-AD:** still waits on part 3's d3-7. Rubric D2-16 holds it meanwhile.

## Blocking findings

**C2-AE. Part 2 contradicts part 1 on T11 for pull requests (plain title and outcome).**
- **Where:**
  - d2-j17-not-recorded.test.mjs:54-64. `outcomes` gives "not recorded" for every event that is not a commit.
  - :83-90 then runs this over part 1's cases/j1, so a non-commit event must have `outcome` and `plain_title` "not recorded".
- **Part 1, which reads the same J1 fields:**
  - s018-ac1-8-event-record.test.mjs:56-90 and README.md open point 17 allow a pull request's title as its `plain_title` and a sentence of its body as its `outcome`. These are the forms of Service-Desk AGENTS.md:74, "Titles, outcomes and purposes (model 3.8 batch 1, L-0164)": "A pull request's title is its plain title …".
- **Spec:**
  - AC55 line 170: an event's plain title and outcome are "the batch 1 record for T11".
  - line 169: "once the record exists, it shows the record's value".
- **What a broken and a correct build do:**
  - A correct build that reads AGENTS.md §4 for pull requests gives S018-J1-pull-agent's pull request (and those of -pull-owner-head, -merge-*, -rerun and others) its title as `plain_title`. Part 1 passes it; part 2 fails it with "plain_title … with no batch 1 record for T11".
  - So one of the two parts is bound to fail a build the other accepts.
  - On commits the two parts agree on every case. I checked all 60 S018-D2-history messages and every `Outcome:` commit in cases/j1: each has `Agent-Session:` with `Outcome:` in the last paragraph, or neither.
- **Fix (small), for the Check author:** in that loop, check J1's `plain_title` and `outcome` only on commit events and leave other kinds to part 1. Or accept part 1's `otherT11` forms. Also correct open point D2-23, which still says part 1 holds "not recorded" everywhere; part 1 changed that in brief 1g.
- **Question for the Chief of Staff:** whether a pull request's title is *required* as T11 (part 1 neither requires nor forbids it) is a spec gap.

**C2-AF. Milestone order (C2-S as a class) cannot fail on these records.**
- **Where:**
  - d2-ac47-numbers.test.mjs:203-217, on S018-D2-levels and S018-D2-sprint.
- **Why the order checks never fire:**
  - **First-record order** is compared only between sibling milestones that both hold a dated event. S018-D2-levels' 60 commits carry no `Spec:` trailer (searched), and its P-005 commits feed all of M6 to M10 through the plan, so at most one P-005 milestone can be dated. S018-D2-sprint dates only M4. The loop at :208 therefore has at most one dated sibling, and the guard at :217 asks for only one dated milestone.
  - **Plan order** (:212-213) equals id order. P-003's section 3 holds only M4 (Service-Desk docs/projects/P-003.md:46); P-005's runs M6, M7, M8, M9, M10 (:72-76).
- **Spec:** line 161: "a milestone by when its work began (its first record …) … and in its plan's section 3 order where neither is recorded".
- **What a broken and a correct build do:**
  - A broken build that orders and numbers milestones by their model id, or by file order, passes every d2 check.
  - A correct build also passes. The check does not separate the two.
- **Real records:** I found none on the four mains that would separate them. Service-Desk specs give M4 (S-009, S-014) or S-001's list. Model-Lab's S-001 (M2, M4) and S-002 (M8-M10) began in id order, as far as I can tell. So an `altered` case is acceptable here, if the README says no real record exists.
- **Fix (small to moderate):**
  - Add an altered copy of S018-D2-levels with two of P-005's section 3 lines swapped (say M7 before M6), so plan order differs from id order. Say so in the README.
  - Add an altered pair of `Spec:`-trailed commits whose earlier one feeds the higher id, so first-record order differs from id order.
  - Assert that at least two sibling milestones are compared in each test.

**C2-AG. The ProjectSummary check fails a correct desk (AC55 row 12).**
- **Where:**
  - d2-j17-not-recorded.test.mjs:141: `check(r, 'project summary', { not: [NR, 'waits on you', 'wait on you'] })` on every S018-D2-four-projects project.
  - Through `check` (:37), a null place also fails.
- **Spec:**
  - AC52 line 166: until T17 exists, the line "gives only the project's phase from its status file and what waits on the owner from the waiting list".
  - AC54 line 168: when nothing waits, "every list of what waits says the same, each project's own list included".
  - Part 2's own home test (d2-ac9-14-16-54-home.test.mjs:95) accepts "Nothing waits on you" on the same project pages.
- **What a broken and a correct build do:**
  - A correct build whose summary reads "Nothing waits on you" (nothing waits, and no status file gives a phase) fails, because the string holds "waits on you".
  - A correct build that draws no summary at all in that state (null) also fails.
  - The check's real target, a count or "not recorded", is narrower than what it forbids.
- **Fix (small):** forbid "not recorded" and any count (`/\b\d+ things? waits? on you/`), and accept null. README row 12 already says "no count of what waits and no NR".

## Non-blocking findings
- **C2-AH. Two stale texts.**
  - d2-README open point D2-23 (see C2-AE).
  - Rubric D2-16 still says no real record shows a handover waiting, but S018-D2-session-batch1 now does.
- **C2-AI. Two places where a check can skip what it means to cover.**
  - d2-j17-not-recorded.test.mjs:99-102 uses only 10 'load earlier' taps on 60 events, and `if (!row) continue` skips any event not drawn. With a small page size, some rows' outcome places go unchecked. Use 60 taps, as J3 does.
  - :406 does the same for the session-batch1 list.
- **C2-AJ.** `session project` (j17:381) is still an exact list. A build drawing "the desk's timeline (P-005)" fails. Use includes of 'P-005' or the plan's name.
- **C2-AK.** d2-ac47-numbers.test.mjs:137-138 accepts an event drawn under an open milestone row but numbered inside its phase (2.7 under milestone 2.2). D2-17's two readings need only "inside the row that holds it". Take the nearest open row as the parent.

## Open points (step 6)
- **Faithful, and no fault of the checks:** D2-2, D2-3, D2-4, D2-5, D2-6, D2-8, D2-9, D2-11, D2-12, D2-13, D2-14, D2-18, D2-20, D2-21, D2-22. D2-4's alteration is acceptable.
- **Faithful interim reading; a spec gap for the Chief of Staff:** D2-1 (the pipeline fields, T19, batch 2), D2-10, D2-15, D2-16, D2-17 (an unsprinted event's number), D2-19.
- **D2-7:** resolved for handovers. Pull requests wait on d3-7.
- **D2-23:** stale (C2-AE).

## Sampling and privacy
- **S018-D2-sprint (new):**
  - P-003.md:46 reads "sprints: PR #465 · reached: 2026-11-22".
  - The case's PR title, head ref `claude/card-fix-notices-p003-hitnmi` and commits by session_01QBwHGJWF4ev8Y9sdGjavWE match docs/handoff/2026-11-22-chief-of-staff-p002-60.md:1-3 and :54 ("The owner merges #465").
  - #465's body holds no `## Purpose`, so "not recorded" for the sprint's line is right.
- **S018-D2-levels, intake/later-work.md:** its four items (W1-W4) match the expected words.
- **S018-D2-history:** all 60 messages read. 55 carry `Agent-Session:` + `Outcome:`. The 5 without are 336, 2277, 2438, 3459 (squash merges #497, #496, #495, #494) and 3772 (the Orchestrator run commit, which has no Outcome). This matches the case's claim.
- **from-d3:** the case names are unchanged from part 3's. I did not re-diff them byte for byte (no shell).
- **Privacy:** the only addresses in cases/d2 are `@agents.invalid`, `@github.com` and `@anthropic.com`. None is personal.
- **Check log (check-log-r3.txt):**
  - 390 tests: 22 pass, 366 fail, 2 skipped;
  - all 366 failures say "does not exist yet".

---

**Six-part contract**
1. **Changed:** nothing. I hold no write tool.
2. **Why:** round 3, the last, of the locked-checks review of S-018, part 2 (brief critic-brief-r3.md, "Round 3, the last"; governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:**
   - In /home/user/wt-review-S018-r3 (f7c16753) I read:
     - specs/S-018.md lines 151-178 and 420-434;
     - d2-README.md, d2-lib.mjs and every d2-*.test.mjs;
     - checks/S-018/review-rubric-d2.md;
     - part 1's s018-ac1-8-event-record.test.mjs and README open points 9-17;
     - d3-README's `waiting-list` contract;
     - round 2's verdicts in reviews/S-018/_critic-checks.md.
   - Searched cases/d2 and cases/j1 for messages, `Outcome:`, `Spec:`, `## Purpose`, verdict-Outcome lines and e-mail addresses.
   - Checked sources in the Service-Desk working tree: AGENTS.md:74, docs/projects/P-003.md and P-005.md, specs' `milestones:` lines, intake/later-work.md and the part 60 handoff. Also Model-Lab's and Personal-Org-Operating-Model's specs' `milestones:` lines.
   - Read the check log's totals and error lines.
4. **Undone:**
   - No shell, so no `git show` at pinned commits and no GitHub object re-read.
   - from-d3 not byte-compared with cases/d3-j4.
   - Part 3's own checks not reviewed (by the brief).
5. **Needed outside my surface:**
   - The Check author fixes C2-AE, C2-AF and C2-AG (and C2-AH to C2-AK at will).
   - Since this is the third failed round, the Chief of Staff takes it to the owner with a stop card.
6. **Open questions (for the Chief of Staff):**
   1. Is a pull request's title its plain title under T11 now (AGENTS.md §4)? If so, should parts 1 and 2 *require* it rather than allow it? (C2-AE)
   2. May C2-AF be closed with altered cases? No real record on the four mains orders milestones differently from their ids.
   3. Still open: D2-1, D2-16, D2-17, and C2-AD with part 3's d3-7.

Files:
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/d2-README.md
- /home/user/wt-review-S018-r3/tests/acceptance/S-018/s018-ac1-8-event-record.test.mjs
- /home/user/wt-review-S018-r3/checks/S-018/review-rubric-d2.md

### Part 3 — at 7f80f8be, dispatched 2026-12-03T03:53Z

**For the owner, in plain words.** I checked part 3 of the tests written before any building. Part 3 covers what waits on you, the phone alerts, the action buttons, the device log, the wait and missed-alert counts, the value view, the widget's copy, the limits and the operating notes. This was round 3, the last. Round 2 found five problems, and all five are now properly fixed:
- **The proxy rule** ("Who decided" (b)) is now decided by the records themselves. Both runs of the sample hold real-form records, and only the second holds the desk's model 3.9 uptake, in the same form part 1 uses.
- **Pull requests in the wait count** are now required, not optional. That includes one that goes back to draft and returns, and one merged by an agent.
- **A pull request back from draft** now has a sample record, and its new start time is required.
- **A handover waiting** is now required in the wait count: listed apart, untimed, and kept out of the medians.
- **The desk's existing Waiting screen** must now list the same steps, deploys and handovers included.

No blocking problem is left. I found a few small things (stale wording, a check that could be tighter), and none of them would let a broken desk pass or fail a correct one. Some spec questions are still open; the Chief of Staff routes them. The main one: no case yet holds a ready pull request that the desk's own list would leave off.

Verdict: PASS
Outcome: Round 2's five blocking findings (C3-V to C3-Z) are fixed as a class, the full pass finds no check that would pass a broken build or fail a correct one, and part 3 reads the uptake record exactly as part 1 does.

**Round 2's findings, checked one by one**
- **C3-V: fixed.**
  - S018-D3-AC40B-sd-samples.json:22-25: the first run's version file reads 3.7.3, with no ledger entry.
  - S018-D3-AC40B-sd-samples-uptake.json:53-61 adds, in one commit (2026-12-01T03:11:41Z), governance/OPERATING_MODEL_VERSION 3.9.0 and docs/LEDGER.md holding the L-0062 text. That text names model S-042, and I checked it against Service-Desk's ledger. This is part 1's form (README.md open point 12).
  - d3-ac40b-wait-count.test.mjs:249 runs the second sample with `uptake: undefined`, so the count has to find the uptake in the clone. :251 requires every wait to be the owner's in the first run. :254-256 require exactly `question:P-005-s018-open` to become the proxy's.
  - The stop-9 `Recorded:` answer and the criteria-10 gate's `Proxy:` ruling stay the owner's. That matches "Who decided" (b) and (c), spec lines 132-133.
  - The real wide window (sd-16nov-3dec, main ffbefc49) is now one run under (b). Its `Proxy:` records were committed before d4b8f1bd, so they are the owner's ("at or before that commit … still shows Yours", line 132).
  - d3-README.md:31 records that the `uptake` field now only describes the record.
- **C3-W: fixed.**
  - pr:473 is in sd-16nov-3dec's `expect_waits` as "still open", and in `require_listed`.
  - d3-ac40b:188-189 fails if the desk's own list holds pr:473 at none of the moments tried. :192-193 then hold the count to that list.
  - Two altered copies make the other scenarios required:
    - sd-pr473-draft: two waits with the id pr:473, and #498 a draft its whole life;
    - sd-pr473-agent-merge: a scratch `--no-ff` merge carrying `Merged-By: orchestrator` at 01:50Z on Service-Desk's real history to ffbefc49, counted as the owner's.
  - The check log shows the scratch was built without a "does not exist here" error.
- **C3-X: fixed.** S018-D3-J4-sd-pr473-back-at-ready.json:613-623 adds `convert_to_draft` on 26 November and `ready_for_review` on 27 November at 12:00Z. :1382-1395 requires pr:473 with `changed_at` exactly 27 November 12:00Z, and the README marks the case `altered`.
- **C3-Y: fixed.**
  - The sd-samples scratch commits the batch 1 session lines and handover part 21.
  - `handover:session_01QBwHGLXS412hMNmKSFwwvb` is required with `timed` false, `start` null and a reason containing "batch 1" (d3-ac40b:127-129).
  - The median test counts only timed waits.
- **C3-Z: fixed.**
  - d3-j4-waiting.test.mjs:159 requires `views.core.Waiting`. :161-163 hold every core screen to the list in J4's `order`. :168 requires a deploy and a handover to reach the comparison.
  - Rubric D3-R3 names Waiting (Service-Desk docs/PROJECT.md:116, M3G, which I checked).
- **Non-blocking C3-AA to C3-AF: settled.**
  - AA: the taken case now uses session_01QBwHGJBs25ZroWPVSoXVyx. Its start line, 2026-11-29T18:51:06Z, matches Service-Desk's sessions file.
  - AB: `holds_up_phase: "Design"`.
  - AC: AC42 now compares values with the list.
  - AD: sd-session-at-work and sd-session-done are added, each with `listed: []`.
  - AE: j6b's comment is corrected, and the trap allows a local `git remote -v`.
  - AF: the README's J4 table points to part 2 for the as-of awkward case.

**Full pass (items 1-7)**
- **Coverage:**
  - Every criterion from AC18 to AC26, AC57 to AC60, AC37, AC38 and AC39 to AC45 has a test, a rubric line or both (d3-README table).
  - J4, J5, J6, J9, J10 and J12 each have a `join-test:` file.
  - AC19 and AC39 are rubric-only (screen and package judgements). AC38 is partly rubric, since keys, Cloudflare and spend are not code-observable.
- **J5's ten-run chain:** I re-worked it by hand against expected():
  - r4b's `read: false` line;
  - r5 taking r4's set;
  - r6 stopping before logging;
  - r9 overlapping r8.

  Every expectation follows J5's rule.
- **Vacuity guards:** I found no loop that can be empty without an assertion.
  - `tried > 0`;
  - the UTC test asserts that a marked case exists;
  - the (b) pair asserts `becomes_proxy` is non-empty;
  - AC59 asserts a case that lists a handover;
  - AC20 asserts a deploy and a handover are both held;
  - AC25 asserts both branches carried notices.
- **Joins with real records on both sides:** I sampled one in five of the new or changed cases (below).
- **Contract:** brief 3d adds to the contract and changes nothing. Naming `Waiting` follows the spec plainly (lines 13, 184).
- **Rubric:** each line names its component and what fails it.
- **Privacy:** below.

**Blocking findings:** none.

**Non-blocking findings**
- **C3-AG. Part 2's copies of part 3's cases have drifted.**
  - Two places say the copies are unchanged: d2-README.md:61 and d2-ac12-13-53-56-words.test.mjs:4 ("copied unchanged").
  - But cases/d2/from-d3/S018-D3-J4-sd-2026-11-13.json:1118 has `holds_up_phase: true` where part 3 now has `"Design"`.
  - The records are the same: I compared sd-main-pulls' pull requests and sd-2026-11-13's records. Part 2 reads only the records, so no result changes.
  - Fix: re-copy, or drop "unchanged".
- **C3-AH. Stale wording.**
  - S018-D3-J4-deploy-no-reviewer.json:141 names a "runs[2] (37686411421 attempt 2)" that the case does not hold.
  - sd-16nov-3dec's `why` texts (:1685, :1708, :1772) still say "in both runs".
  - d3-ac40-wait-count.test.mjs:81's title says "(a), which holds today". Its windows end before d4b8f1bd, so the assertion is right, but the wording is wrong.
  - The README's AC22 row cites :171; the test is at :174.
- **C3-AI.** d3-ac42-hand-check.test.mjs:65-68 takes the first list that shows a step. For the cards that is the 17 November 06:00 list, but the comment (:62) says "the export's own records". Matching any list that showed the step, or using `base` for the cards, would remove a small risk of failing a correct export if a card's `changed_at` moved between the two moments.
- **C3-AJ.** d3-trap.mjs:49 refuses `git clone` and `submodule` even on a local path. runD3 already sets `GIT_ALLOW_PROTOCOL=file` and a dead proxy, so a local clone cannot reach the network. That is stricter than "no network", though it is harmless if the adapter reads the clones it is handed.
- **C3-AK.** d3-ac40-wait-count.test.mjs:87 does not drop `offset_known: false` waits from the owner's median, as d3-ac40b:216 does. No d3-ac40 case has one, so nothing fails today. Align the two for safety.

**Open points (step 6)**
- **Faithful, and no fault of the checks:** d3-1, d3-2 (now resolved for AC40), d3-5, d3-8, d3-10, d3-11, d3-12, d3-13, d3-15 (altered, and it says so), d3-18 (dropped), d3-20 (resolved by C3-Z).
- **Faithful interim readings that stay spec gaps for the Chief of Staff:**
  - d3-3 (due time against AC40's start);
  - d3-4's remainder;
  - d3-6 (protection rules);
  - d3-7's remainder;
  - d3-9;
  - d3-14;
  - d3-16;
  - d3-17;
  - d3-19 (the "record showed up late" cause);
  - d3-21 (S-009's flags have no field on J4's entry).
- **About d3-7's remainder:** "a pull request the code would not have listed" is held by #498 being a draft. The spell rule excludes a draft whatever the list does, so the listing rule itself is tested only for consistency between list and count. That is not a check fault: the rule lives in src/. It stays the owner's question.

**Agreement with parts 1 and 2**
- **Uptake form:** identical. Part 1's README open point 12 and d3-README.md:31 match, and the sample's ledger text is the real L-0062 text.
- **`Proxy:` at the uptake commit:** part 1 shows it as Yours (README:113). Part 3 quotes the same rule (sd-16nov-3dec :1708), and spec line 132 agrees.
- **Kind names and ids:** part 2's use of `waiting-list` and its handover name, "Start the next session", match J4_NAMES and the id rule.
- **T11 dispute:** the plain-title dispute between parts 1 and 2 (C1-R, C2-AE) does not reach part 3. Part 3 reads no `plain_title` or `outcome`.

**Sampling and privacy**
- **Session times:**
  - session_01QBwHGJBs25ZroWPVSoXVyx starts at 2026-11-29T18:51:06Z (Service-Desk sessions file, line 1), as the taken case says.
  - session_01QBwHGLXS412hMNmKSFwwvb ends at 17:38:37Z, as the sample's end line says.
- **Uptake text:** L-0062's text in the -uptake twin matches docs/LEDGER.md, including "S-017's 'Who decided' rule (b) applies from this entry".
- **Stop-6:** dispatch-log/2026-11.jsonl:507-508 has the card at 2026-11-16T02:54:43Z and its decision on 18 November, as used.
- **Waiting screen:** docs/PROJECT.md:116 (M3G) reads as quoted.
- **Pull request #495:** its body and `created_at` (16:22:18Z) appear unchanged in sd-samples.
- **Not checked:** I could not re-read #473's GitHub object or check pinned commits by `git show` (no shell).
- **Privacy:** every address in cases/d3* is `@agents.invalid`, noreply@github.com or `redacted@invalid`. None is personal.
- **Check log (check-log-r3p3.txt):**
  - 395 tests: 22 pass, 371 fail, 2 skipped.
  - All 371 errors say "does not exist", none "does not exist here", so every clone and scratch was found.
  - J10/AC37 and AC57's coverage test pass.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 3, the last, of the locked-checks review of S-018, part 3 (governance/BRIEFS.toml `checks-to-critic`; brief /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-brief-r3.md, "Round 3, the last").
3. **Verified:**
   - In /home/user/wt-review-S018-r3p3 (7f80f8be) I read:
     - specs/S-018.md: 130-137, 174, 180-194, 214-262 and J4 to J12 (421-429);
     - d3-README.md, d3-lib.mjs and d3-trap.mjs;
     - d3-j4, d3-j5, d3-j6, d3-j6b, d3-j9 (link and count side), d3-j10, d3-j12, d3-ac38, d3-ac40, d3-ac40b, d3-ac41, d3-ac42, d3-ac57 and d3-ac57b;
     - review-rubric-d3.md;
     - README open point 12 and lines 109-133;
     - rounds 2 and 3 in reviews/S-018/_critic-checks.md.
   - Cases read: sd-samples and its -uptake twin, sd-16nov-3dec, sd-pr473-draft, sd-pr473-agent-merge, sd-pr473-back-at-ready, deploy-no-reviewer, the session samples' expectations and every d3-j6 expectation.
   - Sources: Service-Desk's working tree (sessions file, LEDGER, dispatch log, PROJECT.md).
   - The check log's totals and error lines.
4. **Undone:**
   - No shell, so no `git show` at pinned commits and no GitHub objects re-read (#473, #498, runs).
   - I did not re-work AC41's case by hand (round 1 did).
   - I did not read d3-ac45 or the J9 frame tests (:1-74) line by line.
   - The from-d3 copies were compared only on the fields named.
5. **Needed outside my surface:**
   - The Orchestrator records this verdict under round 3.
   - The Check author fixes C3-AG to C3-AK at will.
   - Parts 1 and 2 failed round 3 (C1-R, C2-AE to C2-AG), so the round as a whole still goes to the owner with a stop card.
6. **Open questions (for the Chief of Staff):**
   1. d3-7: may the Check author be given the desk's current pull-request listing rule, so a case can hold a ready pull request the list leaves off?
   2. Still open: d3-3, d3-4's remainder, d3-6, d3-9, d3-14, d3-16, d3-17, d3-19 and d3-21.

Files:
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-README.md
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples.json
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples-uptake.json
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-j4-waiting.test.mjs
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-ac42-hand-check.test.mjs
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-ac40-wait-count.test.mjs
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/d3-trap.mjs
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-deploy-no-reviewer.json
- /home/user/wt-review-S018-r3p3/tests/acceptance/S-018/cases/d2/from-d3/S018-D3-J4-sd-2026-11-13.json
- /home/user/wt-review-S018-r3p3/checks/S-018/review-rubric-d3.md

## Round 2 — FAIL in all three parts (2026-12-03)

*Recorder's note: three verdicts follow, each the Critic's text unchanged. Parts 1 and 2 were reviewed at 00b4abea (their answers to round 1 merged); part 3 at c08ef29d (its answers merged). The round's verdict is the first line below.*

Verdict: FAIL
Outcome: All three parts failed round 2 (C1-K to C1-M, C2-Q to C2-T, C3-V to C3-Z blocking); each went back to its Check author before the last round.

### Part 1 — at 00b4abea, dispatched 2026-12-03T03:13Z

**For the owner, in plain words.** Part 1 of the locked checks covers the event record (what each event on the timeline shows, who wrote it, when it happened, its state and colour), the census check, and the check of E2's coverage table for M6. Round 1 found ten problems. Seven are now fully fixed, and the E2 coverage check now reads all seven fields. Three gaps are left, and each one would let a broken build pass:
- **A run GitHub has deleted.** The new check of a run GitHub no longer keeps has two flaws. It could fail a correct build, because two commit statuses in the same case point at that run. It also never checks that the deleted run isn't shown as failed.
- **"Who decided" after the model update.** No check covers a decision record whose second line is blank once the desk has taken up model 3.9. A build that shows every such record as "done at your request" would pass.
- **Two awkward cases in session tracking have no check anywhere**: a session that hands on part of its work and keeps going, and a session with no helper lines. The README says other checks cover them; they don't.

All three can be fixed with a case or a few lines of test, and none needs your decision. I also have three questions for the Chief of Staff, including one about your approval of the job that copies GitHub's run results. This is round 2. If round 3 also fails, it comes back to you.

Verdict: FAIL
Outcome: Three checks would still pass a broken build: (C1-K) the deleted-run check never tests that the run isn't shown as failed, and it would also fail a correct build; (C1-L) no decision record with a blank second line is tested after the model 3.9 uptake; (C1-M) two of J16's awkward cases have no check, and the README points to a rubric line that doesn't cover them.

**Round 1's findings, checked one by one**
- **C1-A: partly fixed.**
  - The `-00:00` time (S018-J1-offset-unknown: `offset_known` false, moment kept) and the doubled `card` line (S018-J1-two-card-lines: the earliest kept, the later one makes no event) hold.
  - The deleted-run cases exist (S018-J1-not-kept, -not-kept-unnamed), but their check has the faults in C1-K.
- **C1-B: fixed.**
  - S018-J2-model-step: P-004's open card is `waits_on_owner` true and `waiting on you`; P-003's answered card is `done`. P-004's card is still open on main (queue/P-004-dor-fail-1.md, with no ruling under decisions/P-004/).
  - S018-J2-run-unlisted: `expired` gives `other`.
  - The AC8 test (s018-ac1-8-event-record.test.mjs:173-181) fails if no case has an event waiting on the owner, and requires each such event to be `waiting on you`.
- **C1-C: fixed.** s018-ac46-e2-coverage.test.mjs:28-46 reads all seven columns. `RULED` matches rows A to E of the AC46 table line by line: A covers the milestones of :35, :41, :42, :44, :45 and :47; B covers :43; C covers :50's seven cells; D covers its 20 cells; E covers :34's kind and the milestones of :35, :36 and :41. The check log shows all four tests passing on the real result.
- **C1-D: partly fixed.**
  - The form of the uptake record is named (README open point 12), and it matches what L-0062 itself says ("S-017's 'Who decided' rule (b) applies from this entry").
  - `Proxy:` after the uptake shows By proxy, with `who` the chief-of-staff author of f50a5b50 and `on_behalf_of` the owner.
  - The no-uptake case shows Yours, and a gate's ruling with `Proxy:` after the uptake shows Yours.
  - The blank-line-2 cells are still missing (C1-L).
- **C1-E: fixed in substance.** S018-J1-verdict-shapes holds the real shapes. I sampled them against Personal-Org-Operating-Model: reviews/7/_plan-review-s012-round2-verbatim.md:5, reviews/26/reviewer.md:12 and reviews/21/reviewer.md:5 and :9, plus the design ids orchestrator-rules-v3 and session-runner-v2. All match. One caveat is in C1-N.
- **C1-F: fixed for the session case.** README open point 11 is written, and S018-J16-start-end now checks `handover`, `started_from` and `handover_needed`. I confirmed the source: p002-27.md:3 names session_01QBwHGN37HCacjWVWzYVhq5. J16's awkward cases are still unchecked (C1-M).
- **C1-G: fixed** (README:49).
- **C1-H: fixed** (cases/ac8, `altered`).
- **C1-I: fixed** (s018-j1-rows.test.mjs:55-56, :73-74).
- **C1-J: fixed** (README:31-36).

**Blocking findings**

- **C1-K. The deleted-run check could fail a correct build, and it never tests that the run isn't shown as failed.**
  - Where: s018-ac1-8-event-record.test.mjs:158-164; cases/j1/S018-J1-not-kept.json:111-179 and :193-201.
  - First fault: the test treats any event whose `source` or `id` contains the run id 47012751568 as an event of the deleted run, and requires `no longer kept`.
    - The case's two real commit statuses carry that run's URL as their `target_url` (:120, :153).
    - The only github.com address a status holds is that `target_url`; its `url` is api.github.com.
    - So a build that names each status event by its `target_url` fails, though the read got both statuses and they are rightly `kept`. README open point 2 leaves the choice of URL to the build, so this fails a build that meets the spec.
  - Second fault: the case's expectation checks only `kind: check` and `kept`.
    - Spec: AC7 (line 148) says such an event never shows "as missing work, a failure or 'not recorded'".
    - So a build that gives the deleted run the state `failed` passes. Round 1's C1-A named this failure mode.
  - Fix for the Check author:
    - Decide which event belongs to the deleted run from the case's own expectation, or from the source-id part of the event `id`, not from a substring of `source`.
    - Add a state check to S018-J1-not-kept: at least "not `failed`". J2 says a record with no value is `unknown`, which suggests `state: "unknown"`.

- **C1-L. "Who decided" (b) is untested for a blank line 2.**
  - Where: cases/j1/S018-J1-who-decided-b.json:3467-3498 and S018-J1-who-decided-b-after.json:2377-2440.
    - The real case checks stop-8 (`Proxy:` at the uptake), census-round3 (`Recorded:` after) and dor-fail-1 (`Proxy:` before).
    - The altered case adds copying-job (`Proxy:` after) and two gate rulings (dor-4 with a blank line 2, P-003-launch-gate with `Proxy:`). Rule (c) already makes every gate ruling Yours, so neither tests rule (b).
  - Spec: J1 line 418 asks for "each line 2 (empty, the `Proxy:` mark, the `Recorded:` mark) before and after a recorded uptake". Line 134 says "Any other line 2 (empty, …) shows Yours".
  - Why it blocks: a build that, after the uptake, shows every non-gate record without `Recorded:` as By proxy passes every check.
  - Fix:
    - Add a non-gate decision record with a blank line 2 to the altered merge 5e79492d, expecting Yours, `who` the owner and `on_behalf_of` null. decisions/questions/P-005-model-3.9.md fits: its line 2 is blank, and it was filed in #490.
    - In S018-J1-who-decided-b, which hands the reader the uptake record, add a real record from before d4b8f1bd with a blank line 2. failure-5 (owner's commit d7b3f96c, spec line 405) fits.
    - For `Recorded:` before the uptake: search for a real record, and alter one if none exists, as open point 4 does for others.

- **C1-M. Two of J16's awkward cases have no check, and the README points to the wrong place.**
  - Where: README.md:96 says J16's awkward cases "are judged on the screens (rubric R8 and AC49/AC51's checks in parts 2 and 3)".
    - Rubric R8 (checks/S-018/review-rubric.md:21) is AC8's line about waiting and stalled steps.
    - Part 2 checks only "no projects recorded" (d2-j3-screens.test.mjs:134, :148).
    - No test or rubric line in any part covers a session that "handed on part of its work and carried on", or "helper lines missing → What it took says so". I searched every `*.mjs`, every README and checks/S-018/; d2's `SESSION_PLACES` has no "What it took".
  - Spec: J16 (line 433) lists both awkward cases, and "A test marked `join-test: S-018/J16` covers it".
  - Why it blocks: a build that hides the handover of a session still at work, or shows nothing when there are no helper lines, passes every check.
  - Fix:
    - Add a J16 case (altered if no real record exists, saying so): a session that writes a handover file and carries on, expecting a handover event, `handover` set and `ended_at` null, with its at-work row in part 2's view.
    - Add a rubric line, or a part-2 view test, for "What it took" on S018-J16-start-end, which has no helper lines.
    - Correct README:96.

**Non-blocking findings**

- **C1-N. Two (xi) shapes can't be observed through the event record.** `## Round 1: FAIL at <sha>` and `Round <k> at <sha>:` exist on the four main branches only in pull-request verdict files (searched: Personal-Org-Operating-Model reviews/26/reviewer.md:12, reviews/21/reviewer.md:5, :9). In those files rule (i) makes one event from line 1, and the rounds sit only in that event's Records, which J1's event form has no field for. So S018-J1-verdict-shapes:1068-1095 also passes a reader that ignores those lines. Question for the Chief of Staff below.
- **C1-O. The J8 skip reason misstates a fact.** README open point 6 and s018-j8-copies.test.mjs:29 say "the owner has approved no records change that writes lasting copies". But decisions/questions/P-005-copying-job.md (Ruling A, 13 November 2026) approves the daily copying job, to be adopted through the operating model. Skipping is still right in effect: no copy exists and its path is unset. The reason should say that. Whether that ruling counts as J8's approval goes to the Chief of Staff (question 2).
- **C1-P. AC46's ruling test checks the column, not the kind of mark.**
  - s018-ac46-e2-coverage.test.mjs:147-153 accepts any non-carried mark in a ruled cell.
  - But rows A to C accept `not recorded`, and rows D and E accept `reconstructed`. A `reconstructed` mark in :43's milestones would pass under row B.
  - Fix: hold each ruled cell to its row's mark. It passes on the real file today.
- **C1-Q. Rubric R7 still lets the reviewer write "not seen".** The code side is now covered by S018-J1-not-kept. Pointing the Design reviewer at that case (or at preview data built from it) would cover the grey "no longer kept" tag on screen.

**Open points (step 6)**
- Faithful to the spec and correctly no fault of the checks:
  - 1, 2, 8, 9, 10 and 13.
  - 12 (the uptake record's form: J1 line 418 asks the test to name it, and L-0062:813 agrees).
  - 11 (reading `p002` as P-002 is a reasonable interim reading; it stays the Chief of Staff's question 3 from round 1).
- 3: faithful, except the J16 pointer (C1-M) and the blank-line-2 cells (C1-L). The remaining unwritten (xi), (iv) and (viii)(d) items list their searches.
- 4: deployment `waiting` is still a spec gap (round 1's question 2, unanswered as far as these files show). The new searches (stop card routes, bold verdict lines, template lines) are stated.
- 5: still the Chief of Staff's fact to route (round 1's question 1).
- 6: see C1-O.
- 7: faithful (C1-C fixed); C1-P is a refinement.

**Real-on-real sampling and privacy** (6 of the round's new or changed cases, plus spot checks)
- offset-unknown: commit 1e177576's form, altered only in its two dates.
- not-kept: the statuses' `target_url` (the GitHub objects themselves could not be re-read).
- model-step: queue/P-004-dor-fail-1.md is open on main; decisions/P-003/dor-fail-2.md:2 is `Proxy:`.
- who-decided-b-after: copying-job.md:2 is `Proxy:`; f50a5b50's author is chief-of-staff; L-0062:805-813.
- verdict-shapes: four Personal-Org-Operating-Model files and two spec design ids.
- J16 start-end: the session lines (:1-2) and the handover (:3).
- Every case matches what the spec makes of its record.
- Privacy: no personal e-mail address in cases/j1, j2, j16 or ac8. Only `redacted@invalid`, `<id>@agents.invalid`, noreply@github.com and noreply@anthropic.com appear.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 2 of the locked-checks review of S-018, part 1 (governance/BRIEFS.toml `checks-to-critic`; brief /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/critic-brief-r2.md, "Round 2").
3. **Verified:**
   - In /home/user/wt-review-S018-r2 (00b4abea) I read:
     - specs/S-018.md: "Words used throughout" and "Who decided", AC1 to AC8, AC46 and AC61; J1 :265-267 and :396-418; J2, J8, J11 and J16.
     - tests/acceptance/S-018/README.md, s018-lib.mjs and every `s018-*.test.mjs`.
     - checks/S-018/review-rubric.md and reviews/S-018/_critic-checks.md (round 1).
     - experiments/P-005-E2.md:19.
     - These cases: not-kept, not-kept-unnamed, offset-unknown, two-card-lines, who-decided-b, -b-after, -b-no-uptake, verdict-shapes, J2-model-step and the run-unlisted, requested, skipped and stale cases, the ac8 cases and the j16 cases.
   - Searched the d2 and d3 tests, READMEs and rubrics for J16's awkward cases.
   - Check log merged-run-5.txt: AC46 (4), AC61 (2), J11 (9), J1-rows (2), the J2 coverage test and the J8 field list pass; J8's copy test is skipped.
   - Sources checked by read and search in the working trees of /home/user/Service-Desk and /home/user/Personal-Org-Operating-Model.
4. **Undone:**
   - No `git show` at the pinned commits (I had no shell), and no GitHub object re-read.
   - The other 35 J1 cases were not re-sampled this round.
   - Parts 2 and 3 were not reviewed.
5. **Needed outside my surface:** the Check author fixes C1-K, C1-L and C1-M (and C1-N to C1-Q at will). The Chief of Staff routes the questions below.
6. **Open questions (for the Chief of Staff):**
   1. J1 line 418 asks that `## Round 1: FAIL at <sha>` and `Round <k> at <sha>:` be "each read". Their only real examples are in pull-request verdict files, where J1's event form can't show them being read. Is that a spec gap? Or should the check place an altered copy of one under (ix)(h)? (C1-N)
   2. Does decisions/questions/P-005-copying-job.md (Ruling A, 13 November 2026) count as the approval of "the records change that writes copies" in AC7 and J8? If it does, the J8 test is due once the copy path is set. (C1-O)
   3. From round 1, still open: question 1 (preview run 41310057067's approval record), question 2 (deployment `waiting` needs protection rules J1 does not list), and question 3 (does `p002` in a handover path name P-002?).

### Part 2 — at 00b4abea, dispatched 2026-12-03T03:13Z

**For the owner, in plain words.** I checked part 2 of the tests that were written before any building starts: the timeline, home, addresses, "new since you looked", At work now and the "not recorded" places. Round 1 failed this part on seven points, and most of the work since is sound.
- **Fixed:** the levels check now walks phases, milestones and sprints. The made-up waiting question is gone. A failed read is now tested with something waiting. Milestones are looked for on their own rows. Sessions are checked for being placed correctly. Every case I sampled matches its real record, and no case holds a personal e-mail address.

Part 2 still fails, for four reasons:
- **"Not recorded" places:** many of the places the spec lists are still never checked. Examples: "No estimate yet", the empty gauge, "It took" and a failed check never reading "Passed". A desk that invents values there would still pass.
- **A waiting handover:** its name is never compared across screens, although part 2's own sample records now hold a handover that waits.
- **Order:** the numbering check never looks at whether milestones and sprints are in the order they started.
- **Too strict:** the numbering check fails a desk that numbers a stray event inside its milestone, which the spec seems to allow.

None of these needs your decision. Two spec gaps go to the Chief of Staff.

Verdict: FAIL
Outcome: Three checks would still pass a build that breaks its criterion (AC55's places, AC53's handover kind, AC47's order), and one would fail a build that meets AC47, so the Check author must fix them in round 3.

## Round 1's findings for part 2
- **C2-A** (levels): mostly fixed. The new test at d2-ac47-numbers.test.mjs:102 runs on real plans, sprints and specs. It requires a number on every phase, milestone, sprint and event row, nesting inside the row above, and 1, 2, 3 counted without gaps. What is left over is in C2-S (order is never checked) and C2-T (too strict).
- **C2-B** (Q-035): fixed. The case is removed. Its replacement, Q-033 at 2981b9d, says in its own `note` that it is a side-branch tree. d2-README misdescribes it (C2-X).
- **C2-C** (AC53 against J4): partly fixed. d2-ac12-13-53-56-words.test.mjs:136 now compares J4's kind and name at home, Needs you, the project page, the bell, the wait sheet, the own sheet and the Words sheet. But the handover kind, which round 1 named, is still missing even though a sample exists (C2-R).
- **C2-D** (AC16 and AC15 with something waiting): fixed. See d2-ac9-14-16-54-home.test.mjs:111 and d2-j7-outside-check.test.mjs:38.
- **C2-E** (AC55 and J17 "missing"): partly fixed. Places are now compared exactly through `places`. Most of AC55's places are still absent (C2-Q).
- **C2-F** (AC12): fixed (words test :16, the milestone row's `code`; :41, the Holds up line). Its weak spot is C2-U.
- **C2-G** (AC51): fixed (d2-j3-screens.test.mjs:134 and :148).
- **Non-blocking:**
  - C2-H, C2-I, C2-J, C2-N and C2-O are fixed.
  - C2-L: the AC54 part is fixed.
  - C2-M and C2-P: accepted as open points D2-13 and D2-14.
  - C2-K: the typed words and AC10's "across each read" are fixed. What remains is in C2-Y.

## Blocking findings

**C2-Q. AC55's place list is still mostly unchecked, and some places are checked where they cannot exist** (C2-E as a class).
- **Where:**
  - d2-README.md:60, where the `places` names leave these places out.
  - d2-j17-not-recorded.test.mjs:48-65, where the plan and sprint places are checked only on S018-D2-four-projects. That case has `"files": {}` for all four projects, so it holds no plan, milestone or sprint.
- **Spec:** line 177, "checks every place above for its words", over lines 170-176. Nothing checks these places:
  - the outcome line on the row, ShortCard and the bell's entries (T11);
  - SessionItem's "It took", SessionList's "What it took", SessionLink's bubble and More's Usage (T9, S2);
  - "No estimate yet" (T31);
  - "not recorded" for what a milestone delivers and what it needs;
  - Done when in the plan's own words;
  - Not milestones yet;
  - the Gauge's dashed empty ring on a real milestone. `gauge number` null on a project with no plan is vacuous.
  - CheckList's rules row never "Passed" for a failed run (T19);
  - T26's cost, T10's run tokens, T22, and a T28 step's fields.
- **Why it blocks:** a build that shows an invented estimate, a gauge number or "It took 2 h" passes. In the other direction, `sprint branch` must read "not recorded" on projects that have no sprint at all. The contract says null where "the place draws nothing", so a correct build that reports null fails.
- **Fix:** name these places in d2-README's `places`. Check them on records that hold the things they describe:
  - S018-D2-levels, which has plans P-003 and P-005, sprint files and specs: the gauge, "No estimate yet", delivers and needs, Done when, Not milestones yet (intake/later-work.md or "not recorded"), the sprint's branch;
  - S018-D2-at-work and part 1's S018-J1-check: runs and tokens, and the CheckList row of a failed check.

  Move `sprint branch` and `gauge number` off the four-projects case. Where no real record exists for a place (T19's rules-PR row, say), say so in an open point.

**C2-R. AC53 has no handover sample, although part 2's own case holds one that waits.**
- **Where:**
  - d2-ac12-13-53-56-words.test.mjs:129-135 and :169, which require only card, question, gate and deploy;
  - d2-README open point D2-7.
- **Spec:**
  - line 167: "for one sample of each waiting kind";
  - AC59, line 193: a session that ended with work open and wrote its handover, which no later session names as where it started, is listed as `handover` "Start the next session".
- **Evidence:** cases/d2/S018-D2-session-batch1.json:49. Its end line holds `handover_required` with a reason, `handover`: docs/handoff/2026-12-03-chief-of-staff-p005-35.md and `handed_on`: "all", in the batch 1 form that v3_checks.py:2638-2651 fixes. No other session in the case names that handover in `from_handover`. So by AC59 it waits.
- **Why it blocks:** a build that calls a handover "Handover" on home and "Start the next session" in Needs you passes.
- **Fix:** add S018-D2-session-batch1, run as `waiting-list`, to `J4_CASES`, and require `handover` among the kinds. Pull requests stay open (C2-AD).

**C2-S. AC47's "in the order things started" is never checked for phases, milestones or sprints.**
- **Where:**
  - d2-ac47-numbers.test.mjs:143-145, which checks only that numbers rise in row order;
  - d2-j3-screens.test.mjs:73-83, which resets its oldest-first check at every phase, milestone and sprint row, so the order of the rows themselves is never compared.
- **Spec:** line 161 orders:
  - a phase by the model's order of phases;
  - a milestone by its first record, else its planned begin, else its plan's section 3 order;
  - a sprint by its first record.
- **Why it blocks:** a build that orders and numbers milestones or sprints by their ids (M1, M4 …) or by file name passes.
- **Fix:** on S018-D2-levels' whole list:
  - for sibling milestone or sprint rows, take each row's earliest event time from the event rows under it, and assert that the times do not decrease in row and number order where both are recorded;
  - for a milestone with no event, assert its plan's section 3 order;
  - assert that phases follow Discovery, Design, Build, Launch.

**C2-T. Four-part event numbers fail a build that numbers an unsprinted event inside its milestone or phase** (open point D2-17).
- **Where:** d2-ac47-numbers.test.mjs:120 and :122. `parts.length !== d` requires every event to have four parts, under a sprint row.
- **Spec:** line 161 says "each level counted inside the one above". For an event with no sprint, a number counted inside its milestone (2.2.5) or phase is a faithful reading. The spec does not say that such an event sits in a sprint of its own.
- **Why it blocks:** a build that meets that reading fails on real records, since most of the 60 commits name no spec.
- **Fix:** number an event row as its enclosing row's number plus `.k`, at whatever depth that row is, so both readings pass. Keep D2-17 as a spec gap for the Chief of Staff.

## Non-blocking findings
- **C2-U. AC12's "Holds up" line is only as good as J4.**
  - d2-ac12-13-53-56-words.test.mjs:41-61 compares the screen with J4's `holds_up`. If J4 gives "not recorded" everywhere, the test passes, although the case carries `holds_up_three` (P-005-stop-6: M6, M7, M8) at from-d3/S018-D3-J4-sd-2026-11-17.json:1216.
  - :51-55 also expects "not recorded" for a gate, whose `holds_up` is a phase. That bug is latent here, but would bite on sd-2026-11-13 (P-005-dor-3).
  - Fix: assert the stop card's line once part 3's d3-4 and C3-F settle it. Treat a phase separately.
- **C2-V. The AC16 home sentence is pinned to particular words.** d2-ac9-14-16-54-home.test.mjs:129-131 requires "can't be read" or "cannot be read", the project's short name, and "more", all in one sentence. The spec only says that the sentence "says that the project cannot be read and may hold more". Accept "can't read" too, or drop the name requirement.
- **C2-W. Contract precision.**
  - `project line` in d2-README:60 could mean T12's line or ProjectSummary and ProjectLine. AC52 gives ProjectSummary its own words, "Design · 1 thing waits on you".
  - The exact `ahead` value "No plan on record yet" fails a build whose place words include "Ask for its plan to be shown here".
  - The exact `session project` value 'P-005' (d2-j17-not-recorded.test.mjs:155) fails a build that draws the plan's name.
  - Fix: define each place's value as its status words only, or compare with includes.
- **C2-X.** d2-README.md:77 says Q-033 is "taken from a past main". The case's own note (from-d3/S018-D3-J4-po-q033-open.json:261) and d3-5 say 2981b9d was never a main tree. Say so in d2-README and at d2-lib.mjs:116.
- **C2-Y. J13 coverage.**
  - The awkward case "a step no longer waiting → its sheet as done (AC24)" is never opened through `view`.
  - The `milestone`, `about` and `sessions` sheet addresses are used but never asserted as places.
  - Fix: use part 3's answered cases (d3-j4 sd-2026-11-17-answered) and assert the address and sheet for each kind.
- **C2-Z.** J15's awkward case, a waiting deploy run that is also a J4 `deploy` entry, is not checked (D2-4). from-d3/S018-D3-J4-deploy-waiting allows it: assert the run both in `at_work.runs` and in `waiting`.
- **C2-AA.** In AC11's first test (d2-ac11-paging.test.mjs:21-31), "not all at once" can pass by folding. Open the folds first, as the second test does.
- **C2-AB.** Rubric D2-1 fails "anything comes above the priority list". But AC14's Late banner and AC15's Stopped banner must be drawn there. Say "anything but HomeHeader's band and the AC14 to AC16 banners".
- **C2-AC.** Two small gaps in the J17 tests:
  - d2-j17-not-recorded.test.mjs:199 checks the handover card only `if (card)`. Require the card.
  - The "present" test never checks that the HandoverFlag is shown as recorded.
- **C2-AD (question for the Chief of Staff).** AC53's pull-request sample waits on part 3's d3-7 (the listing rule lives in src/). Rubric D2-16 holds it meanwhile.

## Open points (step 6)
- **D2-1:** faithful. Batch 1 forms are now checked present and unreadable. Still a spec gap for the owner on the pipeline fields, T19 and batch 2. The "missing" side is incomplete (C2-Q).
- **D2-2:** faithful; a minor spec gap on encoding.
- **D2-3, D2-4, D2-5, D2-6, D2-8, D2-9, D2-11, D2-12, D2-13, D2-14, D2-18:** faithful. D2-4's alteration is acceptable.
- **D2-7:** not resolved for handovers (C2-R). For pull requests it is a spec gap (d3-7).
- **D2-10:** the interim "touches a piece of work" reading is faithful; a minor spec gap.
- **D2-15:** acceptable for the "present" samples, but not a reason to leave the "missing" words unchecked (C2-Q).
- **D2-16:** faithful interim; a spec gap.
- **D2-17:** a spec gap, and the check is too strict (C2-T).

## Sampling and privacy
- **S018-D2-session-batch1:** the real lines match sessions/chief-of-staff/session_01QBwHGKTEFs33uZUc51nZ5x.jsonl on Service-Desk, apart from the declared `sample` keys and the checkin line.
- **S018-D2-at-work:** session_01QBwHGJtoNqbcm5CHZ4r84S has one start and no end on main. f4800c27's message carries its trailer and adds questions/P-002-plan-place.md.
- **S018-D2-J3-times:** reviews/89/reviewer.md:1 is "Verdict: PASS", which matches state passed.
- **S018-D2-levels:** docs/projects/P-003.md section 3 holds M4, matching the case.
- **from-d3:** the copies match cases/d3-j4 by `about` line.
- **Check log** (merged-run-5.txt):
  - 356 tests: 21 pass, 333 fail, 2 skipped;
  - all 333 failures say "does not exist yet";
  - the J17 skip is D2-1's.
- **Privacy:** the only addresses in cases/d2 are agents.invalid, noreply@anthropic.com, noreply@github.com and redacted@invalid.

---

**Six-part contract**
1. **Changed:** nothing; I am read-only.
2. **Why:** round 2 of the locked-checks review of S-018, part 2 (brief critic-brief-r2.md, governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:**
   - Read specs/S-018.md lines 151-178 and 420-434.
   - Read every d2- test, d2-lib.mjs, d2-README.md and checks/S-018/review-rubric-d2.md.
   - Read cases/d2 (session-batch1 in full; the others by field), the from-d3 copies' expectations, d3-README.md for the `waiting-list` contract, and round 1's verdicts in reviews/S-018/_critic-checks.md.
   - Checked v3_checks.py:2633-2726, the sampled sources in /home/user/Service-Desk and the check log.
   - No shell, so no `git show` at pinned commits.
4. **Undone:**
   - GitHub-object and commit-level sampling (no network, no git);
   - part 3's own checks, by the brief.
5. **Needed outside my surface:**
   - The Check author fixes C2-Q to C2-T, and C2-U to C2-AC at will.
   - The Chief of Staff routes D2-1, D2-16 and D2-17 (C2-T) as spec gaps, and C2-AD with part 3's d3-7.
6. **Open questions:**
   - Should an event outside any sprint carry a four-part number, or be counted inside its milestone or phase (D2-17)?
   - May part 2 lean on part 3's AC59 reading to list S018-D2-session-batch1's handover as waiting (C2-R)?

Files:
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-README.md
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-j17-not-recorded.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac47-numbers.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/d2-ac9-14-16-54-home.test.mjs
- /home/user/wt-review-S018-r2/tests/acceptance/S-018/cases/d2/S018-D2-session-batch1.json
- /home/user/wt-review-S018-r2/checks/S-018/review-rubric-d2.md

### Part 3 — at c08ef29d, dispatched 2026-12-03T03:35Z

**For the owner, in plain words.** I checked part 3 of the tests written before any building: what waits on you, the phone alerts, the action buttons, the device log, the wait and missed-alert counts, the value view, the widget's copy and the limits. Round 1 failed this part on eleven points. Most are now properly fixed:
- the alert sample now puts each step in the right project;
- gate buttons and the review line for a gate's Hold are right;
- the weekly log link's contents are checked;
- "what it holds up" is checked;
- handovers are checked on sample records.

Every sample I checked against the real records matches, and no case file holds a personal e-mail address. Part 3 still fails, for five reasons:
- **The proxy wait.** It is tested by a switch the test hands in, not by the records. A desk that reads the records correctly would fail.
- **Pull requests in the wait count.** None is required to be counted, so a desk that counts none still passes.
- **A pull request back from draft.** No sample record has one, so a desk that keeps the old time passes.
- **A waiting handover in the wait count.** It is still never tested, although part 3 now has sample handover records.
- **The existing Waiting screen.** It is not required to show deploys and handovers, although the spec keeps every existing screen until a later milestone.

The Check author can fix all five without you. A few spec gaps are still open, and the Chief of Staff routes them.

Verdict: FAIL
Outcome: Five checks would pass a broken build or fail a correct one: (C3-V) the uptake is a case switch, not a record; (C3-W) no pull request has to be counted by AC40; (C3-X) J4's draft-return case is missing; (C3-Y) AC40's waiting handover is missing; (C3-Z) AC20 passes with no core screen.

## Round 1's findings, checked one by one
- **C3-A: fixed.** cases/d3-steps/S018-D3-steps.json:187-189 gives H Service-Desk, and it sits in Service-Desk's lists (d3-j5-alerts.test.mjs:30-39). I worked the ten-run chain through by hand, and every expectation follows J5's rule.
- **C3-B: fixed.** r4b cannot read Service-Desk after r4 read it, and r5's `from_run` is r4 (:33, :116-117).
- **C3-C: partly fixed.** The proxy branch and the `-00:00` time are now samples in a scratch repository, and `unknown_offset` is in the contract. But the two runs differ only by the case's `uptake` field, not by their records (C3-V).
- **C3-D: partly fixed.**
  - J4 now requires pr:473.
  - AC40 asks the desk's own list (d3-ac40b-wait-count.test.mjs:144-181).
  - Still, nothing makes any AC40 pull-request wait required (C3-W), and J4's draft-return case has no record (C3-X).
- **C3-E: fixed.** Gates are timed from docs/gates/P-005/design-gate-1-case.md and design-gate-2-case.md, both on Service-Desk's main.
- **C3-F: fixed.**
  - The phase, M4, and M6 to M8 are now required.
  - "not recorded" is required on the sample handover.
  - A small gap remains (C3-AB).
- **C3-G: fixed for J4, AC59, AC20's comparison and AC57's handover card.** Not fixed as a class: AC40's "one handover waiting" is still unchecked (C3-Y).
- **C3-H: fixed** (d3-j9-device-log.test.mjs:81-107; I checked the Chicago week edges by hand).
- **C3-I: fixed.**
  - Rubric D3-R4 now says "Not yet, or Hold on a deploy", and a gate's Hold fills in `Decision: hold`.
  - The gate's Hold, Recycle and Kill cases exist, and so do the readiness and failure answers.
- **C3-J: fixed.** `Ruling: A`, the form of decisions/questions/P-005-s012-pr-return.md:1.
- **C3-K: fixed** (recordErrors; AC42's entry form and record). A refinement is in C3-AC.
- **C3-L, C3-M, C3-N, C3-Q, C3-R, C3-S, C3-T, C3-U: fixed.**
- **C3-O:** now open point d3-19, a spec gap.
- **C3-P:** left as it was (d3-20). It is now blocking on new evidence (C3-Z).

## Blocking findings

**C3-V. "Who decided" (b) in AC40 is driven by a case switch, not by the records. A desk that reads the records fails.**
- Where:
  - d3-README.md:29 (`uptake`: "with it, (b) applies … and without it (a) applies");
  - cases/d3-ac40b/S018-D3-AC40B-sd-samples.json:46-48;
  - S018-D3-AC40B-sd-samples-uptake.json:453-463;
  - d3-ac40b-wait-count.test.mjs:213-230.
- What happens: the first-run sample's scratch repository already holds the commit "sample: the desk takes model 3.9", with governance/OPERATING_MODEL_VERSION at 3.9.0. That is the very form part 3 names as the uptake record. The first run still expects the `Proxy:` answer to P-005-s018-open to be the owner's. The two runs differ only in the `uptake` key.
- Part 1 names a different form (README.md open point 12: a docs/LEDGER.md entry naming S-042 together with the version file, added by one commit). Neither sample has a ledger entry.
- So:
  - a build that finds the uptake in the records by part 3's form fails the first run;
  - a build that uses part 1's form fails the second run;
  - only a build that obeys the hint passes.
- Spec:
  - AC40 line 236: "in a second run whose records hold a record of the recorded mark's uptake … in a form the test names";
  - line 224: the count reads "the records on GitHub and the main branches";
  - line 234: the proxy is "the rule J1 uses", so there is one form across parts.
- Fix:
  - In sd-samples, leave the version at 3.7.3 and drop the uptake commit.
  - In the -uptake twin, add the uptake in part 1's named form (a LEDGER entry naming S-042 and the version file at 3.9.0, in one first-parent commit).
  - Make `uptake` descriptive only, so the adapter must find the uptake in the clone.
  - The real pair, sd-16nov-3dec at ffbefc49, holds d4b8f1bd in both runs. Recast it as one real run under (b), with the same actors.

**C3-W. No pull-request wait is required by AC40 (C3-D as a class).**
- Where:
  - d3-ac40b-wait-count.test.mjs:117-131 (`expect_if_listed`: pr:480, pr:483, pr:51);
  - :144-181, which passes with zero pull-request waits whenever the desk's own list holds none of them at the moments tried.
- Spec line 236 requires:
  - one wait of each of the five kinds;
  - "one pull request merged before the window's end that the code listed while it was open (counted)";
  - "one pull request that goes back to draft and returns to ready (two waits with the same `id`)";
  - "one pull request whose wait ends with an agent's merge … (the owner's)".
- Why it blocks: a build whose list holds no historical pull request, and whose count lists none, passes every pull-request scenario.
- Fix:
  - #473 is handed in sd-16nov-3dec (window end 3 December 02:00Z, main ffbefc49), and J4 requires pr:473 on the same main. Require `listedAt` to be non-empty for its spell, and require the count to hold pr:473 as "still open".
  - For the two-spell and agent-merge scenarios: give the J4 reason why #51 or #480 waits on the owner and require it, or use an `altered` copy of #473 (a draft round trip; merged before the window's end with `Merged-By: orchestrator`), saying what was changed.

**C3-X. J4's "pull request back at ready after a draft" has no case.**
- Where:
  - d3-j4-waiting.test.mjs:102-117;
  - no file in cases/d3-j4 holds a `convert_to_draft` or `ready_for_review` event (searched).
- So the check reduces to `changed_at >= created_at`, and a build that never moves `changed_at` passes.
- Spec: J4 line 421: "checks that a pull request back at ready after a draft has its new spell's start as its `changed_at`".
- Fix: add an `altered` copy of S018-D3-J4-sd-main-pulls in which #473's `pull_events` hold a `convert_to_draft` and a later `ready_for_review`. Require pr:473 to be present, with `changed_at` equal to that `ready_for_review` time.

**C3-Y. AC40's "one handover waiting (listed apart, untimed)" is still unchecked (C3-G as a class).**
- Where:
  - d3-ac40-wait-count.test.mjs:94-98, which passes when no handover is listed;
  - d3-README open point d3-2 ("would need the scratch repository to carry a whole session history").
- Spec lines 232 and 236.
- The premise no longer holds. The scratch mechanism exists (d3-ac40b:25-62), and a session history is one sessions/chief-of-staff/<id>.jsonl file, already written in batch 1's form in cases/d3-j4/S018-D3-J4-sd-handover-sample.json.
- Why it blocks: a build that times a handover, puts it in a median, or drops it passes.
- Fix:
  - Add that session file and docs/handoff/2026-11-29-chief-of-staff-p005-21.md to the sd-samples scratch.
  - Expect `handover:session_01QBwHGLXS412hMNmKSFwwvb`, kind `handover`, `timed` false, a reason naming batch 1's records, and no effect on either median.

**C3-Z. AC20 passes with no core screen at all.**
- Where:
  - d3-j4-waiting.test.mjs:149-167, which passes on `views.core = {}`;
  - open point d3-20, which calls the list of unreplaced screens "the Builder's reading".
- Spec:
  - line 13: the timeline is built "beside the desk's core screens, which stay until M10 retires them";
  - line 486: the unreplaced core screens' listing is in this spec's areas;
  - AC20 line 184: "each unreplaced core screen that lists waiting steps starts listing them too … A test … compares them".
  - Service-Desk docs/PROJECT.md:116 (M3G): Waiting lists "every card waiting on the owner" in the published order.
- So in this spec Waiting is a core screen that is not replaced and lists waiting steps. The reading is not open.
- Why it blocks: a build that adds deploys and handovers to no core screen passes.
- Fix: name Waiting in the contract's `core` and require it. Hold it to J4's `order`, with the deploy cases and the sample handover among its rows.

## Non-blocking findings
- **C3-AA.** The handover-taken case misdescribes the real successor.
  - The README (:51) and S018-D3-J4-sd-handover-taken.json:345 call session_01QBwHGMfdSfBcgWxEqp5vaC "the next real session".
  - But the handover p005-21 (written by session_01QBwHGLXS412hMNmKSFwwvb, its line 3) is followed by part 22, written by session_01QBwHGJBs25ZroWPVSoXVyx (docs/handoff/2026-11-29-chief-of-staff-p005-22.md:3).
  - Use JBs25's start line, or drop "the next real".
- **C3-AB.** d3-j4-waiting.test.mjs:36 (`holds_up_phase`) accepts any phase. P-005-dor-3 holds up Design: assert `phase` equal to "Design".
- **C3-AC.** AC42's exported steps are checked for form and record only (d3-ac42-hand-check.test.mjs:52-66), not their values. Compare each one with its entry on the J4 lists (sd-2026-11-17 for the s012 questions; the base case for the cards).
- **C3-AD.** AC59 has no code case for two situations:
  - "a session still at work is flagged but not listed" (a batch 1 start line with no end line);
  - a session that ended with no work open.

  Rubric D3-R8's sample records hold neither. Add both to the handover samples.
- **C3-AE.** Small fixes:
  - d3-j6b-actions.test.mjs:7-8 still says d3-15 has no case; it has one now (S018-D3-J6-approve-past-30-days).
  - d3-trap.mjs:49 refuses a local `git remote -v`. That is harmless but stricter than "no network".
- **C3-AF.** J4's awkward case "a read that did not get a project's records keeps that project's entries as last read" is held only by part 2 (d2-ac9-14-16-54-home). Point to it from d3-README's J4 row.

## Open points (step 6)
- **Faithful, and no fault of the checks:** d3-1, d3-5, d3-8, d3-10, d3-11, d3-13, d3-15 (altered, and it says so), d3-18 (dropped rightly).
- **Faithful interim reading; a spec gap for the Chief of Staff:**
  - d3-3: due time versus AC40's start;
  - d3-4's remainder: a card's own `Milestone:` line versus its piece's spec;
  - d3-6: a deploy's protection rules;
  - d3-7: the listing rule lives in src/;
  - d3-9: which pull request is "its file's";
  - d3-14: a card answered before the rule shows it;
  - d3-16: what Run opens;
  - d3-17: where an untimed question is placed;
  - d3-19: the "record showed up late" cause.
- **Check faults:**
  - d3-2's AC40 part (C3-Y);
  - d3-12's uptake form (C3-V);
  - d3-20 (C3-Z);
  - d3-7 does not excuse leaving #473 unrequired in AC40 (C3-W).

## Sampling and privacy
- **The handover sample.** session_01QBwHGLXS412hMNmKSFwwvb ends 2026-11-29T17:38:37Z (its line 9), and p005-21.md:3 names it as the writer. session_01QBwHGMfdSfBcgWxEqp5vaC starts 2026-12-01T01:20:00Z. Both match their cases, apart from C3-AA.
- **Card times.** In dispatch-log/2026-11.jsonl:
  - P-004 dor-fail-1 at 2026-11-04T20:53:44Z (:126), plus 24 hours, matches J4's due_at;
  - P-005 dor-fail-1 at 03:50:45Z (:437) matches sd-gates;
  - P-005 stop-6 at 2026-11-16T02:54:43Z (:507), plus 24 hours, matches the d3-steps S6 entry and J9's line.
- **Gate cases and answer forms.**
  - docs/gates/P-005/design-gate-1-case.md and -2-case.md exist.
  - decisions/P-005/dor-3.md:1 reads `Decision: proceed`, the form J6's gate cases fill in.
- **Personal-Org-Operating-Model.** reviews/S-041/_owner-answer-q033.md and S-042/_owner-answer-q035.md exist, as po-main and AC40's po case expect.
- **Privacy:** every address in cases/d3* is `@agents.invalid`, noreply@github.com or `redacted@invalid`. None is personal.
- **Check log** merged-run-6.txt: 374 tests; 22 pass, 350 fail, 2 skipped. All 350 errors say "does not exist". J10 passes, and so does AC57's coverage test.

---

**Six-part contract**
1. **Changed:** nothing. I hold no write tool.
2. **Why:** round 2 of the locked-checks review of S-018, part 3 (brief critic-brief-r2.md, "Round 2"; governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:**
   - In /home/user/wt-review-S018-r2p3 (c08ef29d) I read:
     - specs/S-018.md lines 13, 180-262 and 421-432 (with 486 by search);
     - d3-README.md, d3-lib.mjs, d3-trap.mjs and every d3-*.test.mjs;
     - checks/S-018/review-rubric-d3.md;
     - part 1's README open point 12;
     - round 1's part 3 verdict;
     - the d3-j4 expectations and the d3-ac40 and d3-ac40b expectations and scratch commits;
     - the d3-j6, d3-ac22, d3-ac57 and d3-j12 expectations;
     - the d3-steps ids.
   - Searched the cases for draft events, uptake forms and e-mail addresses.
   - Checked sources by reading the Service-Desk and Personal-Org-Operating-Model working trees (session lines, handoffs, gate cases, decision files, dispatch log, docs/PROJECT.md:116).
   - Read the check log's totals and error lines.
4. **Undone:**
   - I had no shell, so no `git show` at pinned commits and no commit-time checks (ba691710, f50d7eea, 8e459fd, the PR times).
   - No GitHub objects were re-read.
   - I did not rework the AC41 case by hand this round (round 1 did).
   - I did not open the batch 1 overlay values of the AC57b sample cards.
5. **Needed outside my surface:**
   - The Check author fixes C3-V to C3-Z, and C3-AA to C3-AF at will.
   - The Chief of Staff routes the spec gaps above.
   - Part 1's Check author should note C3-V: one uptake form across parts.
6. **Open questions (for the Chief of Staff):**
   1. Still open from round 1 (d3-7): may the Check author be given the desk's current pull-request listing rule? That would settle whether #51 and #480 wait (C3-W).
   2. Should the uptake record's form be the single form part 1 named (ledger entry plus version file), which this verdict assumes for C3-V?
   3. Still open: d3-3, d3-4's remainder, d3-9, d3-14, d3-16, d3-17 and d3-19.

Files:
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-README.md
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-samples-uptake.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-ac40-wait-count.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/d3-j4-waiting.test.mjs
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-sd-main-pulls.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/cases/d3-j4/S018-D3-J4-sd-handover-taken.json
- /home/user/wt-review-S018-r2p3/tests/acceptance/S-018/README.md
- /home/user/Service-Desk/docs/PROJECT.md
- /home/user/Service-Desk/docs/handoff/2026-11-29-chief-of-staff-p005-22.md

## Round 1 — FAIL in all three parts (2026-12-03)

*Recorder's note: three verdicts follow, one per part, each the Critic's text unchanged; the round's verdict is the first line below.*

Verdict: FAIL
Outcome: All three parts failed round 1 (C1-A to C1-E, C2-A to C2-G, C3-A to C3-K blocking); each went back to its Check author.

### Part 1 (the event record and M6) — at d026d00d, dispatched 2026-12-03T02:48Z

**For the owner, in plain words.** Part 1 of the locked checks covers the event record: what each event shows, who wrote it, its time, its state and its colour. It also covers the census check and E2's coverage table for M6. Most of it is careful work. Every case I sampled matches its real record, and no case file holds a personal e-mail address. The census check (AC61), the registrations check (J11) and the card-map row check (J1-rows) are sound, and they pass on the real records. But five gaps mean a broken build could still pass. Four of them are behaviours that no check ever exercises:
- an object GitHub has deleted under its retention setting, which must show "no longer kept";
- a step waiting on you, which must never show as failed or stalled;
- the "By proxy" branch of the rule on who decided;
- several real verdict-line shapes in Personal-Org-Operating-Model.

The fifth is E2's coverage check, which reads only four of the fields the criterion covers. Each gap can be fixed with a case or a few lines of test. None needs your decision. Two questions go to the Chief of Staff (end of this report).

Verdict: FAIL
Outcome: Five checks would pass a build, or an E2 result, that breaks its line: AC7 and J1's retention, offset and two-card awkward cases are never exercised; AC8 and J2's "waiting on you" are vacuous; AC46 checks four of seven fields; "Who decided" (b) is untested; and real (xi) verdict shapes on Personal-Org-Operating-Model's main were left out.

**Blocking findings**

- **C1-A. AC7 and J1's awkward cases at lines 412 to 414 are never run.**
  - Where: s018-ac1-8-event-record.test.mjs:155-163 requires every event to be `kept`. No case in cases/j1, j2, j16 or ac8 has a `not_got` entry.
  - Spec: AC7 (line 148) says a record GitHub no longer keeps shows "no longer kept". J1 line 413 says `no longer kept` applies when another record shows the object existed, and otherwise there is no event. Line 412: a time written `-00:00` has `offset_known` false. Line 414: a card with two `card` entries takes the earliest. J1's test must cover "each awkward case" (line 418).
  - Why it blocks: a build that drops `not_got`, shows a run past retention as failed, treats `-00:00` as a known offset, or takes the later card line passes every part-1 check. Rubric R7 lets the reviewer record "not seen".
  - Fix for the Check author: add `altered` cases, as README open point 4 already allows for J2. Use real records with:
    - a real run id in `not_got` (status 404 or 410), once with a commit status or dispatch-log line naming the run (expect `kept: "no longer kept"`) and once with none (expect no event);
    - one real commit whose date is rewritten to `-00:00` (expect `offset_known: false`);
    - one real `card` line duplicated with a later time (expect the earliest pick).

- **C1-B. AC8's first sentence and J2's model-step and unlisted-value mappings are vacuous.**
  - Where: s018-ac1-8-event-record.test.mjs:166-170 loops over part 1's cases. None of them yields a `waits_on_owner: true` event; the only expectation that names the field (S018-J1-cold-readings.json:1984) says false. s018-j2-states.test.mjs:13-24 covers only GitHub's run and status values.
  - Spec: AC8 (line 149) says a step waiting on the owner is never failed, stalled or late, and reads "Yours · waiting". J2 (line 419) maps a model step: waiting on the owner → `waiting on you`; ended by its answer or ruling → `done`; a value not listed → `other` with its word. J2's test "covers every listed value".
  - Why it blocks: a reader that marks open cards `failed`, or never sets `waits_on_owner`, passes. A reader that maps an unlisted run value to `failed` passes too.
  - Fix: add a real case with an open card or question at `now`. A dispatch-log `card` line with no decision line before `now` works, or reuse cases/d2/S018-D2-waiting. Assert at least one event with `waits_on_owner: true` and `state: "waiting on you"`. Assert its answered counterpart is `done`. Add one altered run with an unlisted conclusion, expecting `other` with that word.

- **C1-C. AC46 checks only kind, state, who and time.**
  - Where: s018-ac46-e2-coverage.test.mjs:22-25 (`RULED`, `FOUR`) and :116-131; README open point 7 ("piece of work, milestones, project … not checked").
  - Spec: AC46 (line 197) says "Every field marked reconstructed or not recorded … has, beside it, either the owner's approval … or the owner's acceptance". AC46's own rows A, B, D and E rule on piece of work and milestones cells (lines 201-205). So "every field" means every J1 field in E2's table, not four.
  - Why it blocks: an E2 result with an unruled `not recorded` piece-of-work or milestones cell would pass. The check rules on whether M6 can be offered.
  - Fix: find the piece-of-work, milestones and project columns the same way as the other four. Extend `RULED` from rows A, B, D and E: row A covers milestones at :41, :42, :44, :45 and :35; row B :43; row D the piece of work and milestones cells it lists; row E :35, :36 and :41's milestones. Fail any non-carried part with no ruling row.

- **C1-D. "Who decided" (b) is untested both ways.**
  - Where: cases/j1/S018-J1-who-decided-b.json:5 and :3464-3500. The case is built to "hold either way", and no form for the uptake record is named. README open points 3 and 4.
  - Spec: J1 line 418 asks for "the rule 'Who decided' on a decision record with each line 2 (empty, the `Proxy:` mark, the `Recorded:` mark) before and after a recorded uptake … (a record of the uptake in a form the test names …), and on a gate's ruling with the `Proxy:` mark after it". The line asks the test itself to name the form. Rule (b) is at line 132; rule (c) at line 133.
  - Why it blocks: a build that ignores (b) passes. So does a build that shows a gate's ruling By proxy after uptake, since every gate case sits before any uptake. That is (c) in name only.
  - Fix: name the form. For example: the ledger entry naming model S-042, with governance/OPERATING_MODEL_VERSION at 3.9.0 or later, added by a first-parent commit; this is d4b8f1bd for L-0062. Then add altered samples built on real records:
    - a real `Proxy:` record given a main-line commit after the uptake, expecting By proxy, `who` the adding commit's author and `on_behalf_of` the owner;
    - the same record with no uptake record, expecting Yours;
    - a real gate ruling with `Proxy:` after the uptake, expecting Yours.

    If the Check author judges the form is not theirs to name, it goes to the Chief of Staff as a spec gap.

- **C1-E. Real (xi) shapes were left out as "not searched out in this pass".**
  - Where: README open point 3.
  - Spec: J1 line 418 (xi) lists "a `VERDICT: PASS`, a `ROUND 2 VERDICT: FAIL`, a bold … verdict, a heading `## Round 1: FAIL at <sha>` and a label line `Round 1 at <sha>: FAIL.` (each read)".
  - Evidence: real records on Personal-Org-Operating-Model's main:
    - reviews/7/_plan-review-s012-round2-verbatim.md:5 (`ROUND 2 VERDICT` FAIL), with s012-round3, s014-round2 and s014-round3 alike;
    - reviews/26/reviewer.md:12 (`## Round 1: FAIL at f7044c7`);
    - reviews/21/reviewer.md:5 and :9 (`Round 1 at 6159677: FAIL.`, `Round 2 at 988bd3a: PASS …`).
  - None is in a case (searched across cases/j1).
  - Why it blocks: the J1 test is less than its spec line where real records exist. A reader that misses these lines passes.
  - Fix: add them to S018-J1-project-rounds, or a new case, with their events and states. Search the mains for the other shapes open point 3 lists (the template line, the pasted `surface_guard` line, the bold verdict, S1's `## Plan review` line, a brief's `## Outcome` line, a stop card whose route is not `triage-return`, the (iv) layouts) before declaring them absent.

**Non-blocking findings**

- **C1-F. J16 and the J1 session case.**
  - What I found: S018-J1-session.json and S018-J16-start-end.json pair session_01QBwHGNazv3PGnrNErBEZfX's lines with docs/handoff/2026-11-09-chief-of-staff-p002-27.md. That handover was written by session_01QBwHGN37HCacjWVWzYVhq5 (its line 3; that session has its own lines on main). NazV3's own handover is p002-26.md (its line 3). Neither case says so.
  - Why it matters: the expected handover event therefore rests on J16's awkward case, "a handover file no session's lines name → a handover event … only where its path names the item". That holds only if `p002` in the path is read as P-002, and the case does not state that reading.
  - What is missing: s018-j16-sessions.test.mjs never checks `handover`, `started_from`, `projects` or `handover_needed`. It also has no case for J16's awkward cases (no projects recorded; part handed on; helper lines missing).
  - Fix: correct the `about`, add `piece` and a `why` citing J16's awkward case, and add J16 expectations for those fields.

- **C1-G. The writer is compared exactly; who is compared loosely.** checkValue (s018-lib.mjs:213) and AC3's test (:81, :95) require exactly `agent chief-of-staff`. Spec lines 128, 399 and 405 use that literal, so this is defensible. But the README contract (line 45) compares roles loosely only for `who`. Fix: say in the README that `writer` takes the spec's role ids exactly, or compare it with `norm`.

- **C1-H. The AC8 cases are a counterfactual not marked `altered`.** cases/ac8: main is frozen at 47620865 while `now` is 2 h later. In reality, main then held the outcome line at 20:06:36Z. That is acceptable, but mark it `altered` as the README's own rule asks.

- **C1-I. J1-rows could pass vacuously.** s018-j1-rows.test.mjs:51-65 passes if both tables parse to zero rows. Fix: assert `rows.length > 0`.

- **C1-J. The adapter contract does not promise the first-parent commits.** README.md:31-32 promises "the commit that added it and the last that changed it". "Who decided" (b) and the main-line commit (line 225) need the main branch's first-parent line. For a file merged from a branch, that is the merge commit, not the adding commit. Fix: state that `commits` holds the first-parent commits needed to place each file's main-line commit.

**Open points (step 6)**
- Faithful to the spec and correctly no spec fault: 1 (entry points), 2 (source naming), 6 (J8 skipped), 8 (AC61 needs full clones), 9 (interpretations: verdict time is `recorded_at`; a branch's `who` comes from `build/<id>/`; blank usage gives `not recorded`; `plain_title` and `outcome` are `not recorded`), and 10.
- 3, 4 and 7: partly check faults (C1-A to C1-E).
- 5: the spec's fact at line 404 that preview run 41310057067 has no approval record reads otherwise on GitHub. The substitute deployment 8243809984 is faithful. The fact itself is the Chief of Staff's to route (question 1).
- 4, J2's `waiting` deployment: telling it needs protection rules J1 does not list. That is a spec gap (question 2).

**Sampled against source** (7 of 34 J1 cases, plus j16 and ac8):
- review-pr: reviews/469/reviewer.md:3 and reviews/63/reviewer.md:101 hold their verdicts on those lines.
- decision-dor-fail: decisions/P-001/dor-fail-1.md:2 is the `Proxy:` line.
- ledger-rulings: Personal-Org-Operating-Model docs/LEDGER.md has L-0001 `decided_by: owner` and L-0004 `delegate:orchestrator`, and that repository has no decisions/.
- research-no-request: there is no intake request for Service-Desk Q-014 or Model-Lab Q-008.
- ml-gate-question, gate-view and the merge cases match the spec's rules.
- session: the mismatch in C1-F.

---

**Six-part contract**
1. **Changed:** nothing; I hold no write tool.
2. **Why:** round 1 of the locked-checks review of S-018, part 1 (governance/BRIEFS.toml `checks-to-critic`).
3. **Verified:** read /home/user/wt-review-S018-p1/specs/S-018.md (AC1 to AC8, AC46, AC61, J1, J2, J8, J11, J16, the census check), tests/acceptance/S-018/README.md, s018-lib.mjs, all of part 1's `s018-*.test.mjs`, checks/S-018/review-rubric.md, experiments/P-005-E1.md and P-005-E2.md, and the case files named above. Read the check log /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/merged-run-3.txt: AC46 (4), AC61 (2), J11 (9), J1-rows (2), the J2 coverage test and the J8 field list pass; the rest fail "does not exist yet". Checked case sources in the working trees under /home/user/Service-Desk, /home/user/Model-Lab and /home/user/Personal-Org-Operating-Model with read and search only; I had no shell, so no `git show` at the pinned commits. Privacy search over cases/: no personal e-mail addresses.
4. **Undone:** no case sampled against GitHub objects at their pinned commits; parts 2 and 3 not reviewed.
5. **Needed outside my surface:** the Check author fixes C1-A to C1-E (and C1-F to C1-J at will). The Chief of Staff routes the questions below.
6. **Open questions (for the Chief of Staff):**
   1. J1 line 404 cites preview run 41310057067 as a deploy with no approval record. GitHub returns one approval for it. Should the spec's fact and example be revised?
   2. J2 tells a deployment's `waiting` (`waiting on you` only when the owner is a required reviewer) by the environment's protection rules, which J1 does not list among the records. Is that a spec gap?
   3. Does a handover path's `p002` "name the item" P-002 under J16's awkward case (C1-F)?
   4. If the Check author declines to name the uptake record's form (C1-D), is that a spec gap?

### Part 2 (the timeline) — at d150eccc, dispatched 2026-12-03T02:47Z

**For the owner, in plain words.** I checked part 2 of the tests that were written before any building started: the timeline, home, addresses, "new since you looked", At work now and the "not recorded" places. Many of the checks are sound: the ones for addresses, the last look, the outside-check banner, paging and the run status. Part 2 still fails this round, for seven reasons:
- **Numbers:** the numbering check would pass a desk that numbers events 1, 2, 3 and ignores phases, milestones and sprints.
- **A sample record:** one sample is a real question that has in fact been answered. The sample left the answer out and did not say so.
- **Names:** the check that a waiting thing has one name everywhere tests only one kind of waiting thing.
- **Failed reads:** the checks for a project that cannot be read run only on records where nothing waits, so nobody checks that waiting steps survive the failed read.
- **"Not recorded":** the check passes if the words "not recorded" appear anywhere on the page.
- **Milestones:** the check looks for the milestone on a screen the spec doesn't name. It never looks on the rows the spec does name.
- **Sessions:** nothing checks that a session is placed in a project's list where it should be.

None of these needs you except one spec gap, which goes to the Chief of Staff.

Verdict: FAIL
Outcome: Seven checks in part 2 would pass a build that breaks its criterion, or rest on a record changed without saying so, so the Check author must fix them before the checks can stand.

## Blocking findings

**C2-A. AC47's levels are never checked.**
- Where: tests/acceptance/S-018/d2-ac47-numbers.test.mjs:12, :14, :17-28, and d2-j3-screens.test.mjs:68.
- Spec line 161: "each level counted inside the one above in the order things started … phase 2, milestone 2.2, sprint 2.2.2, event 2.2.2.10".
- `FORM` accepts any number with one to four parts. No check ties an event's number to its sprint row's number, a sprint's to its milestone's, or a milestone's to its phase's. Phase, milestone and sprint rows are never checked for a number.
- `numbered()` drops null numbers, so the per-case test passes if the reader numbers nothing. J3:68 catches null numbers on event rows only.
- A build that numbers every event flat ("1", "2", … in time order) passes every AC47 test.
- None of the cases holds a plan, milestones or sprints, so the milestone order (first record, or else the plan's section 3 order) is untested.
- Fix: add a real case with a plan's section 3, specs with `milestones:` lines and sprints (Service-Desk main has them). Walk `rows` top down and assert:
  - each event's number is its enclosing sprint row's number plus `.k`, with k counting from 1 in time order;
  - the same holds for sprint within milestone and milestone within phase;
  - every phase, milestone, sprint and event row carries a number.

**C2-B. S018-D2-waiting presents an answered question as unanswered, and is not marked `altered`.**
- Where: cases/d2/S018-D2-waiting.json:5 and d2-README.md:60.
- The case puts Personal-Org-Operating-Model's questions/Q-035-approve-s042.md at ee166218 forward as "an owner question … with no answer".
- At that same commit, main holds reviews/S-042/_owner-answer-q035.md ("Answer: option A, approve and build … Recorded as L-0168"). The project has no decisions/ folder. I checked this in /home/user/Personal-Org-Operating-Model, where HEAD = main = ee166218.
- Spec J4 (line 421) names this very file as not listed: "Q-035-approve-s042.md … not listed (… S-042/_owner-answer-q035.md …)", and "no owner question waits on the four main branches today".
- The case leaves the answer file out and has no `altered` entry. Four tests rest on it: AC53 (two tests), AC54 and AC56.
- Fix, either way:
  - copy the records at a main commit where Q-035 exists and its answer does not, if there is one; or
  - mark the case `altered` (answer file left out), and say in d2-README that, by J4, no real waiting question exists on any main.

**C2-C. AC53's test covers one waiting kind and never compares with J4.**
- Where: d2-ac12-13-53-56-words.test.mjs:92-110; open point D2-7.
- Spec line 167: "A test reads J4's names, the Words sheet's entries and the names each screen draws for one sample of each waiting kind, and checks that they are the same."
- The test has:
  - one kind only (a question, and from the case in C2-B at that);
  - no comparison with J4's `kind`/`name`;
  - no check of the bell's sheet, the pill or the Words sheet;
  - `seen` only compares when the same id shows up twice.
- A build that calls a stop card "Stop" on home and "Stop card" in Needs you passes.
- Real records hold nothing waiting, so rubric D2-16 falls back to this test (rubric preamble). Part 3's d3-lib.mjs:93 checks J4's own names only, never the screens'.
- Fix: run part 3's J4 cases (a stop card, readiness, failure, a gate, a pull request, a deploy, a handover) through `view`. For each entry, assert that `waiting[].kind`/`name` on #/, #/needs, the project page, #/bell and `s/wait/<id>` equal J4's `kind`/`name`, and that the Words sheet carries that name.

**C2-D. AC16, and AC15's "above what waits", are checked only on records where nothing waits.**
- Where: d2-ac9-14-16-54-home.test.mjs:60-75 and d2-j7-outside-check.test.mjs:35-36.
- Spec lines 158-159 require:
  - "Its waiting steps stay on the waiting list as last read, with that mark";
  - "home's sentence … says that the project cannot be read and may hold more";
  - "on home it leaves the quiet group";
  - the stopped banner "above what waits on the owner".
- The four-projects case holds nothing waiting, so none of these is asserted, and J7's `if (firstWait >= 0)` never runs.
- A build that drops a failed project's waiting steps, or draws the banner below the list, passes. The rubric falls back to the tests for states that need records which do not exist.
- Fix: use a case with a waiting step (C2-B's, corrected) and fail that project's read. Assert:
  - the entry stays in `waiting` with its as-of mark;
  - home's count sentence names the project as unreadable;
  - the "Nothing waits on you in …" line does not name it;
  - for J7 stopped, the banner's index is below the first waiting name's.

**C2-E. The "missing" half of AC55/J17 is nearly vacuous.**
- Where: d2-j17-not-recorded.test.mjs:28, :37, :47.
- `has(r, NR)` passes if "not recorded" appears anywhere on the place.
- Spec line 177 says the test "checks every place above for its words". Most of the places listed at lines 170-176 are not checked:
  - the outcome line on the row and in ShortCard;
  - SessionItem's Started from, Got done, You ruled, Still open, Next starts with and It took;
  - no context meter drawn; no HandoverFlag on the at-work row or home's line;
  - the Gauge's dashed empty ring with no number; "No estimate yet";
  - CheckList's T19 row never "Passed" for a failed run;
  - T26's cost; T29's milestone "not recorded"; a sprint's branch "not recorded";
  - no Needs or Why tags; no outlook mark.
- A build that shows an invented value in, say, It took passes, unless that value is one of AC56's 17 strings.
- Fix: give the `view` result a per-place map (for example `"places": { "<AC55 place>": "<words drawn>" }`, added to d2-README as an extension). Assert each place's words exactly, and that no context meter, flag, outlook mark or tag is drawn.

**C2-F. AC12 is checked at a place it does not name, and not at the places it does.**
- Where: d2-ac12-13-53-56-words.test.mjs:22-23.
- Spec line 155 names two places: the milestone's row (LevelRails, "the milestone's own id after its name in grey") and, on home and in Needs you, the "Holds up …" line.
- The test asserts "M4" on the event's sheet, which AC12 does not require. A build that meets the spec but leaves milestones off the sheet would fail.
- Neither named place is checked, nor is "not recorded" on screen for 1e177576.
- Fix: on the project's list, assert that the commit's event row sits under a milestone row whose codes include "M4". Assert "not recorded" for the owner's commit wherever it is drawn. Drop the sheet assertion, or tie it to a line of the spec that requires it.

**C2-G. AC51's positive placement is untested.**
- Where: d2-j3-screens.test.mjs:130-136; open point D2-10. Part 1's s018-j16-sessions.test.mjs has no "reconstructed" assertion.
- The test only asserts that no session item lacks the "reconstructed" mark. A build that never places any session in any list passes. So does one that places a session marked "reconstructed" whose commits do not touch the piece of work.
- Spec line 165 wants placement "only where its own commits (by their `Agent-Session:` trailer) touch that project's piece of work, marked 'reconstructed' with those commits as its support".
- Fix: use a real session whose trailer-bearing commits touch a piece of work. S018-D2-at-work holds f4800c27 and 885dd9e3, both carrying session_01QBwHGJtoNqbcm5CHZ4r84S. Assert:
  - its start is a row in that project's list, marked reconstructed;
  - its Records/`supported_by` name those commits;
  - a session whose commits touch no piece of work is absent.

## Non-blocking findings

- **C2-H. Contract ambiguity on rows' `writer`, `kind` and `state_word`** (d2-README.md:39-41, d2-j3-screens.test.mjs:18-20).
  - J1's `writer` is "the Orchestrator", but AC3 and AC53 have the desk draw "the scheduler", and the AC53 test bans "Orchestrator" on screen.
  - If an adapter reports the drawn word in `rows[].writer`, J3 fails a correct build.
  - Fix: say in the README that these three are the J1 values each row was drawn from.
- **C2-I. S018-D2-J3-times field values are not as J1/J2 give them** (cases/d2/S018-D2-J3-times.json:123, :154, :185, :104-105 and so on).
  - `writer` "agent orchestrator", where J1 gives `the Orchestrator` for an agent's verdict.
  - `state` "done"/"Done" for a PASS verdict, where J2 gives passed/Passed.
  - Yet `events_from` claims "as J1 gives it". Fix the values, or list them under `altered`.
- **C2-J. Folds versus "drawn once"** (d2-j3-screens.test.mjs:31-32, :56).
  - AC11 has phases folded unless opened, but `do` has no tap that opens a fold.
  - Say whether `load earlier` opens folds, or whether `rows` lists the events inside a fold. Otherwise a correct build could fail J3.
- **C2-K. J13 coverage** (d2-j13-addresses.test.mjs).
  - Only sheet kind `event` is opened through `view`. Part 3's notice-open covers waiting kinds; `milestone` and `wait` forms are not covered.
  - "Another device" does not check that typed words stay behind.
  - AC10's "across each read" is not exercised.
- **C2-L. AC54 and J7 assert less than their titles say.**
  - The AC54 test's title says "no count anywhere", but there is no badge, pill or phase-heading assertion (d2-ac9-14-16-54-home.test.mjs:77-86).
  - J7 unknown checks the as-of time but not the age (d2-j7-outside-check.test.mjs:46-49).
- **C2-M. AC56's string list is a sample of 17** (d2-ac12-13-53-56-words.test.mjs:115-123).
  - Spec line 178 says "none of the mockup's example strings". Derive the list from the mockup's example marks instead.
  - The lower-case "an example" is fragile: it appears in real records (for example cases/j1/S018-J1-ledger-rulings.json:57).
  - I spot-checked the line numbers given (3584, 7894, 8971, 10412); they are right.
- **C2-N. AC49 gaps** (d2-j15-at-work.test.mjs).
  - "names which session was last there" is not asserted (:53-67).
  - "Nothing is stored" (:78-83) passes trivially in a fresh process. Pass in device storage as if from an earlier read to make it bite.
- **C2-O. Stale spec line numbers in comments:** d2-ac11-paging.test.mjs:1 (145, should be 154); d2-ac12-13-53-56-words.test.mjs:1 (146 and 147, should be 155 and 156); d2-j13-addresses.test.mjs:3 (144, should be 153).
- **C2-P. AC14's "age unknown" and newest-record age on home's rows** are rubric-only (D2-6). They are data, so a test would be better; the rubric can see them on real records.

## Open points

- **D2-1:** The interim "missing" reading is faithful, but see C2-E. This is a spec gap for the Chief of Staff. J17 says the test uses records "in the form the test names", yet also "No field name is assumed before the batch is in force". A locked test that names a form could fail a build that follows the batch. Meanwhile AC55's "then sample records holding each" is unchecked, and the gate case should carry that as a known gap.
- **D2-2:** Faithful enough. A minor spec gap: J13 does not say whether `<repo>` is owner/repo or percent-encoded, and defines no id for the `about` and `sessions` sheets.
- **D2-3:** Faithful.
- **D2-4:** The alteration is acceptable. The README says no run was at work, and the `altered` entries change `status` only.
- **D2-5:** A faithful reading.
- **D2-6:** Faithful. A minor spec gap.
- **D2-7:** Not acceptable as a deferral; see C2-C.
- **D2-8:** A faithful reading of AC53 beside AC55, and the rubric says so.
- **D2-9:** Faithful ("never all at once").
- **D2-10:** Accurate as far as it goes; see C2-G.
- **D2-11:** AC17 as rubric-only is right, since it needs a browser. AC52's summary line could take a case from a real status file; non-blocking.

## Real-on-real sampling and privacy

- Case `S018-D2-milestones`: c67094e4 carries `Spec: S-014`, and Service-Desk specs/S-014.md:7 reads `milestones: M4`. Matches.
- Case `S018-D2-at-work`: the session file matches sessions/chief-of-staff/session_01QBwHGJtoNqbcm5CHZ4r84S.jsonl byte for byte.
- Case `S018-D2-waiting`: fails the sample (C2-B).
- AC56's mockup lines match docs/design/mockups/timeline-v56-craft.html.
- v56 B7 ("Nothing on screen says search", build-v56/README.md:19) supports the ban on the word "search".
- I could not check `feed_since`, or the run objects against GitHub (no network).
- No personal e-mail address appears in cases/d2: only agents.invalid, noreply addresses and `redacted@invalid`.
- The check log is consistent: every d2 failure says "does not exist yet", and J17's test is the one skipped.

---

**Six-part contract**
1. **Changed:** nothing. I am read-only.
2. **Why:** round 1 Critic review of S-018's locked checks, part 2 (brief docs/briefs/P-005-S-018-critic-checks.md).
3. **Verified:** I read specs/S-018.md lines 141-178 and 264-434; all d2- tests, d2-lib.mjs, d2-README.md and checks/S-018/review-rubric-d2.md; the cases in /home/user/wt-review-S018/tests/acceptance/S-018/cases/d2/; and the check log /tmp/claude-0/-home-user/d609095c-d569-58cb-9221-922966e7c591/scratchpad/merged-run-2.txt. I compared sample cases against /home/user/Personal-Org-Operating-Model (HEAD = main = ee166218, reviews/S-042/_owner-answer-q035.md present) and /home/user/Service-Desk (specs/S-014.md:7, the session file, the v56 mockup and build-v56/README.md:19). No command was run (I have no shell).
4. **Undone:** the GitHub-object samples (run objects, `feed_since`, and the history case's commit bodies) could not be checked without network or git.
5. **Needed outside my surface:** the Check author fixes C2-A to C2-G, plus the non-blocking findings at their choice. The Chief of Staff routes the D2-1 spec gap (J17's "form the test names" against "no field name assumed"), and optionally D2-2's address-encoding gap.
6. **Open questions:** Does Personal-Org-Operating-Model's main history hold a commit with Q-035 and without its answer, so C2-B can be fixed with real records? Does part 3 intend to extend AC53's screen comparison (D2-7)? If so, it needs to be locked there, not left as "a later check".

### Part 3 (what needs the owner, the widget, limits, after graduation) — at d150eccc, dispatched 2026-12-03T02:47Z

For the owner: I checked the tests and review lines written for part 3 of the timeline spec: what waits on you, the phone alerts, the action buttons, the device log, the counts that measure V7 and V8, the value view, the widget's copy and the limits. Much of it is careful and correct. I worked through the big alert-count sample by hand and it gives exactly what the spec says. But some checks would pass a desk that is wrong, and a few would fail a desk that is right. Examples: a test sample puts a Service-Desk step inside another project's list. The wait count is never shown a proxy wait, so a desk that always says "yours" would pass. Pull requests are only checked "if listed". A gate's start is timed from the wrong file. The handover kind is checked only as "never listed", although its record forms are now on Service-Desk's main branch. And one review line would fail a gate's Hold that works correctly. The Check author can fix all of these. A few points are real gaps in the spec, and the Chief of Staff should put them to you.

Verdict: FAIL
Outcome: Eleven blocking findings: some checks would pass a broken build (no proxy wait, pull requests only "if listed", empty log link, holds_up never asserted, handovers only as "none listed"), and some would fail a correct one (the J5 sample's misplaced handover, the gate-case reading, the Hold line in rubric D3-R4).

## Blocking findings

**C3-A. J5's sample puts a Service-Desk entry in Personal-Org-Operating-Model's list.** tests/acceptance/S-018/d3-j5-alerts.test.mjs:28-35 puts `S.H` in `[PO]`'s list in r3 to r9, but cases/d3-steps/S018-D3-steps.json:188-189 gives H `"project": "shumpmaster/Service-Desk"`. J5 (spec line 422) hands on each entry "with `id`, `project`, …" and joins every line on `project`. So a build that writes the notice line from the entry's own `project` fails the first test at r3 for both projects (SD sends [G3, Q1b, H] where the test expects [G3, Q1b]; PO is missing H). Only a build that labels the line with the list's key passes. Fix: put H in Service-Desk's lists, or give the sample handover a Personal-Org-Operating-Model session.

**C3-B. J5's "could not read, then could" path is never tested on a project that already has a notified set.** Personal-Org-Operating-Model's only `read: false` run is r1, its first run ever, so r2's send is the fallback (from_run null), not a carried set. A build that treats an earlier `read: false` line as an empty set (and resends everything) passes. Spec J5 test list: "a run that could not read one project followed by one that could (the carried step is sent once)". Fix: add a `read: false` run for Service-Desk between two of its successful runs, and expect from_run to name the run before it.

**C3-C. AC40's proxy branch and its unknown-offset rule are never tested.** In tests/acceptance/S-018/d3-ac40b-wait-count.test.mjs:129-142 and d3-ac40-wait-count.test.mjs:80-91, every expected actor is "owner" and the proxy's median is always null. A build that hard-codes `actor: "owner"` passes everything. Spec AC40 test (line 236) requires "the proxy's" in the second run, and "one time with an unknown offset (`-00:00`)" listed but left out of the medians, with a count. d3-12 shows no real record exists. But the brief allows a sample on real ids where the README says so, and AC40 reads clones, so a scratch full-history repository can be built in the test. The contract also has no field for the unknown-offset count (d3-README.md:26). Fix: add both as samples and add the count field to `wait-count`'s result.

**C3-D. Pull requests are checked only "if listed", in both directions.** In d3-ac40b-wait-count.test.mjs:80-93 (`expect_if_listed`) and d3-j4-waiting.test.mjs:82-97 (`continue` when not listed), a build that never lists or counts any pull request passes AC40's "would not have listed (not counted)" and "merged before the window's end … (counted)" scenarios, J4's spell `changed_at` check, and J4's "one entry's id and name of each of the six kinds" for `pull request`. Check fix: AC40 defines the rule by the card-making code itself ("would have put on its waiting list (J4) at any moment while it was open"). So the test can run the adapter's own `waiting-list` kind at the tried moments (for example Model-Lab #51 at 5 November 06:00, and Service-Desk #455) and require AC40's pull-request waits to be exactly the listed spells. Question for the Chief of Staff (d3-7): J4's "as the desk lists them today" sits in src/, which the Check author may not read. Should the rule be stated, or handed to the Check author?

**C3-E. A gate's start is timed from the card file, not its gate case (open point d3-18).** cases/d3-ac40b/S018-D3-AC40B-sd-gates.json:39-63 starts P-005-dor-2 and P-005-dor-3 at queue/P-005-dor-*.md's commits. AC40 (line 228) says "from the main-line commit holding its gate case". specs/S-009.md:229 on main defines that record as `docs/gates/<item>/<phase>-gate-<n>-case.md`, and /home/user/Service-Desk/docs/gates/P-005/design-gate-1-case.md and design-gate-2-case.md exist. Cases whose `sources` cite S-009 rely on the same definition. This reading contradicts plain spec words where a real record exists. A correct build fails wherever the case reached main before the card (the dispatch log shows `case-ready` about 7 to 9 minutes before each `gate-view` card). Fix: time from the case file's main-line commit, re-derive both starts and the `utc_start` mark from the clone, and drop d3-18.

**C3-F. J4's `holds_up` and its rank keys are never asserted.** d3-j4-waiting.test.mjs:59-64 checks `holds_up_three` only "if the list names some", and the rank test (:46-69) holds rank to whatever `holds_up` the list gives. So a build giving every entry "not recorded" passes. J4 (line 421) requires a test checking "`rank` on entries that hold up a phase, three milestones, one milestone and nothing recorded". d3-4's premise ("a card's piece's spec … is not on main") holds only for P-005. specs/S-009.md:7 is `milestones: M4` on main, and the 8180f406 case (S018-D3-J4-sd-2026-11-13.json) holds two waiting P-003-S-009 questions whose own Milestone lines read "M4, Design-5, Design-6" and "M4". Fix: assert the one-milestone entry from S-009, and P-005-stop-6's M6 to M8 unconditionally. Put the remaining doubt (a question's tie to "its piece's spec") to the Chief of Staff.

**C3-G. Batch 1's forms are in force, but handovers are checked only as "none listed" (open point d3-2).** d3-README.md:85 itself says the desk took 3.8's forms at d4b8f1bd. /home/user/Service-Desk/governance/checks/v3_checks.py:2638-2726 on main fixes the session-line fields (`from_handover`, `handover_required`, `handover`, `snapshot` with idea/established/left_open/next/heading/outlook/marks). So "the spec does not know their field names" no longer holds, and J17's "the Builder takes them from the batch's records when it lands" now applies. Because no real line carries them yet, a sample in the in-force form is allowed. As things stand, a build that never lists a handover passes: AC59, J4's sixth kind (`handover:<session id>`, "Start the next session"), AC20's "holding … one handover", AC57's handover card and AC57's second half ("then with them and checks each part's value"). AC57's second half has no check and no open point at all. Fix: add sample session lines in v3_checks.py's form for these cases, or record an open point with the search. Cross-part note: part 2's D2-1 skips J17 on the same premise.

**C3-H. The weekly log link's contents are never checked.** d3-j9-device-log.test.mjs:67-83 hands `lines: []` and checks only the path. A build whose link holds no log, or the week in progress's lines, passes. AC26 and J9 (lines 190, 426) say the link "commits the log of the last complete week" and is "the same … on every day". Fix: hand lines spanning two weeks. Require the link's value to hold exactly the last complete week's lines, and require the URLs for 2026-11-25 and 2026-11-29 to be equal.

**C3-I. Rubric D3-R4 fails a correct gate Hold, and no code case covers it.** checks/S-018/review-rubric-d3.md:13 fails the build when "Not yet or Hold records anything or opens a page". But AC21 (line 185) has a gate's Hold open GitHub's new-file page with the ruling filled in. Only a deploy's Hold closes and records nothing. A reviewer following the line fails a build that meets the spec. In code, cases/d3-j6 holds only the deploy Hold and Proceed, so a build that maps every Hold to "no page" passes. The readiness and failure card answers (AC21) also have no case, though real records exist (P-004-dor-fail-1, P-003-failure-15). Fix: change the line to "Not yet, or Hold on a deploy, …", and add J6 cases for a gate's Hold (and Recycle and Kill) and for a readiness and a failure answer.

**C3-J. J6's choice answer passes with the wrong choice.** cases/d3-j6/S018-D3-J6-question-choice.json:26-28 sets `holds: ["A"]`. Almost any filled answer contains a capital A ("Answer"), so a build that fills choice B passes. Fix: hold the choice in the answer record's own form, as decisions/questions/P-005-s012-pr-return.md on main writes it.

**C3-K. Fields the spec says the tests check are left unchecked.** AC40 (line 236) says it "checks every field", but neither AC40 test compares `start.record` or `end.record` (d3-ac40-wait-count.test.mjs:66-70; d3-ac40b:77-78), so a build that names the wrong record passes. AC42 (line 259) says each step is exported "with every field it showed and the record it names", but d3-ac42-hand-check.test.mjs:39-42 checks only step ids, so ids alone pass. Fix: compare the record paths from each `why`, and run `entryFormErrors` plus a record check on each exported step.

## Non-blocking findings
- **C3-L.** d3-j4-waiting.test.mjs:65's "second run on the same records" hits runD3's cache (same body, same key) and never reruns the adapter. Pass a distinct key, or compare against an uncached run.
- **C3-M.** d3-ac45-notes.test.mjs:17-29: 'late', 'ended' and 'export' match inside other words ("later", "recommended"). Use word boundaries.
- **C3-N.** cases/d3-ac41/S018-D3-AC41-three-weeks.json:216-218 gives P-001-dor-4 `kind: "card"`. A `dor` is a gate (J4).
- **C3-O.** AC41 (line 256) says such misses are "listed with that cause", but no case checks the "answered before any run read it" cause (pr:66). Question for the Chief of Staff: how does the count tell "whose record showed up more than 5 minutes after its due time" from the only three inputs AC41 allows?
- **C3-P.** AC20's check (d3-j4-waiting.test.mjs:129-142) passes on `views.core = {}`. Today's Waiting screen (docs/PROJECT.md:116, M3G) lists waiting cards in the published order. Have the Reviewer confirm the Builder's list of unreplaced screens (rubric D3-R3).
- **C3-Q.** In cases/d3-j12 sample-record, the newer V8 line comes last, so "latest `window_end`" and "last line" give the same answer. Put the newer line first.
- **C3-R.** d3-trap.mjs blocks sockets in-process only. A child process (`gh`, `curl` through the preconfigured proxy) is not refused.
- **C3-S.** Rubric D3-R11 leaves out AC60's "the spend ceiling and its 80% alert described as coming once a spend record exists".
- **C3-T.** J6's "run past 30 days unapproved" (d3-15) could take an altered case, as d3-6 does.
- **C3-U.** d3-ac42-hand-check.test.mjs:34 compares JSON with key order mattering. A correct build that orders keys differently fails. Compare canonical forms.

## Open points (step 6)
- **Faithful, not spec gaps:** d3-1, d3-5, d3-6, d3-8, d3-10, d3-11, d3-13.
- **Check faults:** d3-2 (C3-G), d3-12's proxy and offset parts (C3-C), d3-18 (C3-E).
- **Interim reading fair, but a spec gap for the Chief of Staff to route:**
  - d3-3: J4's due_at versus AC41's "wait's start is the step's due time".
  - d3-4: which milestone source counts (C3-F).
  - d3-7: the pull-request rule lives in src/ (C3-D).
  - d3-9: which pull request is "its file's".
  - d3-14: a card answered before it is shown.
  - d3-16: what Run opens.
  - d3-17: where an untimed question is placed.
  - The AC40 handover "listed apart" cannot arise before handovers exist.

## What I verified
- Coverage table against spec lines 182-262 and 421-429.
- Every d3 test and helper, the trap and the rubric.
- AC41's case worked through by hand: misses, banner, covered, missing weeks and all nine repeat causes match the spec.
- J5's chain worked through by hand: correct apart from C3-A and C3-B.
- Cases sampled against their sources:
  - dispatch-log/2026-11.jsonl card times for P-004-dor-fail-1, P-005-stop-6, P-003-failure-15 and Q-026-stop-1: match.
  - queue/P-005-stop-6.md choices: match.
  - AC40 sd-16-18nov (#452 created 00:33:58Z; stop-6 so far 21.088 h): matches.
  - Model-Lab #51 spells: match d3-7.
  - Card map glossary :58-62: matches AC57's closing words.
- No personal e-mail address in any d3 case (only noreply@github.com and @agents.invalid).
- Check log: 300 of 301 failures say "does not exist"; the other one is AC46. J10 passes.

## Six-part contract
- **Changed:** nothing (read-only).
- **Why:** round 1 of the locked checks' review for part 3 of S-018.
- **Verified:** read-only inspection with Read, Grep and Glob. No shell was available, so no git commands were run. Real-on-real sampling was limited to records on current main checkouts, dispatch-log entries and case-internal GitHub objects. Commit times quoted in cases (for example 984f4bc7, 04b722ec, db65bf82) were not checked against git. Check-log counts: `# tests 323 / # pass 20 / # fail 301`; 300 of 301 error lines say "does not exist".
- **Undone:** commit-level sampling with `git show` (e.g. the gate-case vs card commit times for C3-E). The Check author should run it.
- **Needed outside its surface:**
  - The Check author fixes C3-A to C3-K.
  - The Chief of Staff routes the spec gaps above (C3-D, C3-F, C3-O, and open points d3-3, d3-9, d3-14, d3-16, d3-17), and the cross-part D2-1 premise (C3-G) to part 2's Critic or Check author.
- **Open questions:**
  - May the Check author be given the desk's current pull-request listing rule (C3-D)?
  - Does J4's `holds_up` read a card's or question's own `Milestone:` line, or only its piece's spec (C3-F)?
  - Is AC41's "record showed up late" cause meant to be derivable from its three inputs (C3-O)?

Files: /home/user/wt-review-S018/tests/acceptance/S-018/d3-README.md, /home/user/wt-review-S018/tests/acceptance/S-018/d3-j5-alerts.test.mjs, /home/user/wt-review-S018/tests/acceptance/S-018/cases/d3-steps/S018-D3-steps.json, /home/user/wt-review-S018/tests/acceptance/S-018/cases/d3-ac40b/S018-D3-AC40B-sd-gates.json, /home/user/wt-review-S018/checks/S-018/review-rubric-d3.md, /home/user/Service-Desk/specs/S-009.md, /home/user/Service-Desk/governance/checks/v3_checks.py
