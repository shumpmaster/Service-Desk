# S-036's locked checks: the gaps left at M7

Written by the Check author from specs/S-036.md (frozen 26 December 2026, L-0228) before any work exists. Not edited once locked; a new spec supersedes them.

**Run:** `S018_CLONES=<folder> node --test tests/acceptance/S-036/` from the repository root, Node 22. One file after another, about 7 minutes on today's code and longer on a right desk; only s036-look.test.mjs opens a browser. The folder holds clones named `Service-Desk` and `Model-Lab`, with `origin/main`. Without it s036-real.test.mjs fails and says so, and s036-job.test.mjs reads Service-Desk's workflow alone. The private project is never read, here or in a sample.

## What each file holds
| File | Holds |
| --- | --- |
| s036-sessions | J1, AC1: 24 hours, handed over, opened again, sittings, the newer keys; in the reader, the phone's list and home |
| s036-words | AC2, AC3, AC4: recorded words, the freeze's date, outcomes, openers, sessions, review rounds |
| s036-checks | J4, AC5: the words and tags of checks and deploys, their place, the key's line; what the maker reads and leaves out |
| s036-file | J4, AC5: the server's third part, when it is asked for, the limits, a bad file, a stopped project, addresses |
| s036-bell | AC5: what rings, what doesn't, and Mark as seen |
| s036-list | J2, AC5, AC6: library facts, branch commits, every pull request, an older list brought up to date |
| s036-job | J2, J4, AC5: the workflow's starts, queue, rights and files, by GitHub's own expressions |
| s036-home | J3, AC7: home's strips, the calm line, the portfolio's page |
| s036-leave | AC6, J2, S-027 AC2: a list once whole stays whole: its page left and opened again, a pull request changed while main stands still, the desk of before in between |
| s036-look | AC5's table on the screen, light and dark: tags, the row, an opened step, the map, the pointer, the grey |
| s036-weekly | AC8: the weekly comparison names what the desk doesn't know |
| s036-real | AC8: 0 of the named faults left in Service-Desk's and Model-Lab's real histories |
| s036-standin | The stand-in for GitHub answers as GitHub does (the forms were read there on 26 December 2026) |

Rows are found by `data-event` alone, never by their neighbours or parent, so S-035's cards change nothing here. The steps of an opened fold stand beside their row, in the part named for it (`data-k` "tl-rolls <event>"); they are read there and never counted as rows.

## What the Builder provides
The plan leaves these open; the checks fix them.
- **The small file's maker:** `node src/tools/ready-checks.mjs --project <owner/name> --clone <dir> [--before <the small file before>] --stop <stop record> --now <RFC 3339, taken before anything is read> --run <id> --out <dir>`. It writes one `<version>-checks-<run>.json.gz`, or nothing where the stop record stops the project. Gzipped JSON with `project`, `version`, `run`, `made_at` and `part: "checks"` at the top; the rest is the Builder's own.
- **What it reads:** GitHub by `fetch`, at `$GITHUB_API_URL` and `$GITHUB_GRAPHQL_URL` with `$GITHUB_TOKEN`; at most 40 requests, all reads. REST and GraphQL are both answered; a form the stand-in doesn't know fails as "the setting", not as the maker's fault.
- **The server:** `/api/ready?project=&version=&part=checks[&run=<the run held>]`. 200 with the bytes and `x-ready-run`, `-size`, `-sha256`, `-uploader`, `-made`, `no-store`; for the same run a status from 200 to 399 with an empty body, after 1 request to GitHub; else at most 3.
- **On the release:** the label is `<run id> <RFC 3339>`, as the sets' is; the uploader is the job's account.
- **In the workflow:** the second job knows a small file is handed on by an output of the first whose name holds "check" or "small".
- **On the page, as today:** `data-roll` for a fold's button, `data-k` `tl-rolls <event>` for its opened steps, `data-k` `tl-project-<project>`, `tl-calm` and `tl-branch-map`, and a strip that ends in "now".

## Red today, green after
On 5cb63e43, each file run alone. "Green today" are guards and proofs of the setting; they stay green.

| File | Red today | Why | Green today and after |
| --- | --- | --- | --- |
| sessions | 6 | "Running" for good; sittings and the newer keys | 0 |
| words | 12 | "Unknown" and "not recorded" over a word; rounds with no step | 0 |
| checks | 12 | no such words, no maker | 0 |
| file | 14 | the server knows no third part; the page asks for none | 0 |
| bell | 4 | nothing rings for a check | 1: an ordinary commit rings |
| list | 6 | no facts, branch commits or older pull requests in the list | 1: a branch rebased, merged or deleted |
| job | 6 | the workflow as it is | 1: this check's reading of expressions |
| home | 17 | home asks for no list; the calm line's old words; the portfolio's page has no steps | 1: a project not read is never quiet |
| leave | 3 | home has no strip; a later opening reads no closed pull request again | 2: the page left open a day; the desk of before in between |
| look | 4 | nothing of the small file is drawn | 0 |
| weekly | 1 | the report names none | 0 |
| real | 7 | the counts of the plan's Facts | 3, all Model-Lab: frozen specs, outcomes, review rounds |
| standin | 0 | | 2 |
| **All** | **92** | | **11** |

One part of a red test is green today and would hide it: main 0, 1 and 50 pushes ahead gives the same steps already, and is red only because a review round has none.

- **s036-job stays red until the workflow changes are in.** They are outside the Builder's lane, one owner's yes for each project; Model-Lab's is read from its clone.
- **The small file has no maker today,** so a placeholder is put on the release, and those checks fail on what the owner would see: no such words, no request for it.

## Older checks changed with these
The owner's yes covers the ones the plan names (specs/S-036.md, "Locked tests that must change").
- **S-018/d2-j15-at-work:** its session must read as at work, so a copy with a helper's line two hours before the read stands in; the real one, silent for 30 days, is now checked as not at work. **S-018/d2-j17** takes the same copy. d2-j3, S-020's d2-j17 and S-028's s028-atwork were run first and stand.
- **The locks between copies hold:** S-019's, S-020's, S-023's and S-024's ledgers, which compare the copies of S-018's checks line by line, pass after these edits.
- **S-018/s018-ac1-8-event-record:** a merge's outcome; a review's after blank lines.
- **S-027/s027-job:** what may start the job, its queue, its rights, and a branch's commit messages.
- **S-027/s027-pulls:** the oldest pull request of all, skipped until now, runs. Its lines 62 to 69 pass as they are.
- **S-030/s030-lanes:** the skipped one runs, and now holds the plan's "Map: no mark".

- **Named by S-037, not by this plan:** S-033/s033d-job.test.mjs:35 knows only today's outputs of the first job, so it can't read a workflow that hands on a small file. It changes with S-037's checks; both plans go live together.

- **Older checks that these rules turn and the plan doesn't name,** changed on the owner's "Yes to all recommendations" of 26 December 2026 (L-0230): S-018/d2-t11.mjs:82 and :104, S-027/s027-count.test.mjs:99-101, S-027/s027-jumps.test.mjs:66-74, S-031/s031-screens.test.mjs:17-22, S-032/s032-wrong.test.mjs:34 and S-034/s034-ready.test.mjs:21-34.

## The proof
- **s036-look:** a stand-in drew the plan's folds on today's page. The right one passes; red tags drawn grey, a failed step without its band, a coloured row, a pushed-down page, a mark added to the map and words drawn while the list is grey are each caught.
- **s036-job:** a workflow written by the plan passes all 7, and S-027's changed job check. Caught: one queue for every start, a fork's run let in, and old small files kept. `S036_WORKFLOW` names another file to read.
- **s036-real** counts what the plan counted: Model-Lab has no frozen spec without its step, as the plan says.

## Mended when the data side and the page were built
Ten faults of the checks, none of the plan's rules changed. Run on the Builder's data side, s036-list, s036-words and s036-real are green.
- **An opened fold was read in the row alone,** but its steps stand beside it (s036-desk, s036-look, s036-file, s036-checks). Caught with it: a fact, a commit or a round left out or not folded, and a round with the wrong state.
- **The sample's merges held none of their branch's files,** which Git never makes, so S-012 came to main only with a later rewording (s036-repo). Caught: S-012 frozen on the branch's day, on the rewording's, or never.
- **A folded round was looked for by its outcome's words.** The plan asks for a step; the reader's check holds the outcome (s036-words).
- **A step's source may be `path:line@commit`,** where one file holds several rounds (s036-real). Caught: either of those two files without its steps.
- **The page's clock was called as a function** where it is a number (s036-file, "about 10 minutes after main has moved").
- **A merge whose commit isn't in the sample** got no outcome, though its pull request, which names it, is there (S-018/d2-t11).
- **The answers a check gave in the server's place never applied:** a comment had swallowed their line (s036-desk). So home's three failed lists were in fact served. Caught: a failed list whose strip is drawn, or says "Checking…" for ever.
- **Home's sample held ten open pull requests,** which wait on the owner, where the checks take the project as waiting on nothing. They are drafts there now (s036-home).
- **A session without a name** was looked for by other words than its own start line holds (s036-home). Caught: that session left out.
- **A checked page was known by the words "as of",** which a page still greyed says. It is known now by "Now", when it was read, and no "As of …, checking". A check is added: the strip stays grey while its opened page hasn't checked the list (s036-home). Caught: a strip no longer greyed.

The faults were planted in the list, with the page held at its first draw: the phone works the list out again from the records within seconds, and so mends a list that is wrong alone.

## After the Reviewer's first look at the build
Three faults it found had no check; s036-leave has them, each red on 9f884460.
- **Leaving a page** lost its older pull requests at home, on the bell, back on the page and in what the phone kept. The same check is green where the page is never left. Caught too: a strip one mark short.
- **A pull request renamed or closed while main stands still:** never told. Green where main moves with it.
- **A list the desk of before had kept:** that desk is the real one, taken from main at 4ac894ea and run on the same phone (s036-then.mjs). Green without it.

## Not held here
- AC8's seconds and the day's requests to Cloudflare: the Reviewer's timing and count.
- The merges' outcomes taken from pull requests on the real records: the clones hold no pull requests. s036-words holds the rule.
- "Greyed" for home's strip means only that it is drawn otherwise until its page has checked it; how is the Builder's and the Design reviewer's.
- A project not read: it is never counted among the quiet. S-020 AC54 lets no calm line stand while one can't be read, so there are no words for "not known" to hold.
