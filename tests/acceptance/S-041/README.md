# S-041's locked checks: what's planned next follows Now

Written by the Check author from specs/S-041.md (frozen 27 December 2026, L-0255) before any work exists. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-041/` from the repository root, Node 22, two to three minutes, one of them the 30 s, twice, after which the page gives up on the small file. One file after the other; only s041-page opens a browser.

| File | Holds |
| --- | --- |
| s041-order | AC1: the parts below the list, in words and in order, with a plan, with none on record (the portfolio's page) and before the plan is read; the line about checks and deploys once, under the icons. The library's card, its preview and their source give the two sentences apart |
| s041-page | J1, AC2, AC3: where Now lands at 440 by 956 and 390 by 664, from the opening and from the round button; the first planned step above the bottom buttons at 440 by 956; the icons' line as it comes, says when checks and deploys were read, or says they couldn't be; the page's very end with the map open and folded, after a redraw and a reload, with no plan and with the plan unread; Words opened from the icons and closed |

## What the Builder provides
Names the page has today, which the checks find its parts by: `data-k` `tl-list`, `tl-now`, `tl-at-work`, `tl-key`, `tl-key-open`, `tl-key-note`, `tl-ahead`, `tl-plan-map`, `tl-branch-map`, `tl-map` and `tl-round-now`; `data-ahk` `foot`, `notyet` and `div`; the classes `tl-ah-ms`, `tl-centre`, `is-centre` and `tl-tabbar`.

## Proof
All nine tests are red on S-036's build (0e808d3f, and fb0bbd57). Eight are green with the stand-in, s041-standin.mjs (`S041_DESK=right`), and the library's by splitting the sentence in a copy of the three files. The stand-in moves what the page has drawn; it is no part of the desk, and is unset in a normal run.

| Fault (`S041_DESK`) | Caught by |
| --- | --- |
| `under-now`: the icons back under Now | order 3 of 3, page 5 of 5 |
| `lost`: no sentence about estimates | order, with a plan |
| `twice`: it stands there twice | order, with a plan and unread |
| `no-plan`: it stands there with no plan | order, no plan and unread |
| `pointer`: the pointer on the icons at the page's end | page, 4 of 5 |
| `behind`: the icons behind the bottom buttons at the end | page, 3 of 5; not at 440 by 956, where the page ends higher |
| `line`: the icons' line lost | order, with a plan; page, 4 of 5 |
