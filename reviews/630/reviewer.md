Verdict: PASS
Outcome: This can go to the owner. Frozen plans and registered experiments show their record's own word, and nothing else on the timeline changes. The four faults I found in round 1 are mended, and the code is the same as I reviewed then. One sentence in the pull request should be completed before the merge (point 1 below).

**Reviewed:** #630 at a16f8c02 against main 21375b97. Round 1 (reviews/630/_reviewer-round1.md) was on the first version of this branch. Its code findings and test results still count, because `src` and `tests` are identical in both.

## The four faults from round 1
| Fault | Now |
|---|---|
| S-034 was frozen without its plan review on file | Mended. `plan.md` is filed in 1a1ebaa1, and the freeze follows in 7730fee0 |
| L-0211 named S-034 before the freeze | Mended. It is entered after the freeze, in d405d687 |
| `src/joined.json` was outside the scope | Mended by L-0214 |
| The pull request gave the wrong reason for the 21 steps still "Unknown" | Mended in its text and in L-0214: 12 have no word, 9 have one that the desk doesn't read |

On GitHub's own run at a16f8c02, the only governance check still failing is the one waiting for this file. The build and the pull request text checks pass.

## What I tried to refute this time
- **What the overwrite changed.** Compared with the old branch's end (fe17b66d), five files differ: `plan.md` is added, S-034 gains one sentence, L-0215 is new, and the two digests list it. L-0211 to L-0214 are word for word the same. The three code commits are the same commits.
- **Nothing is lost or backdated.** The old commits are on GitHub in `claude/happy-hypatia-m52noj`. The new commits carry their own times, 21:43 UTC.
- **`plan.md` is the review that passed.** It is identical to round 2's review, which passed draft 2. I compared draft 2 with the frozen text. Beyond the freeze's own status lines and the owner's answer, only that review's three wording points changed. No reviewer has read draft 3 as a whole; S-034 itself says which draft passed.
- **The record tells it truly.** L-0215 and S-034's new sentence match the commits. L-0209 still gives the old wrong reason, as a ledger that is never edited must, and L-0214 corrects it. The design review's N3 repeats that reason.

## Should be corrected before the merge, in the text only
1. **"Unknown" can linger in all three projects, not just Service-Desk.** The pull request says "until Service-Desk's list job moves to this code". The jobs of Model-Lab and the operating model also run older code, and 79 of the 115 steps are in the operating model. I missed this in round 1.
   - Suggested words: "Until each project's list job moves to this code, your phone may still show 'Unknown' on these steps. It can come back when the phone fetches a new ready-made list."
   - The rest of the text agrees with the record and with what I measured.

## The code, from round 1
- **True words:** I compared all 115 changed steps with the file as it stood at that step's commit. None is wrong. They are 34 in Service-Desk, 2 in Model-Lab and 79 in the operating model.
- **Nothing else changes:** ids, order and numbers are the same in all three real lists. The list version stays 1, as the owner allowed (L-0209).
- **Older lists do no harm:** at worst they show "Unknown". The weekly comparison passed on six real lists with no differences.
- **The keyboard's place:** this build kept it in 108 of 108 tries in a real browser. Main lost it in 18.
- **Tests:** of 2,616 desk tests, 2,605 passed, 5 were skipped and 6 failed. Those six are timing waits that fail on a busy machine; alone, all 21 tests in that file pass. The locked checks I ran gave no new failure against main.

## Known, and not blocking
- **13 steps are still wrong.** They are the 9 drafted plans and 4 Model-Lab source checks. If the weekly sample draws one, it counts as wrong (L-0214). The owner should hear of them again when M7 is offered.
- **One assumption in the code** (`wordThen` in src/lib/recordevents.js): it trusts today's "draft" or "registered" even if the file changed since. It is wrong nowhere in the three projects.
- **s031-glass-icons** is sometimes red, on main too. It is most likely a race in the test, which I have not proven.
- **Keep the backup branch.** The design review and round 1 name commits that now exist only there.

## Not checked
- An iPhone, or VoiceOver.
- The timings, which are the Builder's.
- Most of the locked S-018, S-020, S-031 and S-032 checks. S-025's ran past my time limit.
- The conversation in which the owner said yes to the overwrite. I read only what L-0215 records.
- Whether S-034's plan is a good one. That was its plan review's work, and its build comes later.

**Open questions:** none.

I changed nothing in any repository. My scratch copy is deleted.

