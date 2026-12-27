# The Needs you bar and the coloured rows: operating notes

## What this means for you
What needs you is close at hand on every page of the timeline. On home, its own line ("6 things need you, in 2 projects.") opens a list of it. Everywhere else but the Needs you tab, which is that list, a thin bar at the right edge does. In a project's list, an amber row waits on you, and a red row is a check or a deploy that failed.

There is nothing to run or switch on: no job, no key, and no extra request to GitHub. It draws what the desk has already read. (S-028, specs/S-028.md; the bar left home with S-040, specs/S-040.md.)

## What the words and colours on the page mean
| You see | It means |
|---|---|
| A thin bar at the right edge, with a number | That many things need you, in all your projects. It is the same number as on the Needs you tab. Tap it to see them. |
| "3+" on it | Three are known so far, and some projects are still being checked. |
| The bar with no number | Nothing is known yet, and projects are still being checked or can't be read. |
| No bar | You are on home or the Needs you tab, or nothing needs you and every project was read, or you are on the sheet you answer from, or typing. |
| A thin line in its place | You are scrolling down. It still takes a tap, and comes back when you stop. |
| "1 new", for three seconds | Something began to need you since the desk last read. Home doesn't show it: there the number goes up in its line and on the tab, and a screen reader says it once. |
| An amber row in a project's list | That step waits on you. |
| A red row | A check or a deploy failed. It stays red after a later one passes, because it did fail. |
| A red "Failed" tag on a row with no colour | A review or a source check sent work back, or the `owner-verdict` status holds your own answer. Mostly nothing is broken. |

The phone's Back closes the panel and nothing else. A reload opens it again if it was open.

## Good to know
- **Scrolled down on home,** its line is out of sight. Stop for about half a second, or scroll up a little, and the tab bar comes back: Needs you there opens the list as a page of its own.
- **Increase Contrast** on the iPhone makes the glass solid. **Reduce Transparency** does not: Safari doesn't tell web pages about it.
- **Checks and deploys from GitHub** are not in the list yet, so the red rows today are the desk's own checks.

## For the Chief of Staff
- **The count looks wrong?** The bar, the panel, home's line and the tab all take it from one place (`homeModel` in src/lib/tl-home.js), so if one is wrong they all are. Look at the waiting list (src/lib/tl-waiting.js), not at the bar.
- **A row has the wrong colour?** `rowColour` in src/lib/tl-page.js is the one place that decides it.
- **Scrolling stutters on a phone?** Turn on Increase Contrast there and scroll the same stretch. If it is then smooth, the glass is the cause: report the phone's model and iOS version.
