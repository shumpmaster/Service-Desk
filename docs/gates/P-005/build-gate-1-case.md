# P-005 — the Build gate

## 1. The ask

The plan for one timeline and your needs first is frozen [specs/S-019.md:2] [specs/S-019.md:7] [reviews/S-019/plan.md:1].
Proceeding approves its criteria and starts the build on the preview; nothing goes live before Launch [docs/projects/P-005.md:73] [docs/projects/P-005.md:74] [docs/projects/P-005.md:101].
Also yours: the size ceiling, alert timing, stopped-feed check, phone test and two skipped steps (section 8) [specs/S-019.md:873] [specs/S-019.md:994] [docs/projects/P-005.md:96] [docs/projects/P-005.md:98].

```mermaid
flowchart LR
  A[Discovery: done] --> B[Design: done, plan frozen] --> G{{Build gate: this ruling}} --> C[Build] --> D[Launch] --> E[Operate: the product's own] --> F[Review: the product's own]
```
*Text alternative: the six phases run Discovery, Design, Build, Launch, Operate and Review, the last two the product's own after it leaves the desk; Discovery and Design are done, the plan is frozen, and this ruling is the Build gate.*
Where the timeline stands [decisions/P-005/dor-3.md:1] [reviews/S-019/plan.md:1]

**The proposer's recommendation:** proceed — the plan passed review, its tests are written, and the build has a stop [reviews/S-019/plan.md:1] [reviews/S-019/_critic-checks.md] [specs/S-019.md:873]

## 2. The vision

Today you learn what waits mostly in sessions, and it sits too long [docs/projects/P-005.md:56] [docs/projects/P-005.md:74].

```mermaid
flowchart LR
  subgraph Today
    T1[Agents work] --> T2[You come into a session] --> T3[You read what is asked, then act]
  end
  subgraph With the timeline
    F1[Agents work] --> F2[Every event on one timeline] --> F3[What needs you first, sent to your phone]
    F3 --> F4[One tap on GitHub's own page]
  end
```
*Text alternative: today the owner learns what waits by coming into a session; with the timeline every event is on one view, what needs the owner comes first and reaches the phone, and each action finishes with one tap on GitHub's own page.*
Today against the change [docs/projects/P-005.md:56] [docs/projects/P-005.md:74]

## 3. What this phase taught us

The first build plan stopped when its builder measured it several times larger than estimated [specs/S-019.md:873].
Its replacement failed eight reviews, mostly on leftovers of the weekly alert count, which you moved out [reviews/S-019/_plan-review-draft8-critic.md] [decisions/questions/P-005-s019-count-stop.md].
Design's join-up review found no blocking difference [reviews/S-019/_plan-review-round2-critic.md:96].

## 4. The plan for the next phase

M7, then M8, are built on the preview, each piece reviewed twice, then all checked together [specs/S-019.md:873] [docs/projects/P-005.md:99] [docs/projects/P-005.md:100].

```mermaid
flowchart LR
  T[Tests written and reviewed] --> M7[M7: one timeline] --> M8[M8: your needs first, on your phone] --> J[Checked together] --> L[Launch gate]
```
*Text alternative: the tests are written and reviewed first; the build delivers one timeline, then what needs the owner first and on the phone; the parts are checked together before the Launch gate.*
How the deliverables depend on each other [docs/projects/P-005.md:63] [docs/projects/P-005.md:64] [docs/projects/P-005.md:73] [docs/projects/P-005.md:74]

## 5. The risks

GitHub's timers can run late or be dropped, so some alerts may miss five minutes [specs/S-019.md:796] [docs/projects/P-005.md:139].
No outside check for a stopped feed is chosen; meanwhile the desk says it cannot tell stopped from quiet [specs/S-019.md:392] [specs/S-019.md:662].
Missed alerts go uncounted until the weekly count's own spec is built [decisions/questions/P-005-s019-count-stop.md].

## 6. Cost and limits

$0 a month new; T1; the alert job's own read-only key, which you approved [docs/projects/P-005.md:129] [docs/projects/P-005.md:131] [specs/S-019.md:421].
Your time: a weekly prefilled commit, the phone test, verdicts on risky files [docs/projects/P-005.md:149] [specs/S-019.md:423] [specs/S-019.md:757].
Usage: not recorded [dispatch-log/2026-12.jsonl].

## 7. Kill criteria

Work stops if the build passes the ceiling; if today's waits number under 10 in 30 days or their median is under an hour; if a criterion needs a new credential, service or spend; or at a third failed review [specs/S-019.md:873] [docs/projects/P-005.md:151].

## 8. What the owner is agreeing to

- The frozen criteria of M7 and M8 [specs/S-019.md:358].
- A ceiling of 33,000 lines across both, against a measured 14,500 to 26,500 plus the alert route [specs/S-019.md:873].
- Five minutes stays the alert target; GitHub's delays count as misses [docs/projects/P-005.md:139] [specs/S-019.md:796].
- No outside check yet; the desk shows its fallback words [specs/S-019.md:392].
- The phone test once alerts are built; until then, normal level [specs/S-019.md:423].
- V7's target set when the wait baseline is measured; the stop applies then [specs/S-019.md:666] [docs/projects/P-005.md:151].
- Two build steps skipped: no hidden tests, as you ruled [docs/projects/P-005.md:96] [docs/projects/P-005.md:98] [decisions/questions/P-005-build-gate-prep.md].
- The ten build and launch steps [docs/projects/P-005.md:96] [docs/projects/P-005.md:105] [decisions/questions/P-005-build-launch-lines-critic.md].

## 9. Appendix: the phase record
<details>
<summary>The phase record</summary>

Design ran S-015 to S-019; S-016 to S-019 came by your rulings, and the pipeline's record was pointed at S-019 by your approval [specs/S-019.md:2] [decisions/questions/P-005-build-gate-prep.md] [status/P-005.toml].
S-019's plan reviews failed rounds 1 to 3 and the focused reviews of drafts 4 to 8; draft 9 passed [reviews/S-019/plan.md:1] [reviews/S-019/_plan-review-round3-critic.md] [reviews/S-019/_plan-review-draft8-critic.md].
The tests' review failed round 1 on four small faults and round 2 on one fault of meaning; each was fixed, round 3 passed, and the tests are on the timeline's branch [reviews/S-019/_critic-checks.md].
E2 has run and you accepted it; E1 has not run [specs/S-019.md:666].
Open, noted by the tests' reviewers as spec gaps the tests read faithfully: the adapter's path, a missing card's milestones, an old alert pair, the portfolio card's reason [reviews/S-019/_critic-checks.md].
Your rulings in the phase are in the spec's rulings section and their records [specs/S-019.md:876] [decisions/questions/P-005-s019-stop-and-open.md] [decisions/questions/P-005-alerts.md] [decisions/questions/P-005-pace.md].

```milestones
Design i1
  Design-1 "Done defined in real scenarios": reached
  Design-2 "How the pieces connect is mapped": reached
  Design-3 "Every unknown has a test": not recorded
  Design-4 "Every fact is backed by evidence": reached
  Design-5 "The design fits together": not recorded
  Design-6 "A plan that passed review": not recorded
  M6 "The records can carry the timeline"
    sprint pending: P-005
    step 2026-11-13T21:19:58Z definer stage 3
    step 2026-11-13T21:36:59Z critic stage 3
    step 2026-11-13T23:34:20Z definer stage 3
    step 2026-11-13T23:45:06Z critic stage 3
    step 2026-11-13T23:57:48Z critic-triage stage 3
    decision 2026-11-14T12:07:52Z stop criteria-wrong
    step 2026-11-14T12:07:52Z definer stage 3
    step 2026-11-14T12:22:57Z critic stage 3
    step 2026-11-14T12:29:20Z definer stage 3
    step 2026-11-14T12:37:45Z critic stage 3
    step 2026-11-14T15:14:15Z definer stage 3
    step 2026-11-14T15:29:47Z critic stage 3
    step 2026-11-14T15:36:04Z critic-triage stage 3
    decision 2026-11-15T19:43:13Z stop criteria-wrong
    step 2026-11-15T19:43:13Z definer stage 3
    step 2026-11-15T19:59:08Z critic stage 3
    step 2026-11-15T20:11:22Z definer stage 3
    step 2026-11-15T23:02:11Z critic stage 3
    step 2026-11-15T23:09:04Z definer stage 3
    step 2026-11-15T23:23:28Z critic stage 3
    step 2026-11-15T23:30:14Z critic-triage stage 3
    decision 2026-11-18T13:33:06Z stop criteria-wrong
    step 2026-11-18T13:39:14Z definer stage 3
    step 2026-11-18T13:55:25Z critic stage 3
```

</details>
