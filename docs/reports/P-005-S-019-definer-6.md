# P-005: the Definer's return on S-019 draft 6 (brief docs/briefs/P-005-S-019-definer-6.md), verbatim, and the Chief of Staff's confirmation by the diff

*Recorded by the Chief of Staff (session_01QBwHGMvQCRMb5u8iJENsG6), 5 December 2026. Commit 544a02f1 on build/definer/S-019.*

## The confirmation by the diff and the checks (the owner's "Freeze once it's out (Recommended)", L-0073)
- `git diff --stat 96981567..544a02f1`: "specs/S-019.md | 93 ++++++++++++++++++++++++++++++++++++----------------------", "1 file changed, 58 insertions(+), 35 deletions(-)".
- Criteria (`- **AC<n>` heads) at 96981567 and 544a02f1: 53 and 53. Join sheets (`- **J<n>` heads): 17 and 17.
- Every added line read: each is a removal's replacement, a rewording that says the count moved, the "What changed from S-019's draft 5" section, or the owner's ruling block; none adds a criterion, rule or check. AC41's test sentence is S-018's, kept, followed by the note that S-019 builds no count of it.
- `python3 governance/checks/spec_check.py status --root <worktree>`: "OK: every spec has a valid status and every ledger spec reference resolves".

Confirmed: draft 6 adds no criterion.

## The Definer's return

---

S-019 draft 6 is committed as a single commit, 544a02f1, on build/definer/S-019 (on top of 96981567), in /tmp/claude-0/s/639346606870/scratchpad/wt-definer. It takes the weekly count that measures V8 out of the spec and adds no criterion, rule or check. The status stays `draft`. Not pushed or merged.

## 1. Changed (by file)
- /tmp/claude-0/s/639346606870/scratchpad/wt-definer/specs/S-019.md, and nothing else.

## 2. Why
- Brief: docs/briefs/P-005-S-019-definer-6.md.
- The draft 5 review: reviews/S-019/_plan-review-draft5-critic.md.
- The owner's answers "Count to its own spec (Recommended)" and "Freeze once it's out (Recommended)": decisions/questions/P-005-s019-count-stop.md and L-0073.

## 3. Verified
- `spec_check.py status`: OK.
- `surface_guard.py diff --range 96981567..build/definer/S-019 --branch build/definer/S-019`: "OK: 1 commit(s) … checked".
- The commit's author is `definer <definer@agents.invalid>` and its committer is Claude. It carries the Agent-Session `…/definer-S019-6`, Spec and Outcome trailers.

## 4. Not done
- The freeze commit: that waits for your confirmation, as the brief says.

## 5. Needed outside my lane
- Your confirmation by the diff and the checks.
- The weekly count's own spec, to be drafted later.
- The Check author has one less locked check to handle in S-019: d3-ac41-unseen-count.test.mjs now goes with the count.

## 6. Open questions
None.

## Brief items
1. **Count taken out.** I removed the count's timing, where it runs, its totals and its test cases (AC41 lines 421 and 439), AC38's line about the count, J5's 35-day keep and its count lines (line 604), J12's taking of the totals (line 611), the count's step and the retention line from the areas (line 688; `retention-days` stays 7), the fact, the Known limit and the risk clauses that existed only for the count, the stop rule's mention, and the count's new checks. AC41's rule of what counts as a miss stays as written.
2. **Where it went.** AC41 (line 439) and a new ruling block (line 923) say, in L-0073's words, that the count is a spec of its own, designed around one running sealed record. The rulings on open question 29 and on L-0072 carry to it, and V8 stays unmeasured until it is built. The rulings on 29 and on the confirmation review each now say they carry there.
3. **What depended on the count, and what each shows now:**
   - J12 holds no V8 line, by its own awkward case for a target with no line.
   - AC43 (line 441) shows V8 "not yet measured", by its own rule for a target with no entry.
   - AC50 (line 342) and AC60 never read the count's totals, so they stand: they show how many alerts were sent, and "not recorded" for which steps, because the desk holds no key that opens the sealed lines.
   - Moved with the count: AC45's note on running AC41's count (line 443), the locked check d3-ac41-unseen-count.test.mjs (line 673), and the ruling S2.
   - No criterion needed the count in order to stand, so nothing else moves.
4. **Nothing added.** The new section "What changed from S-019's draft 5" (line 63) lists every line removed, moved or reworded and states that no criterion, rule or check was added.
5. **Header and "Plan review".** The header (line 9) and "Plan review" (line 295) record draft 6 after the draft 5 review and L-0073. The status stays `draft`.

## Lines removed, moved or reworded

**Removed:**
- **AC41, "Whether a step was sent":** draft 4's and draft 5's sentences on opening the sealed record inside the job, "When it runs" (the 35-day keep, finding the log on each run, counting on every landing, the 26-day count with no log, a later file starting no count), the totals in the clear and the Chief of Staff taking them, and the 35-day reach.
- **AC41's test:** the draft 4 and draft 5 sentence (the count run as the job runs it, its clear output, its timing cases, a step the filter left unsent).
- **AC38:** "The weekly count runs inside the alert job with that same key …".
- **J5:** the 35-day keep (back to the workflow's 7 days); AC41's lines "opened inside the alert job, where the weekly count runs …" (it now points to the count's own spec instead); from the approval line, "runs the weekly count and … keeps the sealed record 35 days" and its citing of open question 29.
- **J12:** draft 4's and draft 5's sentence on taking AC41's totals (now the "no V8 line" sentence instead).
- **Areas touched:** desk-notify.yml's count step and its 35-day line, and open question 29 as a reason for the file.
- **Facts relied on:** "and to keep its sealed state 35 days" on the fact about today's job.
- **Known limits:** the whole line "AC41 finds repeats and their causes only in sealed records still kept …".
- **Risks:** the clause about the count's totals and its test (in the risk of a step's name being published); the flood risk's "35 days", back to "7 days … for a week".
- **Stop rule:** "and which the weekly count also uses (open question 29's ruling)".
- **Locked checks:** the new check for AC41's count inside the job and its timing cases; "d3-ac41-unseen-count.test.mjs but for :68-72" in the stand list.
- **Ruling on 28:** "its test holds one".

**Moved to the weekly count's own spec:**
- AC41's count and its test.
- d3-ac41-unseen-count.test.mjs, whole.
- AC45's note on running AC41's count.
- The ruling S2.
- The owner's rulings on 29 and on the confirmation review (L-0072).

**Reworded:**
- **AC50:** its closing clause now gives the reason as "the desk holds no key that opens the sealed lines" instead of citing the ruling on 29.
- **AC43:** gains a sentence that V8 shows "not yet measured" until the count's spec is built.
- **J12:** gains the "no V8 line" sentence.
- **AC45:** gains a parenthesis saying the AC41 note moves.
- The header and "Plan review".
- The "What changed from S-018" lines for the header, Plan review, J5, AC60, AC41, AC50, J12 and AC43 (one line), the areas, facts and limits, Owner's rulings and the locked checks.
- The rulings on 29 and on the confirmation review each gain a sentence saying they carry to the count's spec.
- "Owner's rulings" gains the block recording the answer on the draft 5 review (S and F), in L-0073's words.

**Added:** no criterion, rule or check.
