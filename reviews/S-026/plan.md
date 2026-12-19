Verdict: PASS

Outcome: Draft 3 answers both blocking findings from round 2 (B1, B2) and the non-blocking ones (N5, N6, N7). It stays within the owner's two answers. The owner's rule holds: the desk's own reads go first under the floor, and the poll parts the desk cannot count ahead are carried by the stated margin of 100. The spec says the margin can be passed: the plain words say "past that, they could still be taken below 500", and Known limits names the busy hour. The S-025 lines it narrows (:96, :97, :127) match the owner's "about 125 record files, roughly one week". Nothing else of S-025 changes. The proof now puts the margin at stake, and it can be built on S-025's fake. Every Fact I opened matches the code. Three non-blocking wording points remain. None needs the owner, and the Definer can fix each at the freeze edit or the Check author's brief can carry it.

The container restarted during my work. I went on from where I was, and every file listed below was readable afterwards.

Routes: none blocking. N8 and N10 go to the Definer, with the Chief of Staff carrying them in the Check author's brief if the spec is frozen as is. N9 goes to the Definer, or to the Builder's brief.

## Findings, by brief item

### 1. B1, B2 and N5 to N7
- **B1: answered.**
  - **How the poll call is split.** Words, "What the desk's own reads still have to make", now counts each project's next poll parts that have no ETag. These are the branch on a first poll, a list asked for the first time (3 pages at most), the owner check of a new head and the AC79 lists of a new head, each at its most. Parts asked with an ETag are named among the margin's uses.
  - **The reason is stated.** Facts, "Why the poll call's conditional parts are in the margin", gives it: counting every poll to the reset at its worst would reserve up to 27 × 60 × 3 = 4,860. That is more than a full key holds above 500, so the page could never read, against S-025:96 and the room the owner accepted.
  - **The owner's rule is kept.** The rule was "the desk's own reads are never refused for the page's sake". A desk read is refused only at 0, and the margin is spent at 500. So even a busy hour that passes the margin takes the desk's own reads below 500, and refuses none, unless it passes the margin by about 500 more. The owner was told the margin can be passed: the room card's "Margin of 50" option said a smaller margin "could more easily push the desk's own reads below their 500 floor".
  - **The misleading sentence is fixed.** "The desk's own parts are already in its reserve" is gone. AC1, "A call that carries both kinds", now excepts the poll call's parts that have an ETag.
- **Is it said plainly that a busy hour could pass the margin?** Yes.
  - The plain words say "as long as the desk's own reads make no more than 100 requests beyond what it counted … past that, they could still be taken below 500 (Known limits)".
  - Known limits names "on a busy hour, the poll calls' conditional parts of three projects answering 200 … (up to 27 a poll call)".
  - Risks names "the poll calls' changed answers on a busy hour most likely".
  - Optional improvement: the plain-words paragraph itself could say "a busy hour" and that "taken below 500" is not "refused".
- **B2: answered.** S-025:96, :97 and :127 are named among the narrowed words, under the owner's "Accept smaller room (Recommended)". "Open questions" says None and cites both answers.
- **N5: answered.** Item 3 below has the detail.
- **N6: answered, with one gap (N9).**
  - The desk's history is priced at 2 and its files at 3. The Facts show these are true worst cases, not over-counts (github.js:851-867, :24, :886-909).
  - The page's requests are priced at 1, with further pages as further parts.
- **N7: answered.** The rule that made the page's reads wait for the pulls read is dropped. Facts, "No read's answer is waited for", shows that the pull requests come from the poll's list (scheduler.js:1233) and not from J12.

### 2. The narrowed S-025 lines match the owner's room answer
- **:96.** 4,500 less the margin is 4,400. The estimate of 4,150 leaves about 250 to spare. The check still forbids any wait at 131984fa.
- **:97.** About 125 record files more (250 to spare at about 2 requests a file), somewhat fewer in a page-first order. The rest of :97 stands.
- **:127.** About 125 files, so at 100 to 130 files a week the first open starts to wait within about one week. That matches the room card's "roughly one week of work instead of one and a half to two" and the record's "somewhat less while the desk is still reading".
- **Nothing else of S-025 changes.**
  - S-025:124 ("about 350 to spare under 4,500") stands, and is still true, because it is measured against 4,500.
  - The floor case (:149) and `floorAll` are not narrowed.
  - The grown-project case (:157, 600 files) still passes 4,500 either way.
  - The header names only AC4, AC7 and reading 9.

### 3. The proof as now required puts the margin at stake and can be built
- **What the spec now asks the proof to do:**
  - Hold every any-order run to `floorAll` (s025-lib.mjs:127-136, which exist as cited).
  - Start a key at about 3,000, so a page-first order reaches the raised floor at once while the desk's first read is still under way.
  - From then until the reset, have the desk's own reads make every request at full price, so over-pricing leaves no slack, and make exactly the margin beyond their price.
  - End at 500 or above, then add a control run that makes one request more than the margin and goes below 500.
- **That puts the margin at stake.** Because the page's requests are priced at 1, it can fill its room exactly, so the control run's extra request does land below 500.
- **It can be built on S-025's fake.**
  - The stand-in (s025-standin.mjs:196-200) already makes the desk's reads as plain counted requests.
  - It controls whether it sends an If-None-Match header, so it can make "ETag parts answering 200".
  - The fake has the needed error-injection.
  - `alwaysErrors` exists. s025-order.test.mjs does not call it yet (lines 64-73), which is the Check author's work under the areas touched.
- **N8 (non-blocking, Definer or Check author).** "Every run of it, at every key, is held to `floorAll`" contradicts the control run, which must go below 500. The spec should say the control run is held to the opposite, and is not a failure of the proof.

### 4. Facts carry evidence that says what is claimed
I checked these in wt-builder10, and all match:
- github.js: :13 (`MAX_PAGES` 3), :24, :44, :45-48, :51, :303-417 (core reads; tree only when the head moved, :389-394; owner checks :406-411; jobs :414; runs at work :416), :427, :466-506, :556, :851-867, :886-909.
- scheduler.js: :19 (`POLL_MS`), :88, :1089-1098, :1100-1135, :1233, :1433-1443 (retry after `FILES_RETRY_MS`), :1600-1672 (:1631 `pageDue` before :1637-1639, :1644-1645 and :1658-1660; :1666 rate-limit return), :1689-1697, :1711.
- pulls.js:10 (`PULLS_MAX_PAGES` 3).
- The stand-in's desk-first order is at s025-standin.mjs:215, and `floorAll` is at s025-lib.mjs:135-136.

**N9 (non-blocking, Definer or Builder's brief).** In Words, "A request's price" says that none of the page's reads makes a further request in its call, because a compare's further commits "is read in further parts in further calls … (S-025 AC1 … and AC3)".
- For a history, S-025 AC1 (S-025:29) does say so.
- For a compare, S-025 AC3 (S-025:42) says only that a read "longer than one call allows" goes on in further calls. A compare of 2 or 3 pages fits in one call.
- So for compares this is a new build rule, not a fact of S-025. Either say it as a rule in AC1 ("each further page of the page's reads is placed as its own part"), or price a compare at its pages.
- The leak is at most a few requests a call. It does not build up, and it stays within the margin, so it is not blocking.

### 5. Anything new beyond the owner's two answers
- No new screen, word, component, runner or path.
- The new pricing rules and the no-ETag split serve the owner's rule and the accepted margin.
- **N10 (non-blocking, Definer).** In J1, "The adapter … answers 304 to a conditional request whose list has not changed": the fake answers requests, not the adapter (S-025:140). It should say "the fake".

## Files read
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-026-critic-3.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/briefs/P-005-S-026-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/pending/reviews/S-026/_plan-review-round2-critic.md
- /tmp/claude-0/s/314175813734/scratchpad/rec-floor.md
- /tmp/claude-0/s/314175813734/scratchpad/rec/P-005-s026-room.md (I read this copy, not the records branch itself)
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md (whole; its header says "Draft 3". I ran no shell, so I could not confirm the commit is 7a628c17)
- /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-025.md:22-59, 60-159, plus a grep for "further part"
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/github.js:1-60, 230-569, 602-627, 840-914
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/scheduler.js:1086-1137, 1428-1443, 1600-1714, plus a grep
- /tmp/claude-0/s/314175813734/scratchpad/wt-builder10/src/lib/pulls.js (grep, :8-28)
- /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-order.test.mjs (whole), s025-standin.mjs (whole), and greps of s025-lib.mjs

Not read: the Definer's return (excluded by the brief).

## Lines to quote whole in the record
- the first line of this record (its verdict)
- S-026 Words, "What the desk's own reads still have to make": "A poll call's parts asked with an ETag held, which answer 304 unless GitHub has changed, are not counted: they are among the margin's uses (below, and Facts, "Why the poll call's conditional parts are in the margin")."
- S-026 plain words: "The promise holds as long as the desk's own reads make no more than 100 requests beyond what it counted, from the page's last read before the hour's reset to that reset; past that, they could still be taken below 500 (Known limits)."
- S-026 The checks (N8): "Every run of it, at every key, is held to `floorAll` (s025-lib.mjs:135-136 at 7f036c7f)", beside "a second run, making one request more than the margin, must show the remaining taken below 500".
- S-026 Words, "A request's price" (N9): "none makes a further GitHub request in its call, since a page's read that runs longer (the commit list, a history's further page, a compare's further commits, a branches page) is read in further parts in further calls, each priced when it is placed (S-025 AC1, "a second page is a further part in a later call", and AC3)."
