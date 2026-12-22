Round 4b is done and pushed. The head of `build/builder/S-020-bell` is now 64d23029.

**Change.** When a project is counted but the device's storage can't be written, home's welcome now reads: "Welcome. This is all your projects at once. Mark as seen can’t be kept on this device: its storage can’t be written here, so each visit is a first look." That second sentence is the sheet's own can't-keep wording, not new text. In every other state the welcome is unchanged. The change is in `welcomeNode` in /tmp/claude-0/s/370755368728/scratchpad/wt-bell/src/lib/tl-bell.js, copied byte for byte to src/public/lib/.

**Test.** I extended the existing welcome desk test in tests/desk/s020-bell.test.mjs. In the can't-keep state it checks that the sheet offers no Mark as seen and shows the can't-keep words, that the welcome equals the text above, and that the welcome never says "Once you tap Mark as seen". The test count stays at 24 because this went into an existing test rather than a new one.

**Commit.** 64d23029, authored as `builder <builder@agents.invalid>`, with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13e` and `Spec: S-020`.

**Results:**
- **Desk tests:** `S018_CLONES=…/clones npm --prefix src test` ran 1866 tests, all passing.
- **Locked J14 file:** `node --test tests/acceptance/S-020/s020-d2-j14-last-look.test.mjs` passed 5 of 5.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **Copies:** `cmp` shows tl-bell.js, tl-page.js and tl-home.js identical to their src/public/lib copies.
- **Surface guard:** `python3 governance/checks/surface_guard.py diff --range c6462c87..HEAD --branch build/builder/S-020-bell` reports "OK: 11 commit(s) in c6462c87..HEAD checked (4 merge(s) skipped, 0 exempt, 0 human)".

As you asked, I kept the 5th timeline.js change and the strict "older than" (`<`) test. I didn't rerun the four full locked suites. Nothing to save to memory.
