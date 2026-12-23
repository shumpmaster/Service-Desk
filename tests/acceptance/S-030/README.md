# S-030: the locked checks

Written by the Check author from specs/S-030.md (frozen 2026-12-23), before any work exists. Run: `node --test tests/acceptance/S-030/`, or one file at a time. They open the real desk in a browser, on S-027's sample projects and stand-in for GitHub, with S-030's sample pull requests laid over them (s030-samples.mjs).

| File | Holds |
| --- | --- |
| s030-lanes.test.mjs | AC1; `join-test: S-030/J1` |
| s030-merges.test.mjs | AC2, and AC5's "Only what was merged" before and after the grey; `join-test: S-030/J2` |
| s030-names.test.mjs | AC3 |
| s030-room.test.mjs | AC4 |
| s030-switches.test.mjs | AC5 |
| checks/S-030/review-rubric.md | what a person looks at: AC6's times, AC7, the library, a real list |

AC6's "no new read of GitHub" and the list's version also stand in S-025's and S-027's locked checks, which run with these.

## What the checks look for

Of the page as built, and to be kept: the map's card `[data-k="tl-map"]`, the map `[data-k="tl-branch-map"]`, the plan's map `[data-k="tl-plan-map"]`, a mark `[data-n]` with its event's number and a circle at its place, the filter's `[data-map-panel]` and `[data-map-cut]`, its switches (`role="switch"`), and the words "Show or hide the map" and "Clear the selected milestone". Everything else is read as drawn: a line is a stroked path, a name is SVG text, a lane is where the marks and the line are.

## Read here, not said in so many words

- "Cut to 22 letters": 22 letters, the "…" with them or after them.
- What a mark belongs to is the sample's own making, never the desk's answer.
- Main's switch hides a pull request's merge, which sits on main; the pull request's own switch may hide it or not.

## Not covered by a sample

- A deployment or a check of main that names a merge commit: the desk gives neither a phase today, so none is on a phase's map.
- Main's history that does not reach the first commit: the sample's always does. The moment before main's commits come is covered.
- 172 lanes at once: the rubric's S30-1 and S30-4.
