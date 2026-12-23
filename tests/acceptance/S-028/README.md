# S-028 locked checks

*Written by the Check author from specs/S-028.md, frozen 23 December 2026 (L-0139), and the approved mockup docs/design/mockups/needs-you-floating.html, before any work exists, and corrected after the Critic's first review (reviews/S-028/tests-round1.md). S-028 is built on S-027; the proof is run on S-027's build.*

They open the real desk in Chromium at 390 by 844, tap it and read the screen and its pixels. The desk, GitHub's stand-in and the phone are S-027's (tests/acceptance/S-027/). Nothing here uses the Builder's test adapter to open the panel: it proves nothing about the bar. Only AC7's made-up records go through an adapter's view case, to be drawn as rows.

## How to run

`node --test tests/acceptance/S-028/` from the repository root. No job runs it: the Builder runs the part a step touches and the whole before handing over, the Orchestrator the whole before a merge, the Reviewer once with no `S028_DESK` set.

- The part that times the panel runs first, alone; the rest run three side by side (`S028_PARTS=1` or `2` on a busy machine). Two side by side on S-027's build, on a machine shared with other work, it took 4 min 16 s to 5 min 30 s.
- One part: `node --test tests/acceptance/S-028/s028-bar.test.mjs`.
- It needs what S-027's does (its README). Samples are made in `TMPDIR` and removed.
- **On a busy machine a time can fail for nothing.** The checks look again before they count a colour, hold AC4's 100 and 600 ms by the median of five openings, done once more if missed, and AC3's 0.6 s by the middle of three. If one part alone fails on a time, run that part by itself before believing it.

## Files

| File | What it proves | Red before the build because |
| --- | --- | --- |
| s028-bar.test.mjs | AC2; every moment in AC3's table but "newly waits" | there is no bar |
| s028-count.test.mjs | AC3, what newly waits and an empty read; `join-test: S-028/J1` | the same |
| s028-panel.test.mjs | AC4: every waiting step in the panel, opened by the bar full and drawn back, on home and on a project's page; the page standing where it was, to the pixel, on every close | the same |
| s028-timing.test.mjs | AC4's 100 and 600 ms, and no read of its own | the same |
| s028-cards.test.mjs | AC1, in the panel and on the Needs you tab | the tab's cards have no surface of their own, and "not recorded" lines; there is no panel |
| s028-home.test.mjs | AC5's names, keyboard and comfort settings; AC6 | the cards stand on home; there is no bar |
| s028-rows.test.mjs | AC7; `join-test: S-028/J2` | no row is coloured |
| s028-glass.test.mjs | AC8, and AC5's contrast on the glass | no piece has the approved glass, and no token holds it |

Six pass today and must go on passing: AC6's Needs you tab stays a page; home's calm line with nothing waiting; a filter's hidden row; the pieces AC8 leaves as they are; and the tab's contrast and nothing cut on it.

Not test files: run.cjs (the runner), s028-lib.mjs (the phone's reading of the bar, panel and pixels), s028-values.mjs (the approved values), s028-standin.mjs (the proof's desk).

## What the checks read

- The bar: a button named "Needs you, …" as the badge is, at the screen's right edge. The panel: `role="dialog"` while open and not after, with a heading "Needs you N".
- Each waiting card: `[data-wait]` with its step, in the panel and on the tab. Each row: `[data-event]`; the pointer: `.tl-centre`; a greyed list: S-027's `reading` class.
- **An icon is drawn in `currentColor`**, as today's are: the icon check finds its pixels by giving it another colour.
- Names of today's desk that must stay: `.tl-tabbar`, `.tl-mc`, `.tl-pill.proj`, `.tl-lv`, `[data-row]`, `[data-k="tl-round-now"]` (the round button, whatever its spoken name) and `[data-k="tl-list"]`; the spoken names Back, Bell, More, "What the words mean", ": switch project" and ": go to a phase".
- Made-up rows go through `node tests/desk/S-018/adapter.mjs`, its `view` case.
- **S-027's named steps.** tests/desk/S-027/steps.mjs must open the panel when S-028 is built: on home, go home first, then tap home's line or the bar; on a project's page, tap the bar. It exports only the named steps and counts.

**Home's "?" button** takes the top row's treatment, like the bell beside it: the same glass, no blur. AC8 gives anything that floats the one glass unless it names it as not, and does not name this one.

**A rolled-up line that gives the checks that passed** keeps today's order, checks first. A failed step among its others must still show in it: "checks passed · 2 more steps" may not hide a failed review.

**The panel at Show on timeline** is no dialog by the second frame after the tap, whatever its slide.

**An icon's contrast** (S-020 AC17's 3:1) is measured against the 1 px (two picture points) just outside the icon's drawn edge, wherever the page stands, the project's solid "Change the order" button behind it included. The approved glass alone does not reach it there (2.1:1 to 2.6:1). How it is met is the Builder's choice; in the proof a soft 1 px halo in the surface colour does it, 3.7:1 at the least, light and dark. The glass's own values are held exactly, apart from that edge.

## Tests that need S-027's parts

- "its plus sign on the bar" (count): S-027 AC6, a count that may be more.
- "Show on timeline in the panel lands on the step's row" (panel): S-027 AC10.
- "full as soon as Go to now lands" (bar): S-027 AC10.
- "a greyed list keeps the colours" (rows): S-027's `reading` class.
- The timing part uses the phone S-027 AC1 measures by.

## Older locked lines

Changed, as S-028 names them: tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs, the lines at :30, :43 and :61. S-020's list of allowed changes, s020-ledger.test.mjs, gains 41, 54 and 72 (L-0140).

Meaning only, words unchanged ("home's rows", or the project's, are the rows of the panel opened there, by the adapter): s020-j4-waiting.test.mjs:128 and :183-190; s020-d2-ac12-13-53-56-words.test.mjs:145 (:159, :160); s020-d2-ac9-14-16-54-home.test.mjs:108 and :120; s020-d2-j7-outside-check.test.mjs:47; tests/acceptance/S-018/d2-j15-at-work.test.mjs:107-114 (L-0140).

## The proof

`S028_DESK=right` lays a small desk of the Check author's own over the page; it passes. `S028_DESK=<fault>` breaks one thing in it, and the matching test fails for that reason:

- **bar:** neverback late rest noup sliverglass sliverfaint secondtap barleaves tapfull jumpback focusback pointer oversheet sheets onneeds whennone nobar barsize touch covers
- **count:** badgeapart zero hundred noplus plusnew nonudge say nudgelong hiddennew opensitself rereadmoves
- **panel:** outside noswipe noescape swapfold jump scrolls noreload backpage staysdialog shortdialog closesonread fingermoves oneless order oneproject nobanner noparts decidetop decidecloses sheetpage
- **timing:** ownread slow oftenslow
- **cards:** notrecorded noundo codefirst smalltitle gap bigbuttons smalltouch cut needsold
- **home:** name expanded order2 nofocus notrap trapbar norefocus motion homecards startattop lineonly
- **rows:** norows indent movewords rollwords hidefail tagbg handover allfailed nolisted verdict mention nodeploy washring noline contrastline forced greyfade
- **glass:** topblur oldtabs noquestion glassvalue glassopacity contrastglass notokens badtoken nohalo dimtext

## Only an iPhone shows

Try AC2 to AC5, AC7 and AC8 on a real one, with VoiceOver, before the owner is asked:

- a swipe in from the screen's left or right edge, and Safari's own Back swipe, with the panel open and shut
- VoiceOver: the bar's name, "1 new thing needs you" spoken once, moving inside the panel, its two-finger scrub to close
- the phone's keyboard: the bar gone while it is up, and back after
- Safari's drawing of the glass, its smoothness while scrolling, Reduce Transparency and Increase Contrast
- whether the page behind really stays still under a hard flick past the list's end, and as Safari's own bars come and go
- larger text set on the phone

## Not covered

- A rolled-up row with a failed or waiting step shown inside it: no record the desk reads today makes one, so only made-up records hold it.
