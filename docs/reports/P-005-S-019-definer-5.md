# P-005: the Definer's return on S-019 draft 5 (brief docs/briefs/P-005-S-019-definer-5.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Commit 96981567 on build/definer/S-019. It follows unchanged.*

---

S-019 draft 5 is committed on build/definer/S-019 as 96981567, on top of 7292f0e2, in /tmp/claude-0/s/639346606870/scratchpad/wt-definer. Not pushed or merged. Every brief item is done.

One place differs from the brief's example. The brief suggested the job could notice a week's device log through the workflow's existing `push` trigger. That cannot work: the log is committed to the portfolio repository (J9), and the `push` trigger fires only on Service-Desk's main (.github/workflows/desk-notify.yml:27-28). So in draft 5 the job looks for the log itself: on its 5-minute scheduled runs it reads value/P-005/ with its own read-only key.

Two smaller rules were also needed to say exactly when the count runs, and the review should check them:
- **Count with no log.** A week with no log is counted 26 days after it ends, which is a day before its earliest sealed records reach 35 days.
- **Later landings.** A second device's file, or a later version of a file, counts the week again, and the Chief of Staff takes the latest totals. A file that lands after the no-log count starts no new count.

## 1. Changed (by file)
- /tmp/claude-0/s/639346606870/scratchpad/wt-definer/specs/S-019.md:
  - header (line 9) and Plan review (line 275)
  - new section "What changed from S-019's draft 4" (line 63), and "What changed from S-018" restated as of draft 5
  - AC41, with a new part "When it runs" (line 401) and new test cases
  - J5 (line 584), including its approval line, and J12 (line 591)
  - new checks (line 664) and Areas touched (around line 680)
  - the fact on today's job, the Known limit (line 764) and the flood risk (line 775)
  - Owner's rulings: the ruling on 28 (line 876), the ruling on 29, the two lines on the questions as draft 3 put them, and a new ruling block for this answer (line 900)

No other file changed.

## 2. Why
- Brief: docs/briefs/P-005-S-019-definer-5.md.
- The confirmation review: reviews/S-019/_plan-review-confirm-critic.md.
- The owner's answers "Keep 35 days, count on log (Recommended)" and "Freeze once it passes (Recommended)": decisions/questions/P-005-s019-confirm-stop.md and L-0072.

## 3. Verified
- `spec_check.py status`: OK. `surface_guard.py diff --range 7292f0e2..build/definer/S-019 --branch build/definer/S-019`: "OK: 1 commit(s) … checked".
- The commit's author is `definer <definer@agents.invalid>` and its committer is Claude. It carries the Agent-Session `…/definer-S019-5`, Spec and Outcome trailers.
- Checked in the workflow file: `push` is main-only at :27-28, the schedule is at :30-31, and `retention-days: 7` is at :106. Build changes the 7 to 35.

## 4. Not done
Nothing in scope.

## 5. Needed outside my lane
- The Check author writes AC41's timing cases (listed in the new checks, line 664).
- The Chief of Staff runs the one more focused review, then records the freeze on a PASS.

## 6. Open questions
- The confirmation Critic asked whether today's sealed state is cumulative from one run to the next. Draft 5 does not depend on the answer, since 35 days covers a counted week either way, and I did not look into it.
- The 26-day no-log deadline is my own reading of "count on log" with records kept 35 days.

## Brief items
1. **Finding 1** is fixed in AC41's new "When it runs":
   - The sealed record is kept 35 days.
   - On its scheduled runs, the job reads value/P-005/ for week files it has not yet counted. The first file or a new version for a week starts that week's count, and each later landing counts the week again.
   - With no file 26 days after the week ends, the week counts nothing as shown, and each unsent step is a miss with the cause "no device log for <yyyy>-W<ww>".

   This is carried through J5, J12, the Known limit, the flood risk, the fact on today's job, the areas and J5's approval line, the new checks, the ruling on 29, the new ruling and "What changed".
2. **The two notes.** The ruling on 28 now says that in a marked project only J4's deploy entries are sent, which is narrower than today's sender (line 876). Both lines on the kept questions now say each is superseded by its ruling and kept only as it was put, its "Meanwhile" included.
3. **Status.** The header and Plan review record draft 5 after the confirmation review and L-0072. The status stays `draft`.

## Lines whose meaning changed in draft 5
The same list is in the spec at line 72.
- **AC41, "When it runs":** replaces draft 4's "as soon as the week ends" and its 7 days, and adds the new test cases.
- **J5:** each run's record is kept 35 days instead of 7, and AC41's lines are opened when a week's log lands.
- **J12:** takes the totals of the latest run that counted the week.
- **Known limits, AC41's repeats:** 35 days. Every notice line of a counted week is still kept, and a log that lands after 26 days starts no count.
- **Risks, the flood risk:** a sealed record now passes its keeping at 35 days.
- **Areas touched and J5's approval line:** the workflow's retention line is among desk-notify.yml's changes.
- **Locked checks, new checks:** AC41's timing cases.
- **The ruling on 28:** the narrower deploy sending is now stated. This states what draft 4 already meant rather than changing it.
