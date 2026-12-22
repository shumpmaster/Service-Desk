Round 5b is done, and every check you asked for passes. The head of `build/builder/S-020-bell` is now d7b502de, pushed from 3b200164.

**Change.** When storage can't be written (`cantKeep`), the "Not counted yet: …" line now names the projects without "Open a project to count it." Where the device keeps looks, that call to open a project is unchanged. The fix is one condition in `uncountedLine`, with its doc comment updated, in /tmp/claude-0/s/370755368728/scratchpad/wt-bell/src/lib/tl-bell.js, copied byte for byte to src/public/lib/. Your round 5 wording is kept.

**Test.** The "R4-B1 and N-1" test in tests/desk/s020-bell.test.mjs now also covers the case where one project is counted and one is not, under `cantKeep`. It checks both a first open and looks already held:
- the sheet says "Not counted yet: Lab.";
- it does not say "Open a project to count it.";
- no other sentence names Mark as seen.

It also checks that the call stays when looks can be kept.

**Commit.** d7b502de, as `builder <builder@agents.invalid>`, with one trailer paragraph: `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/builder-13g`, `Spec: S-020`.

**Results:**
- **Desk tests:** 1868 of 1868 pass; the bell file alone passes 26 of 26.
- **Locked J14 file:** 5 of 5 pass.
- **Build:** "build: PASS (3 connected projects; 56 page modules in step)".
- **`cmp`:** tl-bell.js, tl-page.js and tl-home.js match their src/public/lib copies.
- **Surface guard** over c6462c87..HEAD: "OK: 13 commit(s) in c6462c87..HEAD checked (4 merge(s) skipped, 0 exempt, 0 human)".

I didn't rerun the four full locked suites; you didn't ask for them this round. Nothing to save to memory.
