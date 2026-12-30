# S-053's checks: the worker's file asked for later, and the log's open steps

`S018_CLONES=<folder> node --test tests/acceptance/S-053/s053-worker.test.mjs` from the repository root, without a browser, about a minute. Name the file: Node 22 doesn't take the folder.

| File | What it proves |
| --- | --- |
| s053-worker.test.mjs | AC1 and `join-test: S-053/J1`: when tl-build.js is asked for, before app.js runs and after, and that the page builds the list itself where the file doesn't come |
| s053-early.mjs | early.js alone, with the request for the list lost, cut short, or told there is none |
| s053-page.mjs | one opening of the whole page, in a process of its own, as the desk's code keeps what it learned about workers |

- **AC2 and `join-test: S-053/J2`** stand in ../S-038/s038-open.test.mjs: the page's own log lines go to the real weekly report.
- **Held elsewhere:** home, the other pages, the kept list and the plain "none" before app.js runs, in ../S-027/s027-early.test.mjs.
- **How it is read:** asking early, by a line put into the page, and the worker started from it count as one asking. **The new records come 3 seconds after the list** in "the latest moment", so a page that asks for the file only when there is work is red. **A line after the worker's start is a second one,** and red: found in review, by taking the page's own guard against it out. Anything from app.js's start to the latest moment is right.
- **The proof, 30 December 2026.** Five wrong early.js files are tried on every run, and faults are planted in what the page showed; each must be found. On the desk before this change (522b8448) five of the seven tests are red. The first rows' moment and the file that doesn't come are green there, as they were right before. That desk's line in index.html isn't seen by these checks.
- **S-027's own proof,** `S027_EARLY=<name>` before s027-early.test.mjs, runs over the early.js of 2e7e845c, which doesn't ask for the worker's file yet. On a later one it proves nothing.
- **A step that can never be told apart** has no page case of its own: its line keeps the note, as a closed page's does.
