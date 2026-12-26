Verdict: PASS
Outcome: The code does what it should, and the changed tests are as strict as before on everything I checked. But this pass is given as if the owner had already said yes to the new order rule. I have seen no such yes. Until it is recorded this is not a clearance to merge, and if the owner says no, this verdict falls.

What I reviewed (pull request #631, S-034: release pull requests wait on you like any other):
- The code at 1e9db6ef, four commits over 703535c5.
- The draft change to seven locked tests at 35b8cc79.
- Neither is joined to #631 yet. The pull request still stands at 703535c5.

## What the owner is being asked

A waiting time can arrive while you are looking at a list. The approved text says the card should then move to its place in the order. The new code keeps every card where it is until you next open the list. That differs from three approved sentences:
- S-034 AC4: a pull request without a time stands after those of its rank that have one.
- S-020 AC18: one order for the waiting list, on home and in Needs you.
- S-028 AC4: the panel follows that same order.

Seven locked tests change with it. L-0217 says "No criterion changes". That isn't so, and it needs correcting with the owner's answer.

## Before the merge

1. The owner's yes is recorded as a ruling (the draft tests expect L-0218). It names the three sentences, home, and the seven tests. L-0217 is corrected.
2. The code and the test change are joined together, never one without the other.
3. The pull request text is corrected. It opens properly with "What this means for you", but three statements would be untrue once this is joined:
   - "All 51 new locked tests pass" and "none is weakened" must say that seven locked tests changed, and by whose leave.
   - "so a tap can't land on another one" is too strong. The handover says a tap near the top of a button can, rarely, open the pull request above, on a wide phone with many one-line titles. The Builder counted 313 of 22,632 aimed taps at 440 px wide.
   - It should say that home's project cards hold their order too, and that the order is let go on another screen or after 5 minutes out of sight.
4. The browser tests pass on the joined code: s034-phone, s028-cards and tests/desk/browser/s034-order.mjs. The Design reviewer's check and the timing also pass.
5. CI is green on the joined line, governance checks included.

## Findings

No blocking finding in the code or the tests.

**The two "should" points from my last review are answered.**
- Home's project cards no longer change places as times arrive (`heldProjects`, src/lib/tl-waiting.js:691).
- An order can no longer be held for hours. After 5 minutes hidden, the desk takes today's order when it is shown again (src/public/timeline.js:1249 and 1776). Going to another screen also lets it go; a card's sheet does not (line 2000).
- Only the waiting time is held. In my last review, a change of importance still moved a card at once. The held times forget cards that have gone, so they don't pile up.

**The draft tests hold both halves.**
- Each now checks that the time lands on its card while no card moves, and that the order is right once the list is opened again.
- Each also checks that the time was not there at the start, so it can't pass by showing nothing.
- In S-028's file, only the "Needs you tab" case of the first card test changes. It is the only S-028 file changed, and the panel case keeps its old check. The size and spacing checks still run in both.

**Small points, not blocking.**
- No locked test covers home's project-card order or the 5-minute rule. Only the Builder's own tests do. They do catch both when broken (below).
- tests/acceptance/S-034/README.md:40 says the seven tests pass on e9756f4a. It should name the final code, once they have been run on it.

## What I ran

All without a browser, on my own copies, since deleted.

| Run | Result |
|---|---|
| tests/desk on 1e9db6ef | 2,631 tests: 2,627 pass, 4 skipped, 0 fail |
| S-034's locked tests that need no browser, with the draft change | 49 of 49 pass (list 14, since 21, notice 6, weekly 4, ready 4) |
| s034-since against a desk that never re-orders (`S034_ORDER=never`) | tests 14, 15, 16 and 18 fail, as they should |
| s034-since against the old code that re-orders at once (703535c5) | the same four fail, as they should |
| S-029's join tests | 20 of 20 pass |

I also broke the code on purpose, one rule at a time. A test went red each time:

| What I broke | Caught by |
|---|---|
| Order never let go after 5 minutes | Builder's test |
| Order let go at once on return | Builder's test |
| Home's project cards not held | Builder's test |
| Opening a sheet lets the order go | Builder's test |
| Other screens keep the old order | Builder's test |
| The list re-orders at once | Builder's test and four locked tests |
| The open panel isn't refreshed after 5 minutes | Builder's test |

The draft test change touches four files: s028-cards, s034-phone, s034-since and S-034's README. The four code commits touch no locked test, spec or workflow.

## Carried over from my earlier rounds on #631

I did not repeat these on the final code.
- In the real week of 21 December, 81 waits show where there were 58. The 23 new ones are 22 release pull requests and #630. Every ready time matched GitHub, and no other wait was lost.
- Reading the times adds at most 338 requests, 8,525 of the 10,000 allowed.
- The ready-made list job's new version line changes 35 of 8,508 steps. Each matches its file. Going back is putting the old line back.
- S-023 and S-024 passed at e9756f4a. S-018 and S-020 failed the same tests there as before this work.

## What I did not check

- Anything in a browser. So of the seven changed tests I ran four; the two in s034-phone and the one in s028-cards I only read. The same goes for the finger and keyboard-focus fixes in 1e9db6ef, beyond the node tests.
- S-018, S-020, S-023, S-024 and S-025 on the final code.
- A real iPhone, VoiceOver, and speed.
- Whether the live desk's key can read the ready times from GitHub. That has not been tried.
- Governance checks on the joined line, which doesn't exist yet.

## Open questions

1. For the owner: may an open list keep its order until it is next opened, and may the seven locked tests change to match? This verdict rests on that yes.
2. For later: the guard against a tap landing during a gliding scroll on iPhone is its own piece after M7. Is it written down where it will be picked up?
