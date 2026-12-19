# Brief: Check author, S-025's locked checks, round 2, completed to S-026 (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026. Rulings under L-0070.*

Work in /tmp/claude-0/s/314175813734/scratchpad/wt-check on build/check-author/S-025 (at 7f036c7f). First merge origin/item/P-005 (1e346292, which carries S-026 frozen, L-0090) into your branch with `git merge --no-ff`. Same identity and rules as round 1 (docs/briefs/P-005-S-025-check-author.md, in /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/): commit as `check-author <check-author@agents.invalid>`, trailers `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-25b` and `Spec: S-025`, no model names, Co-Authored-By or Claude-Session lines; push normally, never force; edit no locked file under S-018 to S-024; `S018_CLONES=/home/user` and a private TMPDIR under /tmp/claude-0/s/314175813734/scratchpad/ca25b, emptied after each run. Do not read the Builder's work or the reviews' files.

The Critic failed round 1; the owner then ruled the desk's own reads go first under the floor, and S-026 (specs/S-026.md, frozen) is that rule. Do:

1. **S-026's checks, as its "The checks" section requires.** The any-order proof covers every order S-026 allows; every any-order run is held to `floorAll`; a key of about 3,000 with the reset more than 30 minutes away where a page-first order reaches the raised floor while the desk's first read is under way; the stand-in's reserve counted as S-026's Words price it, from what it holds; from then to the reset the stand-in makes every desk request at full price and then exactly the margin of 100 beyond it, ending at or above 500 with nothing refused; and one control run making one request more than the margin must go below 500 — that run is held to the opposite and is not a failure of the proof (S-026 plan review round 3, N8). The stand-in also models poll parts asked with an ETag answering 200, within the margin. Where S-026 J1 says "the adapter answers 304", read "the fake" (N10).
2. **The stand-in reads only the `core` resource's remaining** (`x-ratelimit-resource`), so E3's outcome 1 cannot fool it.
3. **AC1's writer:** check each event's writer dated by its adding commit against that commit, by S-020 J1's writer rule.
4. **Open branches (S25-4):** each git-open branch's event must not be in `done` or `passed` (or must be in J1's open state).
5. **AC12's pill (S25-3):** on Service-Desk, once every part is read, the pill names the phase of the newest placed event. If the status file's phase form exists (S-020 AC52, home's summary line), add the three cases on a scratch copy as the capped and grown cases do; if not, say so.
6. **Push figure (N1):** count over the record files the page reads by S-020 J1; if that is not RECORD_LIKELY, say which set and why.
7. **Optional, if the fake already supports it:** AC3's refusal ending and the ask-again-each-cycle rule with AC16 from the third failure; a branch deleted between two branches pages ("dropped"); AC2's head commit's time and title.

S25-2 (AC10's live label on home) stays as is; the reviewers will check it by hand.

Report: what changed; the proof's table again (each case and key: every part read by, extra counted over baseline, allowed, and the margin run and control run); S-020, S-023 and S-024's runners before and after, test for test; the S-025 run's results; surface_guard on the range; open points.
