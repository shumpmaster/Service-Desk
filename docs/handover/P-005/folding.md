# Folding parts of the list: operating notes

## What this means for you
Every phase, milestone and sprint of a project's list folds to one line, and your phone remembers which ones you folded or opened. (S-049, specs/S-049.md.)

There is nothing to run or switch on. Folding asks GitHub and Cloudflare for nothing.

## How it works
| You do | What happens |
|---|---|
| Tap a milestone's or sprint's heading, or its round button | It folds or opens. |
| Tap a phase's round button | The phase folds or opens. Its words take no tap. |
| Tap "Fold" in the bar under the map | The milestone it names folds. The bar is there while you read inside a milestone whose heading has gone up under the map. |
| Open a link or "Show on timeline" to a step in a folded part | The parts round it open, and stay open until you fold them or open the desk again. |
| Choose a folded phase in the phase menu | The page goes to its line. It stays folded. |

A folded line says what waits on you, its state, how much is in it, and the days of its first and last step. While the page is greyed it says no state, and until the whole list is in it says no days.

## Good to know
- **The phone keeps your choices by the part's own name or id,** not by its number, which can move. Clearing the browser's data clears them. Another phone has its own.
- **A state comes from the records alone.** "Gate passed" stands on each phase before the one the project is in, the same phases that Ahead calls "Passed its gate". "Reached" needs the date in the plan. A milestone no plan names has no state.
- **Nothing folds by itself.** A part that gets a new step stays folded: its count grows, and it has the blue dot.
- **On a small phone, or with large text, the bar stays away** when fewer than 40 px would be left between it and the pointer.

## For the Builder who changes the folding
- **What is kept:** `desk-tl-folds-v1` in the phone's local storage, by project and then by `partId` (src/lib/tl-page.js). `changeFolds` (src/lib/tl-place.js) reads it afresh before each write, so two tabs don't undo each other's choices.
- **What is not kept from one opening to the next:** the folds a link opened (`over` in `pageView`, src/public/timeline.js).
- **A part remembered open** draws its rows that lie outside the first page only after the whole list is in, and once the check is over or the owner moves (`late`, `fillLate`). So the first rows are not held up, and the page doesn't redraw those rows each time while it checks.
- **The page folds at the tap itself** (the click handler in src/public/timeline.js). The browser's own "toggle" is heard too, for a fold made any other way.
- **The page's code has a limit:** S-049 may add at most 4,096 bytes as sent.
