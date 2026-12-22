**Builder return: S-020 action pages, round 3.** Branch `build/builder/S-020-actions`, head `d7609b17`, on top of 067da9cf. Not pushed. Items 1 to 5 and the gate addition are done; item 6 is answered in section 6, with nothing built.

- `72410c22`: items 1 to 5.
- `d7609b17`: the gate case. A small part of it (keeping the case's text and handing it to the sheet) is already in 72410c22, because I had started it before your message. So it is not wholly a commit of its own.

## 1. Changed
Each src/lib change is copied to src/public/lib.

- **src/lib/tl-sheets.js**
  - **Choices:** a question's bold heading ends before Brings, Asks of you or Costs, and at its first dash. Each part is then said once, and Costs has its own line. "(Recommended)" is left to the tag. A choice with no such parts, or a question with no plain-words block, keeps its whole text.
  - **Unread records:** a question, card or gate not read yet leaves out its "not recorded" lines.
  - **No lettered choice:** one line says that what it asks is in its record, with a link that opens it.
  - **Failure card:** "retry" reads "Try again from where the work stopped". I also gave "rebuild" a label, "Send it back to be built again", because it had the same fault on the same card. Both wordings are mine.
- **src/lib/tl-waiting.js, src/public/timeline.js**
  - Questions and portfolio steps are titled by their file's opening heading.
  - A card headed only by its kind and code is titled by the decision it asks for, as a project's own cards are.
- **src/lib/model.js, j11.js, tl-page.js:** the desk reads the gate case a waiting gate's card names, and hands its text to the sheet and the reader.
- **Tests:** s020-actions-live.test.mjs has 15 tests, up from 12. s020-sheets-2.test.mjs is changed at the lines you named. Its "no label" example now uses `approve`, since `retry` has a label.

## 2. Why
- **Design findings:** I checked 1 to 4 and 6 in the code, and they were true.
- **Gate case, a second cause:** the desk already read a gate case, but guessed its number from the card's. Real cards name another number (card `P-005-dor-3` names case 2), so the right file was never read.
- **Read cost:** at most one file for each waiting gate, once per version, inside the poll the desk already makes. It adds no page read, and an answered gate's case is not read.

## 3. Verified

| What | Result |
|---|---|
| Desk suite, once, at d7609b17 | 2081 tests, 2080 pass, 0 fail, 1 skipped |
| 28 locked files, 067da9cf against d7609b17 | 272 results each, 47 red on both, no result or message changed |
| Build, surface_guard, scope (after `origin/main` was put back) | PASS, OK, OK |

- **Gate test:** it uses the locked AC57B gate case through `createDesk` and `deskWorld`, before the project's page is read and after. It also counts one read, and none once the gate is answered.
- **Fails without its fix:** I reverted 10 of the fixes one at a time, and at least one test failed each time.
- **Question survey:** I drew 990 choices from every question ever filed in Service-Desk, Model-Lab and Personal-Org-Operating-Model. The portfolio has none. 227 choices now have short headings, and no record text was lost. The one question open now, `P-005-checks-deploys`, reads cleanly.
- **The `origin/main` fault:** my earlier scope check may have fallen near that window, so I reran it and the locked files.

**Past questions that still read badly**
- **Long headings, no marked parts:** 420 choices in 195 files run past 110 characters. They keep their whole text, as you asked.
- **Long headings, parts marked:** 18 choices in 8 files, where the record's own words are long: `P-005-route-to-main`, `-s019-draft8-stop`, `-s019-count-stop`, `-s019-stop-and-open`, `-alerts`, `-s018-checks-stop`, `-s018-open` and `-s015-rulings`.
- **Several questions in one file:** 17 files repeat the letters A, B and so on, so their choices run together in one list.
  - Service-Desk (14): `P-005-route-to-main`, `-s022-choices`, `-s020-followon`, `-s019-count-stop`, `-s019-confirm-stop`, `-s019-stop-and-open`, `-s018-spec-gaps`, `-m6-build-needs`, `-s018-checks-stop-4`, `-s018-checks-stop`, `-s018-freeze`, `-s018-open`, `-s015-undrawn` and `-s015-rulings`.
  - Model-Lab (3): `P-002-design-gate`, `P-002-value-target` and `P-002-groundwork-shortlist`.
- **No lettered choice:** 3 files: `P-001-design-lab-open`, and Model-Lab's `P-001-build-gate-terms` and `P-002-build-gate-terms`. The Design reviewer counted one.

## 4. Undone
- I did not rerun the S-025 page and reads files for this round's extra gate read.
- I made no screenshots; the Design reviewer should look at the new sheets.
- Other choice words that v56 does not label (`approve`, `revise`, `re-aim`, `build`, `checks-wrong`) still show only their key.

## 5. Needed outside my surface
I trial-merged with orch/P-005-merge-main (3025ee21), S-020-holds-up, S-020-rows, S-020-portfolio-waits and S-020-pull-words, in a throwaway worktree now removed. The first three were clean, and all five together ran 494 desk tests with 1 failure.
1. **S-020-portfolio-waits** conflicts on the portfolio card's title in tl-waiting.js. Keep mine; it reads the same records.
2. **That branch's own test** is the one failure. s020-portfolio-waits.test.mjs expects "Decision card — P-005 stop-6" as the title, in the list and in the drawn text. Both need "The work reached the stop rule. What happens next?".
3. **S-020-pull-words** conflicts only on the `BUILT_FORM` comment. Keep 2.

## 6. Open questions
1. **"Or in your own words" (item 6): the frozen spec puts it at M8.**
   - specs/S-020.md:463 reads "### What needs the owner (D3; M8)".
   - AC21 sits under it at :468: "an answer to a question (a choice, or the owner's own words recorded as written, Send your words)".
   - J6's action pages (:710) are also marked "(D3)". No M7 heading names it.
2. **Several questions in one file:** the sheet cannot tell their choices apart. This is older than this piece. Should questions be filed one to a file, or should the desk learn to split them?

Nothing here came from memory, and I have nothing to add to it.
