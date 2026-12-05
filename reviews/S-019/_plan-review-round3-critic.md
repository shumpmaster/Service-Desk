# S-019 plan review, round 3 (draft 3, b874769d): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Critic, read-only, 00:15 to 00:19 UTC, in a checkout without docs/briefs/ and docs/reports/, on the focused brief docs/briefs/P-005-S-019-critic-3.md. Its return follows unchanged. Its verdict is FAIL; this is round three, so the plan stop rule applies (the owner's lever 4 keeps it: decisions/questions/P-005-pace.md).*

---

Verdict: FAIL
Outcome: Draft 3 fixes B1 and B2 and all nine notes, but the new interim rule on alerts (the "meanwhile" that applies until the owner answers open question 28) is not carried through: AC23 and M8's reading still say every waiting step is sent, J5 builds its deploy list differently from J4 and open question 28, and a locked test that is said to stand now contradicts AC18. Each of the three blocking faults can be fixed with a few words and none changes the meaning draft 3 intends, so under lever 4 the diff can confirm them.

I read the spec at /tmp/claude-0/s/639346606870/scratchpad/wt-s019/specs/S-019.md (draft 3) and the code and records in that checkout. I changed no file.

## Findings

**1. BLOCKING (small): AC23 and M8's reading still promise that every waiting step is sent, against the new interim rule (S-019.md:279, :273).**
- AC23's last sentences now say that, until open question 28 is answered, two kinds of waiting step are not sent: a pull request the automatic job may still merge, and a deploy run in a project not marked `deploysNeedOwner`.
- The same criterion still opens "When a step is on the waiting list, then the first run … sends the owner's phone a notice naming it". It also still says "Every waiting step a run reads has been notified, by that run or an earlier one; there is no exception that leaves one never notified" (:279).
- The new rule leaves exactly such steps never notified: a pull request the job merges, and a deploy in a project with no mark.
- M8's reading (:273) says "every step on the waiting list … is sent to the phone by name". It lists four narrowings, "chosen on purpose and not hidden", and the owner accepted that reading whole (P-005-s011-m8-reading.md). The new rule is a fifth narrowing that the reading does not list.
- J5 repeats the claim at :518: "So a step is sent by the first run that reads its project and finds it waiting".
- A check writer meets two opposite expectations in one criterion.
- Fix: name the open question 28 exception in all three places, and add it to M8's reading as a fifth narrowing that follows the owner's answer.

**2. BLOCKING (small): J5 takes its deploy entries from a different source than J4 and open question 28 say, and its "notified set" (the steps already alerted) is left unclear (:518 against :517 and :815).**
- Open question 28 says both rules are "applied by the route alone to J4's one list" (:815). J4 says the same: the route applies them "to what it takes from it" (:517).
- J5 instead hands on "every run waiting on a deploy approval in a project marked `deploysNeedOwner` … in place of J4's deploy entries" (:518). Today's sender gathers those as every run whose status is `waiting` (src/notify/collect.mjs:307-317).
- J4 holds only runs that await the owner's review, where the owner is a required reviewer (:517, :815).
- A run sent under J5's wording but not on J4's list has no `changed_at`. It is also not in `notified`, which J5 defines as "every entry of that project now on the waiting list", so it would be sent again on every run.
- The same definition, read literally, puts a held-back pull request into the notified set. That contradicts J5's own "A step so left out is not handed on, so it is not in the notified set". Read literally, a pull request would never be sent once the job leaves it for the owner, which is the second half of ruling A in P-001-notify-job-merges.md:1.
- The new J5 test cases do not include that pull request, the one the job leaves for the owner.
- Fix:
  - Make J5 a filter on J4's deploy entries, as open question 28 and J4 say, and drop "in place of".
  - Word `notified` as the steps sent plus those already in the set.
  - Add a test case: a pull request held back on one run, then left for the owner and sent on the next.

**3. BLOCKING (small): the locked AC18 test is said to stand, but it contradicts AC18 as changed (S-019.md:586, :600; tests/acceptance/S-018/d3-j4-waiting.test.mjs:121-147).**
- That test requires home's rows and Needs you's rows to equal every entry of J4's list in rank order (:127-130).
- AC18 now says the timeline's rows hold only the six kinds S-018 named, while the counts hold all nine (:274).
- The locked-check list names d3-j4-waiting.test.mjs :77-90, :149-172 and :194-201 only, and says the rest stands (:586, :600).
- The test loops over every cases/d3-j4 file, several of which hold hold-card paths. Any case with one of the three new kinds waiting, including the nine-kind sample S-019's J4 test adds, fails it.
- Fix: list :121-147 as changed. The rows compare against the six kinds; the badge, pills and sentence compare against the whole list.

**4. Non-blocking: open question 28 states only half of the deploys ruling (:815).**
- P-001-notify-deploys.md:1 covers both "notifies the owner" and "counts as waiting on the owner on the desk now", and "if another project adds deploys, it is put to the owner again".
- J4 lists a later project's deploys on the screens and in the counts under every choice, wherever the owner is a required reviewer. Only the phone follows the project mark.
- S-018's freeze approved J4's deploy kind, so this is arguably settled. But open question 28 presents the ruling as being about sending only, and the owner cannot see that the screen half is already treated differently.

**5. Non-blocking: open question 33 (ii) lists the secrets each repository would copy as the push key, the subscription and the state key (:820).**
- The sending step also holds DESK_VAPID_SUBJECT and DESK_BILLING_TOKEN (.github/workflows/desk-notify.yml:93, :96).
- Whether a billing token would be copied into each private repository is a credential fact the owner weighs. Say so, or say it is not needed.

**6. Non-blocking: a portfolio queue card's `name` is not stated (:220, :517).**
- J4's `name` comes from the card's gate in S-009's form, and the spec says a portfolio card's name "need not take S-009's form".
- Yet J4's test checks the `id` and `name` of "a card in the portfolio's queue/". Give the name, for example "Decision card", or say the sample takes S-009's form.
- The rest of N7's text checks out: src/lib/portfolio.js:67, :68 and :70 are quoted correctly.

**7. Non-blocking: open question 36's interim line is narrower than its own facts (:823).**
- The facts say AC40 also uses "Yours" and "By proxy", and that "Your ruling" names a part.
- The interim line names only AC3, AC8, J2 and "Who decided". Add AC40, and the places "Your ruling" is used.
- The v56 citations are right: timeline-v56-craft.html:8704-8705 holds every rewrite the question quotes.

**8. Non-blocking: citation drift in AC63 (:313).**
- AC63 cites rule0.mjs:21-22, but the j22.js import is at rule0.mjs:19-20.
- The list of 17 files is otherwise exact: I traced every src/notify import and every src/lib import of an import.
- None of those 17 files imports `node:`, reads `process.env` or calls the global `fetch`. usage.js uses only the `fetch` its caller hands it (:64-67, :106).

## Focus items 1 to 3 (the rest)
- B2: fixed. The cron (desk-notify.yml:30-31), the one job (:48-49), `includedMinutes: 3000` (src/config/projects.json:10) and the 8,640 and 17,280 minute figures all hold. Each choice now carries its own facts on spend and privacy.
- B1: fixed as to the question itself.
  - Both ruling lines and More's words (MoreSheet/README.md:5) are quoted exactly.
  - Open question 28 says (i) reverses ruling A, the interim rule follows the standing rulings, and AC23's last sentence follows the answer.
  - The faults it carries into AC23 and J5 are findings 1 and 2.
- AC18 and the portfolio cards hold, apart from findings 3 and 6.
- Open questions 29 to 35 and 37: each is a real choice, says what holds meanwhile and recommends nothing. Apart from findings 4 and 5, I found no hidden fact that decides an answer.

## Round 2's findings
- B1: fixed (:815, :279, :518); the faults it brings in are findings 1 and 2.
- B2: fixed (:820); one small gap remains, finding 5.
- N1: fixed (J11 :524, :731, :827).
- N2: fixed (:696, :698, open question 29 :816).
- N3: fixed (:824).
- N4: fixed (:823); its interim line has a small gap, finding 7.
- N5: fixed in AC18 (:274); the locked-check list was not updated, finding 3.
- N6: fixed (:822).
- N7: fixed (:220); the name is still missing, finding 6.
- N8: fixed (:313); the 17 files are verified, with one citation drift, finding 8.
- N9: fixed. AC57's first sentence no longer names the three kinds, and "approves in Design" and "whichever route the Design chooses" are reworded in place.

No finding implicates an earlier check of mine (D-050). Findings 1 and 2 are in kept lines that only the draft 3 interim rule contradicts, so earlier rounds could not have seen them.

## Open questions
- Lever 4 says small faults at round two or later are fixed and confirmed by the diff, but also that "the stop at round three holds". Does a round 3 FAIL on small faults only count as the third failed round for the stop rule? That is for the Chief of Staff to rule. I judge all three blocking faults small and with no change of meaning, provided finding 2 is fixed by making J5 match open question 28 and J4, not the other way round.
- Should AC41's interim rule keep counting pull requests the job merges itself as V8 misses, since ruling A says they should not notify? Open question 28 states this openly, so it is not a fault, but it will lower V8 once open question 29 is answered.
