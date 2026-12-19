Outcome: All three are (b): each locked check reaches past what the frozen specs say. None needs an owner's choice. Each needs a superseding change to my locked checks that leaves every spec's meaning as it is.

I edited and committed nothing. I did not read src/, tests/desk/ or any Builder return. I read item/P-005 at 5cbf2786 in /tmp/claude-0/s/314175813734/scratchpad/wt-item.

## 1. s025-page.test.mjs:35 (AC6, later open, the b9a push case): (b)

**What I meant it to hold.** It was meant to hold S-025 item 3's two later-open lines (specs/S-025.md:161-162): "the kept rows and numbers unchanged until the read finishes" and "No row says 'Not begun' or 'No events yet' while a part is unread". To bound "while a part is unread", I used every minute from the first view until the rows change (s025-page.test.mjs:44-47). That only works if every minute before the change has a part unread. In this case that is false.

**What the specs say.**
- The case (s025-cases.mjs:33) is a later open at b9a001ee, from b9a001ee's own kept store. The head moves only at minute 2.
- AC4 (S-025:59): "A 304, or the kept head again, changes nothing and reads nothing more."
- Branches are read on their own round (S-025:66), and a kept place holds for its head sha (S-025:40).
- So once the poll has confirmed the kept head and the branches pages have answered, J1's `unread` counts are all 0 (S-025:177). AC6's condition, "When any part of a project's list is unread" (S-025:87), is then not met, and the kept list's own words are the list's words.
- S-026 does not touch AC6. Its lineage line (S-026:4) narrows only AC4, AC7 and reading 9.
- So S-025 supports the reading you were offered. S-026 is silent.

**The change, in one sentence.** Forbid the two phrases only in the minutes when a part is unread: from minute 0 until the minute in which the later open's first head read and its last branches page have both answered (read from J2's `log`), and from the first `head_moves` minute until the rows change. This narrows the test to the spec's own words and does not change S-025's meaning.

**For the Definer to confirm.** From minute 2 on, the test still holds that the greyed kept list draws no "Not begun". That reads AC6's "So no milestone says 'Not begun' …" (:91) as governing the kept list. Against it stands :89, "Its rows keep their kept numbers and states". If the Definer reads :89 as allowing a kept "Not begun" while a part is unread, the minute-2-onward part must change too.

## 2. s025-reads.test.mjs:67 (AC1, handover writer and open card time): (b)

**What I meant it to hold.**
- AC1's defect: no record-file event is undated or placed next to Now, and every such event is timed by its file's adding commit, the oldest commit `git log` gives (482de75b among them).
- In round 2 I added the writer check (my return P-005-S-025-check-author-2.md, item 4: "each event dated by its adding commit must carry that commit's writer").
- I took AC1's list of records timed from inside the file (S-025:33-35) as the only exceptions, so `datedByAdding` (s025-reads.test.mjs:28) leaves out only the dispatch log and the ledger.
- That overlooked S-020/S-018 J1's rules for particular kinds:
  - a handover's `writer` is `agent chief-of-staff` (S-018:267; S-020:554 at 1ba2efd9);
  - a card's event is timed by its dispatch-log `card` line (S-020:601 names queue/P-004-dor-fail-1.md's card line, 2026-11.jsonl:126; S-018:414).

**What the specs say.** S-025 AC1 leaves S-018/S-020 J1 in place for these and does not replace them:
- AC1 says "its time and writer come from the file's adding commit, **as J1 says**" (S-025:26).
- S-025's Words define the adding commit as "the commit J1 times and attributes a record file's events by" (S-025:15).
- S-025's lineage (S-025:3) keeps every join and locked check of S-018 to S-024 "as written". It reads only J1's "The reads" (S-020:553) under AC1 to AC7, not J1's rules on where each field comes from (S-020:554 onward).
- So :33-35 names the two cases where reading a file's text, rather than its adding commit, gives the time. It is not a full list that overrides J1's rules for each kind.
- The locked S-018 tests S018-J1-session, S018-J1-two-card-lines and S018-J2-model-step stand, and my test must not contradict them.

**The change, in one sentence.** The AC1 test checks time and writer against the adding commit only where J1's rule for that event's kind takes them from it. Handovers and session starts keep `agent chief-of-staff` as writer, a card's event keeps its dispatch-log `card` time, and those fields are left to S-018's locked tests. The 482de75b time check and the "no undated record-file event" check stay. This does not change S-025's meaning.

**Caveat.** Item 2's own wording, "every record file's events carry its adding commit's time" (S-025:147), taken literally, would cover the card. If the Definer reads AC1 and :33-35 as exhaustive, this becomes a (c) between S-025 and S-018/S-020 J1. In that case the owner's two choices would be:
- keep J1's per-kind times and writers;
- or replace them with the adding commit's.

My reading is (b).

## 3. The tree read: the fake is wrong against J1 (b)

**What the specs say.**
- S-001 J1's poll takes `commit.commit.tree.sha` from `branches/{default}` and reads `GET /repos/{o}/{r}/git/trees/{treeSha}?recursive=1` (specs/S-001.md:14541-14552). S-001's list of GitHub behaviours confirmed against the live API includes "`git/trees?recursive=1` with `truncated`" (:19070).
- S-025 item 1 requires the fake to answer "the reads the desk makes … the tree, blobs and conditional head" in GitHub's forms (S-025:134).

**What the fake does.**
- My fake's branch answer gives the real tree sha (s025-github.mjs:89).
- But its `git/trees/<x>` route resolves `<x>` through `resolveSha`, which runs `rev-parse <x>^{commit}` (s025-github.mjs:100-106, :273-280). A tree sha does not resolve to a commit, so it answers 404.
- My stand-in reads trees by commit sha (s025-standin.mjs:270), so the fake and the stand-in agreed with each other, not with J1.

**What S-025 allows.** S-025 names no form for its own tree read (AC4's 300-file case, S-025:64), so reading by commit sha does not break it. But _S-025-github-checks.md records no tree read, so S-025 holds no fact that GitHub answers a commit sha there. Reading by tree sha is the form the facts confirm.

**The change, in one sentence.** The fake's `git/trees/<x>` resolves `<x>` to a tree, accepting a tree sha as well as a commit sha or ref, and gives the same body. This does not change any spec's meaning.

**Cost against S-026's figures.**
- Either form is one counted request per tree read, so neither form changes:
  - S-026's reserve;
  - its margin of 100;
  - its 4,400;
  - AC7's t = 1 in the push figure.
- What costs is the 404 itself:
  - The fake counts every answer that is not a 304, so a J1-built desk loses a counted request to the 404 on every poll that reads the tree.
  - Its own first read never finishes.
  - AC3 then puts the project into the can't-read state from the third failure.
- So the floor, margin and first-open cases would fail for a fault in the fake, not in the work.

## Files
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-025.md (:3, :15, :26, :33-35, :40, :59, :66, :87-91, :134, :147, :161-162, :177)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-026.md (:4)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-018.md (:267, :414)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/specs/S-001.md (:14541-14552, :19070)
- S-020 at 1ba2efd9 (:554, :601)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-page.test.mjs (:35-50)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-reads.test.mjs (:28, :67-100)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-github.mjs (:89, :100-106, :273-280)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-standin.mjs (:270)
- /tmp/claude-0/s/314175813734/scratchpad/wt-item/tests/acceptance/S-025/s025-cases.mjs (:33)
- /tmp/claude-0/s/314175813734/scratchpad/pending/docs/reports/P-005-S-025-check-author-2.md (item 4)
