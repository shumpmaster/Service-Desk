# S-049's locked checks: the ring on the map, and folding with a bar

Written by the Check author from specs/S-049.md (frozen 28 December 2026, L-0275) before any work exists. Not edited once locked; a new spec supersedes them.

**Run:** `node --test tests/acceptance/S-049/` from the repository root, Node 22, about 40 minutes on a busy machine. One file after the other, one browser at a time.

**The ring may land alone,** so the two parts are kept apart by file: `s049-ring-*` needs nothing of the folding, `s049-fold-*` nothing of the ring.

| File | Holds |
| --- | --- |
| s049-ring-place | AC1, AC2, J1: the ring round the read step's own dot, following the scroll, over no name; a step with no dot, a step inside another, a step with no time; the outline at a heading; Now and the plan; a filter that hides the lane; a phase with no map; the greyed map replaced under a still pointer |
| s049-ring-look | AC3: 3 to 1 against what lies next to it, on its casing, light and dark, blue while the map is greyed; it changes dot at once, and with reduced motion is never half drawn |
| s049-fold-line | AC4's round button, AC5: the folded line, light and dark, while the page is checked, with text of 200%, and before the whole list is in |
| s049-fold-place | AC4, AC6: what stays where, and what comes to the pointer; Now, At work and the plan never fold |
| s049-fold-bar | AC4, AC8: when the bar stands and what it names; solid, 44 px, over the list, moving nothing; under the slim card and the filter's panel; away where there is no room |
| s049-fold-voice | AC9: one control a heading and its name; by the keyboard alone; focus; reduced motion |
| s049-fold-kept | AC7, J2: every awkward case of J2's sheet but the one under "Not tested" |
| s049-fold-quick | AC10, as far as a test holds it: opened with every part remembered unfolded, the page is at Now and doesn't move as the rest comes; folding asks for nothing over the network |
| s049-held | J2, the row held as new rows arrive: going up a long list, as first opened, all open, phase 3 folded and every phase folded; from Now, from phase 3's heading, from just under the top, and by the button for earlier steps; and one flick from a loose step into the headings. The row read moves on the screen by the finger's own way only |

## What the Builder provides
Three names, settled by the orchestrator:
- `data-k="tl-ring"` on the ring, inside the branch map's drawing.
- `data-k="tl-ring-none"` on what stands for a step with no dot: the dashed line and "Not on this map". With no time recorded, the words alone.
- `data-k="tl-fold-bar"` on the bar.

And these the page has today, which stay: milestones and sprints are `details` with a `summary`; a phase is `section.phase`, and its control a `<button>` with `aria-expanded` inside that section, the first there; `.tl-lv` with `data-row` and its `.hd`; `data-event`, `data-n`, `data-head`, `data-goto="row-N"`; `data-k` `tl-branch-map`, `tl-list`, `tl-now`, `tl-page`; the classes `is-centre`, `c-wait` and `reading`. The folds are kept in the phone's `localStorage`, under any key.

## Readings
The plan leaves these open. The orchestrator agreed all seven on 28 December 2026:
- **A.** AC9's name has its parts in the plan's order: kind, number, name, what waits, state, count. The punctuation is free.
- **B.** Two tabs: a fold in each stands at the next opening; of one part the later wins; an open tab doesn't change under the reader.
- **C.** A phase with no map: no ring and no line, and none left over from the phase before.
- **D.** AC1's folded-in steps have blue dots while the row's "Show" is shut. **The plan says nothing about the dots once it is open,** so that isn't checked.
- **E.** The map is spaced by step, so "its place in time" is between the dots of the steps before and after it.
- **F.** With the step read inside a sprint, the bar names the milestone round it.
- **G.** J2's "two milestones of one name" don't share a fold: "name or id" in AC7 means whichever tells the part apart, never its number. The check gives its two an id each (M1 and M9). **Two of one name with no id either** can't be told apart by what is kept: I expect them to fold alike, and nothing here checks it.

## Not tested
- **A waiting step whose row isn't in the list yet** (J2): the sample can't make one. Nor does any folded-in step of the sample wait or fail.
- **"No new call to GitHub or Cloudflare"** is held for folding only; the calls at an opening are the older checks', S-027's and S-036's, which stay.
- **The times and the 4 KB:** below.

## Measured, not tested
AC10's times, on a machine doing nothing else, once, for the finished work:

`S018_CLONES=<folder> S037_SMALL=<folder> S029_TOOL=<folder> node tests/acceptance/S-049/s049-measure.mjs`

`S018_CLONES` holds the clones of the three projects and the portfolio, `S037_SMALL` S-036's small files (S-037's README), and `S029_TOOL` the joining tool, esbuild, in the version the deploy pins (S-029's README; not needed where `.github/deploy-tools` is installed). The code before is main at 7366e81e; `S049_BASE` names another, for a later build. `--only weight`, `limits`, `unfolded` or `turns` runs a part, and `--project`, `--signal`, `--runs` and `--rounds` narrow it. The turns keep three desks ready at once and need about 2 GB in TMPDIR, whose path must be short (Chromium's own limit). It ends with 1 when something is missed, and with 2 when the turns can't tell.

**Everything is measured as the deploy sends it.** The desk's sources never go to a phone: the deploy first joins them, by `node src/tools/join.mjs --write --tool <esbuild>` (.github/workflows/desk-deploy.yml). So this script lays a fresh copy of this work's commit and one of the code before in one folder, and joins each by its own commit's join, before it opens or weighs anything. If a join doesn't say PASS, it stops and measures nothing. `src` must be committed.

- **weight:** the page's own files that went out in one opening of each copy, as Cloudflare compresses them (brotli, level 4: S-027/s027-edge.mjs). This work's may be 4,096 bytes larger. Weighed before joining, the sources give a larger figure that no phone ever meets.
- **limits:** S-036 AC8's, medians of five, but for two rows: the first rows of Model-Lab and of the operating model on a weak signal have no seconds of their own any more (the owner's rule, L-0282). All others stay.
- **unfolded:** the same limits on a phone that remembers every part unfolded and holds nothing else. It opens each part by its own control, then finds what in the phone's store remembers it. The operating model's list has no parts to fold today, so there it is the same page once more.
- **turns:** those two rows, **no slower than the code before, timed in turns on one day.** Each round opens this work, the code before, and this work on the phone that remembers every part unfolded, as AC10 holds it to the same. The first to go changes each round, and one opening of each goes before, uncounted.

**How "no slower" is judged. Settled on 29 December 2026, before any timing of this build:**
- **16 rounds** for each project. Each gives one difference, now less before, so what slows the machine for a while falls on both.
- **Slower,** whatever the size, when the differences put the truth above nothing (wrong 1 time in 200 at each look). That is a miss.
- **No slower** when they rule out a slowdown of more than **0.15 seconds** (wrong 1 time in 40 at each look).
- **Otherwise more turns:** it looks again at 32, 48 and 64 rounds, always at all of them, and **64 is the end.** Then it says "can't tell", ends with 2, and that is **told as such and is no pass.**
- **What a "can't tell" leads to:** the printed figures go to the owner as they are, and the owner decides. The run isn't repeated for a better answer.
- **First rows that never show** in an opening of this work are a miss, whatever the other rounds say. If the code before never shows them, the setting is broken: the script stops and says so.
- No round is left out, and a run isn't repeated because its answer is unwelcome. Every look prints both medians, both ranges, the difference and the bounds round it.
- **Why 0.15:** no timing can show that two codes are exactly as fast, so some figure must be ruled out. On 28 December single openings of one code ranged over half a second, a spread of about 0.24 seconds. At that spread 0.15 is about the least that 64 rounds rule out dependably; with 0.1, the same code would end in "can't tell" about 1 time in 3. The 0.4 used before passed too much.
- **What it catches,** worked out on made-up times of that spread:

| Truly slower by | "Slower" | "No slower" | "Can't tell" |
| --- | --- | --- | --- |
| nothing | 2% | 93% | 5% |
| 0.05 s | 10% | 68% | 22% |
| 0.1 s | 42% | 28% | 30% |
| 0.15 s | 80% | 6% | 14% |
| 0.25 s | 100% | 0% | 0% |

- **What it can't do:** slowdowns well under 0.15 can pass, build after build, and add up. So write the measured difference in each build's report, passed or not.
- The bounds are Wilcoxon's signed ranks, which need no special spread of the times, only that the differences lie evenly round their middle.

**How long:** a round takes a little over a minute. For both projects that is about 45 minutes at 16 rounds each and about 2 hours 40 at 64. `--project` runs one at a time.

**On a busy machine the limits say nothing:** on 28 December, at a load of 5, both this script and S-037's own gave about 8 seconds where a quiet machine gives 6.

**Older measurements still print 5.5 for these two rows:** S-027/s027-measure.mjs, S-032/s032-measured.mjs and S-037/s037-measured.mjs. They are locked and the plan doesn't name them, so they are unchanged. **L-0282 is what counts,** here and in every later build.

## Older checks changed for this plan
The plan names them ("Locked tests that change"), and the owner's approval covers them (L-0275).
- **Ring for arrow:** S-030's s030-names and the map reader in s030-lib; S-031's s031-glass-lanes, s031-glass-grey, s031-ink, and a comment in s031-glass-casings.
- **Folding:** S-032's s032-front allows a folded line its days once the whole list is in, and nothing else. It reads every part open and folded, before and after, and compares each only with itself in the same state. S-035's s035-look leaves the phase's and the bar's buttons out of the keyboard's stops, and knows a milestone's or sprint's heading by its number, not by its words. Its sample has a phase but no milestone, so the second is unproven there.
- **Named but not changed:** s030-standin.mjs and s031-standin.mjs. They were laid over the desk as it stood before S-030 and S-031 were built.

## Proof
s049-standin.mjs (the ring) and s049-standin-fold.mjs (the folding) draw over what today's page shows; they are no part of the desk, and are unset in a normal run. `S049_DESK=right` should pass; `S049_DESK=<fault>` breaks one thing; `S049_RING=alone` leaves the folding out.

On the desk as it was before this work (7fad378a; the folded line, the folds kept and the opening run green with the stand-in again on 06f27ee7, S-047's build), every test here is red for its own missing part, but two that hold today: s049-fold-line's setting, and s049-ring-place's plan below Now, which AC2 keeps "with its arrow, as today". With the stand-in all are green, and the ring's two files with `S049_RING=alone` too.

| Fault (`S049_DESK`) | Caught by |
| --- | --- |
| `arrow`, `beside`, `small`, `cut`, `names`, `nooutline`, `outer`, `silent`, `told`, `head`, `both`, `faint`, `grey`, `newest`, `offline`, `stays`, `noline`, `nowords`, `greyin`, `timed` | s049-ring-place |
| `lag`, `thin`, `flies`, `fades`, `bareword`, `nocase` | s049-ring-look |
| `nobutton`, `size`, `wraps`, `waitlast`, `waitless`, `nostate`, `nodays`, `greystate`, `daysearly` | s049-fold-line |
| `loose`, `stays`, `tothetop` | s049-fold-place |
| `nobar`, `barsprint`, `barshort`, `barglass`, `barmoves`, `barfades`, `barover`, `barcrowds` | s049-fold-bar |
| `noname`, `barname`, `focuslost`, `focusunder`, `slides` | s049-fold-voice |
| `forget`, `bynumber`, `byname`, `hoards`, `jumpkeeps`, `jumpshut`, `phaseopens`, `newopens`, `live`, `whole` | s049-fold-kept |
| `opensold`, `asks` | s049-fold-quick |

`forget` means the page keeps no folds, `hoards` that it keeps those of a part that is gone, `whole` that a tab saves all it holds and undoes the other tab's folds. What the others break is in the stand-ins, at `F('<fault>')`.

**Two checks mended on 29 December 2026,** after the build (83bf14ef) showed them wrong; the plan's words are unchanged, and the build was right in both.
- **s049-fold-kept, "numbers that moved since":** the numbers never moved. The desk numbers a milestone by when its work began, and one not begun after those (S-020 AC47), while `partsOf` in s049-fold.mjs went by the plan's order, so the setting's own check passed all the same. `partsOf` now takes the numbers from the desk's own list, and the new milestone M9 has work from before M1's, so M9 is 3.1, M1 is 3.2 and M2 is 3.3. In the sample as it stands the two ways give the same numbers, so no other check was misled.
- **s049-fold-bar, "the bar comes and goes":** it took the page's scroll for the list's place, so earlier rows coming in above, which the scroll makes up for, read as a jump of 400 px. It now follows the row at the pointer from picture to picture on the screen, less the finger's own way.

Planted on the build: folds kept by number, and by name, red; a jump of 44 or of 3 px as the bar comes and goes, by the scroll, by the page's height or by the list's own place, red; a load that leaves the row read 60 px off, red. The stand-in's own `barmoves` now moves the list itself: before, the page's scroll made up for it, and no eye saw it.

**Two more mended the same day,** on 5fa6abd7. Again the build was right.
- **s049-ring-place, a phase's heading:** it wanted phase 1's heading at the pointer. Once every step is loaded and the page is at its top, that heading ends 67 px above the pointer, before this build too, and no plan promises more. The check now takes what is at the pointer there, which must be phase 1's, with phase 1's map and no ring. The headings of 3 and 4 must still reach the pointer.
- **S-032's s032-front, every heading before and after the whole list:** it read the milestones folded before and open after, and S-049 AC5 gives those different words. It now reads both states each time. An open heading must stay exactly the same; a folded line may gain its days.

Planted on the build: a ring at a phase's or a part's heading, or at the page's top; no outline; another phase's dots, there or at the top; a word or a count changed when the whole list lands, folded and open, on a milestone and on the phase; days on an open heading. All red.

**One added the same day, s049-held:** earlier steps come in under the list's headings, and the page scrolls down by their height all the same. A heading being read is thrown 3,920 px in this sample, on 5fa6abd7 and before S-049. A step being read is held rightly today, and must stay so. `S049_DESK` has no part in it: it went green with a script laid over 5fa6abd7 that put the row back, and red again with that script 3 px off, in all four settings.

**After the code review of 137f3f0e, the same day:**
- **s049-held is steadier in its setting, and as strict (2 px).** How often earlier steps came in hung on where 42 pulls happened to end. Two starts from just under the list's top now make sure of it with a step at the pointer, and the button is found again right before it is tapped, until steps come in.
- **One flick, in a single scroll event,** from a loose step into the headings: the heading then at the pointer must stay. Red on c635c9e1, thrown 3,920 px, and green on 5304a5ce, with the page's mend in. With a script laid over that put it back it was green, and 3 px off it was red.
- **s049-fold-line, three questions asked by one commit:** "3 wait on you" on the folded line, in its spoken name and in its phase's; one answered since doesn't count. Red on 137f3f0e, green on c635c9e1.
- **s049-fold-kept, an older tab beside a newer one,** and a reading with no parts at all: no fold is lost. Red on 137f3f0e, green on c635c9e1. The older tab's own reads are made to hang, as it would otherwise learn the newer list at once.
