Verdict: FAIL
Outcome: The round adds the sheets, the reader and Words without a new kind of read and breaks no test that passed, but its own code fails locked AC57 checks and does not meet AC51.

**Process notes**
- The checklist my instructions point to, docs/archive/OPERATING_MODEL_v2.5.1.md §12, does not exist, and neither does ledger entry L-0112. The repository runs operating model 3.10.1 (governance/OPERATING_MODEL_VERSION). /home/user/Service-Desk/docs/handoff/2026-12-07-chief-of-staff-p005-47.md:37 already records this. I followed the brief, /home/user/Service-Desk/docs/briefs/P-005-S-020-sheets-review-1.md, instead.
- The rule that a PR body must open with "What this means for you" does not apply: there is no pull request, only two local commits.
- Both commits (5401afdf, 29dcbd5f) are authored as builder, carry the Agent-Session, Spec: S-020 and Outcome trailers, and have no co-author or model lines.
- I did not read docs/reports/.

**What I ran**
- I made clean copies of 225de94f and 29dcbd5f under /tmp/claude-0/s/314175813734/scratchpad/rv12/ (base, head) with `git archive`, and put S-024's locked checks from wt-item into each copy. I deleted those S-024 copies afterwards and emptied TMPDIR after each run.
- wt-review is untouched (`git status` is clean).
- Every run used S018_CLONES=/home/user. Outputs are in /tmp/claude-0/s/314175813734/scratchpad/rv12/{base,head}-{S-024,S-023,S-020,desk}.tap.
- Locked runs, compared by test name (/tmp/claude-0/s/314175813734/scratchpad/rv12/cmp.py):

| Run | 225de94f (pass / fail / skip) | 29dcbd5f (pass / fail / skip) | Now pass | Newly fail |
|---|---|---|---|---|
| S-024 | 314 / 139 / 80 | 343 / 110 / 80 | 29 | 0 |
| S-023 | 306 / 139 / 80 | 335 / 110 / 80 | 29 | 0 |
| S-020 | 292 / 147 / 79 | 321 / 118 / 79 | 29 | 0 |

- `npm --prefix src test`: 1775 of 1775 before, 1797 of 1797 after. 22 tests are new and nothing regressed.
- `npm --prefix src run build`: PASS (55 page modules in step).
- `cmp`: src/lib and src/public/lib copies of tl-home.js, tl-page.js and tl-sheets.js are identical.
- surface_guard diff: OK, 2 commits checked.
- `v3_checks.py scope --base 225de94f`: FAIL with two flags, src/lib/tl-page.js and src/lib/tl-sheets.js (5401afdf). S-020's Areas cover both: specs/S-020.md:806 lists "src/lib/** (src/lib/api.js, …named among them)". The check reads the bracketed list as part of the path, the same tooling fault L-0088 recorded. Not the Builder's fault, but merging needs a ledger entry like L-0088, or a fix to the check.

**The ruling on timeline.js (L-0070)**
- There are four hunks: the import, deskWorld's `...pageExtras(repo, snap, pr)`, pageOf's handing-on of reader/runName/pullHead/version, and the `words` place.
- None of them changes pageForm, openBranches or what deskWorld reads. pageExtras (src/lib/tl-sheets.js:609-622) only reads data deskWorld already holds (snap.checkPages, snap.pulls.list, pr.head).
- Accepted.

**No new kind of read: confirmed**
- The reader only shows `m.files[path]`, the files the page already read (src/lib/tl-page.js:356-357). Any other file gets a short reader that says so (src/lib/tl-sheets.js:278-284).
- tl-sheets.js imports only tl-address.js and tl-home.js, and makes no fetch.

**Blocking findings**
1. **AC57, gate cards.** A gate's plain parts are looked for only in its queue card, `queue/<id>.md` (src/lib/tl-sheets.js:434). The batch 1 block is in the gate case file (docs/gates/…/design-gate-2-case.md). So locked check S-018/d3-ac57b-card.test.mjs:28 "AC57 S018-D3-AC57B-gate" fails ("idea is "not recorded", not the record's …") in all three runs.
2. **AC57, the handover kind.** `recordPathOf` returns null for a handover (src/lib/tl-sheets.js:430-435), and `decodedCard` (:486-503) ignores the end line's `snapshot`. So AC57B-handover fails: every part reads "not recorded" though the case's snapshot holds them.
3. **AC57/AC55, a question's choice words are cut short.** `choicesOf` keeps only the text before " — " (src/lib/tl-sheets.js:473). Locked check S-018/d2-j17-not-recorded.test.mjs:331 fails in the S-024 run on 7 choices, e.g. "At any moment while it was open" instead of "At any moment while it was open — a pull…".
4. **AC57, a trailing full stop is dropped.** `would_change` loses its final "." (src/lib/tl-sheets.js:494, `\.?\s*$`), so AC57B-question fails on that one difference.
5. **AC51 is not met on batch 1 session lines.** Locked check S-018/d2-j17-not-recorded.test.mjs:401 fails in all three runs:
   - J16 (src/lib/sessionevents.js, untouched by this round) does not read name, from_handover, handover_required, context_used or projects. So SessionName, Started from, the flag, the meter and It took all read "not recorded".
   - The handover card opens the handover the session started from (…p005-34.md) instead of the one it wrote (…p005-35.md).
   - The card shows no outlook, marks or snapshot parts.
   - At a session start, pagePlaces gives no "it took" or "session item name".
   - Separately, by reading the code:
     - "It took" has no time, and shows "not recorded" whenever a context share is missing, even when tokens are recorded (src/lib/tl-sheets.js:202-211).
     - "Read the handover" opens the plain reader, not the handover "decoded in the card map's parts" that AC51 and RecordReader v54 ask for (src/lib/tl-sheets.js:273-294).
   - Whether the J16 part belongs to piece 12 or to S-025 needs a ruling. As built, AC51 does not hold.
6. **AC13, a pull request's checks.** The spec asks for "the pull request and its checks each named (CheckList)". A pull request's sheet shows only its branch (src/lib/tl-sheets.js:352-358); CheckList is drawn only for a run event (:343-351). If the PR's runs are not in what the page reads, the sheet should say so rather than leave them out.

**Not blocking**
- **AC13, a run's session.** Locked check d2-j17-not-recorded.test.mjs:265 still fails, but only on the event read: eventreader gives a check run a session from a commit trailer. The sheet's own parts are right: the tag reads Run and the session and tokens "not recorded". This was failing before the round and is not the sheets' code.
- **Sheets on a page still "Checking".** A waiting step's sheet looks its entry up in the page's drawn waiting rows (src/lib/tl-page.js:376). On a page still "Checking <project>…" (S-023's copy of sd-2026-11-13, test d2-j17:311), the sheet address draws nothing and says nothing. This ties to piece 10's Checking state, which is with S-025.
- **A new name.** KIND_WORDS renames the check kind from "Check" to "Check run" (src/lib/tl-sheets.js:63). Neither the card map nor v56 draws that word.
- **Two names for one thing.** fileWords calls decisions/ files "Your answer" (:117), while the kind word is "Decision".
- **Choices list old words.** For gate cards, choicesOf also lists the "Also accepted, as before" words (build, re-aim, stop, approve, revise) as choices.
- **Reader top line.** The reader's top line shows no "who wrote it and when", and "Open on GitHub" uses the page's head as "the version read" rather than the record's own `@version`.
- **The ? button.** It is drawn in the design: Glossary README:5 ("a ? in home's capsule") and v56 :8849-8850 (.pw-qbtn inserted in .hm-band .capsule). The build sets it as a free-standing circle at the header's top right (src/lib/tl-home.js:323; timeline.css, `.tl-qbtn`), because home has no capsule yet. It is not a new element; whether the placement is acceptable is the Design reviewer's call.
- **Dotted words.** A dotted word opens #/t/words without lighting its entry (Glossary README:5), and closing the Words sheet always returns home.

**Names: PlainTitle and the card map's glossary**
- Codes come after plain words in grey on every sheet and on the reader.
- There is no "plan review", "Definer" or "user representative" in drawn words.
- The Words sheet uses "Scheduler (the Orchestrator)", which is the card map's own wording (README:63) and what v56 draws. But the locked check s020-d2-ac12-13-53-56-words.test.mjs:112 rejects "Orchestrator" anywhere in plain words. That check does not visit #/t/words today; it will once More's Words is checked.

**The Words order: which of the three the spec supports**
- AC53 (specs/S-020.md:450) says "the card map's entries for strike, tests, automatic checks, the stop card and who does the work, in the card map's order". Those words support the card map's order, docs/design/cards/README.md:45-69: Tests (:50), Automatic checks (:51), Strike (:54), Stop (:56), Who works (:63).
- The locked check (s020-d2-ac12-13-53-56-words.test.mjs:124, and S-018's copy at :135) wants the order the sentence lists them in: Strike, Tests, Automatic checks, Stop card, Who does the work. That is not the card map's order. It also wants the literal words "AI sessions" (:122), while v56 says "an AI assistant (a Claude session)".
- The frozen Glossary (timeline-v56-craft.html:8664 with :11921-11934 and :12019-12048) draws a third order: Who does the work first, then Stop card, Strike, Tests, Automatic checks. The Builder drew this faithfully (src/lib/tl-sheets.js:552-589).
- So the spec's words support the card map's order. The locked check contradicts the spec, and the spec contradicts the frozen design. That is a question for the spec writer and the owner, not a fault of the Builder.
- In the same way, locked check :145 wants J4's names ("Design gate") in the Words sheet, which the frozen list does not hold.

**Open questions**
1. Does J16's reading of batch 1 session keys (src/lib/sessionevents.js), and so most of AC51, belong to piece 12 or to S-025?
2. The Words order and the "AI sessions" wording: the card map's order (the spec's words), the locked check's order, or v56's? This needs a ruling or a spec change, and possibly a correction to the locked check.
3. "Orchestrator" in the Words sheet: the card map allows it, but locked check :112 forbids it wherever it looks.
4. Should a pull request's sheet name its checks from what the page has already read (runs matched by head branch), or say they are not read until S-025?
5. The scope flags need a ledger entry like L-0088 (or a fix to the check) before merging.

I did not do the Design reviewer's part of the brief (rendering at both widths and themes).
