# S-018 pieces 1 and 3 (before the Build gate): the Design reviewer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. Required by governance/risk-paths.toml for src/public/**; read-only, 14:33 to 14:50 UTC. Taken from its hand-back after a worker restart; it follows unchanged. Piece 1: FAIL. Piece 3: FAIL.*

---

Both pieces fail this design review. Neither changes anything the owner sees today: the page never loads the two new files, and the desk renders pixel for pixel the same before and after. Every colour named is a real colour of the frozen library. The failures are in the words and colours these files hand to the screens that will use them. Piece 1 gives "Done" and "Passed" a green label, which the design draws as a plain grey word. Piece 3 puts the design's waiting word "Awaiting merge" on a grey, not-waiting state, so a pull request still in review would read as awaiting merge. It also uses two words, "Draft" and "Closed", that neither the spec nor the design gives. All three fixes are small. One point is the owner's to rule: the spec's word "Yours · waiting" against the frozen mockup's plainer wording (open question 1).

---

## Piece 1: build/builder/S-018-frame, 2e609222 (range origin/item/P-005..2e609222)

Verdict: FAIL
Outcome: The new state module gives "done" and "passed" a green text label, but the design's StatusMark draws them as a plain grey word, so the module encodes a colour use the frozen design does not draw.

1. BLOCKING: done and passed are given green label colours. src/lib/states.js:30-31 (identical in src/public/lib/states.js) gives both `tag: 'status-ok-tag', tagBg: 'status-ok-tag-bg'`, and the comment at :26 says these are "StatusMark's disc and text tag".
   - StatusMark's README (docs/design/library/components/StatusMark/README.md, third bullet) says: "done or under way a plain grey word in `text-2`". Only the waiting and failed tags are tinted.
   - The StatusMark preview draws the Commit row's "Done" as `<span class="dk-tag ">` with no tint class.
   - Mockup v56 (timeline-v56-craft.html) tints `.v13tag` only for `.wait` and `.bad`; `.v13tag:not(.wait):not(.bad)` is `color: var(--text-2)` with no background.
   - EventWeight v37 calls Done "a grey state".
   - In library 71, `status-ok-tag` and `-tag-bg` are used only by OutlookMark's On plan and the Chosen mark (bundle.css:992 `.dk-dcol.on`), never by an event's state tag.
   - The rule broken is checklist item 14 (one meaning per colour) against the frozen library, AC5 ("StatusMark: … the state as a text tag") and the brief's "no colour invented".
   - Smallest fix: done and passed keep `mark: 'status-ok-mark'` and take their tag in `text-2` with no tag background, as StatusMark draws them.
   - STATE_PARTS is not used anywhere and not tested, so nothing renders it yet. That is why this is caught now.
2. Non-blocking: grey states have no mark. :27 says "Grey states have only the text token", but StatusMark does draw one: "a grey hourglass in `text-2` on `surface` for work under way that waits on no one (checks running)". When the screens are built, `running` and `queued` will need that mark.
3. Passes:
   - STATE_TOKEN (:13-24) uses only `text-2`, `status-wait`, `status-ok` and `status-bad`, all present in tokens.json (library 71).
   - No state takes `accent`.
   - `waiting on you` shares no colour with `failed` or `stalled`.
   - The closed set and the GitHub value mapping match J2 (specs/S-018.md:419).
   - The words come from J2's state names or the design: "Running" is in CheckList and in v56's `SL`; "Passed", "Failed", "Done" and "Yours · waiting" are J2's StatusMark words.
4. Non-blocking (open question 2): for `other`, the word is GitHub's raw value (:55), such as "action_required" or "neutral", which is not plain English (item 19). J2 says "with GitHub's word", and the locked test pins it (s018-ac1-8-event-record.test.mjs:201). Not mine to change.
5. No visible change, with evidence:
   - The only other src change is `states.js` added to PAGE_LIB in src/tools/build.mjs:26.
   - The import closure of the page (app.js, sandbox.js, sw.js) is 42 modules at the base, at 2e609222 and at bf26613c, and none of them is states.js or events.js.
   - The Playwright/Chromium render covered `/` and `/?sandbox` at 360×740 and 414×896, light and dark. In all 8 captures neither file is requested.
   - Comparing the base with bf26613c (which contains this piece), screenshots, rendered text and computed styles (font size, weight, colour, background for every element) are byte-identical in all 8. No sideways scroll (scrollWidth 360 and 414) and no page errors.
   - sw.js caches nothing, and index.html, app.js, sandbox.js, CSS and _headers are unchanged.
   - Captures are in /tmp/claude-0/s/010136313693/scratchpad/shots/. With no desk function behind them they show the "Can't read" state, which is why the import closure is the main proof.

## Piece 3: build/builder/S-018-github-kinds, bf26613c (range 2e609222..bf26613c)

Verdict: FAIL
Outcome: The reader puts the design's amber waiting word "Awaiting merge" on a grey, not-waiting state, and gives pull requests two state words ("Draft", "Closed") that neither J2 nor the frozen design has.

1. BLOCKING: an open pull request gets state `queued` (grey `text-2`) with the word "Awaiting merge" (src/lib/events.js:256, identical in src/public/lib/events.js).
   - In library 71 "Awaiting merge" is a waiting tag's words: tokens.json:632ff `status-wait-tag` usage says "Words of a waiting tag (Waiting on you, Awaiting merge)", and StatusMark's README lists it with the waiting tag.
   - So the design's amber word would be drawn grey, one word with two colours (item 14).
   - It would also label every open, non-draft pull request "Awaiting merge", including one still with the agents or waiting on a reviewer's verdict. P-001-board-after-agents and P-001-domain-review-count show those as "With the agents", not as waiting (items 3 and 19).
   - J2 gives no mapping for pull-request states, so this pairing is the builder's.
2. BLOCKING: two invented words. A draft pull request reads "Draft" (:255) and a closed, unmerged one reads "Closed" (:254).
   - Neither is in J2's states, in J2's StatusMark words (Done, Merged, Passed, Answered, Failed, Awaiting merge, Checks running, Yours · waiting), in mockup v56 (no "Closed"; "Draft" appears only in unrelated text) or in the library.
   - J2's words for these states are "Running" and "Cancelled". The same fact already reads two ways: the closed pull request's branch says "Cancelled" (:286 and :305, because `stateWord` ignores the extra word for any state but `other`) while the pull request says "Closed".
   - Fix: use J2's words for the states chosen. A different word for pull requests needs a spec or design ruling.
3. Non-blocking: invented titles.
   - "Deployment to <environment>" and "Deployment to an environment" (:378) and "Workflow run <id>" (:420) are made-up titles. J1 has `title` as "the record's own subject or title", and AC1 shows a missing field as `not recorded`.
   - "Workflow run 47012751563" is not plain words (item 19). This is for the Reviewer to weigh against J1.
4. Passes:
   - "Merged" (:232 and :253), "Checks running" for running runs and statuses (:355 and :401), and "Done", "Unknown", "Passed", "Failed" and "Queued" all come from states.js or J2.
   - "not recorded" (:22) is the spec's and v56's form (46 uses in the mockup).
   - The file holds no colour of its own.
   - states.js is unchanged by this piece.
5. No visible change: as for piece 1, item 5. `events.js` is added to PAGE_LIB at build.mjs:24, the page imports neither file, and all 8 renders match the base byte for byte.

## Open questions (for the owner, through the Orchestrator)

1. **"Yours · waiting" against v56.** J2 (specs/S-018.md:419) and the library (YoursMark, KindRows) give "Yours · waiting". Mockup v56's plain-words pass rewrites that exact label to "Waiting for your decision" (`PWX`: `[/^Yours · waiting$/, 'Waiting for your decision']`), and its `SL` names the state "Waiting on you". states.js:44 follows the spec. Which word the owner reads is the owner's to rule; I did not pick.
2. **GitHub's raw words for `other`.** Should values such as "action_required" be shown humanised? J2 and the locked test keep GitHub's own word.
3. **Running colour in CheckList.** CheckList's README says "yellow running", while J2 and ruling 2A make `running` grey. The spec governs, but the library note is stale and may mislead a later screen piece.

## Six-part contract

- **Changed:** none. I edited no file in the repository. My worktrees of 2e609222, bf26613c and the base were made and then removed (`git status` clean). Captures, text and style dumps and two scripts (closure.mjs, shoot.cjs) are in /tmp/claude-0/s/010136313693/scratchpad/.
- **Why:** a design review required by governance/risk-paths.toml for changes to src/public/**.
- **Verified:**

  | Check | At the base (0e3c1676) | At 2e609222 | At bf26613c |
  |---|---|---|---|
  | `node src/tools/build.mjs` | not run | PASS, 40 page modules | PASS, 41 page modules |
  | `node --test tests/desk/s018-*.test.mjs` | not run | 9 of 9 pass | 24 of 24 pass |
  | `npm --prefix src test` | 1583 of 1583 pass | 1592 of 1592 pass | 1607 of 1607 pass |

  - tests/acceptance/S-018/s018-j2-states.test.mjs at bf26613c: 20 of 21 pass. The one failure, S018-J2-model-step, needs the project-records reader, a later piece.
  - closure.mjs: neither file is reachable from the page at any of the three commits.
  - shoot.cjs: 8 captures per commit, all identical.
- **Undone:** no fixture-fed browser render; no desk function is available locally. The import proof covers every screen. No Design-milestone audit (not triggered).
- **Needed outside my surface:** the builder applies the fixes in piece 1 item 1 and piece 3 items 1 and 2. The Orchestrator records these verdicts verbatim in reviews/<PR>/design-reviewer.md and puts open question 1 to the owner. The Reviewer checks piece 3 item 3 against J1, and also commit `who` taken from the git author's name (events.js:207), which could carry the owner's own name.
- **Open questions:** the three above.