**The tab bar and round button now use the same glass as the bar and panel**, in /tmp/claude-0/s/833008158648/scratchpad/mock/pub/index.html, ready to republish. A comparison with the last version shows nothing changed in the bar, panel, cards or rows. I have not seen it on an iPhone. Nothing is committed.

## Contrast
Measured with true blur as the worst single pixel behind each icon, over 203 scroll positions per colour setting (home and both timelines):

| | Light | Dark | Needed |
|---|---|---|---|
| Needs-you icon | 9.4 | 6.2 | 3 |
| Round button's icon, at full strength | 10.2 | 7.0 | 3 |
| Selected tab's icon on its pill | 3.75 | 5.2 | 3 |
| Badge number on its disc | 16.8 | 18.8 | 4.5 |

- The selected pill and the badge are solid, so nothing passing behind changes those two; I calculated them from their colours.
- On home the round button does nothing, so its icon stays at 35% strength, as the plan says. The figure above is for timelines, where it works.

## Exact values for the plan
All four glass pieces (bar, panel, tab bar, round button) share these.

| | Light | Dark |
|---|---|---|
| Blur layer | `blur(9px) saturate(2.1)` | `blur(10px) saturate(2.1) brightness(.74)` |
| Fill | `linear-gradient(135deg,#ffffff8c 0%,#ffffff1f 34%,#e1e8fa14 62%,#ffffff4d 100%), #b9c6e63d` | `linear-gradient(135deg,#ffffff38 0%,#ffffff0d 36%,#ffffff08 62%,#ffffff24 100%), #6f7ea83d` |
| Rim, 1px | `linear-gradient(135deg,#fff 0%,#fffffff2 22%,#ffffff40 48%,#ffffff33 62%,#ffffffd9 100%)` | `linear-gradient(135deg,#ffffffc7 0%,#ffffff80 20%,#ffffff1f 48%,#ffffff1a 64%,#ffffff80 100%)` |
| Inner light and shade | `inset 2px 2px 3px -1px #fffffff2, inset -2px -3px 7px -2px #28375f61, inset 0 0 0 .5px #28375f1f` | `inset 2px 2px 4px -1px #ffffff52, inset -2px -3px 8px -2px #000000a6` |
| Outer shadow | `0 0 0 .5px #28375f4d, 0 2px 5px #1c284824, 0 12px 30px -4px #1c284852` | `0 0 0 .5px #000000b3, 0 2px 6px #00000080, 0 14px 34px -4px #000000cc` |
| Solid fallback (no blur, reduced transparency, more contrast) | `#eff0f5` | `#101013` |
| Selected pill / its icon | `#e7e9ed` / `#0a6cff` | `#3a3a3c` / `#6cb4ff` |
| Badge disc / number | `#1c1d21` / `#ffffff` | `#f2f2f7` / `#000000` |
| Icons on the glass | `#1c1d21` | `#f2f2f7` |

- **Sizes and places are unchanged:** tab bar 62 high, 20 from the left and 20 up. Round button 56, 16 from the right and 23 up.
- **How it is built:** the glass is its own layer behind the icons. The outer shadow sits on the element that holds it.
- **Fallback change:** the tab bar and round button now fall back to the shared solid colour above. Before, they fell back to the card white (`#ffffff`), or `#1c1c1e` in dark.

**For the plan:** this replaces the library's glass for TabBar and RoundButton (the `surface-floating` token, 30 px blur, saturation 2.4). The library's top controls and menus use that token too, and the mockup doesn't draw them, so the plan should say whether they follow.

**Check script rerun: 0 failures** at 390, 430 and 360, light and dark.

## True-blur shots
Each also exists as `-dark`:
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-5-tabs-amber-390-light.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-5-tabs-red-390-light.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-5-tabs-home-390-light.png
- /tmp/claude-0/s/833008158648/scratchpad/mock/shots/g-6-tabs-open-390-light.png (panel open above them)

The shots named in my last report were retaken with the new tab bar, under the same names.
