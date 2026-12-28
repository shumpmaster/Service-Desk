# S-041's locked checks: what's planned next follows Now

Written by the Check author from specs/S-041.md (frozen 27 December 2026, L-0255) before any work exists. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-041/` from the repository root, Node 22, about three minutes, one of them the 30 s, twice, after which the page gives up on the small file. One file after the other; only s041-page opens a browser.

| File | Holds |
| --- | --- |
| s041-order | AC1: the parts below the list, in words and in order, with a plan, with none on record (the portfolio's page) and before the plan is read; the line about checks and deploys once, under the icons. The plan's last line stays, and the sentence about estimates stands nowhere (L-0272). Nor do the library's card, its preview and their source hold it |
| s041-page | J1, AC2, AC3: where Now lands at 440 by 956 and 390 by 664, from the opening and from the round button; the first planned step above the bottom buttons at 440 by 956; the icons' line as it comes, says when checks and deploys were read, or says they couldn't be; the page's very end with the map open and folded, after a redraw and a reload, with no plan and with the plan unread; the row at the pointer, mid-plan and at the page's end, as a newer read takes a row above it away; Words opened from the icons and closed |

## What the Builder provides
Names the page has today, which the checks find its parts by: `data-k` `tl-list`, `tl-now`, `tl-at-work`, `tl-key`, `tl-key-open`, `tl-key-note`, `tl-ahead`, `tl-plan-map`, `tl-branch-map`, `tl-map` and `tl-round-now`; `data-ahk` `foot`, `notyet` and `div`; the classes `tl-ah-ms`, `tl-centre`, `is-centre` and `tl-tabbar`.

## Proof
All nine tests are red on S-036's build (0e808d3f, and fb0bbd57). Eight are green with the stand-in, s041-standin.mjs (`S041_DESK=right`), and the library's by splitting the sentence in a copy of the three files. The stand-in moves what the page has drawn, and takes the sentence about estimates out; it is no part of the desk, and is unset in a normal run.

**After L-0272, 28 December 2026** (the owner took the sentence about estimates out; the plan's last line stays): on the desk as it was before (dc76381a), two of s041-order's four tests are red, with a plan and the library's, each because the sentence still stands there. With the page's and the library's change joined, all four are green. s041-page names no such sentence and did not change; the faults below were all run again that day.

| Fault (`S041_DESK`) | Caught by |
| --- | --- |
| `under-now`: the icons back under Now | order 3 of 3, page 5 of 5 |
| `stays`: the sentence about estimates still there | order, with a plan |
| `no-foot`: the plan's last line gone with it | order, with a plan |
| `no-plan`: it stands there with no plan | order, no plan and unread |
| `pointer`: the pointer on the icons at the page's end | page, 4 of 5 |
| `behind`: the icons behind the bottom buttons at the end | page, 3 of 5; not at 440 by 956, where the page ends higher |
| `line`: the icons' line lost | order, with a plan; page, 4 of 5 |

**The row at the pointer, 28 December 2026** (a fault of the desk since before S-041, not this spec's own). The page opens on the ready-made list and draws again when the newer commits are read. If a plan row above the pointer goes then, what is being read jumps.
- At the page's end s041-page used to hold Now. It now holds the row at the pointer there, since on a right desk Now moves out of sight. At Now it holds Now, as before. Two cases are new: the pointer mid-plan, at both sizes.
- The page's own reads are held back until it stands at its place, so the draw never comes first.
- On the desk at fd50b804 three of seven are red, each of three times run: the row goes 107 px mid-plan and 20 px at the end. With the trial of the Builder's mend all seven are green, four times of four.
- The counts in the table above are from before, of five tests. The faults were not run again.
