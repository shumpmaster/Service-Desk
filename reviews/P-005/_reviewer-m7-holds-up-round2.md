Verdict: PASS
Outcome: A waiting row now says "not recorded" while the record that decides its milestones is unread, or is refused in any form found in the three projects' records, and never borrows a later record's.

Round 2, build/builder/S-020-holds-up at b88bb223, compared with the combined branch 4df06612. No blocking findings. Nothing here came from memory.

## B1 and N1 from round 1

**B1: closed.** I gave `heldMilestones` (src/lib/model.js:294) one changed record at a time.

| Deciding record | Unread | Out of form |
|---|---|---|
| Question's own text | not recorded | `Milestone: M9 and M10`, empty, `none (…)`, `Design-4`: not recorded |
| Card's own text | not recorded | same own-line reading; not tried separately |
| Status file | not recorded, also for a merge card or missing card | no valid state, or `spec` as `S-020` unquoted, `20`, `null`, `spec=…`, `spec: …`: not recorded |
| Spec (from the status file, a question's name or a pull request) | not recorded | `milestones: M7 and M8`, empty, placeholder: not recorded |
| Item's plan, or docs/PROJECT.md | not recorded | no milestone lines: not recorded |

- **The two cases the Builder added** are right: a `spec` line the desk had to skip, and a spec whose `milestones:` line is out of form. Neither falls to the plan now.
- **Rank:** a "not recorded" row counts no milestones, so it cannot be raised. The new real-desk tests check rank as well as words for the edited question and for the status file, both in flight and refused.
- **Absent records still fall through:** no own line goes to the spec. No status file, no spec named, a named spec not on main, or a spec with no `milestones:` line goes to the plan. A later item with no lines in docs/PROJECT.md gives "not recorded", never the first item's milestones.

**N1: closed as far as this piece goes.** src/public/timeline.js now passes the portfolio's records to its questions too. An unread one says "not recorded". I left the live dating of portfolio questions aside, as you said.

## The phone: nothing changes

- Nothing differs from 4df06612 in src/notify, src/functions, waiting.js, records.js or scheduler.js. `heldMilestones` is called only from tl-waiting.js and from inside the `j11` block, which the sender does not enter.
- I made the sender's record reads and its read model from real records at three commits (origin/main, b88bb223, 8180f406), with no pull requests or runs supplied. Base and head were identical each time.

## What I ran

- **Merge 07ab2766:** the piece's diff over 4df06612 has the same patch id as its original diff, so the merge added nothing of its own.
- **Locked files it can reach** (under the S-025 runner's hooks, by name and message): 160 tests each side. Base 108 pass, 17 fail, 35 skipped. Head 111 pass, 14 fail, 35 skipped.
  - Newly green: AC12 (what a row holds up, on home and in Needs you), `J4 S018-D3-J4-sd-2026-11-13`, and `J4/AC18` (rank).
  - Nothing newly red. AC18/AC58 stays red on both sides with the same complaint ("home's rows [] are not the list in rank order"); only the expected order it prints has changed.
  - This set is narrower than round 1's: I left out S-018's AC40 and J6 files and S-020's J6 file.
- **The piece's own tests:** 10 of 10 pass. With src/lib and src/public put back to 07ab2766, 4 fail: the no-record-passed-over test, the edited question, the status file and the portfolio test. The spec-and-plan real-desk test passes either way, because that part was already right.
- **surface_guard, v3_checks scope and the build check:** OK, and both copies are in step.
- **Not run:** the desk suite, as you asked (2,051 of 2,051 is the Builder's figure, not checked by me), and the whole S-025 runner.
- My worktrees and scratch files are removed.

## Non-blocking

- **N3. A few odd spellings still fall through to the plan.** These are a `spec` line with a leading space, `spec = ""`, `spec = "s-020"`, and a spec header written `Milestones:`. I searched the full git history of the three connected projects: every `spec` line ever written is in the right form, and no spec has ever used `Milestones:`. The simple tightening is to treat any `spec` value not of the form `S-<nnn>`, or any skipped line starting with `spec` after spaces, as "can't tell".
- **N4. A partly bad list is read in part.** `Milestone: M9, M10 and M11` shows M9 alone, and a plan with one malformed milestone line shows the others. This names too few, never a later source's, and cannot raise the rank. The own-line form does not occur in those projects' queue or question history.
- **N2 from round 1 stands:** a question naming two specs, with no line of its own, takes its item's current spec.

## Open questions

- Still open from round 1, for the owner or the next spec: should a plan's reached or dropped milestones count as held up? No frozen line settles it; the build counts all, which is J4's literal reading.

