**1. What I did**
I made the one correction. In `tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs`, line 213 now tests a control's name with `/\bsearch\b/i.test(c.label)`. Before, it used `/search/i.test(c.label)`. The `role === 'search'` and `role === 'searchbox'` checks are unchanged, and so are lines 214 and 215 (the markup check and the on-screen words check). Nothing else changed: the diff is one line in one file.
- Commit: 6e61e6bf on `build/check-author/S-020-research`, branched from item/P-005 at 46fa7c9a. Committed as `check-author <check-author@agents.invalid>` with trailers `Outcome:`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/check-author-1` and `Spec: S-020`. It has no model names and no co-author lines.
- Pushed: `git push -u origin build/check-author/S-020-research` worked (new branch on the remote).

**2. Evidence**
I ran `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones node --test tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs` before and after the change.
- **Before:** 4 passed, 4 failed. The AC56 test ("no place drawn from real records shows any of the mockup's example strings, and none has a search control") was test 7 and passed with no messages. That is because the Builder had left the Research cut out of the map filter.
- **After:** 4 passed, 4 failed. The AC56 test still passes with no messages. The output matches the "before" output line for line, apart from durations.
- **Still failing, for reasons this change doesn't touch:** AC12 (test 1), AC53 Words sheet (test 5), AC53 one kind and one name (test 6), and AC53 core Waiting screen (test 8).
- **Does the check still catch a real search control?** I checked the new pattern against sample names:
  - Caught: "Search", "search", "Search projects".
  - Not caught: "Research", "Researchers", "Find".
  - The old pattern caught every name containing the letters "search", "Research" included.
- Full logs: /tmp/claude-0/s/370755368728/scratchpad/ca-before.txt and /tmp/claude-0/s/370755368728/scratchpad/ca-after.txt

**3. Same pattern in other locked files (listed, not changed)**
- `tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:223` has the same `/search/i.test(c.label)` test.
- `tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs:213` has it too.

Each one checks AC56 as its own spec states it (S-018's and S-019's AC56). Neither is S-020's check, and the owner's answer covers one line ("Correct the one"). So I left both alone, as my charter requires.

Decision for you: if those two suites still run against the current desk, they will fail once the Builder draws the Research cut. Each would need its own correction under its own spec, and the owner would have to approve that.

**4. Not done**
- I didn't change any other file or line.
- I didn't read `src/` or `tests/desk/`.
- I didn't merge.

**5. Risks**
A control whose name is a compound word containing "search" (for example "Researchsearch") would no longer be flagged. AC56 forbids a magnifier and a search field, not those letters, so this narrowing matches the owner's answer.

**6. Hand-off**
The branch is ready for a Critic to check and to join item/P-005. After that, the Builder can draw the Research cut in piece 11's fix round.

Files:
- /tmp/claude-0/s/370755368728/scratchpad/wt-ca/tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs
- /tmp/claude-0/s/370755368728/scratchpad/wt-ca/tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs
- /tmp/claude-0/s/370755368728/scratchpad/wt-ca/tests/acceptance/S-019/s019-d2-ac12-13-53-56-words.test.mjs
