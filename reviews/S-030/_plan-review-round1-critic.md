Verdict: FAIL
Outcome: The design is sound and nearly ready. Four points must be mended before the freeze: two mislead the owner in the questions, and two are gaps of the L-0157 kind. All are changes of words or small rules, with no redesign.

This is for specs/S-030.md, draft 3, at f560a4e8 in /tmp/claude-0/s/833008158648/scratchpad/d30.

## Must fix

**1. The owner's questions say things that aren't so, or that nothing backs.**
- **Question 3, A (:108): "Every branch shows, as you asked".** This is untrue if they follow your advice. Question 1 A leaves 298 of Service-Desk's 551 pull requests off the map, and question 2 A leaves out every agent's own branch. They said "in totality", so this is the line they would lean on. Say instead: "Every pull request of the phase gets its line."
- **Question 1, B (:103): "three times Build's marks, so it may be slow".** No Fact holds this, and :82 points the other way. There, 281 of the 298 add 2,592 marks to Discovery (262 to 2,854), about one and a half times Build's 1,739. "About 8 rows" is also measured only for a different idea, placing them by time. Measure B as offered and put it in Facts, or say it is not measured. As it stands, B looks worse than the evidence shows.
- **Question 2, B (:106): "381 lines", "up to 8 at once".** No Fact holds either figure. Add the evidence.
- **Question 1 should open with their own words and what A leaves out.** For example: "You said the branches weren't showing in totality. With A, 253 of Service-Desk's 551 pull requests get a line, one phase at a time, and 298 older ones don't." The "one phase at a time" part is told nowhere. Line :102 should say "pull requests", not "a phase's branches".

**2. "Only what was merged" can be read two ways, and AC2 forces the choice.**
- That filter keeps the events drawn on main (src/lib/tl-map.js:88, :360, :391). Today every merge is drawn there (:189).
- Once AC2 moves inner merges to lanes, a Builder who follows today's rule drops up to 68 merges from the filtered list and its count, just as the grey goes. AC1 says the list's rows stay. The library calls this filter both "Main only" and "Only what was merged" (components/MapFilter/README.md:6, :10).
- Say which it is. The simplest is that the filter keeps the same rows and count as today, wherever the mark sits. Add this to J2's awkward cases.

**3. AC4 promises something that can't always hold.**
- "AC2's move changes no height once drawn" (:29) is true of today's records only. By :79, eight pull requests gain a lane only when the inner merges land. With names never overlapping and no cap, such a lane can need a new row.
- Newer pull requests that join as the grey goes can add a row too, so "as tall as the one that follows it" fails the same way.
- Say what happens then. For example: the map may grow by a row in that same draw, and the row at the pointer stays where it is (S-027 AC2).

**4. AC7 changes S-020 AC42 and AC45, but "What this changes" doesn't list them.**
- AC42's hand check is 20 events and every waiting step (specs/S-020.md:545), with nothing about lanes. AC7 adds a check, and a new way to miss V9.
- The header says the spec changes "only the points named". Add both to the list.

## The hardest points
- **The list, its order and numbers:** they stand, but for point 2. Numbers come from the records, not from lanes. The branch switches will hide different rows than today, and AC5 says so.
- **Which marks move:** clear for commits, openings, reviews and merges into main. One word is loose; see can-wait 1.
- **S-020 AC47, S-021, S-025 AC5 and S-027 AC1:** I found no conflict in their words. The speed limits are not yet shown to hold on a phone, and the spec says so.
- **S-027 AC2:** strained only by point 3.
- **S-028:** the chip gives way to its bar, which is right. The overlap is worked out, not seen.
- **Locked tests:** I searched them. Only s027-jumps.test.mjs:91 looks at the map's marks, and by number, as the spec says.
- **Question 2's choice and question 3's pictures are fair.** Picture B says openly that its day has only three lines.

## Can wait
1. AC1's "names a commit of it": a deployment or a check of main names the merge commit (src/lib/events.js:404, :426). By the letter it would sit on the pull request's lane, though it is main's. Say it stays on main.
2. On opening, the milestone in progress is already selected, so its tint lies over the window. The spec puts the lines there at about 2.9 to 1 (:86), under AC3's 3 to 1 for the pale window. Name that exception in AC3 or darken the line slightly. /tmp/claude-0/s/833008158648/scratchpad/s030/a-darker.png doesn't show this state.
3. When a name is cut to fit, today's code drops the pull request's number first (src/lib/tl-map.js:691). The spec relies on that number to tell 23 alike names apart (:94). Say the number is kept longest.
4. Neither picture shows the Needs you bar or the milestone's chip, though S-028 lands first. Have the Design reviewer look at that screen at 375 by 667.
5. **Join-up:** the two pictures agree with each other, but for the greys and the arrow, which are explained. Carry item 4 as a risk.

## Not checked
I ran nothing and could not use Git, so the measured figures and the commit are the spec's word. I compared the questions only with the spec's own Facts.
