Verdict: FAIL
Outcome: The code is ready and no test M7 owes is on the red list, but L-0126 gives four of M8's tests a false reason, and the card's draft leaves out things L-0124 says it must name.

These are wording faults only, and no code or test needs to change. I judged 3c341b86..a6f78762. If the corrections below are made as worded, I need only read them. After that, the one condition left is that the full run ends with every red test on L-0126.

## Must be fixed before the push or the card

**1. L-0126 puts four of M8's tests in the wrong group.**
- The four J9/AC26 tests (`shown`, `stopped`, the log's lines, the prefilled link) are under "After graduation", described as work "no milestone of the plan holds".
- AC26 is at specs/S-020.md:473, under "What needs the owner (D3; M8)" (:463). "After graduation" starts only at :506.
- The sort the entry cites counts 32 after-graduation tests, not 36. The difference is exactly these four.
- Left as it is, a ledger entry nobody can edit would say M8 does not owe the device log.
- **Fix:** move the four to M8's group and make the counts 31 and 32. Name the device log in M8's reason and take "the desk's own log" out of the other. The total stays 68.

**2. The card's draft does not name all of L-0124's six items.** L-0124 says the card "names the six by name as not met yet". Missing from the draft:
- **Who wrote the record** (AC3). Only "Your decision" is there.
- **The phase pill that does not follow the list** (AC9). The number is cited, but the thing is not named.
- **The corner mark** (AC5). It is ticked as done, and both kind-marks reviews support that. Say it was one of the six and is now in.

**3. The card leaves out two gaps the Design reviewer asked to have added** (reviews/P-005/_design-reviewer-m7-kind-marks-round1.md):
- A finished research row's icon looks like a plain circle. This sits under the ticked "Each event's own icon" (AC4).
- A pull request waiting on the owner has no waiting mark on its list row (AC8).

**4. The two things you said you would name are not in the draft yet.**
- ac87's test edit, which sits only in merge commit ec80a437.
- L-0121's two test corrections, repeated in the S-018 and S-019 copies.

**5. The card's first source is a file the merge will not contain.** docs/handoff/2026-12-21-chief-of-staff-p005-51.md is not on main or in this range. I found it only on origin/claude/chief-of-staff-p005-szu0n7. Land it first or cite another record.

## What holds

**Nothing but records changed**
- src, tests, specs, governance, .github and AGENTS.md are identical to 3c341b86.
- Only docs/LEDGER.md and docs/DIGEST.md were modified. The rest are added records.
- These checks are OK: ledger (append-only against main 626502af), digest, scope and surface guard.
- The second audit, both kind-marks PASSes and the Design reviewer's first-merge PASS are present.

**L-0125 is now true to the code**
- The head commit is no longer claimed as kept.
- Portfolio histories are limited to waiting cards and questions.
- All three missing stores are named.

**L-0126 against the last full run** (`final/out2`: 580 tests, 68 red)
- All 68 red tests are on the list, and every listed name is red.
- Each name matches one red test, except the AC40 pair, which is marked as two.
- Three names (AC24, AC53, J17) also match an older skipped copy. That does no harm.

**No listed test belongs to M7.** I read the failure messages of the likely ones:
- **AC53:** fails only because no handover is listed.
- **J17:** fails only for More's spend, ceiling and usage, and home's handover flag.
- **J6 and AC21:** the ones left are buttons the timeline does not draw, which are M8's.
- **The audit's six items:** none has a red test on the list. The locked tests don't catch those gaps, so a run that matches the list does not show M7 is met.

**S-021's J1 to J3: known and right, not a missing marker.** L-0108 corrects L-0106 by name: they belong to M11 (specs/S-021.md:7), and nothing at M7 builds them. It lists exactly the eight warnings I got: S-020 J8, J9, J10 and J12, S-021 J1 to J3, and S-026 J1. On the card, cite L-0108 with L-0106.

**The card's form is right.** It opens with a plain "What this means for you" paragraph, leads with what is unfinished, and has no trailer-like ending. Its red-test count (67 and 1) is correct.

## The condition still open
The second full run (`final/out3`, on 6bcd64a4, the same tree as 3c341b86) had not finished. At my last look it had 29 red tests, none of them new compared with the last run. It must finish all 580 tests with no red test outside L-0126.

## Not blocking
- The card says "try it on your phone from the preview". The preview deploy also waits for the owner's approval (.github/workflows/desk-deploy.yml:46), so say so.
- The Design reviewer notes two points inside M7's criteria that nobody has been given: controls under 44 px (AC17), and no push motion when a project opens (AC9). They need a fix or a ruling before M7 is accepted, not before this merge.

## Open questions
None for the owner.

I changed no repository file and removed my worktree. Nothing here came from memory.
