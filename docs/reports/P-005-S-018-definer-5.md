# The Definer's return: S-018 draft 5 and the registrations (briefs docs/briefs/P-005-S-018-definer-5.md and -definer-registrations.md)

*Recorded verbatim by the Orchestrator (session_01QBwHGKTEFs33uZUc51nZ5x), 2 December 2026, with the harness's indentation removed. The Chief of Staff re-ran AC61's check on build/definer/S-018 at cbdd9d80 ("census check: 185 lines, every file placed once") and the surface guard on 097f1c4c..build/definer/S-018 (3 commits, one merge skipped, OK), and read E1's line 21. The owner-question difference it reports was sent back to the Definer (docs/briefs/P-005-S-018-definer-registrations-2.md).*

---

**In plain words.** Draft 5 of S-018 and the re-pointed experiment registrations are done. Both are committed on build/definer/S-018 and not pushed. Nothing changes what the timeline shows: no criterion's meaning, no event and no count moves. The two experiment registrations now name S-018, and the registrations test passes by hand. Three things need the Chief of Staff, none urgent:
- **Experiment E1's question row is narrower than the spec's.** E1 says a question's wait ends only at its answer record. The spec, since draft 3, also ends it at an operating-model answer file. E1 has not run, and I did not change its rule's meaning.
- **Three past operating-model questions would count as "still open".** They were answered inside a grouped answer file, so the count never sees their answers. None falls inside E1's 30-day window today. I stated this in the spec and chose nothing about them.
- **Round 4's JB stays with you.** The spec's "For the Chief of Staff" line is unchanged.

## Six-part contract
- **Changed:**
  - `/home/user/wt-definer-S018/specs/S-018.md`
  - `/home/user/wt-definer-S018/experiments/P-005-E1.md`
  - `/home/user/wt-definer-S018/experiments/P-005-E2.md`

  Commits:
  - 293a6e2e: merge of orch/P-005-S018, `--no-ff`, as definer, with session `-5`.
  - fd612358: draft 5 of the spec, session `definer-S018-5`.
  - cbdd9d80: the registrations in their own commit, session `definer-S018-reg`.

  All are by `definer <definer@agents.invalid>`, with `Spec: S-018` and an `Outcome:` line.
- **Why:** round 4's non-blocking findings (`reviews/S-018/plan.md` at 097f1c4c) and the two briefs, `docs/briefs/P-005-S-018-definer-5.md` and `docs/briefs/P-005-S-018-definer-registrations.md`.
- **Verified:** AC61's check, the spec's one-line command, ran at Service-Desk main 5e79492d with item/P-005 at 3a2f80d7. Output: `census check: 185 lines, every file placed once`. J11's test was run by hand (below). `git status` is clean.
- **Undone:** not pushed. JB is the Chief of Staff's.
- **Needed outside my surface:** the Chief of Staff's decision on the three points above, then the freeze gate.
- **Open questions:** questions 6, 7, 8, 9 and 11 remain, unchanged. No new ones.

## Findings (S-018 line numbers)
- **JA, round files cited where they now live.**
  - The Plan review section (:109) cites rounds 1 to 3 at `reviews/S-018/_plan-review-round1.md` to `_plan-review-round3.md`, and round 4 at `reviews/S-018/plan.md` (PASS, JA to JE non-blocking, at 097f1c4c).
  - I swept every citation of a round's file. The change-note headers that cited `plan.md` at :71 and :92 (drafts 3 and 4), and draft 2's notes at the line now numbered :58, now say "now kept as `_plan-review-roundN.md`".
  - No event or count changes.
- **JC (:270):** S1 now reads "an optional bracket and an optional `:` and `*`". This is the reading draft 4's count already used, so no event or count changes.
- **JE (:275):** a cold reading's kept rounds now also include `critic.md`'s rounds, in a folder that J1 (xiii)'s title tests tell is a cold reading. I confirmed that none of the eight answer records has a `reviews/<name>/` folder on main. No event or count changes.
- **JD (AC40 at :213, PO-F05 at :826):** both now state that a past operating-model question answered inside a grouped answer file has no `_owner-answer-q<nnn>.md`. AC40 therefore counts its wait "still open", while J4 stops listing it once its question file is gone. This follows how the spec already treats P-001-launch-gate-1. It states what the rules already give, so no event changes and no count is chosen.
- **What changed from draft 4:** a new section at :70, one line per change, each marked "No meaning change".

## JD figures
I fetched the operating-model repository's full history (`git fetch --unshallow`) and read every tree on main's first-parent line up to ee16621.

| What | Count | Which |
|---|---|---|
| `questions/Q-<nnn>` files that were ever on main | 12 | |
| With an `_owner-answer-q<nnn>.md` | 9 | Q-026 to Q-031, Q-033 to Q-035 |
| Without one | 3 | Q-005, Q-022, Q-025 |

The latest of the three, Q-025, reached main on 24 October 2026. E1 has not run, and its window is the 30 days before its helper starts. So for any run starting on or after 24 November 2026 (today is 2 December), none of the three falls in E1's window or counts in V7's baseline as still open.

## Registrations: changed lines, before → after

**E1 (`experiments/P-005-E1.md`):**

| Line | Before | After |
|---|---|---|
| 3 | `spec: specs/S-017.md (J11, AC40)` | `spec: specs/S-018.md (J11, AC40)` |
| 13 | `## Rule (fixed before the run; S-017 AC40 uses the same rule)` | `... S-018 AC40 ...` |
| 26 | `(decisions/questions/P-005-s012-pr-return.md; S-017 AC40)` | `...; S-018 AC40)` |
| 28 | five citations: `(S-017, "Words used throughout")`, `(S-017 AC40, "Who decided")`, `(S-017 AC40)`, `(S-017 J4, AC59)` and one more | each S-018, same section |
| 30 | `by the owner's answer to S-016's open question 14, choice (i) ... S-017 AC40, owner question` | `by the owner's answer to open question 14, choice (i) ... S-018 AC40, owner question` |

On line 30, the decision record `decisions/questions/P-005-s016-choices.md` still names where question 14 was put.

**E2 (`experiments/P-005-E2.md`):** only line 3 changed, `spec: specs/S-017.md (J1, J11)` → `spec: specs/S-018.md (J1, J11)`. Its result and run history are untouched. E2 still cites S-015 on lines 14, 19 and 24 (`S-015 J4 and AC46`, `S-015 J4`). Those are in the text the run used, not the spec it registers under, so I left them. J11's test does not check E2's rule lines.

**Differences from S-018, reported and not changed:** E1's owner-question row (Ends: "the first main-line commit holding its answer record") does not include the S-018 AC40 end added in draft 3: the `_owner-answer-q<nnn>.md` file, in a project that keeps no answer records. Adding it would widen E1's rule, so it goes back to the Chief of Staff. Rule (d) of "Who decided" (ledger rulings) ends no wait, so E1 line 28 still says what AC40 says on who acted for the owner.

## J11's test, by hand
1. Line 3 of each registration names `specs/S-018.md`: E1 pass, E2 pass.
2. E2's output names a row for each of J4's six waiting kinds (card, question, gate, pull request, deploy, handover; E2 line 19): pass.
3. E1's rule says what AC40 says:
   - On the proxy: "Who decided" (line 28), pass.
   - On unknown offsets: `-00:00` listed and left out of the medians, with a count (line 28), pass.
   - On pull requests: "any moment while it was open" (line 26), pass.
   - On the handover kind: "is not timed" (line 28), pass.
   - On an owner question with no file: "asked only in a session; no question file", untimed and out of the medians (line 30), pass.
4. E1's output (line 33) has the list of untimed waits, each with its reason: pass.
5. E1's rule lines 13 to 30 cite S-018 (8 citations) and no S-017, S-016 or S-015: pass.

The test passes. The owner-question difference above is not something the test checks.
