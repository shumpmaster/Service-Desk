Both failed points are fixed, on `build/builder/S-027-first-step-2`, from 64328cae. Nothing is pushed.

**What failed or is unproven**
- **My job text failed the updated locked workflow check, for two reasons, so I changed it.** The label was built with jq, and the release note held a semicolon, which the check reads as the end of the command. The second job now writes `"<file>#$GITHUB_RUN_ID $MADE"`, with the time handed on from the first job, and `label.json` is gone. The maker's commands are unchanged. Please use the new `/tmp/claude-0/s/833008158648/scratchpad/first-step/desk-ready-list.yml`. The job itself has never run on GitHub.
- **Two workflow tests stay red until the workflow is on each project's main:** Service-Desk's, and Model-Lab's and Personal-Org's (which runs only with the clones).
- **The desk's own read never finishes when a spec's file name holds a newline or a space.** `PAGE_PATH_RE` in `src/lib/api.js` answers "bad page" every time. This is today's desk, not the maker, so I left it. For odd file names my test therefore holds the maker to Git's own times, not to the desk's read.

**Commits**
- `ad303c49` and `2a198a9e` are the cherry-picks of 3468d476 and 2bf35692. `src` and `tests/desk` came out identical to 2bf35692.
- `fbc2c623` is the fix. The old branch still stands at 2bf35692.

**What changed**
- **Commits (`commitsOf`):** read with `-z`. Every field ends in NUL and is taken by its place, with a check on the form.
- **Changes (`changesOf`):** no longer reads a log with messages in it. It asks `git diff-tree --stdin -z` to compare trees by their ids, so file names are the only text a person wrote.
- **Other places the maker parses Git:** the file tree was already read with `-z`. The branch list and file reads carry only ref names and fixed names, which can't hold these characters. I left those as they were.
- **Dates:** a commit date outside years 1 to 9999 becomes no date. A dispatch-log time at the end of JavaScript's range gives a step that never stalls. Neither stops the maker. The log fix is one line in `src/lib/recordevents.js`, in the path only the maker uses, plus its built copy.
- **Redirect:** followed only to https on githubusercontent.com or a name under it, with no user name and no port. The test refuses eight other addresses.

**New tests**
- Covered on main and at a branch's head: 0x1E and 0x1F in a message and in an author's name, and a forged commit.
- Covered on main: quote, backslash, tab, newline and é in file names.
- Also covered: wild log dates, unwritable commit dates and a NUL in a raw message.
- The two new maker tests fail on the old maker, both at the wild dates. So I did not separately show the old maker failing on each name and message case.
- The fixed records' output fingerprints did not change, so the version stays 1.

**Results**

| Check | Result |
|---|---|
| `git diff 6b48cc5a -- tests/acceptance` | empty |
| s027-server, with 95e4b3e8 merged in a scratch copy | 8 pass, 0 fail |
| s027-job, no workflow file | 7 pass, 1 fail (the workflow test), 1 skipped |
| s027-job, with the new job text | 8 pass, 0 fail, 1 skipped |
| s027-job, with the job text and the clones | 8 pass, 1 fail (the workflow isn't on the other two projects' main) |
| All desk tests | 2,283 pass, 0 fail, 4 skipped |
| Comparison with the desk's own read | 0 different: Service-Desk 6,709 events, Model-Lab 2,116, Personal-Org 1,717 |
| Build check, surface guard | pass |

The pass and fail counts leave out the file's own summary line, which also goes red when a test inside it fails. The comparison used the local clones; Service-Desk's main there is from 21 December.

**Needed outside my lane**
- The Reviewer's second look.
- The workflow and stop record on each project's main, with `DESK_COMMIT` set to the reviewed commit. It is still all zeros in the job text.

The worktree is `/tmp/claude-0/s/833008158648/scratchpad/bu27`. My other scratch is deleted.
