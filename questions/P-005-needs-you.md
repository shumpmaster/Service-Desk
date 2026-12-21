# Needs you is a blank screen: build it for M7, or hide the tab until M8?

Milestone: M7, M8

## In plain words
- The idea: once the timeline goes live, it is the first thing you see, so every tab it shows must work.
- Established: the Design reviewer's whole-desk audit found that the Needs you tab, with a badge of 3, opens a blank screen. Its words for the empty case ("Nothing waits on you.", AC54) are M7's, but the list of what waits on you is filed under what needs the owner, M8's part of the plan. No piece of M7 ever built the screen. Home's priority list already draws the same waiting rows from the one waiting list.
- Decoded: "Needs you" is the second tab at the bottom of the phone screen. The plan shows the same rows in three places by design: home's list, Needs you and each project's wait sheet. Today only home and the wait sheets draw them.
- Left open: Needs you's other parts (what you answered, and the rest of what needs the owner) stay M8's either way.
- Next: with A, the Builder builds Needs you from the list home already uses, with AC54's empty case; two reviewers pass it, then it joins with the audit's two other fixes. With B, the tab is hidden until M8 builds the screen, and home's list stays your way in.
- Heading: the audit's fixes, then your verdict and merge into main, the preview, your checks on a real phone and your acceptance of M7.
- Outlook: Plan adjusted, Late.

WHY: whether a screen whose list is M8's is built now is a reading of the frozen plan, so it is yours (handoff part 50: readings go to the owner first; L-0070). M7 cannot be accepted with a tab that opens nothing.
OPTIONS:
  A. Build Needs you now from home's list (Recommended) — Brings: the tab works when the timeline goes live, with the same rows as home and the calm empty line. Asks of you: part of M8's screen arriving in M7. Costs: one Builder round and two reviews, a few hours.
  B. Hide the tab until M8 — Brings: no blank screen, sooner. Asks of you: one tab fewer than the frozen design until M8; home is your only list. Costs: a small Builder change and its reviews.
RECOMMENDATION: A. The list already exists and is reviewed, so the screen is mostly layout, and the design you froze has the tab. Sure: medium. Would change it: the Builder finding Needs you needs M8's unbuilt answered list to make sense.
RISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the Needs you tab on the live timeline
DEFAULT: none   TIMEOUT: none

## Context
- The Needs you tab draws nothing; the timeline's shell draws a body only for home and a project (source: the Design reviewer's M7 audit, src/lib/tl-shell.js:76-87 on item/P-005)
- AC54, which holds Needs you's empty words, is under the timeline's M7 criteria; the waiting list's criteria are under M8 (source: specs/S-020.md:434, :451, :463)
- More's empty frame was recorded as not an M7 piece; Needs you was not (source: docs/handoff/2026-12-20-chief-of-staff-p005-50.md:78)
