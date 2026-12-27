# S-039: the locked checks

Written by the Check author from specs/S-039.md (frozen 2026-12-27), before any work exists. Run: `node --test tests/acceptance/S-039/`, or one file at a time; the files run one after another. They open the real desk in Chromium at 390 by 844, on S-031's phone and S-030's sample pull requests. They need no clones. They stand on S-035's finished code.

| File | Holds | On today's code |
| --- | --- | --- |
| s039-grey.test.mjs | AC1's measure: five pushes on a normal signal, beside the page without a ready-made list | red: from a ready-made list the page never greys |
| s039-lost.test.mjs | AC1, and J1's "GitHub slow, failing" | red: the same |
| s039-offline.test.mjs | AC1, and J1's "the connection gone" | red: the same |
| s039-idle.test.mjs | AC1, ten minutes with nothing new; then one push | **the ten minutes are green,** the push is red |
| s039-join-session.test.mjs | J1: a session file read just after the first grey; a list confirmed in an earlier opening | **the session file is green,** the other red |
| s039-join-pushes.test.mjs | J1: a push in a shut fold, while the last is read, just as the grey ends, while the desk is hidden | red: never greys |
| s039-join-moves.test.mjs | J1: a pull request or a branch moved, main not | red: never greys |
| s039-wash.test.mjs | AC2, and J1's page opened at a step's address and scrolled away from | red: each drawing drops the mark |

`join-test: S-039/J1` stands in the six files that hold a case of it, and in run.cjs.

Added after the build's design review, which found a second grey these checks had let through:

| File | Holds | On the first build, b5b1cedb |
| --- | --- | --- |
| s039-after.test.mjs | AC1's "once for each push" and "nothing new, no grey", after a push: the next two reads of the branches, whose list shows main at the commit already read and drawn; and the push's own grey, which stays until the list is built again | **the two reads are red:** the first greys the page for some 40 ms. The push's own grey is green |
| s039-after-moves.test.mjs | what that read must still grey for: another branch moved; and main moved again, found there first: one grey for that push, from then until main is read or at the check of main, not two and never none | the branch is green, **main found first is red:** it greyed twice |

**Why the first is a fault, by the plan's words:** "a check that finds main, its branches and its pull requests unmoved greys nothing, not for one picture". That read finds main where the page has it, and nothing else moved. The page without a ready-made list greys there too, but "Once for each push" is said of the page itself.

## What can't be red today

The ten idle minutes and the session file ask that no grey comes. Today none ever does after the first, so they pass. They are there for the mend: the simplest one, to grey whenever the read is not whole, turns the session file's case red. Each proves its setting, so it can't pass by trying nothing: the idle page asked for main once a minute, and the session file did land and did make the page build its list again. A push after the ten minutes must grey, so a page that never greys doesn't pass the idle file as a whole.

## Where the plan's words needed a reading (the Check author's)

1. **"Within half a second of that page."** The two pages ask at different seconds of the minute, so each page's time is counted from the answer that tells it of the push.
2. **"The middle of five"** is named for the end of the grey alone. The start is read at it too: one slow moment would settle a single push.
3. **"The first grey goes as soon as today."** Only its order is held: it goes while the session file is still out. Its seconds stay with S-027's checks.
4. **"A push just as the grey ends."** Main is asked for once a minute, so the page hears of that push at its next check, not at that very instant. In the same way a push made "while the last one is still being read" is told once that reading is over.

## What a page's grey waits for

A page isn't drawn when it is told of a push. It is drawn when its own reading ends, when another project's check ends, or when a wait has lasted 15 seconds. So if nothing else draws them, both pages grey only when the reading ends, 1.2 to 1.4 seconds after being told on a normal signal, and for some 40 ms; and when GitHub gives no answer, only after 15 seconds. That is so without a ready-made list too, and the plan's measure is that page. But it leaves to chance which of two pages is drawn first. So in s039-grey and in the held case, one other project's answer is given to each page 0.2 seconds after it is told of the push, and both are drawn then. The half second is judged on that. The words are read from every drawing, not only every picture, for a grey of 40 ms may be in none.

## How the times are counted

- **Two pages, one desk, the same pushes.** The first is opened before there is a ready-made list, the second after one is put on its release. Each is a phone of its own.
- **Each page's times start when it is told of the push:** the first answer it gets that holds the new commit (or the pull request's new title, or the branch's commit). Both ask the same desk, so both are told at the same step of their work.
- **The start and the end are read at the middle of five.** What is compared is the middle of the one page's five and the middle of the other's.
- **A normal signal** is S-027's: 9 Mbit/s and 170 ms. GitHub answers in 200 ms, a tree in 400, GraphQL in 600. From the question that tells a page of the push its clock runs at the wall's pace.
- **"Can't read since" and "slow"** are counted on the page's own clock, which runs at 3 to 5 times the wall's there. The 15 and 30 seconds are the page's own timers.
- **The page's timers follow the clock.** S-028's phone replaces the page's `Date`, `performance.now`, `setTimeout` and `setInterval`, and S-031's lets a wait already begun follow a change of pace. The idle file proves it by what the page did: its checks 45 to 90 of its own seconds apart, at least eight in ten minutes, a round of branches read again and no question given up. An interval begun at the fast loading pace keeps that pace; it can only make the page draw more often.
- **Every drawing is read, not only every picture.** A mutation observer reads the grey and the marked rows as soon as a drawing is done, and a second reading follows each picture. So a grey or a lost mark that no picture shows is still found.

- **Whether the grey outlasts the build is judged by what is on the page, not by a time** (s039-after, changed on 27 December 2026). In every drawing without grey after the push's grey, the page has every list it asked for, and the push's own step is on it. Before, the grey's end was held against a mark stamped once the page was done with the message, which is after the drawing it led to, with 5 ms of room: a busy machine stretched that to 10 and the check went red on a right page. There is no room now: a grey gone one drawing too soon is red.

## What "the mark comes with the drawing" is held to

After each drawing exactly one row carries `.is-centre`, and it is the row that carried it before; no background fade begins on any row; and the wash or the ring reads the same in every picture. A mark put back a moment later, in the next picture's step, fails. A mark put back within the drawing itself passes, however it is done.

## The setting comes first

Each check proves that what it tries did happen, or fails as "the setting": the page was told of the push, its words changed, its checks went out, the fold counted one step more, the row was there to be marked. Nothing is judged twice and no failed judgement is tried again. The test browser now and then opens a page zoomed in (tests/acceptance/S-035/README.md). Such a page is thrown away with its phone before anything is judged, five at most, and every picture notes the zoom: one that isn't 1 fails as "the setting".

## What the page must go on having

The hooks of S-027, S-028, S-030 and S-031, as their READMEs list them: `[data-k="tl-page"]` with `reading` while greyed, `[data-k="tl-list"]`, `[data-event]`, `[data-ahk]` and `[data-row]`, `.is-centre`, `.c-wait` and `.c-bad`, the map's card and its row. The desk's calls are `/api/poll` and `/api/blobs` with the project in the body, and the list is built in a worker that is sent `input.projects`.

## Not covered here

- **How many seconds the first grey takes:** S-027's checks hold it. Here only its order: it goes while the session file is still out.
- **"Without a ready-made list" is the measure and is not judged.** Where it doesn't do what the plan takes for granted, a check says "the setting".
- **Pull requests not read yet, on a page already confirmed.** The desk says so only until its first read of them on that device, and the page is confirmed only after that read. So no page the owner can open gets there. S-027's checks hold it for the first grey; the Builder's desk test holds the rule itself.
- **A person's look at an iPhone.** Chromium stands in for Safari.
- **Other reads than a session file** that come after the first grey, one by one: the idle file holds them all together, from the first drawing that is not greyed.

## The proof

`S039_DESK=right` lays a mend of both faults into src/public/timeline.js, and one of the second grey into src/lib/scheduler.js, as they are served (s039-standin.mjs), and the checks should pass. `S039_DESK=<fault>` breaks one thing, and its check should fail:

| Fault | What it does | Should turn red |
| --- | --- | --- |
| `onlygrey` | only AC2 mended | grey, lost, offline, join-pushes, join-moves |
| `naive` | greys whenever the read is not whole | join-session |
| `onlymain` | greys for main alone | join-moves, after-moves |
| `blink` | greys now and then with nothing new | idle |
| `asof` | says "As of", not "Checking Service-Desk…" | grey |
| `greylate` | greys only from 0.9 s after it could first | grey, lost |
| `endlate` | keeps the grey 2 s longer | grey |
| `early` | drops the grey while the list is still being built | after |
| `soon` | drops the grey in a drawing of its own, just before the new list is put in | after |
| `round` | counts main's tip in the list of branches as news, though the page has read it | after |
| `twice` | greys when the read of the branches finds main moved, and again when main is read | after-moves |
| `mute` | greys nothing for a push the read of the branches found first | after-moves |
| `nomark` | only AC1 mended | wash |
| `marklate` | puts the mark back in the next picture | wash |
| `marktwo` | joins the mark to the address's own | wash, its last page |

Run on 27 December 2026 on S-035's finished code, one file at a time.

| File | Today's code | `right`, three times | Seconds, `right` and today |
| --- | --- | --- | --- |
| s039-grey | red | green | 47, 38 |
| s039-lost | red | green | 72, 72 |
| s039-offline | red | green | 22, 24 |
| s039-idle | ten minutes green, the push red | green | 68, 74 |
| s039-join-session | the session file green, the other red | green | 25, 37 |
| s039-join-pushes | red, all four cases | green | 60, 89 |
| s039-join-moves | red, both cases | green | 34, 72 |
| s039-wash | red, all ten cases | green | 64, 68 |

The two files added later take about 60 and 70 seconds. With `right` each was green each time. On the mended build, a1f43700, both were green three times and the eight others once; a push the branches find first greys it once there, at the check of main.

`early` and `soon` can be laid over the finished build too, c1febc63, and turn s039-after red there; the other names fit only the code before it.

Each fault turned its own check red. With `right`, at the middle of five, the page greyed 0.01 s after the other one and its grey went 0.21 to 0.22 s after the other's. Held, it said "Can't read since" 30 seconds after it.
