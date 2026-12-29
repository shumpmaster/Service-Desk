# S-050, first step: the rule for the table and the trials

Written on 29 December 2026, before any round that counts. The openings made while preparing are named below and count for nothing.

## What is measured
- **The tool:** S-037's locked measurement as it stands, weak signal, processor slowed 4 times, S-036's small files served, each project at S-027's freeze. One opening is one start of the tool.
- **The wait:** from `app.js` having arrived (the browser's own time for it) to the rows showing (the tool's own time).
- **"Recorded"** openings have the browser's own recording switched on beside the tool: its tasks, and where its processor time goes.
- **The middle** of five is the third.

## The copies
- `old`: main at 1767cb4a. `new`: main at 7366e81e, whose page code is 225809c2's to the byte.
- `ta`, `tb`, `tab`: throwaway copies of `new`, made by patch.py. Never the product.

## The rounds, five, the order turned each round
| Part | In each round | Openings |
| --- | --- | --- |
| The table | Recorded: `old` and `new` in Model-Lab and in the operating model, `new` in Service-Desk | 25 |
| The recording's own cost | Not recorded: `new` in both projects. It serves the trials too | 10 |
| The trials | Not recorded: `ta`, `tb` and `tab` in both projects | 30 |
| The tool's own share | Not recorded, with the lighter opener: `new` and `tab` in both projects | 20 |

**85 openings.** None is left out unless the tool broke, and then it is named and made again once at the end.

## The three causes tried
1. **The list is opened only after the code is there, and twice** (`ta`): early.js opens it once, as it comes.
2. **The page is drawn once without rows,** though the list is in hand (`tb`).
3. **The page waits for the phone's store,** which early.js has asked already (in `tb` too, as 2 needs it).

`tab` is all three.

## How they are judged
- **The gate (S-050 AC2):** `tab`'s middle for the rows, with the tool as it stands, at most 5,800 ms in Model-Lab and 5,300 in the operating model.
- **It is also set against `new` in the same rounds:** a gain counts from 200 ms (AC3).
- **The lighter opener settles nothing about a limit.** It only says how much of a gain is the measuring tool's own work, which no phone does. In the locked tool the text of a packed file's start goes to the page in one message of some megabytes. In the lighter one it goes as a file from disk.
- If the recording slows the rows by over 100 ms, that is said and taken off.

## Known before the rounds, from openings on a busy machine
Fifteen or so openings were made to try the recording, the table and the copies. They showed the tool's message of 3 MB twice in Model-Lab, and `tab` sooner than `new`. The causes were chosen from them.
