I found both causes, by reading and by Node trials on bc72bc91, 068c2988 and 72e5caff. **Neither costs the owner anything new.** Red 1 is a race in the test, on behaviour main has too. Red 2 comes from S-032, on purpose (L-0198), and clashes with how the locked test finds its button. My PASS on the code stands, but S-032's stop rule makes red 2 a decision for you.

## Red 1: "read twice" (s027-refuse.test.mjs:102, :107)
**A race in the test, on behaviour main shares. Not S-032's.**

- **Which texts:** I found six of the seven listed in rerun.log to be research memos Q-119 to Q-124, and the seventh reviews/S-001/plan.md. They are the last batch of today's reading.
- **Why:** that same call also asks for Q-124's history, which the test holds back.
  - The desk gives a call up after 30 seconds (`CALL_TIMEOUT_MS`, src/lib/scheduler.js:3305). At this test's speed that is 3 real seconds.
  - The whole answer is then lost, texts included. The next check asks for the batch again, unless the ready-made list has landed first.
- **Why it comes and goes:** the list is asked for only once a minute by then. Whether it lands before that next check depends on when the test lets it go, so on the machine's pace.

| List let go, after the sixth history (real time) | main | 068c2988, with a head | 72e5caff, with and without |
| --- | --- | --- | --- |
| at once, 3 s or 4.5 s later | 0 twice | 0 twice | 0 twice |
| 6 s later | **the same 7** | **the same 7** | **the same 7** |

One run for each cell. In the browser's red run I can't tell from the log exactly when the list landed.

- **How a person meets it:** a call that takes over 30 seconds loses up to 25 reads, which are asked again at the next check. That is a small part of the hourly 5,000, and the same today. It isn't S-032's to mend.
- **What would prove it in the browser:** in a red run, `w.desk.calls` shows two /api/blobs calls holding Q-124's history, with the first lasting over 30 desk seconds. Main with the list let go 6 seconds later should go red too. Main passing five times at the usual pace would not disprove this.

## Red 2: the hidden sheet's Close (s027-jumps.test.mjs:146, tap at :152)
**S-032 causes it. The card does not close by itself.**

- **Why:** what lies ahead is now drawn under a greyed list (src/lib/tl-ahead.js, `asLastWhole`, from the first build). With it come its two closed sheets, "Change the order" and "Ask", which are hidden dialogs with a Close button each (tl-ahead.js:468-471). They stand before the step's card in the page (tl-page.js, `pageNode`: the list, then the sheet). The test takes the first Close in the page, hidden or not.
- **What I saw on the test's own setting, in the order the page holds them:**

| Greyed list, step's card open | Close buttons |
| --- | --- |
| main | the step's card |
| 068c2988 and 72e5caff | order (hidden), ask (hidden), **the step's card (shown)** |

- **It should be red every time on S-032,** and green on main. A green run on S-032 would prove me wrong. The change in 72e5caff has no part in it.
- **How a person meets it:** they don't. The hidden sheets can't be seen or tapped, and the card's own Close is there. Once the list is confirmed, main has the same order in the page today.
- **What would prove it in the browser:** the same test with `.filter({ visible: true })` before `.first()`, as its neighbour at :70 already has, goes green on both versions.

**Your decision:** S-032's stop rule (specs/S-032.md:128) stops the work if a locked test it doesn't name must change, and :70 says none should. There are two ways:
1. **Mend the test (my advice).** The Check author adds the "visible" filter at :152, with your ruling in the ledger. It then asks what it meant to ask. The pull request should say that a locked test changed.
2. **Leave the test, change the page.** Under a greyed list the closed sheets are left out and drawn only when opened. Today a tap on "Change the order" only shows a sheet that is already in the page (timeline.js:1595-1606), so that path would need new code and new tests. It adds risk for nothing the owner would see.

## Not checked
- Anything in a browser. red.log was still empty when I looked.

My trial copies are deleted, nothing of mine is running, and I changed nothing tracked.

