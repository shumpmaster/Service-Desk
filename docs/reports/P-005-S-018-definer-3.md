# The Definer's return: S-018 draft 3 (brief docs/briefs/P-005-S-018-definer-3.md)

*Recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed. The Chief of Staff re-ran AC61's check on build/definer/S-018 at d66256f5 ("census check: 185 lines, every file placed once") and the surface guard on 3a2f80d7..build/definer/S-018 (3 commits, OK).*

---

**In plain words.** Draft 3 of S-018 is written, committed in three local commits on build/definer/S-018, and not pushed. All six of the owner's answers to open questions 22 to 27 now carry through to the timeline's rules, the counts, the census lines, the check and the test cases. The three small points from round 2 (HA, HB, HC) are fixed. Five answers change what the timeline shows:
- **Failed spec reviews with no log line** now appear, read from their own files: 161 rounds.
- **Three Model-Lab checks** now show their last round's PASS.
- **Rounds known only from a one-line summary** now appear where no kept round matches them, marked "reconstructed": 48 rounds, shown as 25 events.
- **The operating model's 138 ledger rulings** now appear: 109 as yours and 29 as "By proxy".
- **Three of the fourteen kinds of unreadable step** now get a safe reading. The rest stay undrawn.

Two things went outside the brief's plan:
- **New form SD-F83.** Service-Desk's main has moved to 5e79492d and now holds `questions/P-005-s018-open.md`. The census has no form for an open question in that folder, so AC61's check failed on draft 2's text. Adding SD-F83 fixes it.
- **One extra failed round since the counts.** item/P-005 now holds this spec's own round 1 FAIL, `reviews/S-018/_plan-review-round1.md`. Answer 23 makes that one more event (162 with it). I noted this and kept the counts at the commits draft 1 used.

Nothing here is irreversible. No open question is left from 22 to 27, and I added no new one.

## Six-part contract
- **Changed:** `/home/user/wt-definer-S018/specs/S-018.md` only (128 lines added, 86 removed). Commits, each by `definer <definer@agents.invalid>` with the trailers the brief asks for:
  - 26808ba3: J1's rules and table, "Who decided", AC40, HB.
  - 4a519557: form lines, SD-F83, AC61, J1's test, HC.
  - d66256f5: the rulings, the moved questions, "What changed from draft 2", the Plan review section.
- **Why:** the brief (`docs/briefs/P-005-S-018-definer-3.md`), the owner's answer record (`decisions/questions/P-005-s018-open.md`) and round 2's findings HA to HC.
- **Verified:** AC61's check, run from the worktree root:
  `python3 -c 'import re; s = open("specs/S-018.md").read(); exec(re.search(r"<!-- s018-census-check:begin -->\n\x60{3}python\n(.*?)\x60{3}", s, re.S).group(1))'`
  Output: `census check: 185 lines, every file placed once`. Commits checked were Service-Desk origin/main 5e79492d, item/P-005 3a2f80d7, Model-Lab 32f1010, Personal-Org-Operating-Model ee16621 and portfolio 7ca0159.
  - Before SD-F83 was added, it printed `SD origin/main questions/P-005-s018-open.md: no group`.
  - Service-Desk's clone was shallow, so there was no merge base for item/P-005 and the check could not run. I ran `git fetch --deepen=400 origin main` there to get it. That added history only; no working files changed.
  - `git diff --stat 3a2f80d7..HEAD` shows only `specs/S-018.md`.
- **Undone:**
  - The registrations, `experiments/P-005-E1.md` and `E2.md`, still name S-017. J11's line on this is kept.
  - E1 line 28 states "Who decided". The new rule (d) leaves every wait the same.
  - Not pushed.
- **Needed outside my surface:**
  - A brief to point the registrations at S-018.
  - The round 3 plan review.
  - The Chief of Staff's pull request that deletes `questions/P-005-s018-open.md`. Until then, SD-F83 reads it as a waiting question.
- **Open questions:** none new. Open questions 6, 7, 8, 9 and 11 stay, unchanged.

## Answers 22 to 27: what changed and where
The rulings are at lines 592 to 598. The questions as draft 2 put them are kept word for word at 600 to 606. Rule J1 (xx) is at 243 to 249.
- **22, choice (i) for (a) to (h).** Lines 244, 232 (J1 (vii) and the `_` files), 236 (tests 4 and 6), 619 and 645. The meaning does not change: draft 2 already treated these files this way while the question was open.
- **23, choice (ii) for every project.** Lines 245, 232 ((ii), (iv), (ix)(a), (ix)(b), (ix)(h)), 237 (xiv), 241 (xviii), 274, 275, 281, and the "J1 (ix)(h) places" list from line 628. Form lines: 670, 671, 672, 680, 759, 760, 804 to 807 and 810. The meaning changes: 161 failed rounds become events of :118 (159) or :125 (2).
- **24, choice (i) for every item, with (iii) for (b), (i) and (k).** Lines 246, 251 (rule (S) and the row counts: 67 rows with a source, 31 not drawn, none waiting), 232 ((viii)(b) and (ix)(h)), 234 (xi), 235 (xii), 240 (xvii), 258, 264, 273, 280 to 282, 287, 288, 309 to 311, 318 to 322 and 338 to 340. Form lines: 652, 672, 680 to 683, 694, 697, 705, 739 and 760. The meaning changes:
  - :126 is now drawn (one event, dispatch-log 2026-11.jsonl:221).
  - 93 rounds that name no spec are drawn with their spec shown as not recorded.
  - 5 gates draw :108.
  - Experiment results show their outcome as not recorded.
  - The other items stay undrawn, as before.
- **25 (b), choice (ii), and 25 (e), choice (i).** Lines 247, 232 (v), 234 (xi), 236 (xiii), 278 and 756. (b) changes meaning: three Model-Lab cold readings go from FAIL to PASS. (e) does not change meaning.
- **26, choice (ii).** Lines 248, 240 (xvii), 241 (xviii), 273, 274, 278, 287 and 288. Form lines: 658, 703, 800 and 816. The meaning changes: 48 rounds become 25 reconstructed events.
- **27, choice (ii) with (ii-b).** Lines 95 (decision-record definition), 101 (new rule "Who decided" (d)), 192 (AC40's owner question), 232 (J1's decision kind), 241, 249, 321 and 322. Form lines: 793 to 799, 713, 718 and 748. PO-F04 to PO-F07 move from "not shown" to a rule. The meaning changes: 109 rulings show as yours, 29 By proxy, plus 31 answer files; questions Q-033 to Q-035 end their waits.

## HA to HC
- **HA:** line 274 now gives the counts by project (159 of :118, and 161 with :125's 2) in place of "162 in all".
- **HB:** line 236 says the exception applies to the word alternative only. `reviews/P-002-q017-stop/critic.md` is now a cold-reading case in J1's test (line 375).
- **HC:** ML-F21 (line 759) and ML-F22 (line 760) each say their join-up sections are inside their round's event, citing (ix)(d)'s last sentence. ML-F22's "(ix)(d)" claim is gone.

## Class sweeps (item 3)
- **23 (ii).** I swept Personal-Org-Operating-Model's forms PO-F12 to PO-F15 and PO-F18, reading each byte-identical joint file once: 85 FAIL and 38 PASS. Model-Lab's two `plan.md` files hold 10 FAIL earlier rounds, plus the latest round of `_critic-checks.md`. Service-Desk's 65 (the count draft 2's review checked):

  | Where | Rounds | Row | `who` |
  |---|---|---|---|
  | Kept apart on item/P-005 | 6 | :118 | the Critic |
  | `_plan-rounds-1-5.md` files | 6 | :118 | the Critic |
  | Placed by (ix)(h) | 52 | :118 | not recorded |
  | `reviews/S-009/_critic-checks.md` round 1 | 1 | :125 | the Critic |

  Model-Lab: 11, `who` the Critic. Personal-Org-Operating-Model: 85, `who` the Reviewer. Total 161.
- **26 (ii).** I wrote a matching script that uses fields only: subject, kind and round, taken from file names, folders, a pull request's brief-file first line, and a `plan.md` heading's `, round <k>`.
  - Result: 193 rounds, 145 matched and 48 unmatched (33 FAIL). It disagrees with the census's "kept elsewhere" column 0 times. The 2 build parts were left out and both match.
  - The 48: 14 in `reviews/20/reviewer.md` and 3 in `reviews/1/reviewer.md` (Personal-Org-Operating-Model), and 31 across Service-Desk's 8 answer records.
  - The spec says plainly that summaries are written freely and the list is not claimed complete.
- **27 (ii-b).** Personal-Org-Operating-Model's ledger has 138 `type: ruling` entries at ee16621: 109 `owner` and 29 `delegate:orchestrator`, nothing else. No other project keeps its rulings only in a ledger:
  - Service-Desk has 52 such entries and Model-Lab 5, but both have answer records.
  - The portfolio has neither a ledger nor a decisions/ folder.
  - The test for "keeps no answer records" is whether the main branch has a decisions/ folder.
- **24 (iii).** The three field tests:
  - **(b):** a FAIL `_critic-checks.md` outcome line whose next line for its item is `third-fail`. One case, 2026-11.jsonl:221 then :222. The FAIL lines at :213 and :217 are followed by `checks-fail`.
  - **(i):** a round (ix)(h) tells as a spec's or a build's review round, by its heading's or name's class words, that names no spec. 93 rounds: 26 of :117, 42 of :131 and 25 of :132. The 26 named neither stay undrawn.
  - **(k):** the word `proceed` in line 1, the `Ruling:` line. 5 of 8 have it (Service-Desk `P-003-launch-gate.md`, and Model-Lab's 4). The 3 without it are Service-Desk's `P-001-m3c-launch-gate*.md`.
- **25 (b).** Only three one-event checks change: Model-Lab `P-001-build-gate`, `P-001-build-gate-stop` and `P-001-gate-citation`. Every other file whose first verdict line differs from its last round is one of these:
  - a pull request's verdict file (Service-Desk 429; Personal-Org-Operating-Model 1, 24, 26)
  - kept-apart rounds (Service-Desk 328, 343)
  - a file read round by round (Service-Desk S-009 `_plan-rounds-1-5.md` and `_critic-checks.md`, M3D)
  - a file that makes no event (Model-Lab Q-018-extract, Q-018-rules)

The scripts are in `/tmp/claude-0/-home-user/5b456249-9cca-58d6-b29c-c61ceb6fa566/scratchpad/` (`match26.py`, `sweep23.py`).

## Remaining open questions
Numbers 6, 7, 8, 9 and 11, unchanged. Questions 22 to 27 are answered.
