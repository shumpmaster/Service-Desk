# Brief: Definer and Check author, three questions on S-025's locked checks (P-005, M7 piece 10), read-only

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026.*

Read-only: edit nothing, commit nothing. Work in /tmp/claude-0/s/314175813734/scratchpad/wt-item (item/P-005 at 5cbf2786; S-025 and S-026 frozen, S-025's locked checks under tests/acceptance/S-025/). Repository copies at full history are in /home/user/{Service-Desk,Model-Lab,Personal-Org-Operating-Model}. Do not read src/, tests/desk/ or any Builder return: these questions are about the specs and the locked checks only.

Piece 10's build of S-025 leaves two S-025 locked tests red besides E3, and one question about the fake GitHub. Answer each with the spec lines that settle it, and say which of these it is: (a) the test holds and the work must change; (b) the test contradicts a frozen spec and must change (say what the change is, in one sentence, and whether it changes the spec's meaning); (c) two frozen specs disagree, so the owner must choose (give the two choices in plain words).

1. **tests/acceptance/S-025/s025-page.test.mjs:35 (AC6, later open; the b9a push case).** It forbids "Not begun" and "No events yet" at minutes 0 to 1, before the head moves at minute 2. A reading offered: at minute 1 the kept head is confirmed by the poll and the branches are read, so under AC4 ("A 304, or the kept head again, changes nothing") and AC6 ("When any part … is unread") every part is read and the kept list's own words apply. Which reading do S-025 and S-026 support?
2. **tests/acceptance/S-025/s025-reads.test.mjs:67 (AC1).** It wants handovers written by their adding commit's writer (the Orchestrator) and the open card P-004-dor-fail-1 timed by its adding commit. S-018 J1 says a handover's writer is "agent chief-of-staff" (specs/S-018.md:267) and an open card is timed by its dispatch-log `card` entry (specs/S-018.md:414). The locked S-018 tests S018-J1-session, S018-J1-two-card-lines and S018-J2-model-step hold S-018's rule. Does S-025 AC1 (and its list of records that take their times from inside the file, specs/S-025.md:33 to :35) replace S-018 J1 for these, or leave them?
3. **The tree read.** S-001 J1 reads a tree by tree sha. The S-025 fake answers `git/trees/<x>` only for a commit or ref sha, so a tree sha answers 404. Is the fake wrong against J1, or does S-025 allow the read by commit sha? What does either cost against S-026's figures?

Definer: answer as the author of S-025 and S-026. Check author: answer as the author of S-025's locked checks, and say for each red test what you meant it to hold, citing your earlier returns in /tmp/claude-0/s/314175813734/scratchpad/pending/docs/reports/P-005-S-025-check-author*.md if useful.

Return `Outcome: <one plain sentence>` on the first line, then the three answers. Do not name any AI model.
