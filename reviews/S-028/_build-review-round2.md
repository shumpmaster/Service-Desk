Verdict: PASS
Outcome: Both commits do what they say, and the shaky test is steady. A waiting question's row is now amber and says "Waiting for your decision". Two things remain before the merge: the locked checks of the old "At work now" words, and what the new words say while a session is open but not placed in a project.

This covers 83917136, 16072214 and 4a56192c by themselves. It does not replace the verdict on S-028 as a whole.

## 83917136: my three points are mended
1. **Amber rows: right.**
   - On the sample records, all 21 waiting steps with a row in the list are amber and carry their words, Q-033's commit among them. No page had more amber rows than waiting steps.
   - The commit keeps its "done" state and its quiet weight. It loses the colour once the last step it filed is answered.
   - A rolled-up line counts it: "1 waiting on you".
   - For four question entries the filing commit is not in the sample's list, so there is no row to colour. The rule is not at fault.
2. **Focus: right.** When the last step goes, closing puts it on home's line, or on the Needs you tab.
3. **"1 new": right.** A step answered before it was told is dropped.
4. **The notes: right.**

The card's top line in this commit is cut with "…". 88f7e6f3 now turns that round, and I have not read it.

## 16072214: the owner's words are in
- The row reads "No AI session at work", then for example "Last one: the Chief of Staff, ended 10:00 am".
- It names the session that ended last, not the one that began last, and the row opens that one. With no time on record it claims none.
- While something is unread or can't be read, it says what it said before.

## Before the merge
- **Locked checks still want the old words,** "no AI session here": `S-025/s025-page.test.mjs:80` and `S-018/d2-j15-at-work.test.mjs:66`. L-0163 allows the correction.
- **Two more look for the old words' absence** (`d2-j15-at-work.test.mjs:41` and `:82`), so they now pass whatever the page says. The Check author should change those too.
- **The library** still shows the old words, in SessionItem's README and preview.

## Can wait
- Where only a commit names the last session, the line still starts "The last: a commit by…", not "Last one:". The owner approved "Last one:" for the row.

## 4a56192c: right
- It holds the made-up clock back until each part has been asked for. It still wants the same result, and now also that exactly the two parts were asked for.
- On one crowded core the new form passed 6 of 6, and the old form failed 5 of 6. The whole file passes, 16 of 16.
- No code of the desk changes. It merges without conflict with 16072214.

## What I ran
- Eleven desk test files at 16072214, one at a time: 157 passed, none failed. They are `s028-float`, `s028-rows`, `s020-page`, `s020-page-2`, `s020-page-3`, `s020-m7-audit`, `s020-sweep`, `s020-sheets`, `s020-rolled-sessions`, `s020-home` and `s027-at-work`.
- The build passed, and the served copy of `tl-page.js` equals its source.

## Not checked
- The whole desk suite, the governance checks and the locked files.
- Any browser: the amber commit row's contrast and tag there are still to be seen.

My copies are deleted, and the programs I started to crowd the core have stopped. Nothing here came from memory.

**Open question, for you or the owner:** may the row say "No AI session at work" while a session is open but not placed in that project? S-025's own check says 6 or 7 were open on Service-Desk at 131984fa and none was placed, so the row would have said it then. The old words said only "here". L-0163 gives the new words for "where no session is at work". "No AI session at work here" would stay true, but the owner approved the words without "here", so it is theirs to change.

