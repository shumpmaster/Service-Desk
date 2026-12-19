## Outcome
S-025 is frozen at draft 5 on `build/definer/S-025-r`, and the branch is pushed to origin. I gave the two flagged Facts bullets their evidence and changed no other words. The facts lint now passes on the frozen spec.

**Shas**
- `9c5205a7`: "S-025 draft 5: evidence for two Facts bullets the facts lint flagged". It makes three insertions in specs/S-025.md:
  - Line 218, "Compare's answers for a kept head and a new one": adds `(specs/_S-025-github-checks.md:312-317, section 3)` after the bold label. Those lines are section 3's heading and its identical, ahead, diverged, behind and gone answers.
  - Line 236, "The measures this spec sizes against": adds line numbers inside the two citations that were already there. They now read `reviews/S-020-pieces/_reviewer-page-round3.md:31-39, "The budget"` and `reviews/S-020-pieces/_design-page-round3.md:83-86, "Not blocking", "Draw time"`. The lint treats the indented sub-bullets as part of the 236 item. I took the line numbers from the files as they are in /home/user/Service-Desk, which match origin/main. Those two review files are not in this branch's history.
- `3f3dd6a0`: "S-025 frozen at draft 5". It changes line 3 only, to `status: frozen   frozen_at: 2026-12-18   workstream: P-005 (the desk's timeline)`. I kept the workstream field and the three-space spacing that S-020 to S-024 use. The body cites reviews/S-025/plan.md and the owner's answer (questions/P-005-s025-freeze.md, #549).

Both commits are by `definer <definer@agents.invalid>`, with an `Outcome:` line and the trailers `Spec: S-025` and `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-S025-facts` (first) or `.../definer-S025-freeze` (second). Neither has a Co-Authored-By or Claude-Session line. Nothing was amended or force-pushed.

**How I checked the lint**
1. Before committing, I imported governance/checks/spec_check.py and ran `facts_violations('specs/S-025.md', text)` on three texts:
   - A scratch copy with line 3 set to frozen (/tmp/claude-0/s/314175813734/scratchpad/S-025-frozen-copy.md): `[]`.
   - The edited draft: `[]`.
   - The original at HEAD (fde031c8): exactly the two violations, at lines 218 and 236. So the check reproduces the flag the brief reported.
2. After the freeze, I ran the real command `python3 governance/checks/spec_check.py facts --base fde031c8` in the worktree. It printed "1 spec(s) frozen since the base ref checked for facts" and "OK: every spec frozen since the base ref lists its facts and known limits with evidence", with exit code 0. `spec_check.py status` also prints OK.

**Decision for you:** questions/P-005-s025-freeze.md, which the freeze commit cites, is not on this branch or on origin/main. It exists only on disk in /home/user/Service-Desk. It needs to reach main with or before this branch, or the commit's reference will not resolve.

Worktree: /tmp/claude-0/s/314175813734/scratchpad/wt-definer. Spec: /tmp/claude-0/s/314175813734/scratchpad/wt-definer/specs/S-025.md.
