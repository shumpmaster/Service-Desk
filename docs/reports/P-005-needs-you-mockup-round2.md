**The glass is redone in /tmp/claude-0/s/833008158648/scratchpad/mock/pub/index.html, and it now plainly reads as glass in a true-blur picture.** I have not seen it on an iPhone or in Safari. The file is ready to republish; nothing is committed. The older /tmp/claude-0/s/833008158648/scratchpad/mock/needs-you.html is unchanged and out of date.

I got a true blur by running the installed Chromium with a window (xvfb) and `--use-gl=angle --use-angle=swiftshader`. Both headless modes draw it wrongly, with or without those flags.

## Why it didn't read as glass
**It was the design.** With real blur drawn, the old page still looks flat: /tmp/claude-0/s/833008158648/scratchpad/mock/shots/0-before-open-390-light.png
- The panel was 82% solid, as you read it.
- The bar was 38% white over a near-white page.
- The scrim greyed what little showed through.
- I had also kept the timeline's words clear of the bar, so almost nothing ever passed behind it.

**Could iPhone Safari be failing to blur?** Probably not.
- **From documents:**
  - Safari has the plain property from version 18 and the `-webkit-` form from version 9; the page sends both.
  - The spec says transforms and fixed positioning don't cut glass off from the page. Clipping, rounded corners and visibility aren't on its list of things that do. Opacity, filter, mask and clip-path on a parent are.
  - A Safari 18 report about blur set through `var()` was closed as invalid. The page's blur values were always written out, so it would not apply.
  - An older bug, box-shadow upsetting the blur, is marked fixed.
- **Only suspected:** an animated blurred panel, or the visibility switch, failing to repaint in an app's web view. I found no document either way.
- **Fallback gap:** Safari does not tell pages about the iPhone's Reduce Transparency setting (MDN's data), so that fallback won't fire there. Increase Contrast does work, and turns the glass solid.

## What changed
- **Structure:** the glass is its own layer in the bar and the panel. Nothing holding it has clipping, opacity, a filter or a mask. The panel still slides with a transform, which the spec allows. At 600 px and wider, the outer frame is clipped to hide the slide.
- **Look:**
  - fill about 24% cool tint plus a light gradient from the top left
  - 9 px blur with 2.1 times the colour
  - a bright rim, a lit inner edge, a darker lower edge and a real shadow
  - scrim cut from 20% to 10% in light, and from 50% to 28% in dark
- **Bar:** now 28 by 104 drawn (was 22 by 96); the touch area is still 44 by 120. The count sits on its own solid disc.
- **Cards:** still solid. The panel's frame, header and gaps are glass.
- **Timeline colour:** green Done tags, amber waiting rows and red failed rows, in the desk's own colours. **Today's desk uses only small amber and red tags in its list; the edge-to-edge row colour is new**, so the plan must accept it or drop it. Without it, the bar has less colour behind it.
- **B and its switch are gone,** and I corrected the search meta tag, which still said "two looks".

## Card lengths, at 390 wide
Lines reading "not recorded" are left out.

| Card | Before | Now |
|---|---|---|
| 1 | 234 | 215 |
| 2 | 260 | 222 |
| 3 | 234 | 196 |
| 4 | 234 | 214 (its title takes one more line) |
| 5 and 6 | 233, 250 | same, their values are recorded |
| All six | 1,445 | 1,330, about 8% shorter |

Card 1 was about 228 on the desk today. At 360 wide the two buttons still stack on "Decide what's next" cards.

## Contrast on the glass
This is the worst single pixel behind each item, over 180 scroll positions per colour setting (home and both timelines):

| | Light | Dark |
|---|---|---|
| Title | 9.5 | 4.7 |
| Line under it | 9.1 | 4.8 |
| Bar icon | 9.9 | 7.2 |

- In dark, the large "Desk" title passing behind the header first gave 3.7. The dark glass now dims what it blurs.
- The lowest contrast on solid surfaces is 4.7 ("Can't be undone").

**Check script rerun on the final file: 0 failures** at 390, 430 and 360, light and dark. That covers console errors, outside requests, sideways scroll, scroll position after every close, touch sizes and keyboard focus. The no-blur fallback was forced on and screenshotted once, on a computer-width page; its contrast was not measured.

## Shots
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-4-open-amber-390-light.png (lead with this)
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-4-open-amber-390-dark.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-1-bar-amber-390-light.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-1-bar-amber-390-dark.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-3-open-390-light.png

## Still open
- **Tab bar and round button:** they keep today's paler glass and now look plain beside the new bar. Matching them is a small change here, but it changes the frozen library.
- **Over a blank pale stretch,** the bar shows its rim, light and shadow only. The colour shift appears when a coloured row passes behind it.

**Sources:** [MDN support data](https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/backdrop-filter.json), [MDN media queries](https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/media.json), [Filter Effects 2](https://drafts.csswg.org/filter-effects-2/), [WebKit 289149](https://bugs.webkit.org/show_bug.cgi?id=289149), [WebKit 211349](https://bugs.webkit.org/show_bug.cgi?id=211349)
