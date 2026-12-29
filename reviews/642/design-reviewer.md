Verdict: PASS

The last two changes hold. A part the reader left open looks whole while the desk checks: its heading, its count and "Earlier here" stand where its steps will come. When the steps come in, or a folded line grows at the end of a first opening, the row being read does not move. One small thing differs from what was meant: on a hanging connection a scroll alone does not bring the waiting steps in, though a tap on "Earlier here" does. The one thing worth a later change is older: the button for earlier steps stands at the very top of the list, far from where those steps appear.

Reviewed: S-049 at df6f7974, against main 7366e81e. On this commit I looked only at what 1b8c37be and df6f7974 change, on Service-Desk's real history, at 390 light and dark, and at 320 with large text in dark. To see the grey page for longer, I held the desk's answers back. Results marked "earlier" come from 5fa6abd7, 137f3f0e, 5304a5ce or 74afc956.

**1. A part left open, while greyed: holds**

| Part left open | What stands there |
|---|---|
| 3.1 | "477 events", "Earlier here: 458 more events, 7 to 22 Nov", then its folded sprint "3.1.375 … 19 events" |
| 3.3 | "351 events", "Earlier here: 330 more events, 12 Nov to 21 Dec", then its 14 newest rows |
| 1.4 | "24 events", "Earlier here: 24 more events, 12 Nov" |
| 3.6, which has no steps | "Checking", and nothing under it |

- **None reads as broken or empty.** 1.4 and 3.1 look like parts whose steps are folded away. 3.6 reads as a heading still being checked.
- **The counts are plain, and true where I could add them up:** 458 and the sprint's 19 make 477, and 1.4's 24 are all of its 24. 3.3's 14 rows stand for the other 21 of its 351, since one row can hold several steps. I did not count those one by one.

**2. The moment the steps come in: nothing jumps**

| Case | When the steps came | Unasked moves |
|---|---|---|
| Ordinary opening, scrolling at once | as the grey ended | 0 |
| Answers held back, reader at Now, not scrolling | just after the grey ended | 0 |
| Answers held back, reader taps "Earlier here" in 1.4 | at once, 15 rows, still grey | 0 |
| Answers held back, reader scrolls to 3.1 and waits | after about 14 seconds, when the page next drew itself | 0 |

**3. A folded line at the end of a first opening: holds**
- **At 390** only 3.3 grew, from 58 to 77 px, because "1 waits on you" arrived.
- **At 320 with large text** 3.1, 3.3, 3.5, 3.6 and 3.7 grew by 27 to 29 px, because their state took a row of its own.
- The line being read, 3.4, did not move. The lines round it shifted by that much, once.

**4. The library's cards**
- Nothing I saw goes against them. LevelRails' "While the desk checks, the line is grey and gives no state; the amber keeps its colour" matches the page.
- No card says that a part left open waits for its steps while the desk checks.

**Carried over from 74afc956 and before, not looked at again**
- **Earlier steps:** nine loadings in a row in Service-Desk and Model-Lab, with nothing folded and with phase 3 folded, moved nothing. Nor did big flicks, or the first scroll up after changing project. Main jumped up to 4,544 px.
- **Opening and folding parts,** also on a page opened at an older step and with two milestones open: no step lost, none twice, headings moved 0 px. 4d1b2324 has since changed which steps stay in opened parts. I did not repeat this.
- **The ring:** on the read step's own dot in walks at 440, 390 and 320, light and dark, in quick scrolling, and blue on the grey page. A step with no dot has the dashed line and "Not on this map".
- **"Fold":** brings the line to the pointer and moves focus to it. The bar is right at every size, and away where the pointer stands too near.
- **Folds are kept.** A link into a folded phase opens it for that visit only. The phase menu goes to the line without opening it.
- **The amber count** counts things and not steps. **Now's mark** on the map has a rim of at least 4 to 1 (3 to 1 is needed).
- **VoiceOver's name** for a folded line gives no state while greyed.
- It looks like the pictures the owner approved.

**Not blocking, the most important first**

1. **The button for earlier steps is far from where they appear (matters some; its place is older).** In Service-Desk the oldest step on the page stands right under "4.1 It's live", and nothing there says that more than 6,000 earlier steps are left out. The button stands about 1,500 px higher, above phase 1, and the steps it brings come in out of sight. A line at the gap itself would mend it.
2. **On a hanging connection a scroll does not bring the waiting steps in (small).** In one run I scrolled nine times, and 3.1 stayed without its steps. They come when the page next draws itself, or when the reader taps "Earlier here". The code's own note says "or the owner has moved". In an ordinary opening nobody would notice.
3. **No card tells that a part left open waits for its steps (small).**
4. **At a first opening's end the lines round the one being read shift once (small),** by 19 px at 390 and 27 to 29 px a line at 320 with large text.
5. **The header and the folded lines give different numbers (small, earlier).** Service-Desk's header says "3 things wait on you", while its only amber line says 1. The plan allows this for a thing whose row isn't in the list yet. I did not trace the other two.
6. **The "…" of a long folded name can hide under the Needs you bar (small)** while that bar shows.
7. **After "Fold" the pointer stood 2 px from the line's foot (small, earlier).** The code aims for 8. The right line is marked.
8. **With large text the dot between words sits nearer the word after it (small),** as in "In progress ·2 events" at 320.
9. **At 320 with large text the "3.3 M7" tag touches the word "main" (small, earlier).** I did not compare this with main.

**Not checked**
- Speed.
- The locked checks on this commit. I did not run them.
- A part left open at 320. At that size I looked only at the first opening's end.
- A folded line that had already said its state, when the page greys again. This is what 1b8c37be is for.
- The phone fully offline.
- Folds kept between two tabs.
- A step with no time recorded; a sprint's heading; dots hidden by a filter; amber and red dots under the ring; reduced motion.
- The portfolio's ring. In the sample its one step can't reach the pointer.
- A real finger's glide, a real iPhone, and VoiceOver itself.

**Open questions:** none for the owner.

**Pictures**
- /tmp/claude-0/s/833008158648/scratchpad/dr54-shots/sheet-F.png: parts left open while greyed: 3.1 and 3.3 light; 3.1, 3.6 and 1.4 dark
- /tmp/claude-0/s/833008158648/scratchpad/dr54-shots/sheet-G.png: the reader scrolled to 3.2 light and 3.1 dark, still waiting; the first opening greyed and after, at 390 and at 320 with large text
- /tmp/claude-0/s/833008158648/scratchpad/dr54-shots/w-tapped.png: 1.4 after "Earlier here" was tapped
- /tmp/claude-0/s/833008158648/scratchpad/dr53-shots/sheet-E.png: pages opened at an older step
- /tmp/claude-0/s/833008158648/scratchpad/dr52-shots/sheet-C.png: the ring, light and dark
- /tmp/claude-0/s/833008158648/scratchpad/dr51-shots/sheet-A.png: the gap under "4.1 It's live", and the button

