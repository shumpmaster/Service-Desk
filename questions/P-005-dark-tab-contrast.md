# Ruling needed: the selected tab in dark mode is fainter than the timeline's own contrast rule allows

Milestone: M7

## In plain words
- The idea: everything on the timeline is easy to see on a phone, in light and in dark (the plan's contrast rule: marks at least 3 to 1 against what is behind them).
- Established: the frozen design draws the selected tab's icon in blue (#0a6cff) on a grey pill (#3a3a3c) in dark mode, at about 2.5 to 1. The build copies the design exactly, so this is a fault in the frozen design, not in the build. The selected tab is also shown by a filled icon, so colour is not the only sign; but the icon itself stays too faint.
- Left open: whether to change the design's dark selected-tab colour, or accept the frozen pair as an exception.
- Next: on A, the design library's dark selected-tab colour becomes the lighter blue the library already uses for links in dark mode, and the shell piece takes it; on B, the exception is written into the follow-on plan and nothing changes.
- Heading: M7 built to its frozen design and its contrast rule, then the Build gate.
- Outlook: Plan adjusted, Late.

WHY: The plan says a build that cannot meet a criterion without changing the frozen design goes to you. Until you rule, the tab bar cannot be marked as meeting the contrast rule in dark mode; the rest of the work goes on.
OPTIONS:
  A. Use the lighter link blue for the dark selected tab (lighter) — Brings: the selected tab at about 5.2 to 1 in dark (accent-text #6cb4ff, already in the library); light mode unchanged. Asks of you: a one-colour change to the frozen design. Costs: one line in the design library and the shell's stylesheet.
  B. Use the mockup's own blue (mockup) — Brings: #0a84ff, which mockup v56 itself draws, at about 3.1 to 1, just over the line. Asks of you: the same change, with less margin. Costs: as A.
  C. Keep the frozen pair as an exception (keep) — Brings: no design change. Asks of you: accepting a mark under the plan's own 3 to 1 rule. Costs: the Build gate shows it as a known exception.
RECOMMENDATION: A. It reaches the rule with room to spare, uses a colour the library already has, and changes nothing in light mode. Sure: high. Would change it: you preferring the tab to match the mockup's blue exactly.
RISK CLASS: R2 (the frozen design)   REVERSIBILITY: reversible   BLAST RADIUS: the timeline's tab bar in dark mode only
DEFAULT: none (asked in the session)   TIMEOUT: none

## Context
- The Design reviewer measured the dark selected tab at 2.49 to 1 (#0a6cff on #3a3a3c) and found it not cured by the filled icon, since the icon itself is the mark (source: the Design reviewer's round 1 on M7 piece C, reviews/S-020-pieces/_design-shell-round1.md)
- The library's tokens give accent #0a6cff in both themes and fill-selected #3a3a3c in dark; mockup v56 draws #0a84ff, 3.11 to 1 (source: docs/design/library/tokens.json; docs/design/library/bundle.css:120)
- AC17 asks each mark and state colour to reach 3 to 1 against its background (source: specs/S-020.md:443 on item/P-005)
