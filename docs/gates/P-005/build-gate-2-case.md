# P-005 — the Build gate

## 1. The ask

You held case 1 for the Critic's corrections, made here [decisions/P-005/criteria-8.md:1] [decisions/P-005/criteria-8.md:2].
The plan for one timeline, your needs first, is frozen [specs/S-019.md:3] [specs/S-019.md:7] [reviews/S-019/plan.md:1].
Proceeding starts its build on the preview; nothing goes live before Launch [docs/projects/P-005.md:73] [docs/projects/P-005.md:74] [docs/projects/P-005.md:101].
Also yours: the rulings in section 8 [specs/S-019.md:872] [docs/projects/P-005.md:96] [docs/projects/P-005.md:98].

```mermaid
flowchart LR
  A[Discovery: done] --> B[Design: plan frozen] --> G{{Build gate: this ruling}} --> C[Build] --> D[Launch] --> E[Operate: the product's own] --> F[Review: the product's own]
```
*Text alternative: the six phases run Discovery, Design, Build, Launch, Operate and Review, the last two the product's own after it leaves the desk; Discovery is done, Design's plan is frozen, and this ruling is the Build gate.*
Where the timeline stands [decisions/P-005/dor-3.md:1] [specs/S-019.md:3]

**The proposer's recommendation:** proceed — the plan passed review, its tests passed theirs, and the build has a stop rule and a ceiling [reviews/S-019/plan.md:1] [reviews/S-019/_critic-checks.md] [specs/S-019.md:872]

## 2. The vision

Today you learn what waits mostly in sessions, and it sits too long [docs/projects/P-005.md:56].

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
Today against the change [docs/projects/P-005.md:56] [docs/projects/P-005.md:73] [docs/projects/P-005.md:74]

## 3. What this phase taught us

The first build plan stopped when its builder measured it larger than its ceiling [specs/S-019.md:872].
The tests' first review found 16 faults, four blocking: one would have passed a sender dropping hold cards, three would misjudge a build. All were fixed; round 3 passed [reviews/S-019/_critic-checks.md:16] [reviews/S-019/_critic-checks.md:103] [reviews/S-019/_critic-checks.md:111] [reviews/S-019/_critic-checks.md:117].
Design's join-up review found nothing blocking; you settled its smaller points, and one is a risk below [reviews/S-019/plan.md:1] [reviews/S-019/_plan-review-round2-critic.md:101] [reviews/S-019/_plan-review-round2-critic.md:102].

```mermaid
flowchart LR
  M[Measured: 14,500 to 26,500 lines] --> R[With the alert route: up to 27,300] --> C[Proposed ceiling: 33,000]
  O[Old ceiling: 12,000] -.passed by the measured low end.-> M
```
*Text alternative: the old ceiling of 12,000 lines was passed by the measured low end; the build is measured at 14,500 to 26,500 lines, up to 27,300 with the alert route; the proposed ceiling is 33,000.*
Fit against the ceiling [specs/S-019.md:872]

No screen thumbnails: the agreed design, mockup v56, is not among the gate's records [specs/S-019.md:3] [docs/projects/P-005.md:73].

## 4. The plan for the next phase

M7, then M8, are built on the preview, each piece reviewed, then all checked together [docs/projects/P-005.md:99] [docs/projects/P-005.md:100].

```mermaid
flowchart LR
  T[Tests written and reviewed] --> M7[M7: one timeline] --> M8[M8: your needs first, on your phone] --> J[Checked together] --> L[Launch gate]
```
*Text alternative: the tests are written and reviewed first; the build delivers one timeline, then what needs the owner first and on the phone; the parts are checked together before the Launch gate.*
How the deliverables depend on each other [docs/projects/P-005.md:63] [docs/projects/P-005.md:64] [docs/projects/P-005.md:73] [docs/projects/P-005.md:74]

## 5. The risks

GitHub's timers can run late or be dropped, so some alerts may miss five minutes [specs/S-019.md:796] [docs/projects/P-005.md:139].
No outside check for a stopped feed is chosen; the desk says it cannot tell stopped from quiet [specs/S-019.md:392] [specs/S-019.md:662].
Missed alerts go uncounted until the weekly count's own spec [decisions/questions/P-005-s019-count-stop.md:1].
From the join-up review: a cancelled step shows grey with GitHub's word, not a design word, as you chose [reviews/S-019/_plan-review-round2-critic.md:101] [decisions/questions/P-005-s019-stop-and-open.md:25].

## 6. Cost and limits

$0 a month new; tier T1; the alert job's one read-only key, which you approved [docs/projects/P-005.md:129] [docs/projects/P-005.md:131] [specs/S-019.md:872].
Usage: not recorded [dispatch-log/2026-12.jsonl].

```mermaid
flowchart LR
  W[Weekly: one prefilled commit for the device log] --- P[Once: the phone test] --- V[Verdicts on risky files]
  V --- N[None for V7 and V9]
```
*Text alternative: the owner's time is one prefilled commit a week for the device log, the phone test once, and verdicts on risky files; V7 and V9 take none.*
The owner-time caps [docs/projects/P-005.md:149] [specs/S-019.md:423] [specs/S-019.md:757]

## 7. Kill criteria

Work stops if the build passes the ceiling; if today's waits number under 10 or their median is under an hour; if a criterion needs a new credential, service or spend; or at a third failed review [specs/S-019.md:872] [docs/projects/P-005.md:151].

## 8. What the owner is agreeing to

- M7's and M8's frozen criteria [specs/S-019.md:358].
- A 33,000-line ceiling [specs/S-019.md:872].
- Five minutes stays the alert target; GitHub's delays count as misses [docs/projects/P-005.md:139] [specs/S-019.md:796].
- No outside check yet; the desk shows its fallback words [specs/S-019.md:392].
- The phone test once alerts are built; until then, normal level [specs/S-019.md:423].
- V7's target set when E1's baseline is measured [specs/S-019.md:666] [docs/projects/P-005.md:151].
- Two steps skipped: no hidden tests, as you ruled [docs/projects/P-005.md:96] [docs/projects/P-005.md:98] [decisions/questions/P-005-build-gate-prep.md].
- The ten build and launch steps [docs/projects/P-005.md:96] [docs/projects/P-005.md:105] [decisions/questions/P-005-build-launch-lines-critic.md].

## 9. Appendix: the phase record
<details>
<summary>The phase record</summary>

Case 1 and the Critic's view: the Critic recommended proceed and asked for corrections first; you held [docs/gates/P-005/build-gate-1-case.md] [reviews/P-005/_build-gate-1-critic.md] [decisions/P-005/criteria-8.md:1].
What changed from case 1: the stop rule cited at its own line, 872 (case 1 cited the blank line after it); the tests' first review stated in full; the join-up review cited at its rows, with the cancelled step carried as a risk; sections 1 to 8 cut to the word limit; the fit, owner-time and outcome pictures added, and why there are no screen thumbnails [reviews/P-005/_build-gate-1-critic.md].
Design ran S-015 to S-019; S-016 to S-019 came by your rulings, and the pipeline's record was pointed at S-019 by your approval [specs/S-019.md:3] [decisions/questions/P-005-build-gate-prep.md] [status/P-005.toml].
S-019's plan reviews failed rounds 1 to 3 and the focused reviews of drafts 4 to 8; draft 9 passed [reviews/S-019/plan.md:1] [reviews/S-019/_plan-review-round3-critic.md] [reviews/S-019/_plan-review-draft8-critic.md].
Design's join-up review, settled: the waiting words follow v56 and the three new kinds use existing components, by your answers to questions 36 and 34; a pull request's own state shows grey with GitHub's word, by your answer to 37 [reviews/S-019/_plan-review-round2-critic.md:101] [reviews/S-019/_plan-review-round2-critic.md:103] [decisions/questions/P-005-s019-stop-and-open.md:25].
E2 has run and you accepted it; E1 has not run [specs/S-019.md:666].
Open, noted by the tests' reviewers as spec gaps the tests read faithfully: the adapter's path, a missing card's milestones, an old alert pair, the portfolio card's reason [reviews/S-019/_critic-checks.md].
You ruled in the phase as the spec's rulings section and their records say [specs/S-019.md:876] [decisions/questions/P-005-s019-stop-and-open.md] [decisions/questions/P-005-alerts.md] [decisions/questions/P-005-pace.md].
After this gate, the branch map leading the list comes as the timeline's first extension, by your ruling [decisions/questions/P-005-map-leads.md:1].

```mermaid
flowchart LR
  P[Plan reviews: 3 rounds failed, 5 focused reviews failed] --> P9[Draft 9: passed]
  K[Tests' reviews: round 1 failed, 16 faults, 4 blocking] --> K2[Round 2 failed, 1 of meaning] --> K3[Round 3: passed]
  E2[E2: run, accepted] --- E1[E1: not run yet]
```
*Text alternative: the plan's reviews failed three rounds and five focused reviews before draft 9 passed; the tests' reviews failed round 1 on 16 faults, four blocking, and round 2 on one fault of meaning, then passed at round 3; experiment E2 has run and was accepted, and E1 has not run yet.*
Research and check outcomes [reviews/S-019/plan.md:1] [reviews/S-019/_critic-checks.md] [specs/S-019.md:666]

The milestone block is `v3_checks gates`' own, copied as it prints it. It lists only the milestones the pipeline's runs have touched: M7, M8 and Build's steps start after this gate, so they are not in it yet, and they are listed in section 8 and the plan instead [docs/projects/P-005.md:73] [docs/projects/P-005.md:74] [docs/projects/P-005.md:96]. M6 shows pending because its runs stopped and it was then delivered and accepted under S-018 by your rulings, outside the pipeline [specs/S-019.md:15]. Design-3, Design-5 and Design-6 show "not recorded" because no run records them; the plan's review passed and it is frozen [reviews/S-019/plan.md:1] [specs/S-019.md:3].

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
    step 2026-12-06T00:26:48Z critic-gate stage 3
    step 2026-12-06T01:23:58Z critic-gate stage 3
    decision 2026-12-06T04:09:05Z failure retry
    step 2026-12-06T04:09:05Z critic-gate stage 3
    decision 2026-12-06T04:36:33Z criteria hold
```

</details>
