Verdict: FAIL
Outcome: The hold card, pull request and deploy buttons are fixed on the live desk, but the question check passes only on a made-up record: a real question's sheet offers no A or B.

**In plain words.** One of the newly green checks hides a real fault. When a question waits on you, its timeline sheet shows one plain "Answer" button that opens GitHub with an empty "Ruling: ". It never lists the choices, though the desk has read them and today's Needs you code gives "Answer A" and "Answer B" from the same record. The fault is older than this piece, but the piece turns its check green. Nothing here is irreversible.

## Findings

**1. BLOCKING. Check 51 (question, "Answer A") is green, but the live desk does not offer that button.**
- **Cause:** the page's record files come only from `pageReads().form().files`, filtered by `pageFileClass` (src/lib/scheduler.js:57-66). That function has no line for `questions/*.md`, so it returns null for them. `pageFiles` (src/public/timeline.js:297) adds only the plans. The question's text is never handed to `waitSheet`.
- **Reproduced end to end:** I put the real `questions/P-005-s012-pr-return.md` and `queue/P-005-stop-6.md` behind the real `createDesk` and `deskWorld`, using the harness from tests/desk/s020-sheets-6.test.mjs, with the page read whole.
  - The page's files hold the stop card but not the question.
  - The stop card's sheet has 5 answer links.
  - The question's sheet has 1, with no choices. Its link fills in `Ruling: ` with nothing after it.
  - `snapshot().records` does hold the question, parsed. The core `answerButtons` gives `Answer A ↗` and `Answer B ↗` from it.
  - Base d7bb36b2 behaves the same.
- **Why the checks miss it:** `standIn` (tests/desk/S-018/action.mjs:39, used at :80) writes a question file offering the choice asked for. The Builder's "on its real records" test (tests/desk/s020-actions.test.mjs, `REAL`) hands over the case's files directly, so it also skips the live read path.
- **What it breaks:** AC21 (specs/S-020.md:468, "a choice … with the answer filled in, as the desk does today"), and the brief's "never make the adapter report what the desk does not do".
- **To pass:** a question's sheet on the real desk must get the question's text, with a test through `createDesk` and `deskWorld` that fails without the fix. This may need src/lib/scheduler.js or `deskWorld`. I read the b1, b3, b4, b6, b7 and merge heads, and none adds `questions/` to `pageFileClass`.

**2. Not blocking for this piece, but owed by M7. Check 61, Run for a headless run.** See the next section.

**3. Not blocking, older than this piece. The portfolio's questions and cards.** `deskWorld` gives the portfolio's page `files: {}`, so a card or question there drew 0 answer links in my run. Only Open on GitHub is left. The owner's portfolio ruling covers its events, not its answers, so this needs fixing or recording as a known gap.

**4. Not blocking. Before the project's page is first read,** `files` is also empty. A stop card's sheet then has no choices and does not say it is still reading.

**5. Not blocking. Try again** reloads the whole page (src/public/timeline.js:688). That does read the named project again, so AC21 is met more widely than its words. The adapter's `reads` comes from the button's label, not from any read.

**6. Not blocking. The return's count is off by one.** It says 18 checks turned green. Its own table lists 17, and I measured 17.

## Check 61: M7 or M8?
**M7 owes the behaviour.** The line that settles it is AC13, specs/S-020.md:439, under the heading "### The timeline (D2; M7)" (:434):

> "The event's session tag (SessionLink) reads Claude when a record names the session behind it … otherwise it reads Run (the workflow run) or PR. For a pipeline step run on GitHub, the session that started it is the batch 1 record for T3; until it exists the tag reads Run and the bubble's session reads "not recorded""

- **The case is such a step.** Line 703 names it: "A pipeline step whose commit carries an `Agent-Session:` trailer naming a headless run (`gha-<run>`)".
- **What points to M8:** the check cites J6 (:710, headed J7 by mistake). L-0108 calls that "M8's action-button join" and says it "stays unbuilt … until M8 builds and marks it". That places the join. It does not lift AC13's rule for the tag.
- **What the owner sees now:** the sheet for that commit has no session tag at all.
- **Fix:** `sessionLinkOf` (src/lib/tl-sheets.js:239) needs the run id, which `sessionOf` drops (src/lib/events.js:84-89). `session` must stay "not recorded". The owner has already ruled that Run opens the run's page (P-005-s018-spec-gaps.md, K, point d3-16).
- **For the ledger:** 61 should not go on the list of later-work tests as an M8 item without a ruling.

## The other stand-ins

| Checks | Stand-in | Does the live desk offer it? |
|---|---|---|
| 41, 54, 58 (failure, readiness, stop) | a card offering the named choice | Yes. `queue/` files are read. I saw stop and readiness live; failure cards match the same file rule. The Builder's test on real card text passes. |
| 42-45 (gate) | a card | Yes. The four rulings are always drawn (`gateRulings`). |
| 51 (question) | a question file | **No, finding 1.** |
| 40, 55 (Ahead) | a small plan | The live page reads plans. The words come from the button's own sheet, and the live handler prints the same ones (timeline.js:598-600). |
| 49 (Open in Claude) | a made-up event with that session | The desk's own `eventSheet` draws it. |
| 50 (a record) | none | The reader's own foot. |
| 62 (Try again) | a project marked failing | Yes, see finding 5. |
| 87, 94-96 | none, the case's own records | Yes. `views` is read from the drawn places. |

## What holds up
- **Hold card:** `holdPage` reaches the live sheet through `pageExtras`, `deskWorld` and `pageOf`. An older head's run, another workflow's run, no run, or runs not read yet all fall back to the governance workflow's page. That matches J6.
- **Pull request and deploy:** both addresses match J6's `/pull/<n>` and `/actions/runs/<id>`.
- **Undrawn M8 buttons:** they answer `not_built`, and their checks stay red.

## What I ran
- **Locked files:** 22 files under the S-025 runner's hooks, at base and head. 254 results each.
  - Base: 152 pass, 47 fail, 55 skipped. Head: 169 pass, 30 fail, 55 skipped.
  - 17 went red to green, none went green to red, and only check 61's message changed.
- **Reverting the fix:** with the five source files put back to base, the hold test and the Open on GitHub test fail and the other 9 pass. Those 9 cover behaviour that already existed, or the adapter.
- **Desk suite, once to the end:** 2036 tests, 2035 pass, 0 fail, 1 skipped. An earlier start was cut off by my own time limit.
- **surface_guard and v3_checks scope:** both OK.

## Reviewer checklist
1. **Mechanism or only the tests?** Real for Open on GitHub. Only the tests for check 51.
2. **Test changes:** stronger overall, except the stand-in question. No locked file was touched.
3. **Likeliest failures in use:** a wrong or old run is covered. A question with no choices, and the portfolio, are not.
4. **New dependencies, permissions, network calls or data flows:** none.
5. **Active rulings:** none broken.
6. **Redesign:** does not apply.
7. **Surface:** inside the Builder's.

## Limits
- That checklist is not in Service-Desk. I used the copy in Personal-Org-Operating-Model (§12, Reviewer brief).
- My charter says I must not see the Builder's summary. Your prompt handed it to me, so I treated it only as claims to test.
- There is no pull request body to judge yet.
- I did not look in a real browser.
- My worktrees are removed. A few small `rv5-*` scripts and logs remain in /tmp/claude-0/s/833008158648/scratchpad; `rv5-live.mjs` is the reproduction, and needs a worktree of 256e3630 at `rv5` to run again.
- Nothing here came from memory.

## Open questions
1. **Chief of Staff:** who takes finding 1? The fix may sit in scheduler.js or `deskWorld`, which other builders may hold.
2. **Chief of Staff:** should check 61 go to the builder who has events.js now, as M7 work?
3. **Owner:** should answering a portfolio card or question from the timeline be fixed in M7, or recorded as a gap beside its events?

