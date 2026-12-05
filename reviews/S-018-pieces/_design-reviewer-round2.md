# S-018 pieces 1 and 3 (before the Build gate), round 2: the Design reviewer's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. Required by governance/risk-paths.toml for src/public/**; read-only, 23:39 to 23:55 UTC, on a311606b and 1988e329. Its return follows unchanged. Piece 1: PASS. Piece 3: PASS.*

---

Both pieces pass this second design review, and the owner will see no change from either one. The page still never loads these two files. At the base and at both tips, the desk renders the same text and styles in all 8 views; the only differences are a clock minute ("since 17:51" against "17:52"). All four blocking findings from round 1 are fixed:
- "Done" and "Passed" are now plain grey words.
- Work in progress now carries StatusMark's grey hourglass.
- An open pull request no longer borrows the amber word "Awaiting merge".
- The invented words "Draft" and "Closed" and the made-up titles are gone.

Some of GitHub's own words will reach the owner as GitHub writes them: "open", "closed", "action_required", "inactive". That is the spec's rule (AC5, J2), not the code's choice. One thing is left for the owner to rule: the spec's "Yours · waiting" against the frozen mockup's "Waiting for your decision" (open question 1). Nothing here is irreversible.

---

## Piece 1: build/builder/S-018-frame, a311606b (range origin/item/P-005..a311606b)

Verdict: PASS
Outcome: Every state's colour is now a library 71 token used the way StatusMark draws it, every word comes from J2 or the design, and the page does not load the file, so nothing the owner sees changes.

1. Round 1 item 1 (BLOCKING then): fixed.
   - src/lib/states.js:35-36 (identical in src/public/lib/states.js; `git diff` between the two is empty) gives done and passed `{ mark: 'status-ok-mark', tag: 'text-2' }` with no tag background.
   - This matches StatusMark's README, bullet 3 ("done or under way a plain grey word in `text-2`").
   - It matches v56: `.v13tag` is `color: var(--text-2)`, and only `.wait` and `.bad` are tinted.
   - The fix is pinned by tests/desk/s018-states.test.mjs:68-73.
2. Round 1 item 2 (non-blocking then): fixed at states.js:32-33.
   - running and queued take `{ mark: 'surface', markGlyph: 'text-2', tag: 'text-2' }`, StatusMark's "grey hourglass in `text-2` on `surface`", matching v56's `.v13mk.run { background: var(--surface); color: var(--text-2) }`.
   - Non-blocking (checklist 1, AC5): v56 draws no queued event. The hourglass on queued is the builder's reading of "waits on no one". I find it within StatusMark's rule, but the design does not draw it.
3. Round 1 item 4 (GitHub's raw word for `other`): rightly left. It is J2's rule ("→ `other` with GitHub's word") and the locked test's.
4. Non-blocking (checklist 14, AC5): STATE_PARTS gives no `markGlyph` for 'waiting on you' (states.js:34).
   - StatusMark's README and v56 (`.v13mk.wait { background: var(--status-wait-mark); color: var(--status-wait-tag) }`) draw the waiting hourglass in `status-wait-tag`, not in STATE_TOKEN's `status-wait` (:16).
   - STATE_TOKEN is right for AC5. A screen that takes the glyph colour from STATE_TOKEN would draw it a shade off.
   - For ok and bad, the glyph equals STATE_TOKEN, so only waiting is affected. To check when the screen piece comes.
5. Non-blocking open question, not a builder fault: AC5 asks for "its mark and its word side by side" for every state, but StatusMark draws marks only for ok, waiting, bad and running. stalled, cancelled, unknown and other have no mark in the library, so none in STATE_PARTS (:29-30, "Other grey states have only the text token"). Nothing is invented. The gap is the design's.
6. Passes:
   - STATE_TOKEN (:13-24) and STATE_PARTS (:31-38) name only `text-2`, `surface`, `status-ok`, `status-ok-mark`, `status-wait`, `status-wait-mark`, `status-wait-tag`, `status-wait-tag-bg`, `status-bad`, `status-bad-mark`, `status-bad-tag` and `status-bad-tag-bg`. All are in tokens.json (library 71).
   - `status-ok-tag` and `-tag-bg` are no longer used. No state takes `accent`. Waiting shares no colour with failed or stalled.
   - The words (:46-56) are J2's state names or StatusMark's tags.
   - The "Other" fallback (:60-61) follows J2's state name `other`.
7. Plain words (checklist 19): "Yours · waiting" (:49) is J2's and the library's, but v56's plain-words pass rewrites it to "Waiting for your decision". This is the spec against the mockup, so it goes to the owner (open question 1), as in round 1. Raw GitHub words for `other` ("action_required", "neutral", "stale", "inactive") are not plain English, but that is the spec's rule (J2), not the code's.
8. No visible change:
   - Besides the two files, the only src change is `states.js` added to PAGE_LIB (src/tools/build.mjs:26). index.html loads only app.js, and sw.js, CSS and _headers are unchanged.
   - Import closure of app.js, sandbox.js and sw.js: 42 modules at 0e3c1676, at a311606b and at 1988e329. Neither file is among them.
   - Playwright/Chromium captured `/` and `/?sandbox` at 360×740 and 414×896, light and dark, for each commit. In every capture, states.js and events.js are never requested, there are 0 page errors, and scrollWidth is 360 or 414.
   - Screenshots, rendered text and computed-style dumps match between a311606b and 1988e329 and base `/?sandbox` (png 98977010cb49 / 42bbf6017a23 / 1331f2c4b7be / 7f4de643bf98).
   - Base `/` differs only in the clock minute: a text diff shows "Can't read your portfolio since 17:51" against "17:52", 3 lines.

## Piece 3: build/builder/S-018-github-kinds, 1988e329 (range a311606b..1988e329)

Verdict: PASS
Outcome: Round 1's invented words, waiting word and titles are gone. Every state word is now J2's, the design's or GitHub's own word where J2 has no mapping, as AC5 says, and the page does not load the file.

1. Round 1 item 1 (BLOCKING then): fixed.
   - An unmerged pull request is now `other` with GitHub's own `state` (src/lib/events.js:254, identical in src/public/lib/events.js). J2 maps no pull-request state, so AC5's "outside J2's mapping shows `other` with the record's own word" applies.
   - "Awaiting merge" is no longer put on a grey state, which keeps checklist items 3 and 14.
2. Round 1 item 2 (BLOCKING then): fixed.
   - "Draft" and "Closed" are gone. A closed pull request and its branch now read the same word, GitHub's "closed" (:254, :281/:284, :300/:303).
   - This is pinned by tests/desk/s018-events.test.mjs:156-165, which also asserts that no event carries "Awaiting merge", "Draft", "Closed" or "Cancelled".
3. Round 1 item 3 (non-blocking then): fixed. "Deployment to …" is now `first(d.description, NR)` (:376), and "Workflow run <id>" is now `NR` (:420). Both read "not recorded" (AC1).
4. Non-blocking (checklist 19, plain words; spec's rule): the owner will read GitHub's lower-case "open" and "closed" beside the desk's capitalised words ("Merged", "Running").
   - Keeping the record's own word is AC5's rule. Whether a screen may capitalise it is not ruled, so I leave it to the spec's owner.
   - These words are plain English. "action_required", "inactive" and the like are not, and they also come from the spec's rule.
5. Non-blocking open question for the waiting-list piece (J4; checklist 3; P-001-build-path.md question 1):
   - An open pull request waiting for the owner's merge now shows grey "open". `waits_on_owner` is always false here (:188).
   - J2's "Awaiting merge" (amber waiting tag, tokens.json `status-wait-tag`) is now used nowhere. J4 must decide when a pull request becomes `waiting on you` with that word, and keep "With the agents" for the rest (P-001-board-after-agents.md, P-001-domain-review-count.md).
6. Non-blocking (AC5): if GitHub's record holds no `state`, :254 gives `other` with the word "not recorded". AC5 says a record with no state shows `unknown`. GitHub always sends `state`, so this is an edge case only.
7. Non-blocking (AC1; for the Reviewer): a missing title takes two forms.
   - It is "not recorded" at :376 and :420.
   - It is an empty string at :168 (`o.title || ''`), :352 (`first(r.display_title, r.name, '')`), :398 (join of an empty context and description) and :231.
8. For the Reviewer, not a design finding: a commit's `who` is the git author name (:139, :207). For a commit the owner makes, that is the owner's own name, where AC3 says "shows the owner as who acted". Round 1 raised this too.
9. Passes:
   - Words used: "Merged" (:232, :253), "Checks running" for running runs and commit statuses (:353, :399), and Done, Queued, Running, Passed, Failed, Cancelled and Unknown through stateWord. All are J2's or StatusMark's.
   - "not recorded" (:22) is the spec's and v56's form.
   - The file holds no colour, and states.js is unchanged by this piece (`git diff` empty).
   - Titles are the records' own (commit subject, pull-request title, run display_title, status context: description, deployment description, branch name). Branch names are not plain words, but J1 sets the title as "the record's own subject or title", with plain_title "not recorded".
10. No visible change: as in piece 1, item 8. `events.js` is added to PAGE_LIB (build.mjs:24), the page reaches neither file, and all 8 renders match.

## Open questions (for the owner, through the Orchestrator)
1. "Yours · waiting" (J2, specs/S-018.md:419; YoursMark) against v56's plain-words rewrite "Waiting for your decision" (`PWX`) and its `SL` name "Waiting on you". This is unchanged from round 1. I do not pick.
2. May the screens capitalise or humanise GitHub's own words for `other` ("open", "closed", "action_required", "inactive")? J2 and AC5 say "GitHub's word" and the locked test keeps it.
3. For the design: should queued share running's grey hourglass, and what mark, if any, do stalled, cancelled, unknown and other carry? StatusMark draws none for them.
4. Unchanged from round 1: CheckList's README still says "yellow running", where J2 and ruling 2A make running grey.

## Six-part contract
- **Changed:** nothing in the repository.
  - I made three detached worktrees (dr-base at 0e3c1676, dr-frame at a311606b, dr-kinds at 1988e329) under /tmp/claude-0/s/010136313693/scratchpad/ and removed them afterwards. `git status --short` is empty.
  - Captures with their text and style dumps are in /tmp/claude-0/s/010136313693/scratchpad/shots-r2/. I reused round 1's /tmp/claude-0/s/010136313693/scratchpad/closure.mjs and /tmp/claude-0/s/010136313693/scratchpad/shoot.cjs.
- **Why:** the design review that governance/risk-paths.toml requires for src/public/**, round 2 of S-018 pieces 1 and 3.
- **Verified:**
  - `node src/tools/build.mjs`: PASS at a311606b (40 page modules in step) and at 1988e329 (41).
  - `node --test tests/desk/s018-*.test.mjs`: 10 of 10 pass at a311606b, 29 of 29 at 1988e329.
  - Full desk suite (`npm test` script, from src): 1593 of 1593 pass at a311606b, 1612 of 1612 at 1988e329.
  - Locked acceptance tests s018-j2-states plus s018-ac1-8-event-record: 2 of 38 pass at a311606b (no reader yet, as expected for piece 1) and 29 of 38 at 1988e329.
  - The 9 failures at 1988e329 all need later pieces: review/verdict events (AC1, AC6), decision records (AC3), gate and model kinds (AC4, AC5's gate view), and the dispatch log (AC8, J2 model-step). I checked the AC1 failure ("no case yields a review event…") and the AC4 one directly.
  - Import closure: 42 modules at all three commits, and neither file is reachable.
  - Renders: 24 captures, all match apart from the clock minute.
- **Undone:** no render fed with fixtures, since no desk function is available locally. The import closure is the proof that covers every screen. No Design-milestone audit was triggered.
- **Needed outside my surface:**
  - The Orchestrator records these verdicts verbatim and puts open questions 1 and 2 to the owner.
  - The Reviewer weighs piece 3 items 7 and 8.
  - The J4 piece's brief should carry piece 3 item 5.
  - The screen piece should carry piece 1 item 4.
- **Open questions:** the four above.