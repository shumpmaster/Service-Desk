# Brief: Check author, one correction to S-020's locked AC56 test (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGKFNPTY6QySCjruJAp), 20 December 2026, under the owner's answer "Correct the one (Recommended)" (questions/P-005-research-cut.md, #569; its answer record follows).*

**The correction.** tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs:213 flags a control as a search control when `/search/i.test(c.label)`, so a control named for the frozen design's map filter cut "Research" fails. S-020 AC56 (specs/S-020.md:461) forbids a magnifier and a search field, not the word "Research"; the test's own on-screen words line (:215) already reads `\bsearch\b`. Change :213's label test to the whole word (`/\bsearch\b/i`), keeping the role checks. Change nothing else. If the same substring test appears in another locked file (search tests/acceptance/ for it), list it in your return and change it only if it is the same check of AC56.

**Where.** /tmp/claude-0/s/370755368728/scratchpad/wt-ca, on build/check-author/S-020-research from item/P-005 at 46fa7c9a. Touch only tests/acceptance/**. Do not read src/ or tests/desk/.

**Identity.** `git -c user.name=check-author -c user.email=check-author@agents.invalid commit`, trailer paragraph `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGKFNPTY6QySCjruJAp/check-author-1`, `Spec: S-020`. No model names, no co-author lines. Never amend or force; push with `git push -u origin build/check-author/S-020-research`.

**Run.** `node --test tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs` with `S018_CLONES=/tmp/claude-0/s/370755368728/scratchpad/clones` before and after (its result may stay red for other reasons; report the AC56 test's messages before and after). Return the six-part contract.
