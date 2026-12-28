# S-037 locked checks: the list packed, and one set of four files

Written by the check author from specs/S-037.md (frozen 26 December 2026), before any work existed, and cut on 27 December 2026 to what goes live with S-036 (docs/LEDGER.md, L-0234 and L-0235). Locked: only a new spec changes them.

## What moved, and why

The owner chose the job's own record for the steps that lose their grey early (L-0234). That is S-038, after the gaps plan. S-037 stays frozen as it is, and these of its lines wait for S-038, so nothing here holds them:

| specs/S-037.md | Waits for S-038 | Held here |
| --- | --- | --- |
| AC1 | 15 and 30 seconds, 9 in 10 of the newest two weeks | first rows, whole list, all confirmed; a head from 200 KB as sent; Model-Lab's 5.5 seconds |
| AC2, AC3, AC4, J2 | all | nothing |
| AC5 | the names, and the count of steps put right | each packed file opened again; the weekly comparison of the list and the records |
| AC6 | the one more request | the plain list for a phone that can't open the other or gives no head from it; the sign |
| J1 | the records cut in two, the new records plain and packed | one set, one commit, version 2, the plain list last; the packed list's head |

So a set is **four files: the list and the records, each plain and packed** (L-0235). The sign at 6.5 MB counts all the records, as they are one file.

The checks that moved are kept whole on the local branch build/check-author/S-038-from-S-037, at a4ca5d15. s037-lib.mjs still says which records fall on either side of 14 days: nothing here reads that, and S-038's checks will.

## How to run

`S018_CLONES=<folder of the clones> node --test tests/acceptance/S-037/` from the repository root: each part in a process of its own, one after the other. One part: `node --test tests/acceptance/S-037/s037-page.test.mjs`. It needs what S-027's need (tests/acceptance/S-027/README.md).

| File | What it proves | Red on today's desk because |
| --- | --- | --- |
| s037-maker.test.mjs | J1's four files, AC5's opening again and its two minutes, AC6's head and sign; `join-test: S-037/J1` | the list isn't packed |
| s037-server.test.mjs | J1 and AC6, which form the server sends, and when a set stands; `join-test: S-037/J1` | the server knows no packed list |
| s037-page.test.mjs | J1 and AC6 on the phone; `join-test: S-037/J1` | the page asks for no packed list |
| s037-weekly.test.mjs | AC5, the weekly check's own script over a release | the job makes no packed list |
| s037-opener.test.mjs | that the lent opener does what its note says, and charges the phone's own work once; no browser, and nothing of the desk | green: it holds the tool |

**Run on the desk's code before the build, 27 December 2026** (src/ tree 7c985494), each file alone. Counts are node's own:

| File | Pass | Red |
| --- | --- | --- |
| s037-server | 1 | 6 |
| s037-weekly | 0 | 4 |
| s037-maker | 0 | 13 |
| s037-page | 1 | 5 |
| S-027/s027-job | 8 | 1 |
| S-032/s032-head | 18 | 1 |
| S-033/s033d-job | 1 | 6 |
| S-033/s033d-maker | 2 | 7 |
| S-033/s033d-weekly | 4 | 1 |
| S-033/s033d-page | 17 | 1 |

Each red is for want of the packed list, or of what comes with it: its head from 200 KB, its place in the order, its sign. Green, and unchanged by the longer sample lists: S-032's other seven files, S-033's s033d-steady and s033d-size, S-027's s027-refuse, S-034's s034-ready.

**One older test can be red by chance:** S-032/s032-ninety, "with no connection the 90 seconds go on", with "Cannot read properties of undefined (reading 't')". It reads the list of frames in the instant after the rows go and before the page's recorder has noted it. It came up with the samples as they were before S-037 too.

**Expected green today, and to stay so:** a phone that can't open a packed file asks for the plain list and the plain records (page).

**Held in older files:** the order the files go up in, a run that dies, clearing and withdrawing (S-033/s033d-job, `join-test: S-037/J1`); a head from 200 KB (S-032/s032-head); the sign in the weekly check (S-033/s033d-weekly); an older server that refuses the packed question (S-033/s033d-page).

## Measured, not tested

AC1's times: `S018_CLONES=<folder> S037_SMALL=<folder> node tests/acceptance/S-037/s037-measure.mjs`, on a machine doing nothing else, once for both plans' finished code. It runs S-027's own measurement with sets of four files, S-036's small files and an opener lent to the phone. It ends with 1 when a median misses a limit, or S-036 AC8's room. It also gives the opener's own time (S-033 AC2), as a record only, with nothing taken off: for each opening how many trips between page and Node, each one's time, how long in all and how much before the first rows, the whole list and the grey's end, and what opening the whole files took; for each row, the medians of the trips. The same is given for the phone's own unpacking, charged to the page (below). Trips at the same time count once. A trip under way is not always a wait: the page may have had other work meanwhile. AC1's table also counts the openings without a head, which a median would hide: rows and whole list then come together. For a list under 200 KB that is as it should be (S-032). It gives no time for the newest steps: S-036's one timing leaves that out until S-038 (L-0234).

## What the Builder provides

The spec leaves these names open, so the checks fix them:

1. **The question:** `packed=1` beside `part=list`, as S-033 has it beside `part=reads`, asked only by a page that can open Brotli. The answer says which form it is with `x-ready-packed: 1`; the other `x-ready-*` are that very file's own.
2. **The maker's fourth file** is `<version>-<commit>-list.json.br`, in `--out` beside the other three. The version is 2. Both parts name themselves inside: `part` is `list` or `reads`.
3. **The head:** the first line of the list, as in S-032. The packer ends a block right after it, so that line opens with no more than its own bytes.
4. **What the job says,** printed or in `GITHUB_STEP_SUMMARY`: "level 9" when it used it; "packed" and "differ" on one line when a packed file is left out; "Time to leave old steps out". In a good run, none of them.
5. **`--against`** ends with 1 if any file there doesn't open to the text it should, and gives the sign too.

## How the words are read

- **"Its two minutes for all packing together":** once two minutes have gone, nothing more is packed at level 10 or 11. The maker's clock runs 40 times the wall's.
- **"A head comes out of a packed list while it arrives":** the test browser can't open Brotli, so it is lent an opener that gives the start three pieces of 8 KB late, as the owner's iPhone does (L-0229).
- **"From then on the page asks for the plain list":** the next project's list, opened on the same device after the first page was closed.
- **850 KB and 6.5 MB** are 850,000 and 6,500,000 bytes, each tried a little over and a little under.

## The lent opener, and what it costs

The test browser can't open Brotli by itself (its version 158 holds only Inflate and Deflate for this), so it is lent an opener. It should cost the page what a phone's own costs, **no more and no less**. Changed on 28 December 2026, before any time was taken with it, but after three medians had missed with a trip for each piece, and passed in the Builder's trial with one trip and no unpacking charged:

- **No more:** each piece of the first 128 KB made a trip from page to Node, and a piece was as small as the line's chunks: about 42 trips an opening on normal and 82 on weak (the first set of times). They are now one a file, plus S-033's at the end. A phone makes none. The text still comes no earlier than its bytes and three pieces more.
- **No less:** Node does the unpacking, on a processor that isn't slowed. So the page is kept busy for the phone's own work: 4 times what Node takes for that file, the median of five on the same machine, each chunk for its share of the file as it comes in. Before, this was left out, in the desk's favour: by the Reviewer's sums at most about 0.5 s on Service-Desk's grey, 0.15 s on its whole list and 0.05 s on first rows.
- **Still against the desk:** the two trips a file, Node's own unpacking within S-033's, and the text after the first 128 KB, which waits for the whole file where a phone goes on handing it over.
- **Not known:** how long a real iPhone takes. "4 times slower than this machine" is S-027's rule for the page, used here for the unpacking too.

`S037_PIECES=1` before s037-measure.mjs gives the opener as it was, for both sets of times side by side on one machine and one day. A figure from one is not to be set beside a figure from the other without saying so.

## The proof

s037-standin-maker.mjs is today's maker with the packed files put behind it. `S037_MAKER=<that file> node --test tests/acceptance/S-037/s037-maker.test.mjs` should pass, and `S037_FAULT=` each of `cut`, `no-block`, `each-two-minutes` and `quiet` should be caught. Run on 27 December 2026: 13 of 13 without a fault, and each of the four caught.

The lent opener looked at its limit of 128 KB once for each chunk, so a finished file handed over in one chunk went to Node wholly in trips of 8 KB, and AC1's times came out too long. Mended on 27 December 2026. With the opener as it was, one of the four tests then in s037-opener.test.mjs fails, the long file's, and three pass.

## Not held here

- "Nothing is merged or deployed in any project until all three pass": a rule for the work, not for the code.
- The promise at 80 seconds and 12: the sign stands for it.
- The owner's iPhone itself.
