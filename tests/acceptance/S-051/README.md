# S-051 locked checks

*Written by the Check author from specs/S-051.md, frozen 29 December 2026 (docs/LEDGER.md L-0289), with its join sheet, before any work exists. S-051 changes one line of an older locked file, as the plan names it: tests/acceptance/S-029/s029-copy.mjs:17, the list of the files the join writes, now seven.*

## How to run

    npm ci --ignore-scripts --prefix .github/deploy-tools        # the joining tool, once; or S029_TOOL=<esbuild folder>
    node --test tests/acceptance/S-051/                          # from the repository root, about 4 minutes
    node --test tests/acceptance/S-029/                          # again on this work, with no S029_DESK set

One part: `node --test tests/acceptance/S-051/s051-join.test.mjs`. It needs what S-029's checks need (its README). No job runs these: the Builder runs the part a step touches and the whole before the hand-over; the Orchestrator and the Reviewer run the whole before the merge, with no S051_DESK set. Every check works on copies in a temporary folder, with one browser at a time.

| File | What it catches |
| --- | --- |
| s051-join.test.mjs | AC1: anything but the notes changed, down to a space; less than 24,000 bytes saved; the repository's own files changed by sync or build. AC2 and J1 (`join-test: S-051/J1`): the record's form, stale records, each awkward case of the join sheet, the three stops, and a join that doesn't heed its proof |
| s051-proof.test.mjs | AC2: the proof itself, handed 5 right pairs and 20 wrong ones, among them the plan's four: a rule gone, a space gone, a note left, two words run together |
| s051-page.test.mjs | AC3: 16 screens from the joined copy against the files with notes, words and points of the picture. `S051_SHOTS=<folder>` keeps the pictures |
| s051-turns.test.mjs | AC4: the timing script's rule, on made-up times. It proves the script, not the desk, so it is green before the build |

All but the last are red before the build. Not test files: s051-copy.mjs, s051-turns.mjs (the turns and the rule), s051-measure.mjs (the timing), s051-standin.mjs and standin/ (the proof's).

## What the Builder provides

- **The proof is `onlyNotesGone(withNotes, without, tool)`, exported by src/tools/join.mjs.** It must stand there, as S-029 lets that file load only Node's own parts and the joining tool. It takes the two texts as strings, and the esbuild folder, as `--tool` gives it. It gives a list of what is wrong, in words; **an empty list is a pass.** It may be `async`. A thrown error isn't an answer.
- **It is written `export function onlyNotesGone(` or `export async function onlyNotesGone(`,** and the join calls it by that name for each of the three files, the file's text first. A check wraps it so that it finds fault with one file, and the build and the deploy must then stop.
- **`src/joined.json`** holds the seven in the order of their names, with `sha256` alone for the style files.
- **When the join stops,** the deploy's command ends with another code than 0 and leaves every file as it was.
- **Marks the page keeps:** those of S-029's README, and the address of a step's sheet, `#/t/p/<project>/s/event/<step>`.

## How it is timed

Settled on 29 December 2026, before anything was timed. On a machine doing nothing else, with the work committed:

    S051_BASE=<main with S-049 merged, whole id> S018_CLONES=<folder> S037_SMALL=<folder> S029_TOOL=<folder> \
      node tests/acceptance/S-051/s051-measure.mjs --rough       # before the reviews, about 12 minutes
      node tests/acceptance/S-051/s051-measure.mjs --final       # once, for the finished work, about 40 minutes

- **S-049's rule is S-049's own code.** How the times are judged, the 0.15 seconds, the four looks, and how a copy is made, joined and opened are read out of the locked S-049/s049-measure.mjs. Its README has the reasons and what the rule catches.
- **`S051_BASE` has no value of its own,** so no one times against the wrong code unseen. The script prints both commits and which files of the desk differ between them. If more than the join's files differ, the times aren't this work's alone.
- **--rough:** 8 rounds of the operating model, this code and S-049's. It ends with 1 if the rule says SLOWER, which stops the work, and else with 0. With 8 rounds the rule says "slower" only where all eight were slower. It is reported as it stands, never added to the final rounds and never run again for a better answer.
- **--final:** 16 rounds of the operating model with three sides (this code, S-049's, 7366e81e), then 16 of Model-Lab with two. Every side is opened once in each round, the first to go changes each round, and all rounds are shown. One opening of each goes first and isn't counted.
- **Against S-049's code:** "no slower" passes, "SLOWER" ends with 1. If 16 rounds can't tell, it goes on to 32, 48 and 64. "CAN'T TELL" at 64 ends with 2. That is no pass and goes to the owner (L-0286).
- **Against 7366e81e,** a report and no gate, it stops at 16 rounds. It says **"won back"** only if the upper bound is nothing or less, **"not won back"** if the lower bound is above nothing, and else **"can't tell"**. The figure and both bounds are printed.
- **First rows that never show** are a miss in this work. In a code it is compared with, the setting is broken, and the script stops.
- **--try** opens one round of each side, to see that the script runs. It measures nothing.
- It needs about 2 GB in TMPDIR, whose path must be short (Chromium's own limit). `S049_LATE=<seconds>` makes this work's side late, for a proof of the script.

## The proof

`S051_DESK=right` lays the Check author's stand-in for the join over each copy, and the checks pass. `S051_DESK=<fault>`, one of those in s051-standin.mjs, lays it with that fault, and the check for it goes red. It was written without reading the desk's own join.

## What these don't show

- **What Cloudflare itself sends.** The sizes are Node's Brotli at level 4, S-027's finding for a live site.
- **Another browser than Chromium,** or what lies below the first screen: each picture is one phone's screen, 844 px high.
- **`/*` after a backslash inside a quoted text,** and a note beside `:`, `,` or `(` with no space: the plan doesn't say clearly whether the join stops there, so no check asks.
