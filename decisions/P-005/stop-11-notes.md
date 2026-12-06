# Chief of Staff's notes — P-005 stop-11 (the stop rule on the locked checks of spec S-019)

**Recommendation: `checks-wrong`.** A new spec replaces S-019, carrying it forward, and adds what the checks must hold. It goes back to the Definer, then a plan review, then your criteria answer, then a fresh set of checks and their review. The rounds reset. It is not a strike against anyone. A stop card is never answered by proxy.

## In plain words
The tests the builder will be held to failed their review three times, so the work stops and the choice of how to restart is yours. The first round was wasted: after your `retry` on card 10, the pipeline gave the reviewer generic instructions, so it re-reviewed the spec instead of the tests. The second round found real gaps, and the test writer fixed all of them. The third round found three more. Some tests are skipped and still show green when the repository copies they need aren't there. One test accepts any failure. One watcher has never been shown to catch anything. The spec itself is sound. These are gaps in how the tests guard it. The pipeline gives the tests no more rounds without a new spec, so I recommend `checks-wrong`. A single re-check (`confirm`) would see the same tests and fail. Nothing here is irreversible.

## Your choices
- **checks-wrong (recommended).**
  - Brings: a new spec, S-019 carried forward, that names the three things the tests must hold (below), with fresh rounds.
  - Asks of you: the criteria answer on the new spec, as for S-019.
  - Costs: about a day of the pipeline's time before the Builder starts on M7. There is no strike.
  - Can be undone: yes.
- **criteria-wrong.** It works the same way and also carries no strike. It is the wrong label: your criteria aren't at fault, the tests are.
- **re-specify.** It works the same way but counts a strike against the spec writer. The records show no spec writer's fault this time.
- **confirm.** One more review of the same tests, which would fail, because they haven't changed. The work would stop again, and `confirm` can't be used a second time.
- **re-scope** or **drop.** These close the timeline item. Nothing in the records supports that.

How sure: fairly. What would change it: if you hold that the spec should have named these test requirements from the start, `re-specify` fits as well.

## Why the work stopped
- Checks round 1 (14:52): the Critic was briefed by the generic ready-dispatch after card 10's `retry`. It reviewed the frozen spec, not the checks, and failed it. The test writer rightly changed nothing (docs/reports/P-005-check-author.md, 15:06).
- Checks round 2 (15:43, route checks-to-critic, run 47667926479): FAIL on five findings. The test writer fixed all five at 15:52 (6a808a59 on item/P-005). It also fixed a runner defect that silently dropped every test file after the first one that failed to load.
- Checks round 3 (16:11): FAIL on three blocking findings (reviews/S-019/_critic-checks.md on item/P-005):
  1. **AC40 can pass unchecked.** 22 tests go to TODO when `S018_CLONES` is unset, and nothing makes the gate run set it.
  2. **AC61's census allowance tolerates any finding.** It also tolerates the repositories being absent. The spec expects only one failure, from the first merge card or portfolio queue card (specs/S-019.md:62).
  3. **AC63's run-time probe has no positive control.** No planted read of a setting, a file or the network proves that it records a violation.
- The third failed round reached the stop rule (ROUTING.toml's third-fail route). Triage ran (16:23 to 16:29), and this card followed.

## What the new spec should hold (from round 3, for the Definer)
1. A gate or Build run where `S018_CLONES` is unset fails, rather than turning AC40's tests to TODO. The spec says who provides the three clones to that run (open point S19-12).
2. AC61's allowed failure names the single expected census finding, the first merge card or portfolio queue card. Any other finding fails, and so does an absent repository.
3. AC63's probe has a planted-violation case: one stub reads an environment variable, one reads a file, and one calls `fetch`. Each must be reported.
4. Non-blocking, which the Definer decides:
   - a floor that every file the spec names at :455 is in AC63's closure;
   - a ruling on whether AC63 also scans src/notify's own files (S19-13);
   - whether the hand list for AC62 settles round 1's K2-A (S19-14).
- Everything else in S-019 stands. Its plan review passed at draft 9, and checks round 2's fixes stay.

## Triage's return (triage/P-005.md)
- Triage was also briefed generically: its brief said "Feedback from earlier rounds: none". So it traced S-019's plan-review history, eight rounds closed at draft 9, instead of this checks chain.
- Its one finding on this chain routes the locked checks to the Check author, with the root cause "the checks pass vacuously". That is a route the stop rule does not offer without a new spec.
- It could not see that round 2's findings were fixed, and its recommendations on the gate case belong to part 42's open items.

## Who else contributed (disclosed)
- **The pipeline:**
  - A `retry` re-dispatches with the generic brief, which lost round 1.
  - Triage's brief carried no feedback.
  - Self-dispatch stopped twice after two holds on main's checks, so runs were started by hand with your yes.
  - The three faults are in handoff part 44 as tooling fixes for you to rule on.
- **The Chief of Staff:** part 43 flagged the bundle cap but did not raise it before the pipeline reached it. That led to card 10.
