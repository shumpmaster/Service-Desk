Verdict: FAIL
Outcome: S-033 part 2's locked checks (d2508190) hold the page, the server and the maker well. Two wrong builds can still pass: a job that offers a list before its records are up, and a weekly check that never looks at the packed file. Both mends are small.

Base path: scratch/ca33/. The checks are in tests/acceptance/S-033/.

## Blocking
**1. The stand-in for `gh` hides a wrong upload order (J1).**
- s033d-gh.mjs:14-20 puts up the files of one command one after another, as written. As I know it, the real `gh release upload` sends several files from one command at the same time, five at once by default.
- So a job that runs `gh release upload "$TAG" "$read" "$packed" "$list"` passes every check here. On GitHub the small list would often land first and stand without its records, which J1 forbids.
- **Mend:** where one command names several files, have the stand-in put them up in the worst order, the list first. Add that job as a fault. Two commands, the records and then the list, still pass.

**2. The real weekly check isn't held (AC5, AC6).**
- AC5 says "The weekly comparison checks the packed file too", and AC6 that "the weekly check" gives the sign. Both are tested only through `ready-list.mjs --against` (s033d-maker.test.mjs:30, :37).
- The weekly script never calls `--against`. It makes each set again with `--out` and compares the two gzipped files itself (src/tools/ready-weekly.mjs:405-409). It skips any name that isn't `.json.gz` (:307).
- So a build that leaves that script alone passes, and a packed file that differs from today's on the release is never found. README :126 leaves this to the Builder's own tests, but its words "Its comparison is held here through `--against`" aren't so.
- **Mend:** run the weekly script itself on a stand-in release, as tests/desk/s027-weekly.test.mjs already does, with:
  - a true packed file, and none at all: nothing found;
  - one that opens to another text: found;
  - one over 5 MB: the sign.

## The safety cases you named
- **Fingerprint over the packed bytes:** held. A wrong one refuses the set, and a file cut short with its old fingerprint shows the fingerprint is checked before it is opened.
- **Another uploader, or no fingerprint on record:** held. Today's file is sent and said to be so.
- **A set offered before its list is up:** held at the server. In the job, held only as far as blocking 1 allows.
- **A phone that fails half way:** held. Today's file of the same set is asked for, the rows stay, and no packed one is asked for again, not even for the next project.
- **The grey's conditions:** held one by one, on the packed file.

## Could a right build fail?
- **Model-Lab's 1.4 points:** enough. The commits are fixed, so the size can't creep, and level 9 would miss 70% clearly. The plan says "those at the freeze" and these are two days older; the README says so, and the plan's own figure for the freeze is 68%.
- **A busy machine** could push level 11 past 2 minutes. Service-Desk would then fall to level 9 and fail 60%. The advice to run a red file alone covers it.
- I found no other case.

## The names it fixes
They don't go beyond the plan in substance. The plan asks for a question, an answer that says which file came, and three things said aloud, and leaves the words open. All six points are plain and small.

## L-0185
**I agree.** The list goes up last, so a run that dies half way leaves no list, and the set is made whole next time. Making a set again only because its packed file differed would repeat the same failure and cost minutes each time. Merging the workflow change moves main, so each project gets a fresh set then anyway.
- **One thing to add:** the plan does touch this. It says the job "must know the new name where it looks for a set" (specs/S-033.md:84), so README :128's "The spec doesn't say" isn't quite right. The ruling should name that line and say how it is read.

## Can wait
1. Clearing old sets and withdrawn ones is checked only by what is left at the end. A job that removes the records before the list would leave that list standing alone for a moment. The stand-in already keeps every state, so the check could look.

**Shared files:** I read the changes to s033d-line, s033d-env and s033d-standin. For part 1 they do what they did when I passed it.

**Not checked:** I only read; nothing was run, and I have no Git tool, so I took the worktree to be at d2508190 as you said. How `gh` uploads several files is from my own knowledge, not a source read here. The fault table and the shares are the README's word.

**D-050 flag:** I passed S-033's plan and part 1's checks. I also passed S-027's checks, where `--against` was first taken to stand for the weekly check, so blocking 2 is partly my own earlier miss.
