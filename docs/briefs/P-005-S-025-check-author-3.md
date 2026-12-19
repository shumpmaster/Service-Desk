# Brief: Check author, S-025's locked checks, round 3, the last (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026. Rulings under L-0070.*

Continue on build/check-author/S-025 from dfc02d51 in /tmp/claude-0/s/314175813734/scratchpad/wt-check, same identity and rules as round 2 (/tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-025-check-author-2.md); trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-25c`, `Spec: S-025`, and an `Outcome:` line. TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/ca25c; write nothing at the top of the scratchpad folder. The Critic's round 2 found the owner's condition met and one gap blocking; a FAIL after this round goes to the owner.

1. **Blocking (F1): hold the Builder's desk to S-026's raised floor.** On the fake nothing the desk polls changes after its first read, so a desk keeping S-025's plain 500 floor passes every case. Since the reserve always includes the margin of 100, no call's counted page requests may exceed the remaining reported before that call less 600 (for concurrent calls, the lowest remaining reported on answers that arrived before the call began). Add that bound, read from the fake's log, to the floor case, the push-during-first-open case and its baseline, and the grown case; and hold push-during-first-open to `floorAll` too, as the proof holds the stand-in. Show the bound fails a plain-500 desk (the stand-in run with its reserve set to nothing) and passes the stand-in as built.
2. **Wording:** README:112 and s025-order.test.mjs:12 say the desk's parts are "placed first in a call that carries both"; in the page-first branch (standin:414-418) the page's part is sized first. Describe what the stand-in does.
3. **Ruling, AC12's two status-file cases (S25-3):** no status file holds a phase (status/*.toml have `stage` and `state` only), so those two cases are not written; say so in the README as held for the Definer if a phase form is ever added. Nothing to build.
4. **Ruling, S25-2:** AC10's live label on home stays a hand check; I name it in the reviewers' briefs. Say so in the README.
5. **Optional, if cheap:** AC16 from the third failure and AC3's refusal ending on a later open from a kept store (the fake already refuses); N3, `page=` without `per_page` paging at 250 for compares.

Report: what changed; the proof's table and the new bound's results (stand-in passes, plain-500 desk fails); S-020, S-023, S-024 runners before and after; S-025 run results; surface_guard on origin/item/P-005..HEAD; open points.
