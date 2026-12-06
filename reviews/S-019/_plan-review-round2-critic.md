# S-019 plan review, round 2 (draft 2, 3c686f28): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. A fresh Critic, read-only, in a checkout without docs/briefs/ and docs/reports/. Its return follows unchanged. Its verdict is FAIL.*

---

Verdict: FAIL
Outcome: Draft 2 fixes all fourteen round 1 findings, but two of the new owner questions hide facts that decide how the owner should answer, so it fails on two blocking faults that can each be fixed in a few lines. Open question 28 does not say that two of the sender's "differences" are the owner's own standing rulings, which choice (i) would reverse. Open question 33 does not give the spend of choice (ii) or the privacy cost of choice (i).

Both blocking faults are in lines draft 2 just wrote, and fixing them changes no criterion's meaning. Under the pace ruling's lever 4 (decisions/questions/P-005-pace.md:21) they can be fixed and confirmed by the diff, with no round 3. I read the spec at /tmp/claude-0/s/010136313693/scratchpad/critic-s019/specs/S-019.md (draft 2, 3c686f28) and changed no file.

## Round 1's findings
1. Fixed. Open question 33 is new, and AC23, AC62, J5, AC38, the areas touched, the stop rule and the risks all say what holds until it is answered. Q33 itself has a new fault (B2).
2. Fixed. The route's delay, the outside check and the Time Sensitive test now go to the owner in the Build gate's case (AC23, AC25, AC15, J5, J7, :799). J5's route is today's alert job.
3. Fixed. Open question 34 is new. AC53, AC57 and AC20 now reach only the six kinds S-018 named until it is answered. :190 is in the locked-check list, and the name is "Card file not found". One gap remains (N5).
4. Fixed. Open question 29 now gives each choice's credential and areas, and says AC41 cannot run meanwhile. A minor gap remains (N2).
5. Fixed. Open question 35 is new. One gap remains while it is open (N6).
6. Fixed. The request, minute and hourly-limit figures check out: scheduler.js:21-22 and :94-96, github.js:41, :107 and :787-802, PROJECT.md:391-393.
7. Fixed as to the deploy fact. But it leaves out the owner's rulings (B1).
8. Fixed. The configuration's shape and the portfolio's queue cards are stated, and configcheck.js and projects.json match. One gap remains (N7).
9. Fixed.
10. Fixed: Risks :681, J4's test sentence, "What changed", and `join-test: S-019/J11` in "New checks".
11. Fixed (:557, :560).
12. Fixed. Every citation checks: model.js:813, github.js:382-383, waiting.js:79-117, :96-114 and :67-69, risk-paths.toml:22-24, model.js:752.
13. Fixed (:55, :72).
14. Fixed (AC23, J5, :769).

## Findings
**B1. Blocking: open question 28 (S-019.md:787) leaves out the owner's own rulings, and its meanwhile contradicts AC23.**
- Two of the three "differences" are standing rulings of the owner's:
  - (b), the sender skips a pull request the automatic job will merge: decisions/questions/P-001-notify-job-merges.md:1, "A — a pull request the automatic job will merge sends no notification".
  - (a), deploys go by the `deploysNeedOwner` mark: decisions/questions/P-001-notify-deploys.md:1, "if another project adds deploys, it is put to the owner again".
- The frozen design states (b) in More's words: MoreSheet/README.md:5, "not a pull request the automatic job merges by itself".
- AC23's own last sentence (:251) also says it: "a pull request only when the automatic job leaves it for them".
- Choice (i), which is also the meanwhile, sends exactly those pull requests. So it reverses ruling A and contradicts AC23.
- Neither ruling file is cited anywhere in S-019.
- The question says only that the alerts ruling "did not put these differences". The owner cannot tell that (i) undoes their own earlier ruling.
- Fix: name both rulings and the More sheet's words in Q28, and say that AC23's last sentence follows the answer.
- D-050 flag: round 1, an earlier Critic check, read Q28 and missed this.

**B2. Blocking: open question 33 (:792) gives one-sided facts on spend and privacy.**
- Choice (ii) puts a sender in each private repository: the operating model and the portfolio.
  - Private repositories' Actions minutes count against the account's included minutes: 3,000 on Pro (src/config/projects.json:10; experiments/EXP-006-access-push.md:71-72), each job rounded up to a whole minute.
  - Today's workflow runs every 5 minutes (desk-notify.yml:31). That alone is about 8,640 jobs a month in each such repository.
  - The plan's ceiling is "$0 a month of new spend" (docs/projects/P-005.md:119; AC38).
  - Q33 names only (ii)'s secrets.
- Choice (i) has a cost Q33 does not show either.
  - It holds a key that reads the private repositories in a job of the public Service-Desk, whose run logs anyone can read.
  - That exposure is what the alerts question turned on. Under (ii), each private project's runs and logs stay private.
- The pace ruling keeps spend and credentials for the owner (P-005-pace.md:18).
- Fix: add both facts.

**N1. Non-blocking: J11 (:496) needs fixing, as you asked.** "E1's baseline … sets V7's target at the Design gate" is S-018's sentence.
- That gate has passed with E1 not run (dor-3.md:1).
- The plan says E1 closes "in Design" (P-005.md:158, :179), which now means before the Build gate. Its no-baseline fallback is also "drafted for the Design gate".
- Say that the baseline sets V7's target when E1 runs, and that it goes to the owner with the Build gate's case.
- Also :703 still says "Both name S-017, to be re-pointed", against J11's S-019 line (both now name S-018).

**N2. Non-blocking: stale lines on how long records are kept.**
- Known limits :670 says repeats are found in run logs kept "90 days". J5's sealed records are kept 7 days (desk-notify.yml:106).
- :668 ("the route the Design chooses") is stale now that J5 sets one concurrency group.
- Q29 (i) should say the job sees only 7 days of its own records, which limits AC41's search for repeats.

**N3. Non-blocking: Q37 (:796) choice (i), the meanwhile, conflicts with AC8 and AC5.** Under (i), a pull request on J4's list shows `other` with "open". AC8 (:213) says a step waiting on the owner reads "Yours · waiting", and AC5's own example is "Awaiting merge". Say which governs under (i).

**N4. Non-blocking: Q36 (:795) is one item of a larger set.** The same v56 pass rewrites "Yours", "By proxy", "Your ruling" and "Yours to rule" (timeline-v56-craft.html:8704-8705), words that AC3 and "Who decided" use. Name the family, or say why only this word is put.

**N5. Non-blocking: home's state when only an undrawn kind waits.** This holds while Q34 is open, and until the design addition lands under Q34 (ii).
- AC18 ties home's sentence and badge to the rows.
- AC54 shows "Nothing needs you" only when the list is empty.
- So when only a hold card waits, home's state is unstated. Say what the sentence and badge count.

**N6. Non-blocking: no way to reach the timeline while Q35 is open.** The meanwhile (:794) builds no link to `#/t/`, so the timeline can be reached only by typing its address or opening a notice. Say whether a link is built meanwhile.

**N7. Non-blocking: actions for a portfolio queue card are unstated.**
- Today the desk "offers no answer link for a portfolio card" (src/lib/portfolio.js:68).
- The portfolio has no decisions/ folder, and its card names need not take S-009's form.
- J6's answer page, AC57's card and AC40's due time for such a card are unstated. None waits today.

**N8. Non-blocking: AC63 (:285) covers less than the sender runs.**
- It reaches waiting.js, model.js and what they import.
- The sender also runs cos.js, asking.js and prfiles.js (collect.mjs:7, :9, :10) and usage.js (sender.mjs:17). J16 is likely to grow cos.js.
- Widen it to every src/lib file that src/notify/** imports.

**N9. Non-blocking: kept S-018 sentences now read against their S-019 notes.**
- AC57's first sentence names the three kinds, then exempts them.
- AC15 ("approves in Design") and AC23 ("the route the Design chooses", "Build starts no alert work…") keep S-018's sentences beside S-019 notes that override them.
- Readable, but they would be cleaner reworded.

Checked and holding:
- Every file:line I opened holds: sandbox.js:4805-4835, :5415-5421; app.js:134-138; manifest:5; words.mjs:19-48; run.mjs:2-3; sender.mjs:3, :24, :36-40; state.mjs:1-5, :38-41; desk-notify.yml:41, :69-70, :86-97, :106; configcheck.js:1-123; projects.json; waiting.js; model.js:256-262, :752-763, :805-849; board.js:515-520, :600-609, :994-997; records.js:20-21; tokens.json:637; v56:3652, :8698-8704; KindSheet:6; AskSheets:5; inventory:51.
- The quotes of the three rulings match their records.
- I found no change to the frozen design's rows or words. The design reads match: Glossary has no entry for the three kinds, and KindSheet:6 and AskSheets:5 say what Q34 says they do.
- Q29, Q30, Q31, Q32, Q34 and Q35 each say what the spec does meanwhile and recommend nothing.

## Join-up review — Design (S-019's changes), 2026-12-04
Screens checked: as S-019.md:507 lists them, plus the core screens' routes (sandbox.js:4786-4835) and the `#/t/` addresses (J13).

| Check | Result | Fix |
|---|---|---|
| One meaning per colour or status signal | Passes. Non-blocking: under Q37 (ii), "cancelled" is grey with no design word. | Carried as a risk. |
| One navigation | Non-blocking: v56 draws no link between the timeline and the core screens, AC43's value view among them (Q35). | Carried as a risk; the Design reviewer places the link. |
| Consistent type, spacing and codes | Non-blocking: library 71 and v56 disagree on the waiting words (Q36), and the three new kinds have no design word or icon (Q34). | Carried as risks; the owner's answers decide. |
| No two screens doing the same job | Non-blocking, as in S-018. Meanwhile, the three kinds are listed in full only on the core Waiting screen. | Carried as a risk. |
| Every screen's data available from the records, or listed as a needed change | Passes: M6 is accepted (P-005-m6-build-needs.md:18). The needed changes are as listed at :517. | None. |

## Contract
- **Changed:** nothing.
- **Why:** plan review round 2 of S-019, draft 2.
- **Verified:** by reading the cited files in the checkout and on /home/user/Service-Desk main, and the workflow folders of Model-Lab and Personal-Org-Operating-Model. I ran no command and have no shell.
- **Undone:**
  - I did not read J1's rules (:334) in full, the census section, or every locked test body.
  - I did not run AC61's census script or any test.
- **Needed outside my surface:**
  - The Chief of Staff (or the Definer, if a fix goes into the spec text) to fix B1 and B2 under lever 4 and confirm them by the diff.
  - A decision on whether J11 and :703 are fixed now.
- **Open questions:**
  - Are open questions 28 to 37 all put at the scenario card before freeze? If so, N5 and N6 are moot.
  - Should Q28's meanwhile follow the owner's standing rulings rather than choice (i)? That would change a meaning and need a fresh reviewer.