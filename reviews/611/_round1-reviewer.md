Verdict: FAIL
Outcome: The address, the trial page and the desk's own behaviour hold up, but odd file names or control characters in a commit can put a wrong row in the list or stop it being made, and the branch now carries S-027's locked tests, which cannot reach main yet.

This verdict is on **2bf35692** (build/builder/S-027-first-step). I reviewed 6b48cc5a against main at 6ccaf353, then `git diff 6b48cc5a 2bf35692 -- src tests/desk`. When I finished, the pull request's head was still 6b48cc5a. Line numbers are 2bf35692's unless marked.

# Blocking

**1. The maker trusts Git's text output, so hostile or odd input gives a wrong list, or none** (src/tools/ready-list.mjs, `commitsOf` and `changesOf`). I reproduced each case at both commits, using the Builder's fixed repository plus one commit.

- **A file name with a double quote, backslash or tab.**
  - For `reviews/2/a"b.md`, the row's time is "not recorded". The same file named `ab.md` gives 2026-10-06T11:00:00Z.
  - Cause: `changesOf` runs `git log --raw` without `-z`. Git then quotes such names even with `core.quotePath=false`, so the path never matches and its history comes out empty. `ls-tree` in the same file does use `-z`.
  - `pageFileClass` accepts these names (`reviews/.+\.md`).
- **The character 0x1E in a commit message**, on main or at the head of any branch.
  - The maker stops with "Cannot read properties of undefined (reading 'split')".
  - On main this is permanent: no list can be made for that project again until the code changes.
  - 0x1E or 0x1F in an author's name also stops it ("Invalid time value").
- **A forged commit.** A message holding 0x1E and then text in the maker's own field layout adds a commit that does not exist. The set held 12 commits where Git has 11, and it passed `packSet`, which runs the phone's own check.

Why this blocks:
- AC2 says nothing on the list is untrue, and J2 says the set is what the desk itself reads.
- AC9's weekly comparison remakes the set with this same code, so it would repeat the error and report "The same".
- This commit's code is what the job will pin in three projects, so a later fix costs three workflow approvals.

None of the three real projects has such a file name or commit today, so no real list is wrong now.

Fix: use `-z` for both `git log` reads, put author fields where they can't shift the others, and add tests for these cases.

**2. Merging 2bf35692 as it stands would put S-027's unfinished locked tests on main.**
- b3e7a3cd merges build/check-author/S-027 into the Builder's branch. Against main, tests/acceptance changes by 28 files and 2,062 lines, including one line of a locked S-018 test.
- tests/acceptance/** is class R3 (governance/risk-paths.toml:13), so the pull request would also need the owner's verdict. It needs only reviewer and design-reviewer today.
- These tests failed their own review (reviews/S-027/_tests-review-round1-critic.md at 493d16c3), and most are red until the rest is built.
- L-0126 allows merges of item/P-005 only while every red test is on its list. None of these is.
- Fix: land only the Builder's src and tests/desk changes now, or settle the tests, the owner's verdict and a ledger entry first.

# Not blocking

3. **Any https redirect is followed** (src/lib/readyserve.js, the `Location` check). I had GitHub's answer point at `evil.example`, `169.254.169.254`, `api.github.com/user` and an address with a password and port 8443. Each was fetched and handed on with status 200.
   - The desk's key was never sent to any of them. Only GitHub's own answer can name the address, and the phone refuses bytes whose SHA-256 is wrong.
   - I would still allow only GitHub's file hosts, with no port or user name, once the trial shows which host is used.
4. **The weekly comparison will raise false alarms.** `--against` reads the branches as they stand on the day it runs. After I deleted one branch, an untouched set was reported as different (25 events against 24). AC9 says a difference withdraws every set since the last clean check. Settle this before that script is built.
5. **Times in the dispatch log can mislead the "Stalled" switch.**
   - A step dated near JavaScript's last date (+275760) stops the maker.
   - From reading the code and one test: when a log line is dated after its own commit, a step can stay "Running" past the moment it should turn.
   - Neither occurs in the real records.
6. **The version test sees only what its fixed records exercise.**
   - It failed, as it should, when I changed "A step stalls" and when I changed the version number alone.
   - It passed when I changed "The spec fails its review" and "The brief passes its readiness check".
   - That meets the spec's words. More fixed records would make it stronger.
7. **The pull request's body is true but incomplete.**
   - It opens in the right form, admits what is unproven, and each ticked task is done.
   - It does not say that it also brings S-028's draft plan and mockup, or that the trial page's files would ship with a later production deploy.
   - If the locked tests stay in, it must say so.
8. **The spec says "on a trial branch and a preview".** The preview deploys only from main (.github/workflows/desk-deploy.yml), so merging is the only route. The page and the address should come out, or be finished, before a production deploy.

# What held up

**The address**
- Sign-in is checked first. With none, a bad one, another person's or an expired one, it answers 403 and GitHub is not asked.
- Only the three configured projects are accepted, matched whole. Extra, repeated or malformed questions get 400 with no request sent.
- The file is fetched by its number in the project's own release, never by an address in the record.
- Another uploader's file, or one with no SHA-256, is refused.
- Answers and requests are marked no-store, and errors are fixed phrases with no record text. The address logs nothing.

**The maker on real records**
- Against the desk's own read, 0 events differ: 7,054 in Service-Desk, 2,118 in Model-Lab and 1,717 in Personal-Org-Operating-Model.
- The same input gave the same bytes.
- 2bf35692 builds the list as at its commit's time. I carried it forward to four later moments, up to 29 December, against a list made at each moment: 0 different.

**The eventbase and recordevents changes**
- `headerField` gave the same answer as main's in 237,332 comparisons, over the three projects' Markdown files and random texts.
- `turns` acts only when a caller passes it, and only the maker does.
- The src/public/lib copies match, and the build check passes.

**The trial page**
- On the production address it says it works on the preview only, and asks for nothing.
- On the preview address it kept nothing in local storage, session storage or IndexedDB, and showed only times, sizes and project names.
- At 2bf35692 it says at once when you are signed out, and says plainly when the server fails.

**The job's text** (first-step/desk-ready-list.yml, changed at 01:41 UTC)
- Its commands and file label match 2bf35692. They do not match 6b48cc5a, where the make command fails, so the job must never be pinned to 6b48cc5a.

# What I ran

| Run | Result |
| --- | --- |
| Desk tests, main | 2,261: 2,260 passed, 0 failed, 1 skipped |
| Desk tests, 6b48cc5a | 2,284: 2,280 passed, 0 failed, 4 skipped |
| Desk tests, 2bf35692 | 2,285: 2,281 passed, 0 failed, 4 skipped |
| S-027 desk tests with the real copies, 2bf35692 | 24 passed, none skipped |
| tests/acceptance/S-025 (runs S-018 to S-025) with the clones, main and 6b48cc5a | The first 565 results: the same tests red on both by name, all of them in L-0126 |
| S-027 locked tests, 2bf35692 | Server: 8 passed. Job: 5 passed, 3 failed: two for the workflow that isn't there yet, one the known second-part texts test |
| surface_guard over the Builder's commits | OK |

GitHub's governance check is red on 6b48cc5a only for the two missing verdicts, mine and the design reviewer's.

# What I could not check

- **The end of the S-025 run.** I stopped both sides at result 565 of roughly 580, because the last tests take about four minutes each. The machine had also restarted once, so this was a second run. I did not repeat it on 2bf35692. The files that differ there are loaded only by the address, the trial page, the maker and the build check.
- **Real services.** I had no real release file, GitHub redirect, uploader record or label, no Cloudflare processor time, and no iPhone or Safari private tab. The browser runs used Chromium with stand-in answers.
- **The job on GitHub's machines,** including reading pull requests with its own token. I built the pull request files from GitHub's plain list, without their files, commits or merge messages, so the 0-different result does not cover those.
- **The stop record from main.** It is not there yet. My keyless read was limited by GitHub's API and got 404 from the plain address, and the tool rightly said nothing would be made.

I changed nothing in the repository and removed my scratch folders. Together they went over the 300 MB limit: about 340 MB on disk, and up to 3.4 GB in memory-backed storage. Free disk space never fell below 4.2 GB in my checks.

