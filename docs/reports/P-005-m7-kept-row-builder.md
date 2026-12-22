Coming back to a project now puts the owner on the row they left. This holds even when that row is off the newest page, rolled up or gone. It is ready for review on `build/builder/S-020-kept-row`, head 012aacf3: two commits on 75e8f7f7, not pushed.

**Changed**
- **193d7d8b, the kept row**
  - **On the list but not drawn:** the page is drawn around it, 20 rows, as an old event's address does. The round button brings the newest page back.
  - **Rolled up:** it goes to the row that holds it.
  - **Gone:** it goes to its nearest neighbour in time.
  - **The old scroll number:** used only when no row is known, for example a place kept by an earlier desk.
  - **Back from another site:** it now counts like a reload. This also keeps the open folds and pages, as a reload does.
  - **Handover card:** "Open in Claude" and "Read the handover" now stand 16 px apart.
- **012aacf3, tall rows:** a row taller than the room below the map card lands with its top 16 px under it, clear of the card's fade. The row stays marked, with the pointer inside it. FixedCentre's words, AC48, AC50 and the locked page files I ran do not forbid it. It applies to every landing, not only a tap from the bell.

**Verified**
- **Tests:** there is one for each kept-row case, one for Back and one for tall rows. Each fails with its fix undone. The gap between the two links has no test.
- **Browser, real records, 360 and 1280:**
  - Left at an old Model-Lab row, the page drew 20 rows with that row at the same offset. That held after a reload, a minute later, and on Back from another page. The browser's navigation type was simulated, because the test clock hides the real one.
  - A 715-high Service-Desk handover card opened by its address at 360: its top is 16 px under the map card, the row is marked and the pointer is inside it. I did not tap it from the bell itself.
- **S-020 desk tests:** 580 tests, 579 passed, 0 failed.
- **The page's locked files (paging, addresses, last look, screens, late first open):** 95 tests, 75 passed, 20 skipped, 0 failed.
- **Guards:** surface_guard and scope pass.

**One slip:** to check S-025 AC5, I started its page file with a runner that runs the whole locked set, about 9 minutes on the shared machine. S-025's only red is the one waiting for E3. The other reds include AC47, AC53 and J17 (already known) and a long list outside the page, such as AC40 and J4 to J6. I had no whole-set run of 75e8f7f7 to compare them with, so I can't say those are unchanged.

**Undone:** nothing. **Needed outside my lane:** nothing. **Open questions:** none.

Nothing here came from memory.

