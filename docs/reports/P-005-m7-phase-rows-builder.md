20c03c18 on build/builder/S-020-calm-line (one commit with tests, not pushed; it sits on 0bf7943e).

**1. Phase of a row with no number.** `followPhase` now takes the page's own phase section that holds the row at the pointer, else the row's number. It uses the project's own phase only where no phase holds the row, and in Ahead. Station marking is untouched.
- **Method:** I walked the list in the browser at 360 px, 24 px a step, down and up, with folds and up to 12 rolled groups open.

| Project | Steps where pill, map, chip and pointer disagreed | Map redraws |
|---|---|---|
| Service-Desk | 0 (37 session and handover rows: 20 in Discovery, 6 Design, 8 Build, 3 Launch) | 5 down, 4 up, one per phase change; before the fix, 53 down with 29 mismatches |
| Model-Lab | 0 | 3 each way, one per phase change |
| Operating-Model | Has no phases: "No phases yet" and main's map throughout | 0 down; 35 up, which I put down to earlier pages loading as I scrolled, not traced |

- **At rest:** no redraw repeated at any row without a number.
- **Milestones:** opening 1.1, 1.2, 1.3 or 2.1 on Service-Desk keeps its chip and phase all the way down. The old code flipped to Build in 1.2 and 1.3, 11 redraws each.
- **One stray sample:** in 1.3, one of 351 showed the pill at "Build" over Discovery's map. I think it was a minute's redraw caught before its next frame, so never painted, but I did not confirm that.
- **Not checked separately:** I did not list fold buttons, "Show n more", At work now or the key as pointer rows. They carry no row mark of their own, so the pointer takes the row or phase around them; the walk passed over them. A session row that stands outside every phase (one on Model-Lab) shows the project's own phase.

**2. Held run.** `runRow` now reads "Waiting on you", in amber, in a project marked `deploysNeedOwner` (Service-Desk only); elsewhere it stays "Queued". It uses that project mark, as the desk's core does, not the run's own list of reviewers.

**Checks:** S-020 desk tests 585 (584 pass, 1 skipped, 0 fail), and the new phase test fails on the old code. Home's locked files: 25 results, 0 red, same as 532b380d. Build PASS, surface guard OK. Not run: the full desk suite, other widths or dark for this commit, a new trial merge.
