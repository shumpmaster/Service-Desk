# Brief: the timeline's short J4 cases, to the Definer and the Check author (read-only)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 11 December 2026, from handoff part 48's Still open 2 and the start prompt "Bring the short J4 cases (part 48, Still open 2) to the Definer and Check author, then to me".*

Mode: read-only. Edit, commit and push nothing. Answer in your return.
Checkout to read: /tmp/claude-0/s/314175813734/scratchpad/wt-item (item/P-005 at a6b0fbf4). Repository copies at full history: /home/user/Service-Desk (its origin/main holds reviews/S-023/ and docs/reports/), /home/user/Model-Lab, /home/user/Personal-Org-Operating-Model, /home/user/portfolio. `git -C /home/user/Service-Desk show <sha>` and `log` are allowed; so is `gh api` read-only (GET) on shumpmaster/Service-Desk.

## The fault
S-023 (frozen 9 December) completed six J4 cases so every listed entry's `due_at` comes from a record the read holds (S-023 AC1, AC3). Its case list came from a count of failing tests, not an audit of every listed entry. Its checks' Critic (reviews/S-023/_critic-checks.md, finding 1) and the Check author (docs/reports/P-005-S-023-check-author.md on main, open question 1) found more entries whose due record no read holds:
- queue/ci-hold-36132341d06c.md (adding commit 3a78b9a1) in S018-D3-J4-sd-2026-11-12-failure, -11-13, -11-17, -11-17-answered, -11-18-answered, and in S-023's own copies (merge-by-hand.json:133, merge-conflict, merge-merged; S-018/d3-j4/S018-D3-J4-sd-2026-11-12-failure.json:114; sd-2026-11-17.json:138);
- ci-hold-5c01bb4f4ce3 and ci-hold-821406df0efa in the eight ffbefc49 cases (sd-main, sd-main-pulls, sd-handover-{real,sample,taken}, sd-pr473-back-at-ready, sd-session-{at-work,done}, lines 140-142), with neither adding commits nor runs;
- questions/P-003-baseline-proof.md in sd-2026-11-12-failure.json:115, with no adding commit and no answer record.
A build that follows AC1 and AC3 cannot pass those cases; S-020/d3-lib.mjs:119 rejects an entry with no RFC 3339 `due_at`.

## Answer each
1. **Audit, not a count.** Every J4 case and every case that lists waiting entries (S-018, S-020, S-023 copies, and any `expect_waiting` anywhere under tests/acceptance/): list each entry whose due record (by S-023 AC1/AC2) the case's read does not hold. Give the case, the entry, the record it needs (sha or object, from the repository or GitHub), and whether that record exists. Say how you searched so the list can be trusted as complete.
2. **For each entry, which is right:** (a) the case is short: its read should hold the record (as S-023 did); (b) the entry should not be listed at all under the spec (for example, an older hold card that is not the newest once all adding commits are read, S-023 AC3's last sentence); (c) something else. Cite spec lines.
3. **The route:** a further spec extending S-023 that completes those cases (the S-023 pattern), or another way. What would it change in the locked checks, item by item? Rough cost and risk.
4. **Any choice of meaning the owner must make,** stated as a question with options and your recommendation. Say "none" if none.

**Definer only:** also say whether S-023's own copies being short is a defect of S-023 that needs a superseding entry, or only an extension.
**Check author only:** also say whether the cases' adding commits and runs can all be fetched now (`gh api`), and the README open point S23-3 the Critic asked for: its words.

Return, starting `## Outcome` in plain English: your answers, numbered as above; open questions.
