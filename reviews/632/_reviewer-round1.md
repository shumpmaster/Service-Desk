Verdict: FAIL
Outcome: The new name is right and nothing else on the timeline changed, but the words the owner will rely on are not all true. The pull request says M7's question holds "every known gap", and it leaves out several. That needs new words, not new code. Two smaller points in the code should be mended in the same go.

What I reviewed: pull request #632 at 0ace57b8 (the Builder's commit is b72b58d3), against main 3d4c7f4f, under S-020 and L-0223. While I worked, the branch moved to 321242bc. That commit adds only L-0224 to the ledger and its digest, so what I found holds there too. The pull request's text opens with "What this means for you", as it must.

## Must be mended first (words only)

**1. M7's question leaves out gaps that are already on record** (questions/P-005-m7-accept.md, under Context).
- Option A asks the owner to "accept the gaps listed under Context", and the pull request says the question comes "with every known gap in it". The question does not name these:
  - **Three from L-0123,** which calls them "Recorded gaps in M7": library facts being filed; the separate commits on branches not yet merged; home's two-week strip for a project not opened on that device. The question names only "checks and deploys" from that entry.
  - **A frozen plan's date can be wrong** where GitHub's file history skips the freeze (L-0160, for after M7).
  - **Some outcomes read "not recorded"** though the record has one (L-0159).
  - **A session opened again after it ended** still shows as ended (L-0162).
- Either name them, or stop saying "every known gap".

**2. The question says the review's wrong name "is mended with this card".** One is left, in Model-Lab. The pull request says so; the question doesn't. (Left open, first line.)

## Should be mended (code)

**3. The "still loading" line can give the same step another name.** The line has only the step's address to go by (src/lib/tl-page.js:1381). `isSpecReview` also needs the title for everything but a plan's own plan.md (src/lib/tl-sheets.js:252).
- For 274 of the 318 spec reviews the line says "Review". Once the step has loaded, its row says "Spec review".
- It is never wrong the other way, and "Review" is not false. Before this change both said "Spec review".
- For 240 of the 274 the address alone is enough: the file is named for a plan or its confirmation, or the address itself says "plan". Taking that as proof gave no wrong name on any of the 1,015.
- No desk test notices when this line's change is taken out.

**4. The new sheet line is not true of about 20 steps.** "One check of a piece of work, as recorded." also stands over Triage's traces: 12 in Service-Desk, 5 in Model-Lab, 3 in the private project. The words sheet says Triage "traces the cause after work stops", which is not a check. L-0223 asks for a line that is true of every other review.

## Notes, not blocking

- **The one left over** (Model-Lab, reviews/Q-018-rules/_critic-verbatim.md). Its file's name can't tell, but its record can: its heading speaks of "S-002's corrected counting rules", and the desk titles it "The spec fails its review". Taking that title as proof, except on a pull request's own verdict, would name it rightly too. On today's records that changes no other step.
- **The words sheet gains an entry, "Review".** L-0121 kept that sheet as frozen, and L-0223 speaks only of the name and the step's own line. The pull request should say so.
- **V9's draw changes with this code.** The kinds are split, so the same week and seed now draw another 20: the "Running" session drops out, and a tests' review comes in. The recorded sample stands as it is. A new run must not be read as the old one mended.

## What holds

**My two wrong rows and the first sample's row 5.** The private build's review and Model-Lab #129 now say "Review". Service-Desk's S-026 plan review still says "Spec review".

**My own draw,** seed "R632 reviewer 2026-12-26", named before I drew:

| Name now | Drawn | Wrong |
|---|---|---|
| Spec review | 24 of 318 | 0 |
| Review | 36 of 697 | 0 |

I also searched the whole lists for the two kinds of mistake:
- Every "Spec review" whose file isn't named for a plan, apart from the log's lines: all are a plan's review.
- Every "Review" whose first lines speak of a plan or its review, 31 of them: none is a plan's review.
- Every "Review" that the desk itself titles as a spec's review: only the known one.

**The counts are true:** 1,015 reviews, of which 697 say "Review". No other kind of step changed its name.

**The lists are the same.** I made all three projects' lists and records with the old code and the new, from the same records. The files are the same byte for byte, the newest-steps part included.

**Where the word stands**

| Place | Finding |
|---|---|
| Row, map mark, bell, step's sheet, spoken name | One function names them all. I built all 1,015 sheets: name and line agree on each |
| Filter | Unchanged: "Reviews and checks" |
| Key | Unchanged: it already said "Review" |
| Words sheet | Keeps "Spec review, round", gains "Review" |
| Record reader | "Spec review record" for a plan's plan.md, "Review record" for the rest. Both are true |
| Board | Never used the word |
| "Still loading" line | Point 3 |

**The code's copies.** src/lib and src/public/lib are the same, and the join tool gives the same joined.json.

## What I ran

| Run | Result |
|---|---|
| tests/desk, whole | 2,637 tests: 2,633 pass, 4 skipped, 0 fail |
| S-027's locked files without a browser (job, server) | 17 of 17 pass |
| S-028's (at work) | 4 of 4 pass |
| S-034's (list, notice, ready, since, weekly) | 49 of 49 pass |
| S-032's front, head and land | 40 of 40 pass |
| S-018 and S-020, old code against new | The same tests pass and fail: 227 and 177, and 95 and 26 |
| The join tool's own check | PASS |

I broke the new rule in four ways. The desk's tests caught three. The fourth is point 3.

**GitHub's checks on 321242bc:** the build passes. Governance is red only on the review check, since no review is filed yet. The scope check, red on 0ace57b8, passes with L-0224.

## The other sentences I checked
- **The question:** 18 of 20 right, 80 of 80 steps listed and none wrongly, 14 old sessions, 13 "Unknown" steps (9 and 4), and what each cited ledger entry says are all true.
- **The pull request:** the numbers are true, and so is "Your lists, filters and counts stay the same". No path here needs the owner's verdict. "The other, 14 old AI sessions" mixes two counts: one session was in the 20, and 14 is the number in the whole lists.

## What I did not check
- Anything in a browser, or on an iPhone. The Design reviewer has that.
- The other locked files of S-027, S-028 and S-034, which need a browser, and S-023, S-024 and S-025.

## Open question
Can points 3 and 4 wait until after M7? I would mend them now, since both are small and the Builder is on this file. Points 1 and 2 can't wait, because the owner decides on M7 by that text.
