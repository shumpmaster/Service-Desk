Verdict: PASS
Outcome: All four must-fixes are mended, and folding is the better way: nothing moves, no row is added, and no failure hides behind Show. Only words remain. Three of them are in the owner's question 2 and should go in before the card is sent.

Base: scratch/df36/. Line numbers are specs/S-036.md's unless named.

## The four must-fixes

1. **Where the steps stand: mended.** The table (:77-88) has a rule for each part. All 51 failed checks of main and 87 deploy runs were matched to a row (:220). If one can't be placed, the key says so.
2. **Needs you against the timeline: mended.** The file never says that something waits (:60).
3. **The grey: mended,** and the same in both plans.
4. **Taking back a wrong file: mended,** through the stop record (:94).

**The daily requests** are mended too: a cap of 150 for each device, and 1,007 left free with three devices. The Builder counts the devices first, which is right.

## Words to put in before the owner reads it

**1. "You see it without opening anything" (:270) isn't always true.** The merge's row can stand in a sprint or milestone that is folded shut. Write: "You see it on that row without tapping Show."

**2. "The bell tells you of a new one" (:270) promises too much.**
- The file is asked for only when that project's page opens or is shown (:91). So on home the bell can't know of a new failure until then.
- With your change, only red ones ring. By the plan's count 17 of 70 were red, so about 3 in 4 failed checks of main would never ring.
- Write: "The bell tells you of a new red one, once you've opened that project's page. The grey ones, about 3 in 4, don't ring."
- Change the bell's row in the table (:86), which still says "tagged red or grey", and the line on S-020 AC50 (:155).

**3. Page left open** (:273) is clear. Keep it.

## Giving up the red band

- **Told plainly enough:** yes. "The whole row isn't red, though that was promised for failed checks and deploys" (:261) is honest and short. The table names S-028 AC7's words (:143).
- **A fair price:** yes. A red band across a merge would say that the merge failed, which is untrue. S-028 itself says a row never takes the colour of a step inside it. The red tag stands on the closed line, and the failure is red once shown.

## Does the bell's second value hold?

- **The first file:** yes. Nothing in it counts as new.
- **A second phone:** yes. Each device keeps its own value, as with the last look today.
- **Mark as seen:** yes, with two sentences added:
  1. **The file's time must be taken before the job reads anything,** as the list's job does (.github/workflows/desk-ready-list.yml:43-45). Otherwise a check that ends while the job is reading would be missed and never ring.
  2. **Mark as seen must also be offered when only the small file holds something new.** Today it is offered only where it would change the list's stored time (src/lib/tl-bell.js:267-271, :429). Without this the dot could stay with no way to clear it.
- Add both to J4's cases.

## Can wait

1. **The filter:** "Reviews and checks" doesn't bring up a failed check of main (:85). The plan tells it to the Builder but not the owner. One short line under "What you don't see" would do.
2. **Question 2's A** has grown long. If the card must be shorter, cut the private project's half sentence from "How fresh" and keep it here.

**Not checked:** the counts, the matching of runs to rows, the 8,525, the locked tests named, and S-030's words on main's line.

**D-050 flag:** the table, the asking times and the rule on waiting deploys follow my own round 4 advice. I had suggested a place by time beside the merge; folding is the Definer's, and better. I also passed S-028, whose red band is given up here.
