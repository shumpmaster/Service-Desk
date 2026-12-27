Verdict: PASS
Outcome: my PASS holds for the whole of S-039 at a1f43700, by reading and without a browser. I found no rebuild that changes the list without greying it. One narrow case still greys twice for one push (N1). It is rare and has a small mend.

Reviewed: b5b1cedb..a1f43700, against the frozen specs/S-039.md, and how it fits the rest of the build since acabb163. There was no pull request text to check. Paths are in /tmp/claude-0/s/833008158648/scratchpad/bu39-s039.

## A rebuild wrongly taken as "nothing changed": none found

**What can start a rebuild** (`readPage`, src/public/timeline.js)

| What moved | Greys? | Why that's right |
| --- | --- | --- |
| Main's head | Yes | It's in `line` |
| A pull request, how far they're read, or one that left the open list | Yes | All in `line` |
| Another branch, a record's text or date, or the ledger | Yes, if what was read differs | `sameForm` compares all of it |
| Main's own tip in the branch list | No | The desk leaves main out of the branches it hands over |
| A session file | No | As the plan says |
| A list whose earlier read isn't held | Yes | It can't compare, so it greys |

- **It compares with the right list:** the one last built, which is the one on the screen, not one still being built. So a session file landing during a push's rebuild doesn't end the push's grey.
- **Nothing is changed behind its back:** the desk makes a new object for each read. I found no place that alters a commit or branch it already holds.
- **Another list in its place,** or one taken away, drops the comparison.

**Random moves, in memory:** 60 runs of the real desk code on a made-up project. They mixed pushes, merges, branches added, moved and deleted, record and session files, and pull requests, with some builds held up.
- 243 rebuilds came without grey. **None changed the steps, their levels or what's off main.**
- 1,401 came with grey; 16 of those changed nothing, which is the safe side.
- **Two planted faults showed up in a separate probe:** with the comparison always "same", a new branch landed without grey. With pull requests taken out of `line`, a new one did.

## The two changed desk tests
**The Builder's reason is right.** Both only raised the count of reads and changed nothing in them, which is now the quiet case. They now bring a real commit, so they test more than before. I ran the file against b5b1cedb's page code in memory: both pass there, and only the new test is red.

## The two stated limits
1. **Main's tip seen first by the branch read:** true as stated, and your ruling covers it. The plan's words are "main … not read to the newest", so please file the ruling beside the plan. If the next check of main fails, the page stays ungreyed longer than a minute. The old 40 ms flash was no real warning either.
2. **A deleted branch that was already merged:** nothing drawn changes, so no approved purpose is broken. But the plan also says "a moved branch or pull request greys it too", and the page without a ready-made list does grey there. I read "nothing new, no grey" as the stronger line. That needs a line from you too.

## Not blocking
- **N1. Two greys for one push, in one narrow case.**
  - **When:** a list is reopened and confirmed without being rebuilt, and then the branch read is the first to find a push.
  - **Shown in memory:** grey at the branch read, gone after the build, then grey again when main was read.
  - **Cause:** `if (hit && hit.key === key && !hit.of) hit.of = of;` keeps no `base`, so there's nothing to compare with.
  - **How rare:** the push must land between the check of main and the branch read, before any rebuild in that opening. The new locked check misses it, because its page has already been rebuilt after a push.
  - **Mend:** keep `base: pr.form()` there as well, with a desk test. If you mend it, I need to see only that line and its test.
- **N2. Cost:** comparing two made-up reads of 4,000 commits and 2,500 files, with nothing shared, took 12 to 58 ms here. Real reads share most of it, and it runs only when a list is rebuilt.
- **N3. The join with S-036:** `readPage` changed here and S-036 has the old key line, so it needs joining by hand. S-036's new parts (`record_facts`, the branch commits) are inside what `sameForm` compares, so they're covered. S-036's M1, unless mended, would grey at each return to a page.

My earlier N3, the key read by position, is mended: `mainKey` is gone, and the operating note says what to do when a part is added.

## What I ran
- **S-039's desk tests:** 5 of 5.
- **Desk tests of S-025 to S-028 and S-030 to S-039:** 344 tests, 341 passed, 3 skipped, 0 failed.
- **Build check:** pass. **Surface guard:** OK, 2 commits.
- **No locked test is changed** on the Builder's branch.

## What I didn't
- **The whole desk suite:** I started it, but it hit my time limit, so 2,652 passed is the Builder's word.
- **Any locked check:** they need a browser. I read the two new ones, and they test the right things. The Builder finished before they were on the branch, so **s039-after and s039-after-moves must be run on a1f43700 before the merge.**
- **Timings, pictures and a real iPhone.** The Design reviewer's fail needs its own second look.
- I changed no file.

## Open questions
1. Do you want N1 mended now, or noted as a known limit?
2. Will you file your ruling on limit 1, and one on limit 2?

