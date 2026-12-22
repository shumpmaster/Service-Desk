**P-005 M7, a pull request's own words (brief builder-8): fixed and ready for review.** Nothing newly fails in the tests I ran. Two locked files were not finished; they don't run the desk (see Verified). On the live desk, pull requests now show the same title, outcome and milestone as the checks' adapter. Each device reads its pull requests again once, and its page says "Checking" until it has. Nothing here is irreversible.

One commit, 4680532f, is on local branch build/builder/S-020-pull-words, on top of 4df06612. It is not pushed.

## Changed (by file)
- **src/lib/pulls.js**
  - Each kept pull request gains `words`:
    - its `Milestone:` value;
    - the session id in its first session link;
    - the first paragraph of `## Purpose`;
    - the "What this means for you" paragraph, only where there is a Purpose section, because the reader takes an outcome only then.
  - `bodyOfWords` turns those parts back into the form events.js reads.
  - The storage key moves to `desk-pulls-v5`; v4 is removed on load.
- **src/lib/scheduler.js**: the snapshot has a new flag, `pulls.unread`. It is true while a device's first read of the pull requests is due or under way and none has failed.
- **src/public/timeline.js**
  - It hands the reader the kept words instead of an empty body.
  - Open pull requests take their title and words from GitHub's open list at each poll, as S-001's J12 says. One opened since J12's last read now appears.
  - An edited title or body rebuilds the list.
  - `BUILT_FORM` is 2, so lists built without the words are dropped.
- **src/public/lib/**: synced copies.
- **tests/desk/s020-pull-words.test.mjs**: 8 new tests.
- **Four j12 tests in tests/desk/**: updated only for the new key and field.

I did not touch tl-page.js, tl-sheets.js, events.js or the adapter.

## Why
AC55 and J17 say that once the record exists, its value is shown. The desk already fetched the body and dropped it.

**What it costs**
- **GitHub requests:** no new kind. Each device makes one extra run of J12's daily read, at most 3 GraphQL requests per v3 project.
- **Storage:** 49 KB for Service-Desk's newest 300 merged pull requests, 68 of which have a Purpose. If all 300 had one, I estimate about 200 KB. The whole bodies would be 434 KB.

**What a device shows until the reread is done:** "Checking", with no pull request rows, so nothing says "not recorded" for words not yet read. A first open draws no list until then.

## Verified
- **Real records:** I put 722 merged pull requests from the three clones through the event reader, with whole bodies and with only the kept parts. None of the 2,165 events differed. Pull request rows matching the whole-body result, before and after:

| Project | Before | After |
|---|---|---|
| Service-Desk | 138 of 529 | 529 of 529 |
| Operating model | 50 of 68 | 68 of 68 |
| Model-Lab | 125 of 125 | 125 of 125 |

- **Live path:** the real scheduler, `deskWorld`, `pageOf` and `pageNode` give #490, #494 and #497 the adapter's title, plain title, outcome, milestone, session, who, state and time. The page draws the outcome of #494 and #497; #490 is older than the form.
- **Tests fail when the fix is reverted:** I undid eight parts one at a time, and each turned at least one test red, except the key move. The four updated j12 tests assert the new key by name.
- **Text safety:** `<img onerror>` in a body is drawn as text.
- **Locked files, before and after, by name and message:** no differences.
  - 13 files that use the adapter's views, core Waiting and events: 176 tests, 8 failing both times.
  - s025-page and s025-reads: 28 tests, all passing both times, including AC7's request figures. A restart cut the run after the last test but before its closing summary.
- **Locked files not finished:** s025-order (1 of its tests passed on both before a 580-second limit) and s025-ranges (not reached). They import only the checks' own stand-in and git helpers, never the desk.
- **Desk suite** (`npm --prefix src test`): 2048 tests, 2047 passed, 0 failed, 1 skipped for want of the clones; that one passes when given them. It ran just before I added the eighth test, which passes on its own; no source changed after.
- **Build:** PASS. **surface_guard:** `OK: 1 commit(s) checked`. **v3_checks scope:** OK.

## Undone
**Other fields the adapter fills and the live desk leaves empty.** I found these by reading the code and by comparing cases:
- **Runs, commit statuses, deployments and approvals:** none reach the event reader, so the live list has no check or deploy events. S-025's list of the page's parts doesn't name them.
- **A pull request's own commits:** not read. A commit on a merged branch that isn't on the main line read, or an open branch's head, has no event.
- **A merged pull request's head commit:** J12 doesn't ask for it. Who, session and link then come only from the body's session link, or stay "not recorded".
- **Pull request events:** the waiting list's "changed at" for a pull request can't be worked out.
- **The operating model's merged pull requests:** no rows at all, because J12 reads v3 projects only and that one is v2.5. Its open ones now show.
- **Pull requests beyond the newest 300:** no rows.

**If the pull requests' read fails,** the page still draws the rest of its list without their rows and doesn't say so. That is as before this change.

## Needed outside my surface
- **S-020-rows (the sprint's "What it is"):** nothing more is needed. That branch reads the purpose from the pull request's event, and the body I hand the reader now carries it. In a trial merge with c96aa5be, live and adapter gave the same purpose, and both its row test files passed.
- **Joining:** S-020-rows, S-020-events and S-020-holds-up merge cleanly. S-020-actions conflicts only at `BUILT_FORM` in timeline.js: both sides set 2, so keep 2 and either comment.

## Open questions
1. **Should a failed read of the pull requests hold the page or say so?** S-020:553 says a part that can't be read shows the can't-read state. S-025's list of the page's parts leaves pull requests out, and its locked fake GitHub never answers that read, so holding the page would fail those tests. I built neither.
2. **Should runs and deploys be events on the live list for M7?** Its goal says "every recorded event".

No memory was used, and there is nothing new to save. My scratch worktrees are removed.

