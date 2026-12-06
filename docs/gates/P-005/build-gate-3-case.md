# P-005 — the Build gate

## 1. The ask

You proceeded at case 2; the tests then failed three reviews, and you ruled the tests wrong, not the criteria [decisions/P-005/criteria-9.md:1] [decisions/P-005/stop-11.md:1].
The new plan keeps every criterion and adds three rules for the tests; it passed review [specs/S-020.md:9] [specs/S-020.md:783] [reviews/S-020/plan.md:1].
Proceeding freezes it; the tests are rewritten, then M7 is built on the preview [docs/projects/P-005.md:73] [docs/projects/P-005.md:101].
Also yours: the rulings in section 8 [specs/S-020.md:923] [docs/projects/P-005.md:96].

```mermaid
flowchart LR
  A[Discovery: done] --> B[Design: plan passed review] --> G{{Build gate: this ruling}} --> C[Build] --> D[Launch] --> E[Operate: the product's own] --> F[Review: the product's own]
```
*Text alternative: the six phases run Discovery, Design, Build, Launch, Operate and Review, the last two the product's own after it leaves the desk; Discovery is done, Design's plan passed review, and this ruling is the Build gate.*
Where the timeline stands [decisions/P-005/dor-3.md:1] [reviews/S-020/plan.md:1]

**The proposer's recommendation:** proceed — the criteria are case 2's, unchanged, and the tests' three rules passed review [specs/S-020.md:9] [reviews/S-020/plan.md:1] [decisions/questions/P-005-s020-q38.md:1]

## 2. The vision

Today what waits reaches you in sessions, and sits too long [docs/projects/P-005.md:56].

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

The tests' third review found three faults: some skipped when repository copies were missing, one accepted any failure, one was never shown to catch anything [reviews/S-019/_critic-checks.md:1] [decisions/questions/P-005-s020-q38.md:1].
The new plan makes each fault a rule for the rewritten tests, and says who supplies the copies [decisions/P-005/stop-11.md:1] [specs/S-020.md:784] [specs/S-020.md:785] [specs/S-020.md:789].
Its reviews failed twice: its writer first lacked your answer, then named the wrong copies [reviews/S-020/plan.md:1] [specs/S-020.md:31].

```mermaid
flowchart LR
  M[Measured: 14,500 to 26,500 lines] --> R[With the alert route: up to 27,300] --> C[Ceiling: 33,000]
```
*Text alternative: the build is measured at 14,500 to 26,500 lines, up to 27,300 with the alert route, under the ceiling of 33,000, unchanged from case 2.*
Fit against the ceiling [specs/S-020.md:923]

No screen thumbnails: the agreed design, mockup v56, is not among the gate's records [specs/S-020.md:19] [docs/projects/P-005.md:73].

## 4. The plan for the next phase

Tests rewritten and reviewed; then M7 and M8 built on the preview and checked together [docs/projects/P-005.md:99] [docs/projects/P-005.md:100].

```mermaid
flowchart LR
  T[Tests rewritten and reviewed] --> M7[M7: one timeline] --> M8[M8: your needs first, on your phone] --> J[Checked together] --> L[Launch gate]
  M7 --> M11[M11: the map leads the list]
```
*Text alternative: the tests are rewritten and reviewed first; the build delivers one timeline, then what needs the owner first and on the phone; the parts are checked together before the Launch gate; the branch map leading the list follows once one timeline is accepted.*
How the deliverables depend on each other [docs/projects/P-005.md:73] [docs/projects/P-005.md:74] [docs/projects/P-005.md:77]

## 5. The risks

If the pipeline cannot read a repository copy the tests need, the run stops and comes back to you [specs/S-020.md:784].
GitHub's timers can run late, so some alerts may miss five minutes [specs/S-020.md:845] [docs/projects/P-005.md:139].
No outside check for a stopped feed; the desk says it cannot tell stopped from quiet [specs/S-020.md:431] [specs/S-020.md:701].
Missed alerts go uncounted until the weekly count's own spec [decisions/questions/P-005-s019-count-stop.md:1].

## 6. Cost and limits

$0 a month new; tier T1; the alert job's one read-only key, which you approved [docs/projects/P-005.md:129] [docs/projects/P-005.md:131] [specs/S-020.md:923].
Usage: not recorded [dispatch-log/2026-12.jsonl].

```mermaid
flowchart LR
  W[Weekly: one prefilled commit for the device log] --- P[Once: the phone test] --- V[Verdicts on risky files]
```
*Text alternative: the owner's time is one prefilled commit a week for the device log, the phone test once, and verdicts on risky files.*
The owner-time caps [docs/projects/P-005.md:149] [specs/S-020.md:462] [specs/S-020.md:806]

## 7. Kill criteria

Work stops past the ceiling; if today's waits number under 10 or their median is under an hour; if a criterion needs a new credential, service or spend; or at a third failed review [specs/S-020.md:923] [docs/projects/P-005.md:151].

## 8. What the owner is agreeing to

- M7's and M8's criteria, as at case 2 [specs/S-020.md:397] [specs/S-020.md:9].
- The tests' three rules, the pipeline supplying the copies [specs/S-020.md:783].
- A 33,000-line ceiling [specs/S-020.md:923].
- Five minutes stays the alert target; GitHub's delays count as misses [docs/projects/P-005.md:139] [specs/S-020.md:845].
- No outside check yet; the desk shows its fallback words [specs/S-020.md:431].
- The phone test once alerts are built; until then, normal level [specs/S-020.md:462].
- V7's target set when E1's baseline is measured [specs/S-020.md:705] [docs/projects/P-005.md:151].
- The build and launch steps, as at case 2 [docs/projects/P-005.md:96] [docs/projects/P-005.md:105].

## 9. Appendix: the phase record
<details>
<summary>The phase record</summary>

Case 2: the Critic recommended proceed and you proceeded; the plan then frozen was S-019 [docs/gates/P-005/build-gate-2-case.md] [decisions/P-005/criteria-9.md:1].
After case 2: the tests' review failed three rounds, one spent on a wrong brief; stop card 11 followed, and you answered that the tests were wrong [reviews/S-019/_critic-checks.md:1] [decisions/P-005/stop-11.md:1].
S-020 replaces S-019 by that answer; it changes no criterion, join, area or ruling of S-019's, and adds the three rules from your answer to its question 38 [specs/S-020.md:9] [specs/S-020.md:11] [decisions/questions/P-005-s020-q38.md:1].
S-020's plan review failed rounds 1 and 2 and passed round 3, with four small notes for the record [reviews/S-020/plan.md:1] [specs/S-020.md:389].
You also kept mockup v57 and made the map leading the list its own milestone, M11, built after M7 [decisions/questions/P-005-map-leads-v57.md] [decisions/questions/P-005-s021-milestone.md] [docs/projects/P-005.md:77].

```mermaid
flowchart LR
  K[Tests for S-019: 3 rounds failed] --> S[Stop card: tests wrong] --> P1[S-020 round 1: failed] --> P2[Round 2: failed] --> P3[Round 3: passed]
```
*Text alternative: the tests for the earlier plan failed three review rounds; a stop card ruled them wrong; the new plan failed its first two reviews and passed its third.*
Research and check outcomes [reviews/S-019/_critic-checks.md:1] [reviews/S-020/plan.md:1]

The milestone block is `v3_checks gates`' own, copied as it prints it. M7, M8 and Build's steps start after this gate, so they are not in it yet [docs/projects/P-005.md:73] [docs/projects/P-005.md:74] [docs/projects/P-005.md:96].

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
    step 2026-12-06T12:24:41Z critic-gate stage 3
    decision 2026-12-06T13:14:05Z criteria proceed
    step 2026-12-06T13:20:24Z definer-freeze stage 3
    step 2026-12-06T16:43:06Z definer stage 3
    step 2026-12-06T16:52:39Z critic stage 3
    step 2026-12-06T17:06:30Z definer stage 3
    step 2026-12-06T17:45:23Z definer stage 3
    step 2026-12-06T18:05:05Z critic stage 3
    step 2026-12-06T18:53:43Z definer stage 3
    step 2026-12-06T19:02:23Z critic stage 3
```

</details>
