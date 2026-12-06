# S-019 plan review, the one confirmation review (draft 4, 7292f0e2): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Critic, read-only, 02:01 to 02:04 UTC, in a checkout without docs/briefs/ and docs/reports/, on the focused brief docs/briefs/P-005-S-019-critic-4.md. The owner chose this review after round 3's FAIL (L-0071). Its verdict is FAIL, so it goes back to the owner by the plan stop rule. Its return follows unchanged.*

---

Verdict: FAIL
Outcome: Draft 4 fixes all three of round 3's blocking findings, settles notes 4 to 8 and writes in answers 28 to 37 faithfully, but the weekly V8 count it adds (AC41, run "as soon as the week ends") runs before that week's device log can exist, so every week it would count no step as shown and its V8 figure would be wrong by construction.

I read my brief, the spec at /tmp/claude-0/s/639346606870/scratchpad/wt-s019c/specs/S-019.md (draft 4), /tmp/claude-0/s/639346606870/scratchpad/wt-s019c/experiments/P-005-E1.md, /home/user/Service-Desk/reviews/S-019/_plan-review-round3-critic.md and /home/user/Service-Desk/decisions/questions/P-005-s019-stop-and-open.md. I also checked src/lib/waiting.js, src/notify/rule0.mjs, src/lib/usage.js and .github/workflows/desk-notify.yml in the checkout. I changed no file.

## Findings

**1. BLOCKING: the weekly count runs before the week's device log can be committed, so V8 cannot be measured as the spec intends (S-019.md:382, :388, :329, :569, :572, :745, :858; the draft 4 change list at :86).**
- AC41 (:382) says the count runs "once a week, as soon as the week ends, for that week", inside the alert job, and reads the device logs under value/P-005/.
- J9 (:569) and AC26 (:329) say the device log is committed by the owner through a link for "the last complete week", which "never offers the week in progress". So a week's log can only land after that week ends, on whichever later day the owner uses the link.
- AC41's own rule (:388) then applies at every run: with no device log for the week, no step counts as shown, and every step not sent within 5 minutes is a miss with the cause "no device log". That includes every step the new filter leaves out on purpose, and every step answered before any run read it.
- The count cannot simply run later. The sealed records are kept 7 days (desk-notify.yml:106; :745), and at the week's end the first records of that week are already about 7 days old. Even running at once may miss the earliest notice lines, which then also read as not sent.
- Nothing in the spec re-runs the count once the log lands. J12 (:572) takes its totals from this one run.
- Line :858 says this answer means "the count runs, inside the job, so V8 is measured". As written, it is not measured.
- The owner's answer chose where the count runs, not when. The timing, item 4(b), is the Definer's, and it breaks against AC26 and J9.
- Any fix is a choice, so I judge this a fault of meaning, not a small one. Two possible fixes, for example: raise the artifact's `retention-days` (the workflow is now in the areas touched) and run the count after the week's log lands; or have the count wait for the log and state what happens to records past their keeping.
- D-050 flag: this fact was already true of draft 3's open question 29, choice (i), which stated the 7-day reach but not this clash. Round 3, a Critic check, said it "found no hidden fact that decides an answer" for questions 29 to 35. This finding implicates that earlier Critic check.

**2. Non-blocking: the deploy filter in a marked project is narrower than draft 3's question said (:564 J4 (a), :565, :857 against :870).**
- Draft 3's question 28 said that under keeping the sender's differences, a waiting run would be sent in a marked project "whether or not the owner is a required reviewer".
- Draft 4 hands on only J4's deploy entries, which exist only where the owner is a required reviewer. Its test sends no run that is outside J4's list.
- This is the fix round 3 asked for, and it matches the prompt the owner actually answered: "(a) a deploy, unless its project is marked…", a skip only. So it is a fair reading.
- But it changes behaviour from today's sender. The ruling at :857 should say so in one line.

**3. Non-blocking: the kept question texts are said to have had their "Meanwhile" replaced, but the words are still there (:855, :869 against :870 to :879).**
- Each kept question still ends with its "Meanwhile" sentence. Both lines should say instead that each one is superseded by its ruling and kept only as it was put.
- No criterion reads them, so nothing hangs on this.

## Focus item 2: each answer as written in (one line each)
- S: the three fixes are in, notes 4 to 8 are answered, and a FAIL goes back to the owner (:257, :856).
- 28 (ii): faithful. "The alert route's filter" in J4 (:564) is applied by the route alone, adds no entry, and every other taker takes the whole list. AC23 (:326), M8's reading (5) (:320), J5 (:565) and AC41 (:400) all carry it. The "held or being recorded" questions match waiting.js:83, :92, :101. The Meanwhile is gone.
- 29 (i): faithful as to place, the count inside the job with totals only (:382, :400, :572, :303, :333). Its timing is finding 1.
- 30 (i): faithful (AC38 :359).
- 31 (i): faithful (AC62 :334).
- 32 (i): faithful. AC40 (:374) and AC41 (:386) list the three apart. E1 is re-pointed (E1 lines 3, 13, 21, 26, 28, 30 and its amendment note at :49) and its rule is unchanged.
- 33 (i): faithful. One read-only key of the job's own, a Service-Desk secret separate from the desk's read key (:326, :565, :359, :776, :662). No secret is copied elsewhere (:862).
- 34 (i): faithful. The design stays frozen, the three kinds are drawn with existing parts outside the Words sheet and KindSheet, until the M9 and M10 spec (:330, :306, :321, :323).
- 35 (ii): faithful. The start address and a bare open land on `#/t/`. `#/` opens the core home, reached by one link. Both are tested (:291, :573, :645). The owner's two answers and the reading of them are quoted exactly (:291, :864).
- 36 (ii): faithful. v56's words cover the whole family, the label "Waiting for your decision" and the state "Waiting on you". No state, colour or rule changes (:267, :269, :562).
- 37 (i): faithful (J2 :562).
- F: the status stays `draft` and freezes on a PASS (:3, :9, :867).

## Focus item 3: the lines whose meaning changed (:82 to :102)
- Each matches the records cited and the owner's answer, can be tested, and fits the rest of the spec, with one exception: AC41's "as soon as the week ends" and its reading of the device logs (finding 1).
- AC18's rows now equal the count again, and draft 3's count above the rows is gone (:321). The locked-check list matches (:633, :635, :636, :640, :643, :645 to :647).

## Focus item 4: where the Definer went beyond the answers' words
- (a) The three new kinds drawn with the `other` icon, PriorityList, ShortCard, DecodedCard and Open on GitHub: a fair reading. Answer 34 (i) said "existing components and the desk's own words, decoded in plain words on their card". AC4's `other`-icon rule (:284) was written for events, so applying it to a waiting row's icon is an extension. It is still an existing part, and the Design reviewer checks it. Open on GitHub is the page today's desk opens (J6 :566).
- (b) The weekly count run as soon as the week ends: not a change of meaning the owner chose, but a choice that breaks AC41 against AC26 and J9. This is finding 1.
- (c) A portfolio card's name "not recorded" when its file name is not in S-009's form: a fair reading. It follows AC1, the name comes from records.js:30's form, and J4's test sample takes that form (:265, :564).

## Round 3's findings
- 1 (AC23, M8's reading, J5): fixed (:326, :320, :565).
- 2 (J5's deploy source and its notified set): fixed. J5 is now a filter on J4's entries and "in place of" is gone. `notified` is the steps sent plus the pairs already in the set still on the list. The new test cases are in, including a pull request held back on one run and sent on the next, and a run outside J4's list (:564, :565).
- 3 (the locked AC18 test): fixed. d3-j4-waiting.test.mjs:121-147 is listed as changed and dropped from the stand list (:633, :647).
- 4 (half of the deploys ruling): fixed. Both halves are stated (:857).
- 5 (the copied secrets): settled by answer 33 (i). DESK_VAPID_SUBJECT and DESK_BILLING_TOKEN are named as staying in Service-Desk (:862).
- 6 (a portfolio card's `name`): fixed (:265, :564).
- 7 (36's interim line): settled. "The owner's marks" names AC3, AC8, AC21, AC40, J1, J2 and "Who decided" (:267).
- 8 (AC63's citation): fixed. rule0.mjs:19-22 and usage.js :64-67, :86, :106 match the code (:360).

## Open questions
- Finding 1 needs a choice: how long the sealed records are kept, or when the count runs relative to the device log. That changes how V8 is measured, so I judge it the owner's under the stop rule, not a small fix the diff can confirm. Whether lever 4 could treat a one-line retention change as small is for the Chief of Staff to rule.
- Is today's sealed state cumulative, carrying old notice lines forward into each new artifact? If it is, the 7-day half of finding 1 goes away, but the device-log half does not. The spec says each run's record is that run's own artifact (:565), and I did not read src/notify/state.mjs past the spec's quote.
