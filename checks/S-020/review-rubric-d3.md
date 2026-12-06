# S-020 review rubric, part 3: the line S-019 changes, for S-020

*Locked checks for the Design reviewer and the Reviewer, written by the Check author from specs/S-020.md (frozen 6 December 2026 at draft 4) before any work exists. S-020 keeps S-019's list of changed checks, its meaning unchanged, and has the Check author write each check again for S-020 (specs/S-020.md:767). The checks written for S-019, checks/S-019/review-rubric-d3.md among them, were ruled wrong by stop card 11 and count for nothing under this spec. So this file replaces it for S-020, word for word in what it asks.*

*S-019 changes one line of checks/S-018/review-rubric-d3.md: its :29 (D3-R12). Its "and AC41's" counts move with AC41's count to the weekly count's own spec (L-0073; specs/S-020.md:781). The line below supersedes :29 for S-020. Beside dropping "and AC41's", it makes two changes, and neither changes what the line asks. First, its heading cites S-020's line beside S-018's. Second, its "Test:" pointer names S-020's copy of the second test (s020-d3-ac45-notes.test.mjs), which supersedes S-018's, beside S-018's first test, which stands. The rest of :29 stands (specs/S-020.md:781). On "(each word and step is named)": S-018's d3-ac45-notes.test.mjs's first test names each state, mark and word, and S-020's copy names each step (the wait count, the export, adding a connected project, the roll back). Every other line of checks/S-018/review-rubric.md, review-rubric-d2.md and review-rubric-d3.md stands and is judged as written (specs/S-020.md:803). Never edited once locked; a new spec supersedes it.*

**D3-R12. The operating notes (AC45, S-018 line 262; S-020 specs/S-020.md:781).** Read: docs/handover/P-005/'s operating notes. Fails: any state, mark or word AC45 lists is not explained in plain words; the as-of time and the data's age are not told apart; it does not say the last look lives only on each device; it does not say how to run AC40's count and AC42's export, how to add a connected project, or how to roll back (redeploy the previous production deployment of the desk, then revert the merge). Test: tests/acceptance/S-018/d3-ac45-notes.test.mjs's first test (each word is named), which stands, and tests/acceptance/S-020/s020-d3-ac45-notes.test.mjs (each step is named).

## The uses of "count" in checks/S-018/, placed (specs/S-020.md:782, the draft 9 review's note 2)

The search covered every file under checks/S-018/, ignoring case. It looked for "count" and for each name of the weekly count that S-019's searches used: `AC41`, `unseen`, `weekly`, `V8` and `missed`. The command was `grep -rnoiE ".{0,70}(count|AC41|unseen|weekly|\bV8\b|missed).{0,50}" checks/S-018/`, run on 6 December 2026, and it gave 21 hits on 15 lines. The rule for placing a hit is specs/S-020.md:782: a use that reads AC41's count moves with it, and every other use stands.

| Hit (file:line) | Words | Placed |
|---|---|---|
| review-rubric.md:11 | "an agent's own account" | stands: "account" holds the letters "count" but is no count (AC3) |
| review-rubric-d2.md:7 | "the project pill with its waiting count" | stands: the waiting count on the pill (AC9) |
| review-rubric-d2.md:25 | "a level is not counted inside the one above" | stands: the numbering (AC47) |
| review-rubric-d2.md:31 (3 hits) | "oldest first by project with counts"; "disagree with the bell's count"; "shows any dot, count or new mark" | stands: the bell and the new marks (AC50) |
| review-rubric-d2.md:35 | "what waits (Nothing, the count, …)" | stands: the project summary's waiting count (AC52) |
| review-rubric-d2.md:39 | "the project pill's count" | stands: nothing waits (AC54) |
| review-rubric-d2.md:43 (2 hits) | "any name, purpose, time, count, …"; "not a counted row of home's priority list" | stands: no examples (AC56) |
| review-rubric-d3.md:7 (2 hits) | "with the count"; "a pill counts other than its own rows" | stands: home's priority list (AC18) |
| review-rubric-d3.md:15 | "the counts drop the step" | stands: AC22's counts; AC22 gives its AC41 part to the count's own spec (L-0073), and this line reads none of it |
| review-rubric-d3.md:19 (2 hits) | "the badge is not the waiting count"; "one quiet line with the count" | stands: the Needs-you tab (AC58) |
| review-rubric-d3.md:25 | "the weekly commit of the device log" | stands: the device log's weekly commit is J9's (AC39), and J9 stands but for its count side (specs/S-020.md:781); the line reads no count |
| review-rubric-d3.md:29 | "how to run AC40's and AC41's counts" | **moves**: its "and AC41's" reads AC41's count; D3-R12 above supersedes the line for S-020 |
| review-rubric-d3.md:31 | "a step is only counted" | stands: a notice names its step (AC23) |
| review-rubric-d3.md:39 | "The weekly hand check" | stands: AC42's hand check, which is not the weekly count |
| review-rubric-d3.md:41 (2 hits) | "V7, V8 and V9"; "\"met\", \"missed\" or \"not yet measured\"" | stands: the value targets view (AC43), which reads the weekly value record (J12), not the count |

Of the 21 hits, one moves (:29's "and AC41's"), which this file already holds, and 20 stand. No line placed here changes a criterion.
