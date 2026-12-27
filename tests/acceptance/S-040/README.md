# S-040 locked checks: the side bar leaves home, and home only

*Written by the Check author from specs/S-040.md, frozen 27 December 2026 (L-0251), before any work exists. Home is the timeline's own home, `#/t/`.*

They open the real desk in Chromium, tap it and look at every picture the page gives. The desk, GitHub's stand-in and the phone are S-027's, by S-028's lib (s028-lib.mjs), which S-040 taught to open the panel by home's line on home.

`node --test tests/acceptance/S-040/` from the repository root: about 3 minutes, two parts one after another. No job runs it.

| File | What it proves | Red before the build because |
| --- | --- | --- |
| s040-home.test.mjs | AC1: no bar on home, whole or drawn back, nothing in its place, the arrow under it free to tap, the tab when scrolled down, home of an address not found. AC2: the five ways to close, where focus goes, a reload, the last step answered | the bar stands on home |
| s040-between.test.mjs | AC2: something new is said once, also after the desk was hidden and with the panel open; the number in home's line and on the tab. AC3: the bar there or gone in the first picture, in one place, with no fade; "1 new" carried to a project. `join-test: S-040/J1` | the same |

Not test files: run.cjs (the runner), s040-lib.mjs (the look at every picture), s040-standin.mjs (the proof).

## What the checks read

- Home's line: the one link or button in the page that starts "6 things need you" (or "1 thing needs you"). The bar: S-028's, by its role and name. The screen drawn: `[data-screen]`.
- **Nothing in its place:** nothing fixed to the screen may touch the bar's own 44 by 120 px on home, whatever it is called.
- **Focus** is on home's line, or on the Needs you tab once the last step went, 0.45 s after the panel closed; the panel is opened with the keyboard there.

## The proof

`S040_DESK=right node --test tests/acceptance/S-040/` hides the bar on home as the page is sent to the phone, and passes; so do S-028's and S-034's changed checks, once the Builder's steps (tests/desk/S-027/steps.mjs) are changed too for S-027's. Any other name also breaks one thing, and fails for it:

| Name | What it breaks | Part |
| --- | --- | --- |
| moment | the bar back for 80 ms on coming home from a project | between |
| project | no bar on a project's page either | between |
| focus | focus lost when the panel closes | home |
| tabfocus | focus lost when the last step went meanwhile | home |
| mute | the spoken line gone on home | between |
| sliver | the drawn-back sliver left on home, with no name | both |
| late | the bar fades in as it comes to a project's page | between |
| newslost | "1 new" lost on leaving home | between |
| news | the bar comes to home while something is new | between |
| reload | a panel kept open stays shut on home after a reload | home |

## Not covered

- That nothing else on home moves or changes is read only where the bar stood; S-028's checks of home hold the rest as they did.
- That the tab bar comes back as something new is told: on home it comes back after 0.6 s of rest anyway, and S-031's checks hold that.
- The bar's stillness during the push is read as its place at each picture. Only an iPhone shows Safari's own drawing of it, and VoiceOver.

## Older locked checks

Changed in the same go, as the plan's table names them, and only for the bar on home: S-028's s028-lib, s028-bar, s028-panel, s028-count, s028-glass and s028-home, and S-034's s034-phone. s028-cards.test.mjs has no line of its own changed: it opens home's list through the lib. What each line checked besides is still checked, on a project's page or from home's line.
