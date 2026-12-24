# Build report: the still row (S-027, build/builder/S-027-place)

Outcome: when a later commit is read, the row being read stays where it is, and the desk stops moving the page once the owner has. Three commits over main 15c9e231. The whole desk suite passes on the last one; the browser runs and the locked files were made on the code before the guard.

## Not shown, or shown only in part
- **S-027's twelve locked files were run on 7d7b7254, not on 61d8f9a7.** The guard came after them. On 61d8f9a7 only the desk suite has run.
- **The frames and recordings are of the code before the guard too.** They were made in a throwaway copy of S-030's stand-in with this branch's three changed files put in, not on the branch itself.
- **No iPhone and no real GitHub.** Everything ran in the test browser on made-up samples.
- **Not looked at in a browser:** Back to home while home is still short, where the browser may restore its own scroll at the same moment.
- **The 32 px the Check author saw** is not matched exactly. The line "Checking for anything newer…" is 32 px high, and main's code scrolled the page by 32 px in my recording. In the ring check's own setting I measured 49 px.
- **Main rewritten:** the old list stays under "checking" until everything is read again. The code's comment says so.

## Causes
1. **The list left the screen.** A phone that had read a project's list by itself in this opening was not allowed to draw it while a later commit was read. The list went for about a second and the row being read with it. The desk then held on to "Planned from here", and followed it about 2,500 px down when the list came back.
2. **The greyed map lost its height.** The page's redraw dropped the block that keeps the map's height while it is greyed, so the rows below jumped up and back at each new commit.

Both were on main before #615. On S-028's build only the second still showed: 1f69a209 had already mended the first there.

## Mends
| Commit | What it does |
|---|---|
| 8e804fe6 | The list stays while a later commit is read, and the greyed map keeps its height. A row that a drawing still can't show is put back with the list, unless the owner has moved. |
| 7d7b7254 | On the way back to a kept place on a page still too short for it, the owner's scroll, touch or key ends the desk's pull. |
| 61d8f9a7 | The guard, from the code review: with no list built yet and the records only part in, none is built. A list already built stays. |

Each has desk tests that were red without it and are green with it.

## The row in the browser
**Every frame, 20 later reads on each project, mended code**

| Project | Reads that landed | Frames measured | Frames with the row off its place |
|---|---|---|---|
| Service-Desk, at an event | 20 | 9,013 | 0 |
| Model-Lab, scrolled | 20 | 9,045 | 0 |

**Screen recordings, 5 later reads each: painted frames that differ at the row**

| Project | Main 15c9e231 | Mended |
|---|---|---|
| Service-Desk | 45 of 53 | 0 of 69 |
| Model-Lab | 32 of 269 | 0 of 301 |

**The ring check's own red row on S-028, 4 later reads each, light and dark.** S-028 without this branch, at a throwaway join made before 78cfe0f4: off its place in 7 of 2,148 measures (light) and 46 of 2,160 (dark). Joined with this branch: 0 of 2,200 and 0 of 2,206. The list still turns grey for about a second at each commit, so the recorded pictures there do differ.

## Tests
| What | On | Result |
|---|---|---|
| Whole desk suite, each file in its own process, two at a time | 61d8f9a7 | 2,413 passed, 0 failed, 4 skipped |
| S-027's twelve locked files, one at a time | 7d7b7254 | 167 passed, 0 failed |
| S-025's page file | 7d7b7254 | 10 passed, 0 failed |

The twelve: count 24, gaps 28, job 9, jumps 15, keep 5, limits 6, now 4, refuse 29, server 8, set 19, stop 12, unfinished 8.

An earlier whole run had four reds in j12-pulls, one of them a 403. That run put every file in one process. They did not come back with each file in its own.
