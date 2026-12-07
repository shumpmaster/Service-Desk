Verdict: PASS
Outcome: All three round 2 findings are fixed at df745c0b, in light and dark, and I found nothing the fix broke; one rare case is left as a non-blocking follow-up.

**Plain-English summary.**
- **Kept row on a project the desk can't show.** It now gives the time of the read it actually came from, and says the desk can't *show* the project, not that it can't read it.
- **The block under it** now matches that row.
- **Dark Needs-you badge** now uses the library's colours.
- **The quiet line's period** is back, and the locked check it had broken passes again.
- I re-rendered home from every fixture, at both widths and in both themes. There is no sideways scroll, no page error, no overlapping strip label, and no control under 44 px.
- One rare case remains (follow-up 1 below): it needs two failures one after the other.

**Scope.** Range 28d99334..df745c0b, one commit: `src/public/lib/tl-home.js`, `timeline.js`, `timeline.css` and `tl-waiting.js`, with their `src/lib` copies. I read the round 3 rulings (`rec/rulings-home-r3.md`). I did not read the Builder's return.

**Evidence**
- 44 renders with my dr5 harness: Playwright and Chromium, deviceScaleFactor 1, 360x740 and 414x896, light and dark. Scenarios: vt3, cantsd, checking (also with reduced motion), checkingsd, cantlater, late, latenever, cantshow, cantshowfirst and extremes.
- To make the drawing throw, the harness serves a patched copy of `sandbox.js` from outside the repository. Nothing in the worktree was touched, and `git status` is clean.
- Screenshots and the report (text, computed styles, controls, strips, badge): `/tmp/claude-0/s/954784658202/scratchpad/dr6/shots/`
- Script: `/tmp/claude-0/s/954784658202/scratchpad/dr5/tools/live2.mjs`

**Round 2 findings, rechecked**

1. **Can't-show kept rows: fixed.**
   - **Time.** In cantshow (drawing throws from 10:02:08; header "Live · as of 10:05 am") the row reads "As last read, at 10:02 am: the desk can't show Service-Desk now". The time comes from the kept read (`timeline.js:124-125` sets `keptAt` from `k.at`; `tl-home.js:250-253` uses it). This is the read the row came from, not the newest read that couldn't be drawn.
   - **Words.** The row says "can't show" in the can't-show state (`tl-home.js:335`). The can't-read wording is unchanged: cantlater and late still read "As last read, at 10:00 am: the desk can't read Service-Desk now".
   - **The block's sentence.**
     - With kept rows: "So nothing from Service-Desk after 10:02 am shows, even something that waits on you. What waits on you there: Unknown while the desk can't show it."
     - With none (cantshowfirst): "So nothing from Service-Desk shows, even something that waits on you. …" (`tl-home.js:418-421`).
   - **Ruling on the new words: accepted.** They follow the can't-read block's own form, which is AC16's wording, with "show" in place of "read". This keeps Chief of Staff ruling 2's "Can't show this project" head, and every time shown comes from a record (A5).
   - **Contrast.** The mark measures 5.18:1 in light and 5.94:1 in dark (`#6b6d71` and `#98989f`, as in round 2).

2. **Dark Needs-you badge: fixed.**
   - Dark computes background rgb(229,229,234), text rgb(28,28,30) and a 2 px ring rgb(44,44,46). These are the library's `#e5e5ea`, `#1c1c1e` and `#2c2c2e` (`bundle.css:846`; `timeline.css:230`).
   - Light is unchanged: rgb(58,59,64), white, a white ring.
   - Contrast is about 13.6:1 in dark.

3. **Quiet line's period: restored.** "Nothing waits on you in Personal-Org-Operating-Model, portfolio." (`tl-home.js:448`).
   - The locked check "AC14: a project not yet read … shows Checking …" passes again.
   - That locked file and the J7 file now give 8 pass and 6 fail, the same failures as round 1. All six fail on Needs you, the project page or `#/t/needs`, which later pieces build.

**Nothing the fix broke**
- **Round 2 passes still hold:**
  - "Needs you, not known yet" with no badge (cantsd, checkingsd, latenever, cantshowfirst).
  - The Late banner with no read since opening.
  - The can't-read rows and "Can't read since 10:00 am".
  - The strip labels and their role=img labels.
  - Axis and grey-word contrast.
  - The 44 px head links.
  - Reduced motion.
- **Checked across all 44 renders:** sideways scroll is 0, including with the quiet group open; there are no page errors, no strip label overlaps, and every control is at least 44 high.
- **Tests:**
  - `tests/desk` s020-home, s020-shell and s018-adapter: 50 of 50 pass.
  - The `tl-waiting.js` change to `changed_at` (Chief of Staff ruling 1) draws nothing on home.

**Non-blocking follow-ups**
1. **A rare case where the times disagree.** It needs a project that first can't be shown and then can't be read either.
   - The row's time and the block's time come from different places: the row uses `keptAt` (`tl-home.js:252`), the can't-read block uses `p.ok` (`tl-home.js:415-422`).
   - In that sequence the row would say "As last read, at 10:02" while the block says "Can't read since 10:05 … nothing after 10:05 shows". Both times are real, but they don't agree.
   - I did not render this case; I found it by reading the code. The fix is for the block to use `keptAt` when it is set.
2. **Carried over from earlier rounds:**
   - The quiet summary row has no chevron.
   - The can't-read blocks sit above "Projects", and "Projects" has nothing under it when every read fails.
   - With no rows, home's sentence lists each unreadable project as its own sentence.
   - The Late banner counts from when the desk opened, not when it became visible (`openedAt`, not `visibleSince`).
   - "Try again" reloads the whole page.

**Open questions**
- A project that has failed since its first read shows "Can't read since <its first failure>". Should it use the core desk's "in this opening" wording instead (`P-001-glance-opening-wording.md`, B)? Carried over.
- The Late banner's words for "no read since the desk opened" are the build's own, not in AC14 or v56. They go to the Definer to add to AC14.
