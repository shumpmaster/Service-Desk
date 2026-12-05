# P-005: the Definer's return on S-019 draft 4 (brief docs/briefs/P-005-S-019-definer-4.md), verbatim

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Commits ea79f646 and 129b2001 on build/definer/S-019, then 7292f0e2 (E1 line 36, asked as a follow-up; the Definer's second return: "Line 36 of the E1 registration now says V7's target goes to the owner with the Build gate's case, as S-019's J11 says."). It follows unchanged, but for the model's name in its first line, left out as marked.*

---

Definer, S-019 draft 4. [The model's name is left out here, as AGENTS.md §1 requires of committed files.] The only sprint file marked `status: open` is docs/sprints/m1.1-first-sprint.md. Branch: build/definer/S-019 in the worktree /tmp/claude-0/s/639346606870/scratchpad/wt-definer.

**Summary.** Nothing failed and I skipped nothing in the brief. Draft 4 is committed in two commits, not pushed or merged. It fixes round 3's three blocking faults and answers its five notes. It writes the owner's answers to open questions 28 to 37 into the criteria and moves all ten questions under "Owner's rulings". S-019 now has no open question of its own. Three things go beyond the plain wording of the answers, and the confirmation review should look at them:
- **The three new kinds are drawn with the `other` icon.** Answer 34 (i) says only "existing components and the desk's own words". I named PriorityList and ShortCard for the row, the `other` icon from AC4's rule, DecodedCard with one line in the desk's own words, and Open on GitHub (AC57).
- **The weekly count runs as soon as the week ends.** That is how I applied answer 29 (i) inside AC41, because the sealed records are kept only 7 days.
- **Some portfolio cards get "not recorded" as their name.** This is my fix for round 3's note 6: a portfolio card whose file name is not in S-009's form has its name read "not recorded".

## 1. Changed (by file)
- **/tmp/claude-0/s/639346606870/scratchpad/wt-definer/specs/S-019.md** (commit ea79f646). Header, Plan review, the new section "What changed from S-019's draft 3" (line 63), "What changed from S-018" restated as of draft 4, Words used throughout, AC3, AC8, AC9, AC18, AC20, AC23, M8's reading, AC38, AC40, AC41, AC50, AC53, AC57, AC62, AC63, J1's "The reads", J2, J4, J5, J11, J12, J13, Locked checks, Areas touched, Facts, Risks, Stop rule, Owner's rulings, Open questions, Brief for the surface owner.
- **/tmp/claude-0/s/639346606870/scratchpad/wt-definer/experiments/P-005-E1.md** (commit 129b2001). Line 3 and the rule's references on lines 13, 21, 26, 28 and 30 now name S-019, and there is a new amendment note at line 49. The rule itself is unchanged.

## 2. Why
Brief docs/briefs/P-005-S-019-definer-4.md, the round 3 review (reviews/S-019/_plan-review-round3-critic.md), and the owner's answers (decisions/questions/P-005-s019-stop-and-open.md; L-0071).

## 3. Verified
- `python3 governance/checks/spec_check.py status --root .` gives "OK: every spec has a valid status and every ledger spec reference resolves".
- `spec_check.py frozen --base HEAD` gives "OK: no frozen spec changed".
- `surface_guard.py diff --range b874769d..build/definer/S-019 --branch build/definer/S-019` gives "OK: 2 commit(s) … checked".
- The two commits are authored `definer <definer@agents.invalid>` with committer Claude, and carry the Agent-Session, Spec and Outcome trailers. There is no co-author line, as the project's CLAUDE.md requires.

## 4. Not done
- E1 line 36 still says V7's target is "put to the owner at the Design gate". J11 says the Build gate's case. That line is outside the "Rule" section, and the brief allowed no rule change, so I left it.
- No push and no merge, as the brief says.

## 5. Needed outside my lane
- The Check author writes the changed and new checks listed under "Locked checks" (lines 622-647).
- The Chief of Staff records the freeze in a ledger entry once the confirmation review passes.

## 6. Open questions
- The round 3 Critic asked whether a pull request the automatic job merges should still count as a V8 miss. Draft 4 counts every step the filter leaves unsent the way AC41 already counts any step: a miss unless an open desk showed it within 5 minutes. That is unchanged; the Chief of Staff may want to put the question to the owner.
- E1 line 36 (see section 4).

## Brief items
1. Findings 1 to 3 are fixed (see the findings below).
2. Notes 4 to 8 are answered. The owner's answers settle notes 5 (by 33 (i)) and 7 (by 36 (ii)), and the rulings say so (lines 855-868).
3. Each answer is written into the criteria. Every "Meanwhile" the answers ended is removed or rewritten as the rule. Each question is under "Owner's rulings" (lines 855-868) with the owner's words, and its draft 3 text is kept beneath (lines 869-879). .github/workflows/desk-notify.yml is added to the areas with its risk path, R3 (governance/risk-paths.toml:12, :36; line 649, line 662). The moot facts are named: 29 (i)'s credential, now 33 (i)'s key; 33 (i)'s shared request budget; 33 (ii)'s secrets, minutes and spend.
4. 35 (ii): AC9 (line 291) and J13 (line 573). The start address and a bare open land on `#/t/`. The core home at `#/` is reached by one link from the timeline. The Design reviewer checks where the link sits; the design stays frozen.
5. 36 (ii): a new term, "The owner's marks" (line 267), names every criterion and rule it reaches: AC3, AC8, AC21, AC40, J1, J2, the waiting mark on a pull request, and "Who decided". AC3 (283), AC8 (288), J2 (562) and "Who decided" (269) each carry a sentence. No state, colour or rule of who decided changes. No locked check reads the drawn words.
6. E1 is re-pointed to S-019 with its rule unchanged. J11 says so (line 571).
7. The header (line 9) and Plan review (line 256) record draft 4 after round 3 and L-0071. Status stays `draft`.

## Round 3 findings
1. AC23 (line 326) names the filter in its opening, in its sentence on steps never notified, and in its last sentences. M8's reading (line 320) gains narrowing (5). J5 (line 565) adds "and not left out by the filter".
2. J4 gains "The alert route's filter" (line 564): a filter on J4's entries, deploy entries included; "in place of" is gone. In J5, `notified` is now the steps sent plus the pairs already in the set that are still on the list. J5's test gains the held-back pull request case and a run outside J4's list.
3. d3-j4-waiting.test.mjs:121-147 is listed as changed (line 633) and removed from the stand list (line 647).
4. The ruling on 28 (line 857) states both halves of the deploys ruling.
5. Settled by 33 (i): no secret is copied to another repository. DESK_VAPID_SUBJECT and DESK_BILLING_TOKEN stay in Service-Desk (line 862).
6. Words used throughout (line 265): a portfolio card's `name` comes from its file name in S-009's form, and is "not recorded" otherwise. J4's test sample uses that form (line 564).
7. Settled by 36 (ii): "The owner's marks" replaces the interim line (line 267).
8. AC63 (line 360) now cites rule0.mjs:19-22 and usage.js:64-67, :86, :106.

## Lines whose meaning changed in draft 4
The same list is in the spec at line 81.
- **J4's filter.** It leaves out a deploy in a project not marked `deploysNeedOwner`, a pull request the automatic job may still merge, and a question held or being recorded in a session, which is new. It is a filter only and adds no entry.
- **J5.** It hands on only what the filter lets through. `notified` is restated. The job reads every connected project with its own read-only key. AC41's lines are opened inside the job. The approval line adds desk-notify.yml. The filter has new test cases.
- **AC23.** The opening, the never-notified sentence, the every-project sentence (now true for the phone, not only the run logic) and the last sentences.
- **M8's reading.** Narrowing (5).
- **AC41.** The weekly count runs inside the job and writes only totals in the clear. Its test changes to match.
- **J12.** The Chief of Staff takes AC41's totals from the job's run.
- **AC50 and AC60.** Their counts-only line is now the rule rather than a meanwhile.
- **AC38.** Devices keep the records they have read. The job's key is approved, so it is no longer a stop.
- **J1's "The reads".** A device's later opens read only what changed.
- **AC62.** The limit of 5 stays. Its check gains a case for the key's read.
- **AC18.** The rows hold all nine kinds. Draft 3's count above the rows is gone.
- **AC20.** Its test also compares the timeline's rows.
- **AC53.** The three new names are checked on J4, the core Waiting screen and the timeline's screens.
- **AC57.** New paragraph, "The three kinds S-019 adds". Its test opens nine cards.
- **AC9 and J13.** Where opening the desk lands, and the link to the core home.
- **"The owner's marks"** in Words used throughout, plus the added sentences in AC3, AC8, J2 and "Who decided".
- **J2.** A pull request's own state shows `other` with GitHub's word. One on the waiting list keeps the waiting mark.
- **The portfolio card's `name`** in Words used throughout.
- **Areas touched.** desk-notify.yml is added.
- **Stop rule.** The approved key is no longer a stop. Any workflow other than desk-notify.yml is.
- **Locked checks.** d3-j4:121-147; d3-ac57 and d3-ac57b; d2-words:193; the J5 cases and the alert-run contract's inputs (held questions, and Service-Desk's mark so that S-018's deploy case D1 still sends); new checks for the start address and the link, the key's read in AC62, and AC41 run inside the job.
- **E1.** Line 3 and the rule's references now name S-019.
