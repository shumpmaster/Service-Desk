Verdict: PASS
Outcome: This pull request does what S-041's plan asks, at 2226758e54a7bed891a7ec2c9b063b03054f31ad. What's planned follows Now, the icons end the page, and the pointer keeps the plan's last row there. A mend for an older fault comes with it: the page no longer pushes back while a script scrolls it. I have no must-fix.

**Reviewed:** ff28a3ef..2226758e, against specs/S-041.md, S-027 AC2, L-0251, L-0255, L-0262 and L-0266, with the pull request's text and its test record. The code in src/ is the same, byte for byte, as at a964f8ca, where the mend was reviewed. Both merges came in without a change of their own. The branch also holds #638's three commits, which have their own review.

**Must fix:** none.

## What's planned next, and the icons (S-041)
- **The pointer at the page's end** stays on the plan's last row: the two buttons, "Not milestones yet" with no plan, or the heading while the plan is unread. A reload there comes back to the same spot.
- **No plan, and the portfolio:** the page opens as before, without the sentence about estimates, and the icons are last. The portfolio without a list has no icons.
- **The icons' line** stands below the plan, so it can't push what the owner reads at Now or in the plan. Drawn shorter, it keeps its height while that project's page is open, and only that project's. A turned phone, a wider window or another text size starts it again.
- **The page's security rules allow this.** The height is set through the element's own style, never as an attribute.
- **The keyboard check** (419d51b3) changes one assertion and that test's name. Every stop must still be there in the same order, but for the icons' one stop, which is last. The owner's yes is in L-0262.
- **The design library's card** now splits the two sentences as the page does, the same way in its text, its preview and its source.

## The held page's mend (a964f8ca)
- **The fault:** when the page's height changed under a script's scroll, the desk took the scroll for the row having moved and pushed back, again and again. It is on main since 23 December.
- **The mend is one condition.** While a scroll runs, the row is held only where the page stands as last seen. A list joining, a reload and a page at rest behave as before.
- **The new test is real.** It goes red without the mend, and red too with no hold at all while a scroll runs.
- **What is given up:** if a line above changes height in the same moment as a scroll the page hasn't been told of, the row jumps by that height once and isn't put back. I measured it in a copy: 560 px, for a row that tall. It needs both things between one scroll event and the next, and L-0266 records it. The other way, taking the scroll's share away, would push the row wrongly in browsers that hold it themselves.
- **On an iPhone:** by the web standard, scroll events come before height changes in the same frame, so a glide should be held as before. That is from reading; no iPhone was tried.

## Not blocking
1. **At 320 by 568 with the map open,** the map covers the icons at the page's end.
2. **Two sentences at the plan's end say almost the same.** The plan names this and keeps both; the Design reviewer asks the owner which should go.
3. **The comment at the mend** (src/public/timeline.js, `heldLate`) doesn't name the case given up.
4. **For the look on the iPhone:** flick a long list while it still says "checking", and see that it neither sticks nor jumps.

## What I ran

| Commit | Checks | Result |
|---|---|---|
| 2226758e | Governance checks from ff28a3ef, scope and frozen plans among them | pass, with one note below |
| 2226758e | The page joined again, against src/joined.json | same |
| 2226758e | Locked s041-order | 4 of 4 |
| 2226758e | Desk: s041-end 5, s027-read 16, s029-join 8, s020-ahead 21, s020-page-2 15, s020-live-gaps 37, s035-page 4 | pass |
| a964f8ca | s027-read with the mend taken out, and with no hold during a scroll | red both times, as it should be |
| 8f426a02 | s041-end with parts of the icons' line mend taken out, four ways | red in 3; the fourth is covered by a second guard |

**Note on the governance checks:** "record-merges" is red under the working branch's name. It judges only main's own line of merges, and passes over a pull request from an item/ branch.

**From the logs of others, read and not run by me**

| Commit | Checks | Result |
|---|---|---|
| 2226758e | s027-jumps 15, s035-cards 21, and S-031's glass-foot 7, glass-pills 3, map 25 and screens 8 | pass |
| a964f8ca | tests/desk whole | 2,746 passed, 0 failed, 4 skipped |
| a964f8ca | s041-page 6, s035-look 12, s031-checking 18 | pass |
| a964f8ca | s028-home, ten times | pass; an older run of ten would often be green too, so the new test is the proof |
| 8f426a02 | s030-names and nine S-031 files | pass |

s027-jumps and s035-cards were red on an earlier step of S-041, before #637's mend and changed tests came in. They are green on this code.

**Red, and not from this work:** s033d-steady took 249 seconds of 240, and 247 without the mend. It was red on main before.

**Not run by me:** any browser file, the whole desk suite, a real iPhone.

**The pull request's text** opens with a plain "What this means for you", and I found nothing untrue in it. It passes the repository's text check.

**Checklist:** docs/archive/OPERATING_MODEL_v2.5.1.md isn't in this repository, so I couldn't hold the change against §12 word for word.

## What it still waits on
- **#638's merge first.** This pass holds after it if src/, tests/, docs/design/ and .github/ stay the same.

**Open questions:** none.
