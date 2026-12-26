Verdict: FAIL
Outcome: This is design C in its main lines, and the rule for cards is honest. But most cards lose the heading and pull request number the owner saw in the picture, the question doesn't say so, and nothing is said about section headings, the first thing they asked for. Five mends, all in the plan's words.

I judged draft 2 (6220d9a2) by reading, in scratch/df35/, beside the mockup and its picture in scratch/segdesign/. I ran nothing. Line numbers are specs/S-035.md's unless named. The S-036 second look went out before this one, on 520054aa, so its new AC5 bullet isn't reviewed.

## Must fix

**1. Most cards lose the heading and the number, and the owner isn't told.**
- In the mockup every card has a heading and "#630". Its first lines promise "a short heading on each card in A and C".
- By this rule (:25, :35) 366 of 858 cards have one in Service-Desk, 44 of 224 in Model-Lab and 106 of 134 in the operating model.
- Both cards in the owner's picture start with the pull request itself. So by this rule, **neither would have its heading.**
- Rows don't show the pull request's number (:142). So no card without a heading shows it. Known limits says this only of one-row cards.
- The question (:156-162) says none of this.
- *Mend:* show "#630" on every card, for example on its first row's line where there is no heading. Then tell the owner plainly which cards have a heading, and why. Or keep a heading on every card of two or more rows. By your own steps (:125-128), even a heading on every card comes to about +16, 21 and 13%, near the limit of 20.

**2. Section headings are left out.**
- The owner's first word was "sections". The mockup draws "Sprint 3.3, M7" at 22 px. The plan has no line on phase, milestone or sprint headings.
- Today a sprint's heading is 15 px and a milestone's 17 (src/public/timeline.css:418-421). A merge's title grows to 17 px in the mockup. So a merge would stand out more than the sprint it belongs to.
- *Mend:* add a criterion with sizes for the three headings, checked so that no row's title or card's heading is as strong as the section above it.

**3. The weight of the other rows isn't settled.**
- The owner chose EventWeight's three weights, and S-020 AC4 holds them. Decisions, gates and stops have a stronger title today; a commit is one quiet line.
- AC3 names only the merge into main as larger. It doesn't say whether decisions, gates and stops stay strong, or commits stay quiet. The mockup also draws a drafted spec smaller and greyer, and the plan doesn't mention it.
- *Mend:* say it for each weight. If any changes, put S-020 AC4 in the table and tell the owner.

**4. One locked test's mend can't be done as written.**
- s028-rows.test.mjs:106-110 compares a red row with an uncoloured row of the same words. "Two rows of the same kind" (:105) works for a check, through `owner-verdict`. A failed deploy is always red, so it has no uncoloured twin.
- *Mend:* compare the same row with and without its colour. That keeps the test's meaning for both kinds.

**5. Some limits and approved words are missing.**
- AC5 (:61) gives Service-Desk's limits, without its 60 seconds for the grey on weak. It gives none of the other two projects' (5.5 for the first rows and 40 for the grey, on weak).
- Model-Lab's first rows are already over: 5.55 against 5.5, by S-036's table. L-0220 keeps that limit. This plan adds up to 3 KB of code. Say whether that known miss stops this build, or that it must get no worse until the shorter grey's plan mends it.
- With answer A, docs/projects/P-005.md:37 changes too: "a field no record holds shows as "not recorded"". The table names only :148.

## Your questions

- **Is it what the owner chose?** Yes in kind: cards, one order, tags, details behind a line. It is weaker where points 1 and 2 say so. Several cards for one pull request, rows with no card, and the longer list are all told honestly.
- **Is every difference in the question?** No. Missing:
  - the headings and numbers (point 1);
  - titles cut with "…" where the mockup had short ones made by hand (:46);
  - the size of section headings (point 2);
  - sessions' starts and handovers, which keep today's inside (:54), though the question says "every step set out the same way".
- **Can each check fail?** Yes. AC1, AC2 and AC6 are good, and AC2 has a true number.
- **Do the four mends belong?** The stray marks and the reviews' titles do: the owner was told of both (L-0219). The dots' words and the close cross don't come from the list. They are small and can be left out singly, so they may stay. But tell the owner that **the cross moves,** on every sheet the bar covers.
- **Is question A's exception honest?** Yes. The name is made of two recorded facts, not guessed, and 13 reviews with neither stay "not recorded". Two things to add:
  - What shows when the review doesn't say who gave it: "Review of #632", and no more.
  - The owner must be told that A also changes the hand check's rule (V9), which measured M7. It is in the table (:96), not in the question.

## Can wait

1. **Same names:** two rounds by one reviewer on one pull request would read alike. Add the round where the file's name gives it.
2. **The Show button** fills the card's width in the mockup and is only as wide as its words today. Say which. "Actions" was one of the owner's four words.
3. **The pictures** should show, from real rows: a card with a heading, one without, a one-row card, rows with no card, and a waiting row's band across a card. The last looks least like the mockup.
4. **S-036's part 1** may ride in this pull request. Say so here too, so that the owner isn't surprised.

**Not checked:** the counts, the length estimates, the trial of the locked tests, the browser tests, dark mode, and the Builder's pictures, which I haven't seen.

**D-050 flag:** I passed the plans of S-028, S-030, S-031, S-032 and S-033, which this one builds on. I have not judged S-035 before.
