# PR #517, Reviewer round 2: the return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGNAn8wAK93LPD4yrVV), 6 December 2026. A fresh Reviewer, read-only, on the brief's Round 2 section (docs/briefs/P-005-PR517-reviewer.md), at head 5c8ae69d. PASS. Its finding 1 (the title) is fixed by retitling the pull request; findings 2 and 3 need nothing. Its return follows unchanged, its verdict marker set in a line so that this file carries none of its own.*

---

> (the return's first line was the PASS verdict marker)
Outcome: The suite failure from round 1 only happens when the check runs locally: on GitHub's merge of the pull request, `record_checks merges` passes. Round 1's three other findings are fixed, and since dbb3036c nothing has changed except what the brief allows.

I changed no files. I fetched origin first. The PR head is 5c8ae69d, and it matches the checked-out branch.

**Findings**

1. **Not blocking: the PR title still says "text records only".** The title is "The gate Critic reads the design folder's text records only, so it can start". The kept folders hold 5 pictures, so the wording is still not quite true.
   - It is gone from the body, from /home/user/Service-Desk/governance/PACKS.toml:103 and from /home/user/Service-Desk/decisions/questions/P-005-gate-critic-pack.md:1. `git grep "text records"` on both files finds nothing.
   - The same words are in the subject of commit b0ca516d. Changing that would mean rewriting history, so I am not asking for it.
   - Suggest retitling the PR, for example "...reads the design folder's records only...".

2. **Not blocking: one text file under references is still dropped.** `docs/design/references/*.md` (/home/user/Service-Desk/governance/PACKS.toml:106) picks up all 16 top-level .md files, 56,889 bytes. Because `*` never crosses `/`, it leaves out `docs/design/references/trial-view/2026-10-16-release-changelog-snippet.html`, a release-notes HTML snippet. That file is not one of the owner's notes and is not cited by the gate. The 16 kept files include `research-2026-10-19-modern-mobile-design.md`, which is not an owner note but is harmless.

3. **Not blocking, outside this round's scope: the `pr-body` check fails on the head.** Jobs 145924601094 and 145924600566 fail only because the PR is not a draft and two tasks are unticked: "The Reviewer's verdict recorded" and "The owner's verdict". The round-1 head failed the same way (job 145923287239). It should clear once both verdicts are recorded and ticked.

**Evidence**

- **`record_checks merges` on GitHub: passes.** Governance job 145924600942 checked out `4925a018 Merge 5c8ae69d... into 11f4960f...`.
  - `record_checks merges --base 11f4960f`: "1 first-parent commit(s) ... OK: every merge and Orchestrator commit on the first-parent line holds", then PASS.
  - Every other check passes except `review_check pr 517`. It fails only for "missing verdict: reviews/517/owner.md" and "missing verdict: reviews/517/reviewer.md" (R3), which the brief expects.
  - The round-1 head's run (job 145923287451, merge 6a643b55) also passed `record_checks merges`.
  - This matches /home/user/Service-Desk/docs/handoff/2026-12-05-chief-of-staff-p005-41.md:70: run locally on a records branch, the check reports every orchestrator commit; CI runs it on the merge, where it passes. Round 1's blocking finding is that known local artifact, not a defect.
  - The new commit 5c8ae69d is also authored `orchestrator`. It too passes on the merge.
  - Logs saved: /tmp/claude-0/s/798865696354/scratchpad/gov_5c8.log and /tmp/claude-0/s/798865696354/scratchpad/gov_dbb.log.

- **Round 1 finding 3 (references added): fixed.** `"docs/design/references/*.md"` is added to `[roles.critic-gate]` may_read at /home/user/Service-Desk/governance/PACKS.toml:106. The comment at lines 103-104 now says "The design folder's records", and no other part of PACKS.toml changed. The record's "Read as" text at /home/user/Service-Desk/decisions/questions/P-005-gate-critic-pack.md:13 matches: it names the pattern and says the five kept pictures stay.

- **Counts (count2.py, PR PACKS): true.**

  | Tree | Files | Bytes | MiB | Over 1 MiB |
  |---|---|---|---|---|
  | item/P-005 | 1,639 | 30,803,432 | 29.38 | 0 |
  | Built tree (PR tip plus item diff) | 1,644 | 30,846,304 | 29.42 | 0 |
  | Old patterns, for comparison | | | 213.47 | |

  - The record's line 14 says "about 1,640 files and about 29 MiB ... 1,623 files before the references' notes were added". That holds: 1,623 + 16 = 1,639.
  - The body's "about 1,640 files and 29.4 MiB" also holds.
  - Record line 2 is unchanged, and `record_checks decisions` passes in CI.

- **Body list: complete.** The opening paragraph names the element library, card map, agreed screens, audits, design requests, the folder's notes and "your own notes among the references". That covers all seven patterns, including `requests/**`, which round 1 found missing.
  - The body still opens with a plain "What this means for you" paragraph.
  - The ticked tasks are PACKS.toml and the verbatim ruling, and both are in the diff.

- **Scope since dbb3036c: clean.** `git diff --stat dbb3036c 5c8ae69d` touches exactly four files: governance/PACKS.toml (+1 pattern, comment reworded), decisions/questions/P-005-gate-critic-pack.md (lines 1, 13, 14), docs/briefs/P-005-PR517-reviewer.md (the Round 2 section added) and reviews/517/_reviewer-round1.md (new). No session-lines file changed, and RUNNER.toml did not change. The round-1 record has no marker line; grep finds none.

**Open questions**
- Should the PR be retitled to drop "text records only" before the owner gives a verdict? See finding 1.

Files:
- /home/user/Service-Desk/governance/PACKS.toml
- /home/user/Service-Desk/decisions/questions/P-005-gate-critic-pack.md
- /home/user/Service-Desk/reviews/517/_reviewer-round1.md
- /home/user/Service-Desk/docs/briefs/P-005-PR517-reviewer.md
- /home/user/Service-Desk/docs/handoff/2026-12-05-chief-of-staff-p005-41.md
