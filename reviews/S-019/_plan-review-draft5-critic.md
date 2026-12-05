# S-019 plan review, the focused review of draft 5 (96981567): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. A fresh Critic, read-only, 02:12 to about 02:16 UTC, in a checkout without docs/briefs/ and docs/reports/, on the focused brief docs/briefs/P-005-S-019-critic-5.md. The owner chose this review after the confirmation review's FAIL (L-0072). Its verdict is FAIL, so it goes back to the owner by the plan stop rule. Its return follows unchanged.*

---

Verdict: FAIL
Outcome: Draft 5 writes in the owner's "Keep 35 days, count on log" correctly and settles both non-blocking notes, but the new timing rule in AC41 sets no age limit on recounting a week, and the Known limits say the opposite, so a late second log can replace a correct V8 figure with a wrong one.

I read my brief; the spec /tmp/claude-0/s/639346606870/scratchpad/wt-s019d/specs/S-019.md (draft 5), lines 1-82, 398-419, 583-592, 664, 681, 699, 744-778 and 872-903; /tmp/claude-0/s/639346606870/scratchpad/wt-s019d/.github/workflows/desk-notify.yml; /tmp/claude-0/s/639346606870/scratchpad/wt-s019d/src/notify/state.mjs; /home/user/Service-Desk/reviews/S-019/_plan-review-confirm-critic.md; and /home/user/Service-Desk/decisions/questions/P-005-s019-confirm-stop.md. I changed no file.

## Findings

**1. BLOCKING: AC41 sets no age limit on a recount, which goes against the Known limits and against its own claim that every notice line is kept (S-019.md:401, :764, :419, :664; change list :65, :76).**
- AC41 (:401) limits "a file for that week that lands later starts no count" to one case: a week that had **no** file by 26 days. For a week already counted, it says "Each later landing for the same week while its sealed records are kept, a second device's file or a later version among them, counts the week again from all its files, and the Chief of Staff takes the latest count's totals."
- The Known limit (:764) and the change list (:76) say something broader: "a log landing later than that starts no count", with no exception.
- "While its sealed records are kept" can be read as "while any are kept". Each run's record is its own artifact (J5, :584), and the earliest artifacts of a week expire about 35 days after the week starts, which is about 28 days after it ends. The latest artifacts last longer.
- Example: device A's log lands on time. Device B's log for the same week lands 30 days after the week ends. By AC41 the week is counted again. The notice lines of its first days are gone, so steps that were sent in time read as not sent, and become misses unless B's log shows them. The Chief of Staff then takes these latest, wrong totals for J12 (:591).
- So :401's sentence "a week counted by these rules has every notice line of the week kept" is not guaranteed, and that is the very point of focus item 1.
- A second form of the same gap: the trigger is a file or version "that its sealed memory does not yet record as counted". The record of having counted it is written by the run that counted, so it is kept only while that run's artifact is kept (35 days). The spec does not say this record is carried forward from run to run (today's state.mjs carries one cumulative state, and J5 describes per-run records).
- Once that record expires, every old week file under value/P-005/ reads as not yet counted, and would start a count over records long gone. Every step would read as unsent.
- The 26-day count with no log has the same problem: "in the first run after that moment" needs a lasting memory of which weeks were already counted. The spec also gives no first week, so weeks from before the change are covered by no rule.
- The test cases (:419, :664) do not settle any of this. They hold no late landing after 26 days for a week already counted, and no old file whose counted record has expired.
- A likely fix: one limit that applies to every count, for example no count of any kind once 26 days have passed since the week's end, as :764 already says, with the counted records carried forward, plus test cases for both. The owner's answer ("count on log") does not settle this limit, and :764 states one. Whether this is small enough to fix without the owner is the Chief of Staff's call under the stop rule.

**2. Non-blocking: the 26-day arithmetic is off by one (S-019.md:401).** An ISO week runs from Monday 00:00 to the next Monday 00:00, Chicago time. So 26 days after it ends is 33 days after it starts, not "34 days after it starts, a day before its earliest sealed records reach the end of their 35 days". The real margin is about 2 days, which is safer than stated, but the line as written is wrong.

**3. Non-blocking: the note from the confirmation review, finding 2 (the narrower deploy sending): done.** The ruling on 28 now says that in a marked project only J4's deploy entries are sent, "which is narrower than today's sender" (:876; :66).

**4. Non-blocking: the note from the confirmation review, finding 3 ("Meanwhile"): done.** Both lines now say each kept question is "superseded by its ruling and kept only as it was put, its 'Meanwhile' included" (:874, :888; :67).

## Focus item 1, the rest
- **Retention:** `retention-days: 35` is cited at desk-notify.yml:106, where the file today says 7. The citation is correct (:401, :584, :681, :699).
- **Finding the log:** the job finds the log by reading value/P-005/ with its key on its runs, because a push to the portfolio does not start Service-Desk's workflow, whose `push` trigger is Service-Desk's main branch only. Both cited lines are correct: desk-notify.yml:27-28 (the push trigger) and :30-31 (the 5-minute schedule). The spec's reason for not using the push run follows from J9's commit to the portfolio (:588) (:401, :68).
- **The 26-day count with no log:** written as the owner chose, apart from finding 2's arithmetic and finding 1's missing memory of which weeks are done.
- **A later landing counting the week again:** see finding 1.
- **Every notice line kept:** it holds on the main path. A first landing before 26 days, or the count with no log at 26 days, both fall within 35 days of the week's start. It does not hold for a recount (finding 1).

## Focus item 3 (lines whose meaning changed, :72-80)
- **J5 (:584), J12 (:591), the flood risk (:775), the areas (:681), J5's approval line and the fact on today's job (:699), and the new rulings (:877, :901):** each matches the owner's answer and the decision record, can be tested, and agrees with the rest of the spec.
- **Known limits (:764):** it agrees with the owner's answer, but contradicts AC41 on later landings (finding 1).
- **New checks (:664):** they are present, but lack the late-landing and expired-record cases (finding 1).

## Open questions
- The repository's own artifact retention setting must allow 35 days. The spec does not state that it does. Worth a line or a check before Build.
- Feasibility, which predates draft 5 but grows with recounts: a week's count opens every run's artifact. The 5-minute schedule alone gives about 2,000 runs a week, before the other triggers. The job has a 10-minute time limit (desk-notify.yml:65), and today's state reader reads only the latest artifact (state.mjs:277-307). The spec does not say how one run reads a week's worth of artifacts within its time limit and request limits.
- Is the counted record meant to be one cumulative sealed state, carried forward like today's `keys`? If so, the spec should say it, and finding 1's second form narrows to the question of how far back in time the rule applies.
