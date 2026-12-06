I've written the S-020 checks, but none of it is committed. This folder is not a git repository (`git status` says "not a git repository"), so there is no `build/check-author/P-005` branch to commit to. Nothing is lost: all 48 files are on disk under `tests/acceptance/S-020/` and `checks/S-020/`, and they need committing from a real checkout.

## 1. What I changed
- **`tests/acceptance/S-020/`** (47 files): S-019's checks written again for S-020, plus the three fixes stop card 11 asked for.
  - Every citation of specs/S-019.md now points at the matching line of specs/S-020.md, checked against the text. The one exception is `specs/S-019.md:62`, which the spec's item 2 cites itself; I kept it and added `:109` beside it.
  - Files, case ids and environment names change from `s019`/`S019` to `s020`/`S020`, and markers read `join-test: S-020/…`. S-019's cases are copied unchanged apart from their ids and their spec citations.
  - The suite never imports the superseded S-019 checks. S-018's and S-019's files are untouched.
- **J11:** E1 is now read for S-020 (`spec: specs/S-020.md`, its rule heading names S-020 AC40, and lines 13–30 cite no earlier spec).
- **Item 1, the three repository copies:**
  - The copies are Service-Desk, Personal-Org-Operating-Model and Model-Lab. `S018_CLONES` must name one directory holding all three as subfolders named by repository; there is no default.
  - The 19 standing AC40 tests, and S-020's own three AC40 tests, now fail when `S018_CLONES` is unset or any of the three copies is absent, not a git repository, shallow, or lacks `origin/main`. The message names the variable and each missing copy. They never turn to TODO.
- **Item 2, AC61's census:** a new `s020-ac61-census.test.mjs` runs the census script and allows only the spec's two whole-line patterns.
  - S-018's census test still runs. Its failure is allowed only if every line it shows is that finding and fewer than 60 lines are shown.
  - Missing repositories now fail; S-019's checks let that through.
- **Item 3, AC63's probe:** a fixture `cases/ac63-planted/` holds a stub entry importing three stub lib files: one reads an environment variable, one reads a file, one calls the global `fetch`.
  - One new test requires the probe to report all three, by file, what it did and the line.
  - A second requires the static import check to report the file that imports `node:fs`.
- **The draft 9 review's notes:**
  - Note 1 (the "eleven kinds" figure): see open questions.
  - Note 2: the full search of `checks/S-018/` for "count" and every weekly-count name is in `checks/S-020/review-rubric-d3.md`. The command was `grep -rnoiE ".{0,70}(count|AC41|unseen|weekly|\bV8\b|missed).{0,50}" checks/S-018/`. It found 21 hits on 15 lines. Only review-rubric-d3.md:29's "and AC41's" moves, and D3-R12 already holds that. The other 20 stand.
  - Note 3: the named files are the ones the checks already treat, so no check changed.
- **`checks/S-020/review-rubric-d3.md`:** D3-R12 written for S-020, plus the placement table for those 21 hits.
- **`README.md`:** what changed from S-019's checks, the copies rule and who provides them, the census rule, which tests may be red (now only one), and the open points.

## 2. Why
S-020 changes no criterion, only the checks. It requires the checks for S-019 to be rewritten for S-020 and held to the three requirements and the review's notes.

## 3. What I verified
- `node --test tests/acceptance/S-020/` (Node 22.23.5): 495 tests, 16 pass, 72 skipped, 0 TODO, 407 fail.
  - The 16 passing are the 9 ledger tests, the 2 planted tests, the census pattern test and some standing tests.
  - The failures come from what this pack lacks: the adapter, `src/`, `specs/S-018.md`, `experiments/` and the copies.
  - Without the copies, all 22 AC40 tests fail with the new copies message.
- Fake copies under `$TMPDIR`: with all three, the AC40 tests get past the copy check and fail on the real commits being absent. With Model-Lab removed, all 22 fail naming Model-Lab.
- Ten deliberately broken versions were each caught:
  - census: a widened portfolio pattern, a merge pattern allowed on any branch, and the 60-line limit removed;
  - probe: blind to `fetch`, blind to environment reads, blind to `readFileSync`;
  - copies: a shallow copy allowed, an unset variable allowed, an AC40 test marked as allowed to fail, and one dropped from the copies list.

## 4. What is undone
- The commit, as above.
- The census check, J11 and every test that runs the build's code are unrun against real repositories: the copies, `specs/S-018.md` and `experiments/` are not in this pack.

## 5. What is needed outside my lane
- **Orchestrator:** commit these files on `build/check-author/P-005` with the `Agent-Session` and `Spec: S-020` trailers.
- **Orchestrator, every gate and Build run:** provide the four copies at `/home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model,portfolio}` with full history (Service-Desk also with `origin/item/P-005`). Set `S018_CLONES=/home/user` and log the commits.
- **Whoever owns E1:** `experiments/P-005-E1.md` must already be re-pointed to S-020, or J11 fails, as the spec intends.

## 6. Open questions
- **The "eleven kinds" figure (d3-README.md:11):** the file names 13 kinds in 12 entries, so "eleven" matches neither count. By the spec's rule it becomes ten; counted from the file, 12 kinds remain. No check depends on the figure.
- **Census message limit:** 60 or more merge or portfolio queue cards would fail S-018's census test while S-020's own census check passes. No main branch holds one today.
- **Portfolio pattern:** the spec's portfolio pattern also allows a stray file such as `queue/README.md`. The portfolio has no `queue/` today, and the check prints every allowed line at the gate.
- **Kept from S-019, still open:** whether AC63's import check should also scan `src/notify/`'s own files (S19-13), and the joins check's marker numbering (S19-1 and S19-2).