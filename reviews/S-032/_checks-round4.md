Verdict: PASS
Outcome: S-032's locked checks can stand at e8f01268, as a whole set. The rerun wrapper now fits s031-glass-grey as it is at 7c0ad13f, and I found nothing in the change that lets a wrong desk pass. For everything outside this change, the verdict rests on my review at fd12d6d0.

Base path: scratch/ca32/tests/acceptance/S-032/. I read only and ran nothing. S-031's checks aren't in this worktree, so I compared with ca31.

## Blocking
None.

## The change (s032-rerun-lib31.mjs)
- **The clash is gone (:10, :18-23).** The held reads are no longer let go after the first part. So all three parts on the listed page (at Now, further up, folded) find it greyed. That is checked before and after each part, and a page that lost its grey stops the run with its own message.
- **The greyed plan (:19) is a real check of S-031's own.** It runs on the second page, with the part's own number. The next part goes back to the listed page, which is still grey.
- **One dot waiting and one as Now's (:21) is fair.**
  - S-031's own `wait` marks dots the same way, for the same reason.
  - It takes nothing away from what is measured: S-031's file still asks for at least three looks at Now's greyed mark. If the marks were lost in a redraw, it would go red, not pass quietly.
- **Nothing that mattered was dropped.** The old wrapper let the listed page finish its read at the end. No measure hung on that, and the `checking` rerun covers the grey ending.
- **The README is honest about its limit.** It says the run can't show how the greyed map looks while only the head is there, and leaves that to the joined build and s032-front.

## Can wait
1. **A possible false red.** While the plan is measured on the second page, the listed page's clock runs at full speed with its reads held. The page ends a read after 30 s. If it then says "Can't read since…", the folded part stops at S-031's setting check. The run was seen green, so this may never happen. If it does, slow the listed page's clock (0.1) before moving to the second page.

Not checked: anything run. The green `grey` run, and the red one with paler names, are as you reported them. The joined build of S-031 and S-032 is still to come, and `grey` should be run again there.

D-050: this is partly my own earlier work. I passed S-032's plan and these checks at fd12d6d0, wrapper included, and I reported the clash this change mends.

