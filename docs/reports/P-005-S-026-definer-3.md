S-026 draft 3 is done, committed as 7a628c17 on build/definer/S-026 and pushed. The commit is fast-forward from d5929027, signed definer <definer@agents.invalid> with `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/definer-26c` and `Spec: S-026`. Both checks pass.

File: /tmp/claude-0/s/314175813734/scratchpad/wt-def26/specs/S-026.md

**What changed, by finding**

- **B1 (the poll call's own reads).** I split the poll call's parts into two groups:
  - **Counted in the reserve:** parts the next poll of each project will ask with no ETag held. GitHub must answer these 200, so they go in at their worst: a first-time list at up to 3 pages, a new owner-check head at 1 each (at most 3), and a new candidate head's jobs lists at 1 each.
  - **Named among the margin's uses, and modelled by the stand-in:** parts asked with an ETag held, which answer 304 unless GitHub changed. The portfolio's poll and the reads a poll's answer makes due (a head move's tree and records, a new pull request's files and commits) go here too.
  - **Why the split:** counting every poll to the reset at its worst means 27 requests a poll, every minute, for three projects. Over an hour that is up to 4,860, more than the 4,500 a full key holds above 500. The page could never read, not even on a first open.
  - **The corrected sentence** now says each desk part placed in a call was in the reserve at its price, except the poll's conditional parts, which the margin carries. After the call the remaining is at or above 500, plus what the desk still has to make, plus the margin less what the desk has made beyond its price.
  - **Pull request reads:** the reads a pull request makes due come from the open pull requests the poll lists, not from J12's pulls read (scheduler.js:1233, :495).
  - **Removed:** "a history longer than one page" is no longer a margin use. The desk's own history is priced at 2, which covers both of its pages.
- **B2 (S-025 lines).** AC1 now names S-025:96, :97 and reading 9 at :127, with the owner's answer "Accept smaller room (Recommended)" (PR #553) as their authority.
  - The room is about 125 record files (250 to spare under 4,400, at about 2 requests a file), and somewhat less while the desk's reads are under way in a page-first order.
  - At the recent pace that is about one week of work.
  - The "about 4,400 … throughout" claim is gone.
- **N5 (margin at stake).** Every any-order run is held to `floorAll`. One key decides the run on the margin: about 3,000 remaining, with the reset more than 30 minutes away. Its page-first order reaches the raised floor while the desk's first read is still under way.
  - From that point to the reset, the stand-in makes every desk request at its full price and then exactly the margin beyond it. The run must end at or above 500 with nothing refused.
  - A second run makes one request more than the margin and must show the remaining going below 500. That proves the outcome depends on the margin.
  - The reserve is priced as the desk prices it.
  - **On pricing a history at 2 against reading 2 (S-025:116):** reading 2 is about the page's history, which reads one page per call. The desk's own history reads its first page and, when there is one, its last page in the same call (github.js:851-867), so 2 is its true worst. Its true cost can't be known until the first page answers. Pricing it at 1 would push up to 454 second pages into a margin of 100. So the price stays at the worst; the cost is less page room while the desk's histories are unread.
- **N6 (pricing the page's part).** A request's price is now the most counted requests it can make in its call.
  - Each page request is 1, because longer reads continue as further parts in later calls (S-025 AC1, AC3).
  - The poll's runs at work (J15) are the page's, priced at 3, and dropped when the room above the floor is under 3.
  - A desk pull request's files read is priced at 3 (github.js:24, :886-909).
  - "The remaining" is defined as the lowest figure GitHub has reported for the current hour, which covers answers arriving out of order.
  - The sentence now reads: the page's requests in any call of up to 30 make at most the room above the raised floor as it stood when the call was sized, and cannot by themselves take the remaining below that floor.
- **N7 (the pulls read).** I dropped the rule that the page waits for the pulls read entirely. J12's answer makes no read due; it only feeds the model's snapshot (scheduler.js:1100-1135, :1970-1977). Its own pages still to come are priced at most 3 × 5. Nothing waits on it, so nothing can idle the page at a full key.

I also updated the header and draft note (both owner answers cited), the In plain words section, J1's awkward cases, Facts (new entries with evidence), Known limits, Risks and Open questions.

**What remains open:** the margin of 100 now also covers the poll calls' changed answers. On a busy hour, these could pass 100 between the page's last read and the reset. Known limits and Risks say so plainly.

**Check output**

spec_check facts, run on a frozen-status scratch clone (/tmp/claude-0/s/314175813734/scratchpad/s026-check/repo):
```
NOTE: 1 spec(s) frozen since the base ref checked for facts
OK: every spec frozen since the base ref lists its facts and known limits with evidence
```
The first run flagged Known limits for having no evidence. I added it (github.js:303-417 and :44, scheduler.js:19) and the second run passed. spec_check status also reports OK.

surface_guard:
```
OK: 1 commit(s) in d5929027..build/definer/S-026 checked (0 merge(s) skipped, 0 exempt, 0 human)
```
