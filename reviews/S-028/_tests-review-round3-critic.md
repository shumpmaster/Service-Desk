Verdict: FAIL
Outcome: One point only. S-025's locked page test gained a new check, and L-0164 allows only the old words to be corrected there. Everything else holds the words, and the wrong builds would be caught.

This is for 8238eb72 in /tmp/claude-0/s/833008158648/scratchpad/ca28.

## Must fix
**tests/acceptance/S-025/s025-page.test.mjs:76 and :80 do more than swap the words.**
- L-0164: the Check author "corrects each, **and nothing else in them**". The file now also looks at every minute in which the list is unread, and at every minute of an opening whose reads fail. The README says so openly (:66), but the ruling doesn't allow it.
- The new check itself is sound. Move it to s028-atwork.test.mjs, or have the Chief of Staff record that L-0164 takes it in.
- Plain word swaps, as ruled: J15 and the rubric (checks/S-018/review-rubric-d2.md:29).

## The rest passes
- **The glass:** my two can-waits are closed. All six looks are required, the round button's too, and a look that sees nothing fails. Using the upper edge behind the bar is fair, for the reason the README gives.
- **The empty "At work now" row:** the owner's words must stand once, with the last session and when it **ended**, tried after 1 hour and after 26. The old words left standing, or the start time in place of the end, would fail.
- **The card's top line:** this is L-0164 as written. It catches a line that wraps when it fits, a cut name and a split kind. It also fails if the samples never tried both one line and two.
- **The ring at the pointer:** measuring the row before and after the picture is a fair repair and asks for nothing new.

**Your reading of "a question's row" does not go beyond AC7.**
- AC7 colours "any row whose step is on the waiting list". S-027 J1 gives each entry on that list its event, and the desk already makes a question's event the commit that added its file (src/lib/tl-waiting.js:542). J2 is kept too: no new field, no other record.
- The words on the row follow from "colour is never the only sign", since the commit's own tag would say something else.
- "1 waiting on you" on the merge's line is AC7's own form for a step inside a rolled-up row.
- The faults for a missing colour, missing words, a missing count, colour that stays after the answer, and an amber merge each have a line that would fail them.

## Can wait
1. **s028-atwork.test.mjs:16 says "a session or a run", but only tries both together.** S-020 AC49 used the empty words "with neither"; L-0163 says "where no session is at work". So two readers could differ on a run with no session. Settle which it is, then add that case or change the title.
2. **The merged question must be rolled into its merge for the test to run** (s028-rows.test.mjs:147). S-028 AC6 says "each waiting step keeps its own row". I read that as "as today", so rolled up is fine, but add that reading to the README's list.
3. **README :118 is out of date.** It says only made-up records put a waiting step inside a rolled-up row. The new test does it with a real merge.
4. **If the row's words change again,** they are written out in J15, S-025's page test, s028-atwork.test.mjs, the rubric and S-025's README. The checks that the row stays silent look for "no AI session" in s028-atwork and S-025, so they would still work. J15's two (:41, :82) look for the full words and would pass without testing anything until changed.

**Not checked:** I ran nothing and could not use Git. I compared the older files with the copies in /home/user/Service-Desk, and judged the wrong builds by reading the faults. Red and green results are the README's word.

**D-050 flag:** the glass part checks how my own can-waits were closed. I had also passed the row checks without seeing that a waiting question's row was never tried.
