## Outcome
S-023 draft 2 is committed and pushed as d3bb506b on build/definer/S-023, on top of draft 1 at a2762e1c. It was committed as definer with the trailers `Agent-Session: session_01QBwHGMqJcjZ5yHMTcjdg5Y/definer-S023` and `Spec: S-023`. It answers the Critic's round 1 verdict: B1 now cites the owner's answer "When first listed (Recommended)", and N1 to N9 are fixed as the Critic routed them. Every fact the Critic could not check matches git and `gh`; the results are below. It is ready for the Critic's round 2.

File: /tmp/claude-0/s/954784658202/scratchpad/wt-definer/specs/S-023.md

## What changed, per finding
- **B1:** AC1's gate and question rules now cite decisions/questions/P-005-gate-question-due.md. A gate is due from the commit that adds its card to queue/. A question is due from the commit that brings its file to main. "Settled here" is gone, and "Owner's rulings" records the answer with the option not chosen. The header says this settles d3-3 for J4 and leaves AC40's and AC41's starts unchanged.
- **N1:** The header, the citations note and Risks now say that AC1 follows S-020:409 and that V8's measure keeps AC41's start (S-020:524).
- **N2:** Risks now says how far apart the two times can be. For a gate it is the gap between its case and its card reaching main (14 minutes for dor-2). For a question it is as long as its pull request stays open, which can be days. Under AC41 as written, such a step can count as a V8 miss. The owner accepted that with the words "Either way the 5-minute measure keeps its own start".
- **N3:** The decision-card rule reruns S-009's rule the way AC40 does (S-020:511):
  - with notes, the earlier of the notes' main-line commit and the `card` entry plus 24 hours;
  - with no notes, the `card` entry plus 24 hours alone (P-004-dor-fail-1);
  - with no `card` entry in any dispatch-log file on main, S-009 shows the card at once (AC7), so it is due at the main-line commit holding its card file.

  A `card` entry in an older month's file is read, under AC3.
- **N4:** AC4 now names the build's dating of a deploy by its deployment's `created_at` (src/lib/tl-waiting.js:296-298), beside the gate (28d99334) and question (:314) readings. All three change to AC1.
- **N5:** Item 1 says only 984f4bc7 dates the gate. ba691710 and the gate case file are added so the case tells the two rules apart: a build that dates the gate by its case gives 05:22:15Z and fails the new entry. Without them, such a build could only fail by answering "not recorded". Both are real records dated before each case's `now`.
- **N6:** The header says no design file changes: the library (version 72) holds no Late banner words, and mockup v56 is not edited. AC14a says the Design reviewer checks it as AC14's banner (component, colour and place) with the new words.
- **N7:** AC4 now says S-022's checks run as S-022 made them, in place under tests/acceptance/S-018/ (S-022:91), through S-020's runner as today.
- **N8:** Item 7 rests on the owner's approval at the freeze, which "Owner's rulings" records and the freeze card must name. The lookahead now reads `Can[’']t read`. It accepts the quiet line with or without a full stop: S-020:451 has none, and the build's df745c0b adds one.
- **N9:** Item 8 adds optional view-case fields for when the desk opened and for a kept read, for example `opened_at` and, per project, `kept`. Because the loaders are locked, S-023's hooks resolve S-023's own d2-lib copy to carry them to the adapter. No locked file is edited.
- **Other:** The d3-lib citation is corrected from :117 to :119, and "Plan review" records round 1.

## Facts re-verified (in /home/user/Service-Desk after `git fetch origin main`, and with `gh api`)
- **First-parent positions:** I checked each full hash against `git rev-list --first-parent origin/main`. All of these are on main's first-parent line: 984f4bc7, ba691710, 3a78b9a1, 884ce48d, a6c41854, 2a09981a, 8b6f2cdf, 2e68a77e, 99560d9e, 04b722ec, f50d7eea, 5ceb3a58, 821406df.
- **984f4bc7:** committed 2026-11-13T05:36:25+00:00; it adds queue/P-005-dor-2.md.
- **ba691710:** committed 2026-11-12T23:22:15-06:00; diffed against its first parent, it adds docs/gates/P-005/design-gate-1-case.md.
- **3a78b9a1:** committed 2026-11-11T21:44:33+00:00; it adds queue/ci-hold-36132341d06c.md.
- **884ce48d:** committed 2026-12-01T11:23:02+00:00; it adds queue/ci-hold-5c01bb4f4ce3.md.
- **a6c41854:** committed 2026-11-04T14:52:40-06:00; it is 2a09981a's first parent.
  - `git show a6c41854:status/P-004.toml` reads `state = "dispatched"`, `role = "critic"`, `last_verdict = "none"`, `plan_round = 0`, with no `gate` and no `card`.
  - `git diff a6c41854 7f62d93c -- status/P-004.toml` is empty, so this is the same file the Check author read at 7f62d93c.
- **2a09981a:** its diff against a6c41854 changes the state to `waiting-owner` and adds `gate = "dor-fail"` and `card = 1`.
- **`git ls-tree 821406df queue/`:** it holds queue/P-004-dor-fail-1.md, queue/P-005-dor-2.md, queue/ci-hold-36132341d06c.md and queue/ci-hold-5c01bb4f4ce3.md, among others. So the missing-card case's tree leaves out a file the real tree has, which is that case's alteration.
- **`git log --first-parent --format='%h %cI' 821406df -- status/P-004.toml`:** 2a09981a at 2026-11-04T20:54:17+00:00, then 7f62d93c at 20:49:19Z, then 51633938 at 20:35:11Z. The log on origin/main today is the same, so no commit after 2a09981a changes the file.
- **Deployment 8002602958:** environment production, task deploy, sha 24664c2d, created 2026-11-23T15:12:31Z.
  - Statuses: waiting at 15:12:33Z (two), queued at 15:13:19Z (two), in_progress at 15:13:21Z, success at 15:14:17Z.
  - Run 45202613953 is attempt 1 with head 24664c2d.
- **Deployment 6921141774 (also checked):** environment preview, created 2026-10-07T21:18:46Z.
  - Statuses: waiting at 21:18:47Z, then queued, in_progress and success.
  - Run 37686411421 is attempt 2 with head bbd7abcf; attempt 2 started at 21:18:44Z.
- **Also confirmed:** 8b6f2cdf adds decisions/P-003/failure-15-notes.md; 2e68a77e adds decisions/Q-026/stop-1-notes.md; 99560d9e at 00:38:17Z adds both P-005-s012 question files; 5ceb3a58 at 08:14:25-06:00 adds decisions/P-005/dor-2.md.

## Open questions
None for the owner. Three points for the Critic:
- **N3's "at once" case.** For a card S-009 shows at once because no dispatch-log file on main holds its `card` entry, AC1 dates it at its card file's main-line commit. I read that from S-009 AC7 and S-020:409. It is new wording, not a new rule, but it is the one place where draft 2 says something S-020 does not say outright.
- **N9's mechanism.** The hooks resolving S-023's own d2-lib copy is offered as the way to carry the new field. The Check author may carry it another way, as long as no locked file is edited.
- **Freeze card.** The owner's freeze card must name item 7, since it rests on the freeze approval.

The answer record for B1 is cited as decisions/questions/P-005-gate-question-due.md, landing with #546. It is not yet on item/P-005.
