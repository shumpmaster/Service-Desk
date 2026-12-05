# S-019 plan review, the focused review of draft 8 (d8300c79): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLxL1Y4CMTUWrrEXuK), 5 December 2026. A fresh Critic, read-only, in a checkout without docs/briefs/ and docs/reports/, on the brief docs/briefs/P-005-S-019-critic-8.md (L-0076). Its verdict is FAIL, so it goes back to the owner. Its return follows unchanged.*

---

Verdict: FAIL
Outcome: Draft 8's sweep is complete inside the search scope it was given, and every test S-019 keeps can still load, but one locked check outside that scope still requires the count: the Reviewer's rubric line D3-R12 (checks/S-018/review-rubric-d3.md:29) fails the build unless the operating notes say how to run AC41's count, the spec never names that file, and so it would stand against S-019's own AC45.

## Findings

**1. BLOCKING (small): a locked rubric line still requires AC41's count, and the spec never names it (checks/S-018/review-rubric-d3.md:29; S-019.md:486, :705, :717-718, :731).**
- Rubric line :29, D3-R12 for AC45, says the line fails if the notes do not say "how to run AC40's and AC41's counts and AC42's export". It points to d3-ac45-notes.test.mjs as the test for it.
- This rubric is one of part 3's locked files. d3-README.md:3 says part 3's files are "the `d3-` files, the `cases/d3-*` folders and checks/S-018/review-rubric-d3.md". The rubric's own :3 says "Locked checks for the Design reviewer and the Reviewer … Never edited once locked; a new spec supersedes it".
- S-019 changes that criterion: AC45 (:486) says "AC41's count, and so its note, is the weekly count's own spec (L-0073)". Draft 7 moved the test side of the requirement (d3-ac45-notes.test.mjs:32-34's `unseen count` entry, :717).
- S-019 never mentions the rubric. A search for `rubric|checks/S-018` finds only :619 and :1100, and neither is about this file. :705 defines S-018's locked checks as tests/acceptance/S-018/ only, so the Reviewer's line stands by silence.
- So the frozen spec would leave a Reviewer check that fails S-019's build for missing a note on a count S-019 does not build. That is a locked check that contradicts the spec.
- Why the sweep missed it: L-0076 and brief 8 limited the search to the spec and tests/acceptance/S-018/, and the rubric sits in checks/S-018/. The Definer searched what the brief gave it. The gap is in the scope.
- The fix moves words only and adds nothing. Name checks/S-018/review-rubric-d3.md:29 (D3-R12)'s "and AC41's" counts as moving with the count, beside d3-ac45-notes.test.mjs:32-34 in :717 and in "Stand unchanged, by file" (:731).
- I searched all of checks/ case-insensitive for `unseen|AC41|d3-ac41|weekly count`. This is the only hit. D3-R5's "the counts" (:15) and D3-R18 (:41) are generic or read J12's value record, and they agree with AC22 and AC43 as S-019 notes them.
- D-050 flag: the draft 6 and draft 7 Critic reviews (reviews/S-019/_plan-review-draft6-critic.md, _plan-review-draft7-critic.md) passed the locked-check list apart from their own findings and did not raise the rubric. This finding implicates those earlier Critic checks.
- Whether this counts as a small fault under the rounds rule (:859) is the Chief of Staff's call. By L-0076, a FAIL goes to the owner.

**2. Non-blocking: the J12 sample's V8 lines are a sample that a kept test does read, so "recorded data" fits loosely (S-019.md:718; cases/d3-j12/S018-D3-J12-sample-record.json:10, :35, :45-50).**
- The case marks the file as "a sample in J12's form" (:35).
- d3-j12-value.test.mjs, kept as standing (:731), reads the V8 lines and expects V8 "missed" with figure 2.
- It reads them as lines of the weekly value record, by J12's general rule (latest `window_end`, figure shown as written, :654), and as AC43's test asks (":484, two entries … for another"). It never reads them as the count, and the `source` field naming the ac41 output is never read.
- So it is not a fault, and it does not leave S-019 reading the count. :718's "sample value records" covers it. At most, the wording could say "sample" instead of "recorded".

**3. Non-blocking: d3-README.md:27 (the `unseen-count` kind's contract) is noted, not moved, while :41 and :80 move (S-019.md:71, :718).**
- Once d3-ac38-limits.test.mjs:16, d3-j9's :109-126 and d3-ac41-unseen-count.test.mjs are gone, no test S-019 keeps calls the `unseen-count` kind. A Builder therefore has no check that needs it built, and :718 gives its AC41 part to the count's spec.
- The whole line is the count's, so "noted, standing" is a slightly odd treatment next to :41 and :80, which moved. A Builder reading the contract could still mistake it, and d3-README.md:11's "eleven kinds" includes it.
- Not a fault and not blocking. Moving :27 would read more cleanly.

## Focus items
- **1, the sweep (my own search):**
  - Spec: I grepped specs/S-019.md case-insensitive for `unseen|d3-ac41|AC41|weekly count|both counts|V7 and V8 counts|weekly alert count` (112 hits).
  - Every hit outside the change-history sections (:21-330) falls into one of the three allowed classes:
    - named as moving: :716-718, :731;
    - says the count is its own spec's (L-0073) and what rests on it waits: :5, :339, :402, :407, :408, :445, :453, :461, :464, :484, :486, :604, :646, :647, :651, :654, :746, :820, :825, :827, :839-848, :868, :928, :929, :933, :940, :941, :944, :952 (which covers :953-:962), :965, :969, :977, :978;
    - plain words or the census's file counts: :855 "unseen" and :1005 "both counts".
  - Tests: I grepped tests/acceptance/S-018/ the same way. The .mjs and .md hits are d3-lib.mjs:207-213, d3-j9:2, :5-6, :10 and :109-126, d3-ac38:16, d3-ac45:32 and :34, d3-ac41-unseen-count.test.mjs (whole file), and d3-README.md:27, :38, :41, :43, :57, :80, :148, :153 and :164. Each is moved or noted as :717-718 says.
  - Cases: the hits outside cases/d3-ac41/ are copies of plans, ledgers, reviews and question files, `about` and `spec` fields (d3-steps:4 and :8; d3-ac40 and d3-ac40b :55), and the J12 sample (finding 2). No kept test reads any of them as the count.
  - The gap is outside the scope given: finding 1.
- **2, kept tests load:**
  - d3-j9-device-log.test.mjs: with `unseen` dropped from :10, the rest (runD3, caseByName, isoWeekChicago, lastCompleteWeek, RFC3339, instant) is still exported by d3-lib.mjs (:13-15, :28, :61, :193, :202), and :35-107 use no `unseen`.
  - d3-ac38-limits.test.mjs:9: `loadCases` is still re-exported (d3-lib.mjs:15) and is unused once :16 goes.
  - d3-ac45-notes.test.mjs imports only ROOT and NotYet.
  - d3-lib.mjs after :207-216: `loadCases` is still used by `caseByName` (:62), and nothing else refers to `unseen` or d3-ac41.
  - No other kept test loads cases/d3-ac41: I grepped every `loadCases(` and `readdirSync`.
- **3, nothing added:** I found no new criterion, rule, check or behaviour. The draft 8 lines (:23, :24, :52, :57, :61, :66-92, :402, :408, :461, :647, :651, :717-718, :731, :970) state moves and notes only.
- **4, the draft 7 review:**
  - Finding 1 is fixed (:717, :731, :651).
  - Finding 2 is fixed (:207-216 at :69, :97, :717).
  - Finding 3 is fixed (:88 and :164 moved; :27, :38, :43, :57, :148, :153 noted).
  - Finding 4 is fixed (:827, :844, :846).
  - Finding 5 is fixed (:22 says "as of draft 8" and "the next seven sections", and seven follow at :65, :94, :106, :126, :145, :186, :213).
  - Open question 1 is answered: `loadCases` left, header comment tidied (:71, :717-718). Open question 2 is answered: J9's title (:651).
  - I found no new fault in these changes.
- **5, the Definer's two open points:** d3-README.md:27 noted, not moved, is not a fault (finding 3, non-blocking). The J12 V8 lines classed as recorded data are not a fault (finding 2, non-blocking).

## Open questions
- Should the full-sweep scope have reached checks/S-018/ (part 3's rubric, and for completeness review-rubric.md and review-rubric-d2.md, which hold no hit)? The fix for finding 1 is one named line. Whether a fix this small needs a further round is the owner's call under L-0076.
- Should d3-README.md:27 move with :41 and :80 rather than stay noted, so the adapter contract no longer lists a kind no kept test calls?

## What I read and searched
- My brief: /home/user/Service-Desk/docs/briefs/P-005-S-019-critic-8.md.
- /home/user/Service-Desk/reviews/S-019/_plan-review-draft7-critic.md (whole) and /home/user/Service-Desk/decisions/questions/P-005-s019-draft7-stop.md (whole). I did not open the draft 6 review or the two earlier decision files. Their rulings are quoted in the spec, and the brief asked me not to re-review passed rounds.
- /tmp/claude-0/s/177609107540/scratchpad/wt-critic8/specs/S-019.md: lines 1-105, 338-339, 401-408, 440-486, 600-654 (:604, :646-647, :651-654), 700-746, 817-871, 925-980 and 1003-1005.
- In /tmp/claude-0/s/177609107540/scratchpad/wt-critic8/tests/acceptance/S-018/:
  - whole files: d3-j9-device-log.test.mjs, d3-ac38-limits.test.mjs, d3-ac45-notes.test.mjs, d3-j12-value.test.mjs, d3-lib.mjs and cases/d3-j12/S018-D3-J12-sample-record.json;
  - parts: d3-README.md:1-95 and cases/d3-steps/S018-D3-steps.json:1-12.
- /tmp/claude-0/s/177609107540/scratchpad/wt-critic8/checks/S-018/review-rubric-d3.md (whole).
- Searches, all case-insensitive:
  - the spec: the terms above, plus `rubric|checks/S-018`, `J12|AC43` and `both counts`;
  - tests/acceptance/S-018/: the same terms, by count, with content for *.mjs, *.cjs and *.md and by case folder;
  - `loadCases(` and `readdirSync` over the test files;
  - `unseen|AC41|d3-ac41|weekly count` over checks/;
  - `unseen|d3-ac41` over the whole checkout outside cases/. The other hits are plain words in src/ and docs/, or older specs and reviews.
- I changed no file.
