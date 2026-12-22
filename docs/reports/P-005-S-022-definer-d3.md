# P-005: the Definer's return on S-022 draft 3, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The same Definer, resumed, 7 December 2026. Its return follows unchanged.*

## What this means for you
Draft 3 of the follow-on plan is committed and ready for the Critic, then the freeze. It now treats both of your answers as the rule. A folded-in line is numbered where it is shown, inside the row that holds it. A step is tied to its result by item, role and route. So the three finished research steps (Q-006, Q-013, Q-028) read as finished. The only step that reads "stalled" is the P-005 check run started at 01:21 UTC on 7 December, which never reported back. The plan also has one new criterion, AC14, for your "Lighter link blue" answer. In dark mode the selected tab's icon becomes the library's lighter link blue (#6cb4ff, about 5.2:1 on its pill) instead of #0a6cff (2.49:1). Light mode is unchanged. This is the plan's only change to the frozen design. The "For the owner" section is gone, and nothing else changed.

## Status
Done. Draft 3 of specs/S-022.md is committed on build/definer/S-022 at 709b879a8681a2d67468705bcc5f5b54ee731173, as `definer <definer@agents.invalid>`. The trailers are `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S022`, `Spec: S-022` and `Outcome:`. Draft 2 is 31269309. Nothing is pushed or merged.

## What was done
The file is /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-022.md.
- **The two choices are now the rule.**
  - AC3 cites "Where it is shown (Recommended)".
  - AC4 cites "Item, role and route (Recommended)". It states that the build's exact `session` match (recordevents.js:557-558) changes to this.
  - The "other choice" text is gone from AC4, case S022-AC8-ended-session-time (it now simply expects no stalled or running event at :119), J2's awkward cases and Facts.
  - The "For the owner" section is removed, and Open questions reads "None."
- **Owner's rulings** gains the three answers verbatim. Each has one line on what was not chosen: numbering by own record (which would have changed :145), the exact time match, and accepting the frozen pair as an exception or another token.
- **AC14, the dark selected tab** [trace: V8 → AC14]. It cites S-020 AC17 (:443).
  - It names docs/design/library/source/bundle.css:120 and its built copy, components/bundle.css:120. The rule there is `.dk-tab[aria-current="true"] { … color: var(--accent); … }`, on Service-Desk main at 2a16e031.
  - Each file gains a dark rule in the library's own two forms (as at source/bundle.css:689-692), setting `color: var(--accent-text)`.
  - No token value changes in docs/design/library/tokens.json. Only the usage notes of `accent` (entry at :264) and `accent-text` (entry at :288) are corrected. The library version moves on by one.
  - The Chief of Staff makes the library change after the freeze. The Builder takes it into src/public/timeline.css (`.tl-tab[aria-current="page"]`, :114 on build/builder/S-020-shell).
  - The fault is cited as reviews/S-020-pieces/_design-shell-round1.md, finding (c).
- **Follow-on edits that AC14 needed:**
  - The header's lineage note names the one design change.
  - AC13 says the design stays v56 "but for AC14".
  - Areas touched adds docs/design/library/** for the Chief of Staff, for that change only.
  - The brief names the Chief of Staff as owner of that change.
  - The Plan review section gets one line for draft 3, with no new review round.

## Checks
- I read the cited library lines on Service-Desk origin/main: bundle.css:120 in both copies, the dark-rule forms at source/bundle.css:689-692, and tokens.json `accent`, `accent-text` and `fill-selected`. Both copies are line for line the same at :120.
- I confirmed the Builder's rule at src/public/timeline.css:114 on origin/build/builder/S-020-shell.
- I took the 2.49:1 and 5.19:1 ratios from the Design reviewer's finding (c), not measured them myself.
- I searched the draft: "For the owner" and the "other choice" text appear only in draft 2's historical Plan review entries.

## Open points
- The answer records for the three answers (decisions/questions/…) are not on main yet. The spec cites the cards on claude/chief-of-staff-p005-rjfb2h.
- AC14 names the library version only as "moves on by one". The Chief of Staff sets the number when making the change.

## Next
The Critic's plan review of draft 3. Then the freeze gate and the owner's scenario card. After the freeze, the Check author makes the locked-check changes and the Chief of Staff makes the library change. The Builder's fixes, AC14 included, go alongside.
