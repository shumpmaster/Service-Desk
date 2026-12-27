# S-028 locked checks

*Written by the Check author from specs/S-028.md, frozen 23 December 2026 (L-0139), and the approved mockup docs/design/mockups/needs-you-floating.html, before any work exists, and corrected after the Critic's first review (reviews/S-028/_tests-review-round1-critic.md). S-028 is built on S-027; the proof is run on S-027's build.*

They open the real desk in Chromium at 390 by 844, tap it and read the screen and its pixels. The desk, GitHub's stand-in and the phone are S-027's (tests/acceptance/S-027/). Nothing here uses the Builder's test adapter to open the panel: it proves nothing about the bar. Only AC7's made-up records go through an adapter's view case, to be drawn as rows.

## How to run

`node --test tests/acceptance/S-028/` from the repository root. No job runs it: the Builder runs the part a step touches and the whole before handing over, the Orchestrator the whole before a merge, the Reviewer once with no `S028_DESK` set.

- The part that times the panel runs first, then the rest one at a time, two tests at once in each: several browsers side by side made a busy machine look like a late desk. `S028_PARTS=2` or `3` runs parts side by side on a quiet machine. On S-027's build it takes 6 to 9 minutes.
- One part: `node --test tests/acceptance/S-028/s028-bar.test.mjs`.
- It needs what S-027's does (its README). Samples are made in `TMPDIR` and removed.
- **On a busy machine a time can fail for nothing.** The checks look again before they count a colour, hold AC4's 100 and 600 ms by the median of five openings, done once more if missed, and AC3's 0.6 s by the middle of three. If one part alone fails on a time, run that part by itself before believing it.

## Files

| File | What it proves | Red before the build because |
| --- | --- | --- |
| s028-bar.test.mjs | AC2; every moment in AC3's table but "newly waits" | there is no bar |
| s028-atwork.test.mjs | L-0163's words where no session is at work (Node alone, no browser) | the old words stand there |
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
- **An icon is an `svg` drawn in `currentColor`**, as today's are: the icon check finds its pixels by giving it another colour.
- Names of today's desk that must stay: `.tl-tabbar`, `.tl-mc`, `.tl-pill.proj`, `.tl-lv`, `[data-row]`, `[data-k="tl-round-now"]` (the round button, whatever its spoken name) and `[data-k="tl-list"]`; the spoken names Back, Bell, More, "What the words mean", ": switch project" and ": go to a phase".
- **The owner's scroll and the desk's own.** S-027's desk moves the page by itself to hold the reader's row as a read lands (16 px in the samples). That is no scroll of the owner's, so it may not draw the bar back: AC3, "A read that changes nothing never moves it". Tell the two apart by where the desk itself put the page, which S-027's code already notes (`landedY` and `deskY`, src/public/timeline.js:986-1001), not by how long ago the owner touched it: after a flick an iPhone tells the page only of its scrolling, for a second or more, and the bar stays drawn back all that while. Two checks hold this, one each way: a read that lands, and a glide.
- Made-up rows go through `node tests/desk/S-018/adapter.mjs`, its `view` case.
- **S-027's named steps.** tests/desk/S-027/steps.mjs must open the panel when S-028 is built: on home, go home first, then tap home's line or the bar; on a project's page, tap the bar. It exports only the named steps and counts.

**Home's "?" button** takes the top row's treatment, like the bell beside it: the same glass, no blur. AC8 gives anything that floats the one glass unless it names it as not, and does not name this one.

**A rolled-up line that gives the checks that passed** keeps today's order, checks first. A failed step among its others must still show in it: "checks passed · 2 more steps" may not hide a failed review.

**The panel at Show on timeline** is no dialog by the second frame after the tap, whatever its slide.

**An icon's contrast** (S-020 AC17's 3:1) is measured against the 1 px (two picture points) just outside the icon's drawn edge, wherever the page stands, the project's solid "Change the order" button behind it included. The glass alone does not reach it there: 2.1:1 to 2.6:1, measured here on the first glass, before the Lighter one of specs/S-031.md, part A. How it is met is the Builder's choice; in the proof a soft 1 px halo in the surface colour does it. On the first glass that gave 3.7:1 at the least. For the Lighter one the figures are the Definer's, from this check on a copy of the build: 3.90:1 in light and 3.25:1 in dark (specs/S-031.md, part A). The glass's own values are held exactly, apart from that edge.

## Tests that need S-027's parts

- "its plus sign on the bar" (count): S-027 AC6, a count that may be more.
- "Show on timeline in the panel lands on the step's row" (panel): S-027 AC10.
- "full as soon as Go to now lands" (bar): S-027 AC10.
- "a greyed list keeps the colours" (rows): S-027's `reading` class.
- The timing part uses the phone S-027 AC1 measures by.

## Home has no bar since S-040 (27 December 2026)

Specs/S-040.md takes the bar off home, and home only. So `full()` on home waits for home to be still with no bar on it, and `openPanel()` there taps home's line (`tapLine`); elsewhere both do as before. What was checked of the bar on home is checked on a project's page: its place, its touch area, the sliver's first tap, its place in reading order, a count not known yet, "99+", "9+", and "1 new" after the desk was hidden. On home the count is read on its line, the tab and the panel. The stand-in desk of "The proof" below still draws the bar on home, so it no longer passes these; `S040_DESK=right` (tests/acceptance/S-040/README.md) is the right desk for them.

## Older locked lines

Changed, as S-028 names them: tests/acceptance/S-020/s020-d2-ac12-13-53-56-words.test.mjs, the lines at :30, :43 and :61. S-020's list of allowed changes, s020-ledger.test.mjs, gains 41, 54 and 72 (L-0140).

Meaning only, words unchanged ("home's rows", or the project's, are the rows of the panel opened there, by the adapter): s020-j4-waiting.test.mjs:128 and :183-190; s020-d2-ac12-13-53-56-words.test.mjs:145 (:159, :160); s020-d2-ac9-14-16-54-home.test.mjs:108 and :120; s020-d2-j7-outside-check.test.mjs:47; tests/acceptance/S-018/d2-j15-at-work.test.mjs:107-114 (L-0140).

Changed on the owner's new words for an empty "At work now" (L-0163, L-0164): S-018/d2-j15-at-work.test.mjs:41, :53, :66, :77 and :82, S-025/s025-page.test.mjs:76 and :80, and checks/S-018/review-rubric-d2.md:29 (S-025/README.md:104 with them): the old words' places and nothing else. J15's two "never" checks (:41, :82) look for "no AI session" in any case, so they still hold if the words change once more. What L-0163 adds is in s028-atwork.test.mjs.

## Read here, not said in so many words

- **A question's row** (rows, AC7) is the commit that asked it, the one S-027's Show on timeline opens. It is not the merge that brought it to main: that row's line counts it. Rolled into its merge, a waiting question is still "its own row at its place in the list" (AC6), as today: once the merge is opened its row is there, amber and saying so.
- **The top line** (cards, AC1) as L-0164 reads it: one line wherever its parts fit, else a second, nothing cut and the kind never split.

## The proof

`S028_DESK=right` lays a small desk of the Check author's own over the page; it passes. `S028_DESK=<fault>` breaks one thing in it, and the matching test fails for that reason:

- **bar:** neverback late rest noup glide sliverglass sliverfaint secondtap barleaves tapfull jumpback focusback pointer oversheet sheets onneeds whennone nobar barsize touch covers
- **count:** badgeapart zero hundred noplus plusnew nonudge say nudgelong hiddennew opensitself rereadmoves ownscroll
- **panel:** outside noswipe noescape swapfold jump scrolls noreload backpage staysdialog shortdialog closesonread fingermoves oneless order oneproject nobanner noparts decidetop decidecloses sheetpage
- **timing:** ownread slow oftenslow
- **cards:** notrecorded noundo codefirst smalltitle gap stackgap bigbuttons smalltouch cut needsold topwraps topcut kindsplit
- **home:** name expanded order2 nofocus notrap trapbar norefocus motion homecards startattop lineonly
- **rows:** norows indent movewords rollwords hidefail tagbg handover allfailed nolisted verdict mention nodeploy washring noline contrastline forced greyfade noquestionrow noquestionwords questionstays noquestionline mergeamber
- **glass:** topblur oldtabs noquestion glassvalue glassopacity contrastglass notokens badtoken nohalo dimtext footfaint middlefaint

## Changed since the Critic's first review

**Stricter than the first version:** three checks repaired on 23 December 2026, after two faults (`nohalo`, `shortdialog`) got through and one (`opensitself`) was caught for another reason: the solid button is brought behind each icon and measured there, at its middle and near one edge, for the bar, the tab bar and the round button, all six looks required (the lower edge; behind the bar the upper one, since the page ends 17 px before the lower edge gets there), where fixed distances had missed it and its absence was passed over (glass); no dialog two frames after Show on timeline, on a clock five times slower, so a busy machine's long frames hide less (panel); a panel that opens by itself when something new waits is told as that, before anything else (count). And: AC4's 100 and 600 ms, by the median of five openings (all five done once more if missed), not the best of up to 24; AC3's 0.6 s, the middle of three stops within 520 to 760 ms, not one of four within 400 to 1,300; "99+" only; focus stays inside the panel; the "?" button; no dialog by the second frame after Show on timeline, not within 200 ms; a failed step among the others of a rolled-up line; session starts and handovers.

**Asks less than an earlier version did:**

| Check | Before | Now | What it no longer catches |
| --- | --- | --- | --- |
| The cards' buttons on a narrow screen (cards) | 320 px | 360 px, the width the plan names (AC1) | buttons that break between 320 and 360 px, but for the 10 px between stacked ones and their touch areas: where neither 390 nor 360 px stacks them, a narrower screen does, for those two alone |
| "A scroll of 30 px draws it back" (bar; not in the first version) | seen within 0.3 s of the scroll | seen within 2.5 s, on a clock five times slower: half a second of the desk's | a bar that draws back up to half a second late after a short scroll |
| The bar's look on each screen (bar) | as soon as it is full | once its number is in, waiting 8 s at most | a number that comes late there; one that never comes still fails |
| The cards as drawn (cards) | at once | once they have stood still for half a second | a card drawn wrong for a moment, then right |
| Every scroll a check makes (all) | one touch as it starts | a wheel turn reported with each step too | a desk that forgets the touch only after more than 1.5 s: the glide after a flick, one touch and then only scrolling, has a check of its own (bar), and it lasts that long |
| A handover row's colour (rows; not in the first version) | - | judged at both edges, not in the middle, where its own card stands | a colour missing in the middle alone |

The step answered with the panel open (count) waits 90 s at 4 times the pace, not 60 at 6: the same six minutes of the desk's time.

## Only an iPhone shows

Try AC2 to AC5, AC7 and AC8 on a real one, with VoiceOver, before the owner is asked:

- a hard flick down and the glide after it: the bar stays drawn back until the page stops
- a swipe in from the screen's left or right edge, and Safari's own Back swipe, with the panel open and shut
- VoiceOver: the bar's name, "1 new thing needs you" spoken once, moving inside the panel, its two-finger scrub to close
- the phone's keyboard: the bar gone while it is up, and back after
- Safari's drawing of the glass, its smoothness while scrolling, Reduce Transparency and Increase Contrast
- whether the page behind really stays still under a hard flick past the list's end, and as Safari's own bars come and go
- larger text set on the phone

**The panel's icons (23 December 2026):** the first version called an icon at the foot of the panel's list, far below the screen, 0:1, since none of it was in the picture. Now each look measures the icons in sight: with the list at its top, at its end, and with any icon not yet whole on the screen brought to its middle. Every icon of the panel must be whole in one of those looks, and one that is there and can't be told from its ground still fails. Icons inside a waiting card are not judged here. A panel with no icon passes: the spec lets its "×" be text, which is held to 4.5:1 with the words. Faults: `footfaint`, `middlefaint` (the icon stands after the fourth line of the list). Right desks that must pass: `midicon`, the same icon plain, and `texticon`, no icon in the panel.

**The ring round the row at the pointer (23 December 2026):** it was called missing about once in ten looks, on a desk that draws it. The page can move for a single picture as a read lands, about 32 px, and the row was then looked for where it had been measured. Now two pictures in a row must show the row alike, and a row that never stands still fails as the setting. That the page moves at all is S-027 AC2's, held by s027-place.test.mjs.

**The glass is Lighter (24 December 2026):** the owner chose it (L-0172), and AC8's values changed with it: tint, sheen, inner edge and shadow, and dark's blur, 9 px for 10. s028-values.mjs holds them, copied from AC8's new words (part A of S-031). No check changed: each reads that file.

## Not covered

- **A session's start that waits on the owner** is expected amber: AC7 lists session rows as uncoloured, and J2 puts `waiting on you` first; J2's order is followed. No such record exists today.
- A failed step shown inside a rolled-up row: no record the desk reads today makes one, so only made-up records hold it. A waiting one is covered by a real merge that brings a question (s028-rows.test.mjs).
