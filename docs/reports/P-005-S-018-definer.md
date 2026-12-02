# Return: the Definer's S-018, draft 1 (P-005)

*Recorded by the Orchestrator (session_01QBwHGHq66eAqwctpxeN1mK), 2 December 2026, word for word as returned, with the harness's indentation removed. Brief: docs/briefs/P-005-S-018-definer.md (b4719802). Commits 7eee181c, 7f7afdb1, c386a1c0, 85e5e696, 73bd95f5 and, after one addition (S-017's status line only), d15917d7, on build/definer/S-018; merged into orch/P-005-S018 at 3885faec. Reported: 556,745 tokens, 111 tool uses, 1,706,728 ms; the addition 1,301 tokens, 1 tool use, 30,382 ms. Checked by the Chief of Staff: surface_guard passes (6 commits); the spec's own census check prints "census check: 184 lines, every file placed once"; J1 (xii) at S-018:196 reads both projects' gate-question name forms and never reads the number in a name as a case.*

---

Running on Opus 5.5. Branch: build/definer/S-018, in worktree /home/user/wt-definer-S018, cut from orch/P-005-S018 (cc1a56e5). Six commits, the last 73bd95f5. Each is committed as `definer <definer@agents.invalid>` with the trailers Agent-Session `session_01QBwHGHq66eAqwctpxeN1mK/definer-S018-1`, Spec `S-018` and an Outcome line. Nothing was pushed or merged.

Plain summary: the spec is written. The census check embedded in it passes: every census form, and every file in the four projects, has exactly one line that either names the rule that reads it or says "not shown" with a reason. Three things are left for you. Two changes fall outside my one-file scope: re-pointing the experiment registrations to S-018, and marking S-017 as superseded. The third is a judgement for the Critic: the word test that now tells a cold reading or a readiness check from its title.

## Six-part contract
- **Changed:** /home/user/wt-definer-S018/specs/S-018.md, new, 882 lines (draft 1). It starts from S-017 draft 3 and keeps the rest of S-017's text word for word.
- **Why:** /home/user/Service-Desk/docs/briefs/P-005-S-018-definer.md, stop-9 (criteria-wrong; "Each project's own ways"), census-round5, S-017 round 3's findings AF to AK, Triage, and the census (revision 6).
- **Verified:**
  - The spec's own check (AC61, `join-test: S-018/J1-census`), run from the worktree:
    `python3 -c 'import re; s = open("specs/S-018.md").read(); exec(re.search(r"<!-- s018-census-check:begin -->\n\x60{3}python\n(.*?)\x60{3}", s, re.S).group(1))'`
    Output: `census check: 184 lines, every file placed once`.
  - The census's own self-check, rerun at today's heads, flags exactly 9 files with no group. These are the 3 census rulings on main, the 5 census reviews and the census itself on the item branch. The spec adds forms SD-F80 to SD-F82 for them.
  - The other three repositories are unchanged since the census (32f1010, ee16621, 7ca0159).
  - Service-Desk main is now 4362287f, 23 files on from the census's 821406df. Nothing under reviews/ has changed since 5c01bb4f.
  - The item branch adds 62 files over main, counted once with a three-dot diff.
  - I tested the title-word rule (xiii) on every subject-folder `critic.md` in Service-Desk and Model-Lab. All 55 folders named for a question or card come out as cold readings by their titles alone.
  - The file names no model.
- **Undone:**
  - experiments/P-005-E1.md and P-005-E2.md line 3 still name specs/S-017.md. J11 says they must be re-pointed before freeze, and J11's test fails until then.
  - S-017's status line still needs to read "superseded by S-018".
  - S-017's 14 "unreadable" review rounds: I took where each one goes from S-017's own per-file statements, not from a fresh read of each file.
  - Open question 22's Service-Desk group counts are S-017's, still valid because reviews/ has not changed. I moved 2 files out of group (e) into the new question 27.
- **Needed outside my surface:** the two edits under Undone, in experiments/** and specs/S-017.md. Both were out of scope by the brief.
- **Open questions:**
  - Rule (xiii) is a reading of each check's title words, not something a ruling settles. The Critic should test it.
  - Service-Desk's two hold cards (SD-F02, 3 files) are "not shown". No row of the design draws them.

## Floor items (line numbers in S-018)
- **AF (gates and stops put to the owner as questions):**
  - New rule J1 (xii), line 196: gate answers are told by their names in both projects' forms (8 gates); stop answers likewise (19 stops, :139).
  - "Who decided" (c), line 60: these gate rulings are always shown as the owner's.
  - J1's gate and stop kinds, line 193. Table lines 209, 212, 213, 215, 216 and 247.
  - Which of :108 to :111 such a gate draws goes to open question 24 (k).
  - Form lines 591, 592, 678 and 679.
- **AG (name part):** J1 (vi)'s third step is withdrawn (line 193, and (xii) at 196): a view is never matched to a gate ruling by the number in a file name. Reviews/P-003/_launch-gate-1-critic.md and Model-Lab's 12 views now stand alone (table 220; form lines 602 and 691). The join itself goes to open question 24 (m).
- **AH (cold readings and readiness checks by the file's own words):**
  - New rule J1 (xiii), line 197: the kind comes from the check's own title only, never its folder's name. The folder's name now gives only what the check rolls into.
  - Result in Model-Lab: three more cold readings, four readiness checks, each round an event of :114 or :115.
  - (v) is reworded and (ix)(f) is told by title (line 193). Table lines 211, 222, 223 and 230. Form lines 613 and 694 to 697.
  - S-017's wrong list of Model-Lab files (its line 611) is removed.
- **AK (research questions with and without a request):** new rule J1 (xv), line 199. The question file makes the :144 event, with its request in its Records where one exists (table 252; form lines 628 and 703). :99 now names Model-Lab's P-002 request, which does exist (table 207; form 680).

## Census "Open for S-018" items 1 to 21
1. A brief's outcome line: settled. It is no row's record, so it makes no event and joins its round's Records (J1 (xvii), line 201; form 720). Whether it can supply a missing verdict goes to open question 24 (j).
2. The LL-68 sentence: settled. It is read as the round's verdict, by stop-9 and the design's own :147 example (J1 (xi), line 195).
3. The owner's words kept outside decisions/questions/: routed to new open question 27.
4. A project with no decisions/ folder: routed to open question 27.
5. Verdict spellings: settled by stop-9 (xi, line 195). Words other than PASS or FAIL give the state `unknown`.
6. One file, several things reviewed: settled. Each part gets its own part's verdict ((xi), line 195).
7. Rulings without a card, and a card without a ruling: settled by :165's record and J4 (J1 (xvi), line 200).
8. A gate ruling's case named only in prose: routed to open question 24 (m).
9. Name forms that differ between projects: settled. Gates are told by both name forms ((xii)); acceptance is told by fields (table :158; form 681).
10. Results and run logs outside the model's place: settled in part. Model-Lab's result is read as a result (form 718), and which row it draws goes to open question 24 (c). Run logs are not shown (form 702).
11. A workflow trial: settled as not shown, since no row of the design draws one (form 757).
12. Library entries in two spellings and in the portfolio: settled by :148's line (forms 647 and 771).
13. A value check line: settled as not drawn by :179's cell (form 650). Open question 6 names the file.
14. Review kinds no row draws: the review files are routed to open question 22 (a), (b) and (g). The other records are "not shown" by rule (S).
15. Control records name the model: settled. :193 is not drawn (form 626).
16. A round-3 FAIL and a third failure: routed to open question 23. Model-Lab's ML-F45 checks are routed to open question 24 (l) (form 722). Build-review spec lines are settled by (ix)(c) and (ix)(h).
17. Earlier rounds in other spellings: settled as rounds by (xi). In pull-request files they go to open question 22 (e) and (g); summary rounds to 26; prose verdicts to 24 (j).
18. Recorder's copies: settled by (xi). They are never rounds.
19. A verdict file beside its rounds kept apart: settled for cold readings (the kept rounds sit in its Records). Model-Lab's ML-F23 beside ML-F45 goes to open question 24 (l); pull-request folders to 22 (e) and (g) (form 700).
20. A line 1 that repeats no round below: routed to open question 25 (b). Pull-request files still read line 1, as the model's own checker does.
21. A round summed up in one line: becomes open question 26.

## The form table's totals (line 584)
- 184 lines: 162 forms (the census's 159 plus SD-F80 to SD-F82) and the 22 not-drawn groups.
- 100 forms have a rule: Service-Desk 55, Model-Lab 31, Personal-Org-Operating-Model 12, portfolio 2.
- 84 lines say "not shown": 62 forms (Service-Desk 27, Model-Lab 14, Personal-Org-Operating-Model 18, portfolio 3) and the 22 groups.
- Files: 3,613 in record forms (Service-Desk 2,063, of which 62 are on the item branch only; Model-Lab 797; Personal-Org-Operating-Model 405; portfolio 348). 2,870 in not-drawn groups (2,430, 220, 207, 13). 6,483 in all.
- Counts that moved since the census: SD-F02 2→3, SD-F51 67→68, SD-F52 103→104, SD-F53 19→30, SD-F54 10→16, and new SD-F80 3, SD-F81 5, SD-F82 1.

## Open questions (lines 547 to 556)
- 6, 7, 8, 9 and 11: carried from S-017 unchanged.
- 22: review files no row of the design names. 352 Service-Desk files, 31 Model-Lab, 42 Personal-Org-Operating-Model and 5 census reviews, plus 66 earlier rounds kept inside other files.
- 23: failed spec-review rounds with no log line. 162 in all: Service-Desk 65, Model-Lab 11, Personal-Org-Operating-Model 86.
- 24: rows and rounds whose records hold no field that tells the event. Items (a) to (n); (j) to (n) are new, and the item on 14 unreadable rounds is withdrawn.
- 25: forms J1 was not written for. Only (b) (which verdict counts) and (e) (Model-Lab's Q-018-extract check) remain; (a), (c) and (d) are settled by stop-9.
- 26 (new): whether the timeline shows a round a recorder summed up in one line. 193 such rounds; 48 kept in no review file, 33 of them FAIL.
- 27 (new): whether the owner's words kept outside the answer records show as rulings.

## The addition's return (d15917d7)

S-017 is now marked as superseded by S-018. That is the only change, in commit **d15917d7** on build/definer/S-018.

- **The change:** line 3 of specs/S-017.md now starts `status: superseded by S-018` instead of `status: draft`. The rest of that line and every other line are unchanged, and `git diff --stat` showed only that one line changed.
- **Identity and trailers:** committed as `definer <definer@agents.invalid>`, with the trailers `Agent-Session: session_01QBwHGHq66eAqwctpxeN1mK/definer-S018-1`, `Spec: S-018` and `Outcome: S-017 now says it is superseded by S-018, as criteria-wrong requires.`
- **Left alone:** I did not touch experiments/; the registrations still name S-017 until they are re-pointed before freeze. Nothing was pushed or merged.

The earlier report still holds. The S-018 draft's last commit is 73bd95f5. Two lines in specs/S-018.md now describe S-017's status line as a change still to be made outside the draft: the last line of "What changed from S-017" and the entry under the earlier "Undone". Those lines are out of date and can be corrected in the next draft.
