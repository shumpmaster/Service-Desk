# P-005: the Definer's return on S-022 draft 4, verbatim

*Recorded by the Chief of Staff (session_01QBwHGMqJcjZ5yHMTcjdg5Y). The same Definer, resumed, 7 December 2026. Its return follows unchanged.*

## What this means for you
Draft 4 of the follow-on plan fixes the one gap the second review found. The dark-tab colour change now lists every library file it touches. Those are:
- the two style sheets;
- the token source, from which the token file is rebuilt rather than hand-edited;
- the tab bar component's note and the page built from it;
- the two lines that carry the library's version number, which moves from 71 to 72.

It also says mockup v56 is not edited, and that where the mockup and the library differ on this one colour, the library is what counts. The review's smaller notes are taken in too. Nothing else changed. One correction to what I was told: your three answer records are not on main yet. They sit one commit on top of main (09773c07), on the Chief of Staff's branch at f092d194, and the plan cites them there.

## Status
Done. Draft 4 of specs/S-022.md is committed on build/definer/S-022 at 370000b770d45b2a93248a1d9a666d3b605c59c5, as `definer <definer@agents.invalid>`. The trailers are `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S022`, `Spec: S-022` and `Outcome:`. Draft 3 is 709b879a. Nothing is pushed or merged.

## What was done
The file is /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-022.md.
- **Blocking 1, AC14's library change.** The criterion now lists, on Service-Desk main at 09773c07:
  - docs/design/library/source/tokens.py:36 and :39, the usage notes of `accent` and `accent-text`. docs/design/library/tokens.json (:264 and :288) is rebuilt from tokens.py, never hand-edited (source/README.md:6).
  - docs/design/library/source/comps.py:76, the TabBar note, and its output, components/TabBar/README.md:6.
  - The version, 71 → 72, at docs/design/library/README.md:8 and design-system.json:23.
  - It still lists the two bundle.css:120 dark rules, says mockup v56 (#0a84ff) is not edited and the library governs, and says "no other" file is touched.
- **N2.** The answer records are cited as decisions/questions/P-005-s020-followon.md, P-005-s022-choices.md and P-005-dark-tab-contrast.md, at f092d194 on claude/chief-of-staff-p005-rjfb2h, on top of main 09773c07.
- **N3.** Case S022-AC8-ended-session-time matches :119's step by `source_path`, `time` 2026-10-04T01:28:40Z and `piece` Q-006, with `count: 0`.
- **N4 and N5.** Facts now say what the two numbering cases exercise:
  - S018-D2-levels: 60 events, 57 at project level, numbered 5 to 61 with no gap, and no rolled-up event.
  - S018-D2-sprint: 17 events, none at project level, and no rolled-up event.
  - Known limit: a folded-in line older than its host would fail :162 at any level. S-020 already locks this inside phases, and neither case exercises it at project level.
- **N6** is left as it is.
- Round 2 is recorded in the Plan review section, after the draft 3 line.

## Checks
- I read all the cited library lines on origin/main.
- I counted with the reader's numbers (`readOf`) over S018-D2-levels and -sprint, not with the drawn list, which does not run in this worktree.
- I checked that none of the three answer records is in origin/main's tree. All three are added by f092d194.

## Open points
- The answer records need to land on main. The spec's citation should then be re-pinned at the freeze.
- The Critic's round 1 and round 2 verdicts still need a place on main to be cited at the freeze.

## Next
The Critic's round 3 review of draft 4. Then the freeze gate and the owner's scenario card.
