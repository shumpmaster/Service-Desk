Verdict: PASS
Outcome: The plan below Now stays, greyed, while a later commit is read, it says only what one whole read said, and a redraw no longer takes the keyboard from what stays. No blocking points; one guard works but no test holds it, and two lines of the draft text need a better source.

I judged **4164d901** over 92e7787f, #617's head. The last mend, 7f2aa177, was new to me. The merge brings in four review files and no code.

## Blocking findings
None in the code. This verdict does not cover the runs still under way, listed below; merge only once they are green.

## Should be mended, not blocking
1. **No test holds the tie between the kept plan and its list.**
   - With that check taken out, all ten tests still pass, the withdrawn and refused ones too. In those two no list is left on the screen, and that alone removes the plan.
   - The check matters when another list takes the old one's place. I tried that: with it, the old plan goes; without it, the old plan stays under the new list.
   - So the code is right. Please add that case. Changing the list's number (`gen`) in the page reads, while the page is checking, is enough.

## What I ran
One process, no browser, on 4164d901. As it stands, `s027-ahead` passes 10 of 10. Then I took each mend out, one at a time:

| Taken out | Tests that fail |
|---|---|
| The new redraw (old one put back) | 3: the wish sheet, focus on a row, the made-up lists |
| Keeping the plan | 7 |
| Waiting rows from the same whole read | 1: the ruled gates |
| Ranked order | 1: the ruled gates, by its case with two gates open |
| The quieter colours | 1: the colours |
| The tie to its list | **none** (point 1) |

- **The two-gates case passes:** the same gate is named, with the same link, while a commit is read and after it has joined.
- **Also passed:** s027-unfinished 18, s027-read 14, s020-rows-2 35, s027-pulls 7, s027-at-work 5.

## What held
- **Ranked once:** home and the kept plan now take the same order from one place. Nothing else in home's list changes.
- **Served files:** `tl-ahead.js`, `tl-page.js` and `scheduler.js` equal their sources.
- **Commits:** the surface check passes. Each commit has its author, session and spec lines.
- **From my earlier rounds on this branch:** the redraw ends in the same order on the same elements and never moves more of them. Nothing is sent from the greyed plan. A first opening draws no plan, as before.

## The draft text
I found nothing untrue. It opens as it must and has every section. Before the owner reads it:
1. **"Its mend comes with your taller map"** (the 50 pixels at the very top): the Design reviewer's file records the jump, but not where its mend goes. Name the record that plans it, or drop the sentence.
2. **"You asked to judge the timeline by reading it"**: I could not trace this to a record. Quote the owner's words, or name the milestone or ruling it serves.
3. **The first Context line** names reviews/S-027/_ahead-review-round2.md, which is not in the branch yet. File it with the other round.
4. **Worth adding:** the interruption came only on a phone that had read its list by itself. With a confirmed ready-made list the page was never greyed at a new commit.
5. The tasks are rightly unticked until their runs are in.

## AC1's measure
**I don't object** to leaving it off this branch alone. The added work is small, and it is measured again on S-029's head once this is in. That measure should be done before any release, with Service-Desk above all, which was nearest its limit. I have not seen the figures from S-029's head.

## What this rests on, not checked by me
- The whole desk suite.
- S-027's locked files with s027-place, and those of S-018, S-020 and S-025.
- The Design reviewer's look: the core screens, the Launch gate, the wish sheet, and the greyed plan's contrast.
- GitHub's build and governance checks on the final head.
- Any iPhone or real GitHub.

If a mend changes the code after this, the verdict needs a new look. Adding the test in point 1 alone does not.

My copy is deleted, the repository is unchanged and nothing of mine is running.

**Open questions:** none for the owner.
