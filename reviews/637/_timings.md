# The times of S-036 AC8 and S-037 AC1, 27 and 28 December 2026

All are medians of five openings, in seconds: first rows / whole list / grey gone. The desk's code is that of bff2a76b, joined into one file as a deploy sends it, on a quiet machine. Bold is a miss.

| Row | Limits (room) | Earlier tool, 13f98571 | Mended tool, 8a76f2b7 | Today's desk, 877c4947, mended tool |
|---|---|---|---|---|
| Service-Desk, normal | 3.5 / 4 / 20 (18) | 2.5 / **4.8** / 17.9 | 2.0 / 3.8 / 17.3 | 1.7 / 3.2 / 15.6 |
| Service-Desk, weak | 7 / 12 (11) / 60 (52) | **7.4** / 9.3 / 42.5 | 6.8 / 8.8 / 42.1 | 6.3 / 11.0 / 41.9 |
| Model-Lab, normal | 3.5 / – / 20 | 2.8 / – / 9.9 | 2.7 / – / 9.5 | not timed |
| Model-Lab, weak | 5.5 / – / 40 | **6.2** / – / 21.7 | **6.0** / – / 21.5 | **5.6** / – / 20.9 |
| Operating model, normal | 3.5 / – / 20 | 2.2 / – / 10.3 | 2.4 / – / 8.9 | not timed |
| Operating model, weak | 5.5 / – / 40 | 5.3 / – / 20.0 | 5.5 / – / 19.8 | not timed |

- **One row misses with the mended tool:** Model-Lab's first rows on a weak signal. All five openings took 6.0. At most 0.74 of it lies in the tool's own trips; nothing is taken off for them.
- **Too close to call:** the operating model's 5.5 of 5.5, and Service-Desk's 3.8 of 4 and 6.8 of 7.
- **The tool was changed after the first times missed.** The very first set used a tool with a fault: it opened whole files in 8 KB trips between the page and Node (Service-Desk 2.3 / **10.9** / **36.4** on normal and **7.4** / **13.3** / 54.1 on weak, its grey there over the room of 52; Model-Lab's first rows on weak **6.2**). af984fbf mended that; 13f98571 records the trips' time. 4f25e00c and 4b500de9 then made one trip a file and charged the page 4 times Node's own unpacking time, because a phone makes no trips but does unpack. That rule was written after it was known which rows missed and that one trip alone passed. No limit changed. The Reviewer read each change.
- **Service-Desk's weak row with the earlier tool was timed twice:** the first time (8.1 / 9.5 / 43.4) other checks ran beside it. In that set one opening of five had no early head; none in the 15 after it.
- **Not done:** a real iPhone; the same day's sizes beside the freeze's. The small files of checks and deploys were made by hand in the maker's form, at the sizes the plan names.
