Verdict: PASS

Outcome: S-056 draft 2 passes, but for the owner's answer. That answer must be in the ledger before the freeze. If it is no, or yes with a condition, the plan comes back. There is one small addition to go in at the freeze. With it in as written, I don't need to see the plan again.

File: specs/S-056.md at 1a1bf6c9

## To go in at the freeze

**1. A step the list doesn't have (AC2, :21).** "Differs from the list's" can't be asked of a step newer than the list. Read strictly, every such step would stay grey. Replace the second sentence with:

> "A step for which it isn't sure stays grey, and so does one the list has with another pull request, or with none. For a step the list lacks, being sure is enough."

**2. When he has answered,** three places change with it:
- :9, "hasn't answered yet";
- :28, "the freeze waits for that approval";
- :82, "Not answered yet".

Each then names the ledger entry. That entry should cover both parts of the question: the number and heading, and what an opened step shows from other steps.

## The five changes
All are in, and say what was asked:
1. **Which pull request a row belongs to** is compared again (:21), and `keepNumbers` keeps that part (:54).
2. **The checks still hold it** (:43-44), with the added case of a merge that is still grey, and the Builder's `numbersMoved` changed alike.
3. **S-055** is named in the table (:36) and among the locked files (:48). I looked at whether a card's new shape could change a row's height too, and turn that check red for another reason. By the stylesheet it changes only the space between rows (timeline.css:599-601), so leaving out rows whose number came or went is enough.
4. **"Its part in the list"** is now plain (:22).
5. **The opened sheet** is in the table (:33) and in the question (:82).

The lesser points are in as well. The figures at :63-64 match _sets-31-december.md: 92.79 to 98.72% with 4 moments under half at c918db47, and 95.98 to 99.02% with at most 1 at 8245010a. The plan says rightly that the second pair isn't this build's.

## The Definer's two additions
- **The circle's place, timeline.js:1747-1803, under the Builder's: right.** The function runs on past :1803, so cite it by name, `markDash`, from :1787. It is called from `markLong` (:1742), so it may already find the place again when a number moves. Then nothing there needs changing, and naming it does no harm.
- **"The circle's look" out of scope, not "the circle": right.** Its place has to follow a moving number, by :36. Its size, dashes and colour stay S-055's.

## What stays unproven
- Whether S-038's bounds are met with this rule, and how many steps wait for their pull request. The new run decides, and a miss still stops the work.
- How often a number is seen to move, and how that looks on a phone.

## Not checked
I read only the plan, the two reports, and the code and checks they rest on. I ran nothing. I found no later ledger entry than L-0305 in the tree o38, so I have seen no answer from the owner.

## D-050 flag
I worded most of what changed in this draft, and I reviewed S-035, S-037, S-038 and S-055. The sentence mended in point 1 is my own from the last round. Weigh this pass with that in mind.

No fact here came from memory.

