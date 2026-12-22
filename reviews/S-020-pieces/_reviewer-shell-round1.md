Verdict: PASS
Outcome: Every core address and the `?open=` taps still behave as they did at 07a461ff, the J13 address forms match the spec, nothing that passed before fails now, and no blocking defect was found. But five of the new locked passes are vacuous, and four more come from the test adapter, not the page. Neither group should be counted as AC10 or AC48 done.

*The Reviewer's round 1 on M7 piece C (build/builder/S-020-shell, 07a461ff..34672f2c), verbatim (dispatched by the Chief of Staff, session_01QBwHGMqJcjZ5yHMTcjdg5Y, 7 December 2026, 03:50 to 04:09 UTC).*

Scope note: my role card forbids me from seeing the Builder's summary of its own work. I did not open /tmp/claude-0/s/954784658202/scratchpad/rec/builder-shell-r1.md. So I cannot rule on the Builder's open questions 2 and 3 as the Builder worded them. Point 3 below answers the bare-open question from the spec's own words. Treat any claim that exists only in that return as unverified by this review.

What I ran (worktree /tmp/claude-0/s/954784658202/scratchpad/wt-builder3, tip 34672f2c; baseline exported read-only with `git archive 07a461ff` into /tmp/claude-0/s/954784658202/scratchpad/rv-base):

| Check | Before (07a461ff) | After (34672f2c) |
|---|---|---|
| `S018_CLONES=/home/user node --test tests/acceptance/S-020/` | 512 tests, 178 pass, 255 fail, 79 skip | 512 tests, 198 pass, 235 fail, 79 skip |
| S-019 s019-j13-addresses | 0/18 | 15/18 |
| S-018 d2-j13-addresses | 0/15 | 4/15 |
| `npm --prefix src test` | 1651/1651 | 1663/1663 |

- Compare by test name (/tmp/claude-0/s/954784658202/scratchpad/rv-cmp.py): no test that passed before fails now. All three runs.
- The three S-019 J13 tests still failing wait on J4's `waiting-list` kind, which the adapter has not built (error: "the waiting-list result's `waiting` is not a list of J4 entries").
- The S-018 J13 tests still failing open the old `#/…` timeline addresses, which S-019 moved under `#/t/`.
- `npm --prefix src run build`: "build: PASS (3 connected projects; 51 page modules in step)".
- `cmp` of src/lib and src/public/lib for tl-address.js, tl-place.js and tl-shell.js: identical.
- surface_guard over the range: "OK: 3 commit(s) … checked", exit 0. `git status` clean.
- Commit identity: all three commits have author and committer `builder <builder@agents.invalid>`, with the Agent-Session, Spec and Outcome trailers. No model names, no co-author lines.
- Files changed: only src/lib, src/public, src/tools/build.mjs and tests/desk. index.html and the manifest are untouched.

Findings

1. Non-blocking (confirms point 1): every core address routes exactly as before.
   - I compared `parseRoute` from the base and the new src/public/sandbox.js over 36 addresses (script: /tmp/claude-0/s/954784658202/scratchpad/rv-scripts/routes.mjs). These included `''`, `#`, `#/`, `#//`, work, since, pf, waiting (with sheets), the p/<name> forms, values, unknown first parts, and near misses (`#t/`, `#/T/`, `#/tt`, `#/tl`, `#/%74/`).
   - Only `#/t` and `#/t/` differ: they used to fall to the core home and now route to the timeline (sandbox.js:4792).
   - The start skips the bare-open redirect when `opening.target` is set (sandbox.js:5433). The `?open=actions-usage` case at `/` still runs with an empty hash in notify-ac75.test.mjs and passes.

2. Non-blocking (point 2): the address forms match J13 word for word.
   - All of these are present in src/lib/tl-address.js:19-21 and :68-130: `#/t/`, needs, bell, more, words, `p/<repo>`, `/e/`, `/s/<kind>/<id>` with all fourteen kinds (including `pull request` and `missing card`, encoded), and `/r/`.
   - Ids are percent-encoded in `addressOf`, and `<repo>` is read short, as encoded owner/repo, or as owner/repo with its slash written.
   - The page rewrites the short form to `#/t/p/shumpmaster%2FService-Desk` (sandbox.js:5515-5517), so each place keeps one address.
   - Edge case: a project followed by an unknown part, written with no form letter (`#/t/p/Service-Desk/Extra`), is read as the project "Service-Desk/Extra". It opens home with "Can't find Extra", where the project would be the nearer place (tl-address.js:85-90). This is minor.

3. Non-blocking (point 3): the bare-open reading follows J13 and AC9.
   - J13 says "a bare open, with no fragment or an empty one, land[s] on `#/t/`; `#/` itself opens the core home". `isBareOpen` (tl-address.js:29-31) treats `''` and `#` as bare and `#/` as core.
   - The redirect happens only at start. A later in-page change to an empty hash still parses as the core home, as it did before.
   - Treating a notification tap's `?open=` as not bare is a reading, not the spec's words. The brief's "every core address behaves exactly as before" and J13's "a core address → the core screen it opens today" support it. The Orchestrator should record it as a reading.
   - The home's link to the core home (`href="#/"`) is present. Its words, "Today’s home" (tl-shell.js:30), are the Design reviewer's call.

4. Non-blocking, carried as a risk (point 4): the page's kept place covers scroll only, and its restore runs too early for later pieces.
   - timeline.js:63-69 keeps `window.scrollY` only. `keepTyped`, `bubble`, `sheetY` and `picked` exist in src/lib/tl-place.js but nothing on the page calls them (grep of sandbox.js and timeline.js).
   - Commit 9bd7398's Outcome trailer says "the device keeps the place's scroll and typed words". On the page that is true for scroll only. There is no box to type in yet, so nothing can be kept, but the sentence overstates it.
   - `restorePlace` (timeline.js:72-81) restores once per address, at the first draw. The core's `restoreScroll` (sandbox.js:5813-5834) instead retries until every project has been read. Once pieces 9 to 14 fill the frame, the timeline's restore will run while the page is still short and lose the kept scroll. The piece that adds the first screen should fix this.

5. Non-blocking, carried as a risk (point 5): five new locked passes are vacuous because the frames are empty.
   - These pass only because the shell draws nothing but its own words, and the adapter returns `rows: []` and no banner:
     - "AC53: no place calls a role…" (S-020/s020-d2-ac12-13-53-56-words.test.mjs:105)
     - "AC56: no place drawn from real records shows any of the mockup's example strings…" (:206)
     - "AC51: a session whose commits touch no piece of work…" (S-018/d2-j3-screens.test.mjs:148)
     - "J7 up" and "J7 late: no stopped banner and no fallback line" (S-020/s020-d2-j7-outside-check.test.mjs:79)
   - The adapter's `not_built` list names the missing fields, but these checks never read it.
   - Do not count them as evidence until the screens they read exist.

6. Non-blocking, carried as a risk (point 5): four locked passes come from the test adapter, not from the page.
   - The adapter's `world` asks the reader whether an event or sheet exists (tests/desk/S-018/view.mjs:29-41). The page passes only `{ projects }` (sandbox.js:5514), so `resolvePlace`'s missing-event branch (tl-address.js:150-152) never runs on the page.
   - Reproduction (/tmp/claude-0/s/954784658202/scratchpad/rv-scripts/page-gone.mjs): open `#/t/p/shumpmaster%2FService-Desk/e/<…%2Fcommit%2F000…0>`. The address stays as opened and the page shows 0 `tl-cant` lines.
   - So AC48's "event no longer in the records read" line, and J13's "address written before an id's form changed", pass through the adapter only. The piece that puts the reader on the page must also pass `hasEvent` and `hasSheet`.
   - "AC10: across each read … the words typed there are kept" passes trivially: the adapter seeds the store from `device.typed` (view.mjs:77) and reads it straight back (view.mjs:100), and nothing writes in between.
   - "J13/AC9: the start address and a bare open land on #/t/" passes because the adapter maps a bare address itself (view.mjs:79). The page's own behaviour here is shown by the desk test (finding 7 and s020-shell.test.mjs:146).

7. Non-blocking (point 6): the five edited desk tests fail only because of the spec's bare-open change, and the edits hide no regression.
   - I ran the 07a461ff versions of tests/desk against the new code (/tmp/claude-0/s/954784658202/scratchpad/rv-mix). Exactly five fail: AC24 (from stage 8), AC81, AC74 "plain / is the desk's Home", and the two AC75 tests. Each opens `''` and expects the core home.
   - The edits move them to `#/`, which J13 and AC9 say is the core home.
   - notify-ac74-desk.test.mjs:210-221 adds a check that plain `/` now lands on `#/t/`.
   - The `?open=` case at a bare `/` is still tested unchanged (notify-ac75.test.mjs, second `loadSandbox`).
   - Taking `view` out of the "not built" list in s018-adapter.test.mjs:30 matches the adapter now answering `view`.

8. Non-blocking, minor: the not-found line comes back after a visit to a core screen.
   - timeline.js:46-51 keeps `said` while the owner is on any core screen. Repro (same script): open a project that is not connected, then `#/`, then `#/t/`. The line is drawn again (1 line).
   - AC48's line should go once the owner moves on.

9. Note only, not ruled: the AC17 words, colour tokens, contrast and the "Today’s home" wording belong to the Design reviewer. timeline.css's rules are scoped under `.tl` and `html.tl-page` or media queries (grep), and the core screens' classes are restored on the way back (sandbox.js:5604-5605).

Open questions
- For the Orchestrator: the passes in findings 5 and 6 should be recorded as vacuous or adapter-only in the gate's case and in the Builder's "which pass" list, not as AC10 or AC48 done.
- For the Orchestrator: the brief told me to read the Builder's return, and my role card forbids it. Please confirm which takes precedence for the stage 5 record.
