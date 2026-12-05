# P-005: the Definer's return on S-019 draft 3 (brief docs/briefs/P-005-S-019-definer-3.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH). The Definer ran 4 December 2026 on build/definer/S-019 (local), tip b874769d. Its return follows unchanged.*

---

S-019 draft 3 is committed on build/definer/S-019 at b874769d (parent 3c686f28), in the worktree /tmp/claude-0/s/010136313693/scratchpad/wt-definer. The only file changed is /tmp/claude-0/s/010136313693/scratchpad/wt-definer/specs/S-019.md. It answers B1, B2 and N1 to N9. Line numbers below are draft 3's.

## Contract
- **Changed:** specs/S-019.md only. Draft 3 has a new section, "What changed from S-019's draft 2" (:59), with one line per finding and a list of the lines whose meaning changed.
  - The header (:9) and "Plan review" (:212) now record draft 3 after round 2.
  - The "What changed from S-018" lines now hold as of draft 3.
- **Why:** the Critic failed draft 2 in plan review round 2 (reviews/S-019/_plan-review-round2-critic.md), and brief 3 asked for these fixes.
- **Verified:** by reading the cited files.
  - B1: decisions/questions/P-001-notify-job-merges.md:1, P-001-notify-deploys.md:1, MoreSheet/README.md:5 and src/lib/waiting.js:79-117 and :83.
  - B2: src/config/projects.json:10 (includedMinutes 3000), EXP-006-access-push.md:71-72, desk-notify.yml (:30-31 cron `2-59/5`; :48-49 one job) and P-005.md:119. The arithmetic: 12 runs an hour × 24 × 30 = 8,640 a month, so at least 17,280 minutes for two private repositories.
  - N8: I traced src/notify/**'s imports with a script. They reach 17 src/lib files. Only usage.js touches the network, and only through a `fetch` its caller hands it.
  - No test was run (I have no test duty).
- **Undone:** E1's registration still names S-018; re-pointing it is outside my area (J11). Round 3 has not been run.
- **Needed outside my surface:** round 3 by a fresh Critic, and E1 re-pointed to S-019 before freeze.
- **Open questions (28 to 37):**
  - 28: the sender's own list, now naming the owner's two standing rulings.
  - 29: who may open the sealed record.
  - 30: what a device may keep, and the read cost.
  - 31: how many projects the desk may connect.
  - 32: timing the three new kinds.
  - 33: how the alert job reads the other projects, now with each choice's spend and privacy.
  - 34: the three new kinds and the frozen design.
  - 35: where opening the desk lands.
  - 36: "Yours · waiting" and the rest of its word family against v56.
  - 37: a pull request's own states.

## Findings
- **B1:**
  - Q28 (:815) now names both rulings and More's words. It says choice (i) reverses the job-merges ruling, and would send a later project's deploys without putting them to the owner again, as the deploys ruling requires.
  - No ruling stands behind the third difference (questions held in a session). The sender's code gives it as AC77 (waiting.js:83).
  - Meanwhile the standing rulings hold: the alert job keeps today's two rules, and only the alert job applies them. Draft 3 does not apply the third difference.
  - AC23's last sentence follows the answer to Q28.
  - AC23 (:279) names that last sentence as the two rulings and gives the meanwhile.
  - J5 (:518) applies the two rules and adds three test cases. J4 (:517) gains a note that the list stays one.
  - The locked-check list (:575) adds the J5 cases and two contract inputs. No S-018 case's expected notices change.
- **B2:** Q33 (:820).
  - Choice (i) now says the key would be held by a job of the public Service-Desk, whose run logs anyone can read. It adds no new spend.
  - Choice (ii) now says each private project's runs stay private, and gives its minutes, against the account's 3,000 included minutes and the plan's "$0 a month of new spend".
- **N1:** J11 (:524) now says E1's baseline sets V7's target when E1 runs, and goes to the owner with the Build gate's case. The plan's E1 close and its fallback go with it. The experiments line (:731) is fixed, and the closing lines (:827) add E1's baseline to the Build gate's case.
- **N2:** the Known limits lines are fixed:
  - :696: runs are kept apart by the job's one concurrency group.
  - :698: repeats are found only within the sealed records' 7 days.
  - Q29 (i) (:816) says the count sees only 7 days of records.
- **N3:** Q37 (:824): under (i), a pull request on the waiting list keeps AC8's "Yours · waiting". Every other pull request shows `other` with GitHub's word.
- **N4:** Q36 (:823) is now put for the whole family of words v56 rewrites (Yours, By proxy, For you, by proxy, Yours to rule, Yours · waiting, Your ruling). It names the criteria that use them and says why the family is asked as one.
- **N5:** AC18 (:274): while Q34 is open, home's sentence, badge, heading and pills count every entry on the list, the three new kinds included. That count can be larger than the rows drawn, and "Nothing needs you" is never shown while one of them waits.
- **N6:** Q35 (:822): no link between the timeline and the core screens is built meanwhile. Each is reached by its own address, and the timeline also by a notice.
- **N7:** "Words used throughout" (:220) now gives a portfolio queue card's action, card and due time.
  - Action: Open on GitHub, with no answer link (portfolio.js:68).
  - Card: a decision card's, each part "not recorded" until a record holds it.
  - It leaves the list when its file leaves queue/.
  - AC40 lists it apart, untimed, with its reason.
- **N8:** AC63 (:313) now reaches every src/lib file that src/notify/** imports, directly or not; there are 17 today, named. The three that are risk paths are named. A `fetch` handed in by the caller counts as the caller's. Its check takes the file list from the imports when it runs.
- **N9:** AC57's (:283) first sentence no longer names the three kinds. AC15 (:250) and AC23's sentences about the Design gate are reworded in place, with S-018's words cited beside them.

## Lines whose meaning changed
Everything else in draft 3 is added facts or rewording.
- **AC23, J5 and J4's note:** meanwhile the alert job does not send a pull request the automatic job may still merge, and sends waiting deploy runs only in a project marked `deploysNeedOwner`. Draft 2 sent J4's whole list. J5 gains three test cases for this.
- **Q28:** its meanwhile moves from choice (i) to the standing rulings, and AC23's last sentence now follows the answer.
- **AC18:** the count can be larger than the rows drawn while Q34 is open. Draft 2 left this unstated.
- **"Words used throughout", portfolio queue cards:** their action, card, due time, leaving rule and AC40's untimed listing. Draft 2 left these unstated.
- **AC63:** its reach widens to every src/lib file that src/notify/** imports, and a handed `fetch` counts as the caller's.
- **Q36:** the question widens from one word to the family. Its meanwhile names AC3 and "Who decided" as reading as written.
- **J11:** E1's baseline goes to the owner in the Build gate's case, not at the Design gate.
- **Q35:** no link is built meanwhile.
- **Q37:** under (i), AC8 governs a pull request on the waiting list.