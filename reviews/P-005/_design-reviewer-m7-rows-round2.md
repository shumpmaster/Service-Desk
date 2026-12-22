## rows

Verdict: FAIL
Outcome: Question headings and landings are fixed, but an old event inside a folded milestone still draws over a thousand rows, and the "Can't find that…" message can now open off screen.

Judged: build/builder/S-020-rows at d775ce45, round 2, against f16f7ada.

### What I ran
- **Tests:** `s020-rows` 13 of 13 and `s020-rows-2` 16 of 16. I did not run the full suite.
- **Renders:** Chromium at 360, 414 and 1280, light and dark, on the real records at 4bbe2c8c with a kept device. No page errors. I viewed a sample of the shots.
- **Made-up parts:** one open pull request in the harness, and the two addresses that name nothing. Everything else is real.
- **Isolation:** I worked only in clones of my own with their own refs. The shared checkout and its `origin/main` are unchanged.
- **Audit tools:** my copy in `/tmp/claude-0/s/833008158648/scratchpad/dr-tools2` now gives each compare's real answer, and the kept device moved to the newest head. The audit can use it, with the clones in `dr-own`.
- **Builder's return:** I did not read it, because my charter bars me from the Builder's summary. I judged from the diff and the page.
- Nothing came from memory. Shots: `/tmp/claude-0/s/833008158648/scratchpad/dr-h-shots`.

### Blocking
**1. Round 1's finding 2 is fixed only for events outside a folded milestone.**

| Event | Rows first drawn | Rows after settling | Page height |
|---|---|---|---|
| 6 Dec, 12 Oct and the oldest (no fold) | about 20 | about 20 | about 8,000 px |
| 8 Nov, in a milestone | 21 | 21 | 8,009 px |
| 18 Nov, 2.3.16 | 20 | **1,224** | 201,933 px |
| 12 Nov, 1.4.11 | 20 | **1,798** | 286,619 px |

- **Cause, from the code:** the page opens the milestone's fold for the address, which fires the browser's `toggle` event. The handler at src/public/timeline.js:861-879 takes that for the owner's tap and sets `v.reach`, so the list stretches back to that fold. Only the newest event's folds are marked `data-auto` (src/lib/tl-page.js:947).
- **Effect:** the 12 Nov page froze for up to 2.3 s with the processor slowed four times, against 0.5 s for the oldest event. The "Later" row also disappears.
- **Rule:** AC11 (:437), "in pages … never all at once on opening".
- The desk tests did not catch it. A check needs a browser that fires `toggle`.

**2. The message for an address that can't be found opens off screen.**
- On a page the owner has scrolled before, a made-up question's address puts them back at their kept place, with the message 2,926 px above the top. At f16f7ada the same address showed the message in view.
- A made-up event now gets a message, which is new and right, but it lands off screen in the same way.
- **Rule:** AC48 (:445), "with one line saying what could not be found". Such an address should open at the top.

### My earlier findings
- **1, cut question headings: fixed.** `P-001-glance-count`, `P-001-glance-lanes` and `P-005-bell-unread` now carry their whole question.
- **2, old events:** partly fixed, as above.
- **3, event at the pointer: fixed.** Every address I tried put its row on the centre line.
- **4, answer left out: fixed.** `P-005-needs-you` and `P-005-store-scope` now show their question, time and answer. The cause was my harness, as the Builder found. The new line for an unread answer is in the code, but I did not see it drawn.
- **5, long outcomes: fixed.** They fade at three lines with "Show all of it".

### What you asked about
- **"Later: N more events": within the frozen design, with no owner's word needed.** AC11 asks for pages and J13 for the event at the pointer, so rows on the later side need a way to load. It reuses the "Earlier" row and its wording, and no frozen line speaks against it. v56 does not draw it, so tell the owner in the report. It wraps cleanly at 360 px.
- **Long words:** the heading fades at three lines (84 px), and the button is 44 px high, opens the whole text and then reads "Show less". This matches checklist 16.
- **Phase lines:** all four are v56's words exactly, 13/18 px, under each phase heading. That closes round 1's question 3.

| Landing | Where it goes | Judgement |
|---|---|---|
| Service-Desk opened by a tap from home | First waiting thing at the pointer | Right (AC19) |
| Model-Lab, nothing waiting | Now at the pointer | Right (v56) |
| Operating model, no plan | Top of its list | Right (v56) |
| Portfolio | Top | Right |
| Back, or closing a sheet | The exact place left | Right (AC10); f16f7ada lost it |
| Back from home | The exact place left | Right (AC10) |
| Reload | The exact place left | Right (AC10) |
| Round Now button | The Now line | See finding 3 |

### Non-blocking
**3. The round button may be landing on the wrong thing when something waits.**
- FixedCentre v34 and v36 say its tap lands "with what waits on you … at the pointer". v56's code does that, and RoundButton v55 says "this button's Now" leads to what waits.
- RoundButton v53 says it "still jumps to Now", which is what is built.
- This behaviour was already in f775b1db, which I passed without raising it. That was my miss.
- The later and more explicit lines favour what waits first, then Now. If you read v53 otherwise, it goes to the owner as a question.

**4. In list rows, the fade often makes a row taller.** Three lines plus the button take 98 px, while the four- and five-line outcomes I found would take 72 and 90 px whole. Fading only from six lines up would save space. The heading on a sheet is not affected.

**5. Opening an event's sheet still moves the page behind it to the top.** The place comes back on closing. It was the same before.

