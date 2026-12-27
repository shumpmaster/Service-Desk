# S-039: the locked checks

Written by the Check author from specs/S-039.md (frozen 2026-12-27), before any work exists. Run: `node --test tests/acceptance/S-039/`, or one file at a time; the files run one after another. They open the real desk in Chromium at 390 by 844, on S-031's phone and S-030's sample pull requests. They need no clones.

| File | Holds | On today's code |
| --- | --- | --- |
| s039-grey.test.mjs | AC1's measure: five pushes on a normal signal, beside the page without a ready-made list | red: from a ready-made list the page never greys |
| s039-lost.test.mjs | AC1, and J1's "GitHub slow, failing, or the connection gone" | red: the same |
| s039-idle.test.mjs | AC1, ten minutes with nothing new; then one push | **the ten minutes are green,** the push is red |
| s039-join-session.test.mjs | J1: a session file read just after the first grey; a list confirmed in an earlier opening | **the session file is green,** the other red |
| s039-join-pushes.test.mjs | J1: a push in a shut fold, while the last is read, just as the grey ends, while the desk is hidden | red: never greys |
| s039-join-moves.test.mjs | J1: a pull request or a branch moved, main not | red: never greys |
| s039-wash.test.mjs | AC2, and J1's page opened at a step's address and scrolled away from | red: each drawing drops the mark |

`join-test: S-039/J1` stands in the four files that hold a case of it, and in run.cjs.

## What can't be red today

The ten idle minutes and the session file ask that no grey comes. Today none ever does after the first, so they pass. They are there for the mend: the simplest one, to grey whenever the read is not whole, turns the session file's case red. Each proves its setting, so it can't pass by trying nothing: the idle page asked for main once a minute, and the session file did land and did make the page build its list again. A push after the ten minutes must grey, so a page that never greys doesn't pass the idle file as a whole.

## How the times are counted

- **Two pages, one desk, the same pushes.** The first is opened before there is a ready-made list, the second after one is put on its release. Each is a phone of its own.
- **Each page's times start when it is told of the push:** the first answer it gets that holds the new commit (or the pull request's new title, or the branch's commit). The two pages ask once a minute, each at its own second, so up to a minute lies between them that is no part of the plan's half second. Both ask the same desk, so both are told at the same step of their work.
- **The start and the end are read at the middle of five.** The plan names the middle of five for the end alone; one push's start can be late on a busy machine too. The five differences aren't used, but the two middles.
- **A normal signal** is S-027's: 9 Mbit/s and 170 ms. GitHub answers in 200 ms, a tree in 400, GraphQL in 600. From the question that tells a page of the push its clock runs at the wall's pace.
- **"Can't read since" and "slow"** are counted on the page's own clock, which runs at 3 to 5 times the wall's there. The 15 and 30 seconds are the page's own timers.
- **The page's timers follow the clock.** S-028's phone replaces the page's `Date`, `performance.now`, `setTimeout` and `setInterval`, and S-031's lets a wait already begun follow a change of pace. The idle file proves it by what the page did: its checks 45 to 90 of its own seconds apart, at least eight in ten minutes, a round of branches read again and no question given up. An interval begun at the fast loading pace keeps that pace; it can only make the page draw more often.
- **Every drawing is read, not only every picture.** A mutation observer reads the grey and the marked rows as soon as a drawing is done, and a second reading follows each picture. So a grey or a lost mark that no picture shows is still found.

## What "the mark comes with the drawing" is held to

After each drawing exactly one row carries `.is-centre`, and it is the row that carried it before; no background fade begins on any row; and the wash or the ring reads the same in every picture. A mark put back a moment later, in the next picture's step, fails. A mark put back within the drawing itself passes, however it is done.

## What the page must go on having

The hooks of S-027, S-028, S-030 and S-031, as their READMEs list them: `[data-k="tl-page"]` with `reading` while greyed, `[data-k="tl-list"]`, `[data-event]`, `[data-ahk]` and `[data-row]`, `.is-centre`, `.c-wait` and `.c-bad`, the map's card and its row. The desk's calls are `/api/poll` and `/api/blobs` with the project in the body, and the list is built in a worker that is sent `input.projects`.

## Not covered here

- **How many seconds the first grey takes:** S-027's checks hold it. Here only its order: it goes while the session file is still out.
- **"Without a ready-made list" is the measure and is not judged.** Where it doesn't do what the plan takes for granted, a check says "the setting".
- **A person's look at an iPhone.** Chromium stands in for Safari.
- **Other reads than a session file** that come after the first grey, one by one: the idle file holds them all together, from the first drawing that is not greyed.

## The proof

`S039_DESK=right` lays a mend of both faults into src/public/timeline.js as it is served (s039-standin.mjs), and the checks should pass. `S039_DESK=<fault>` breaks one thing, and its check should fail:

| Fault | What it does | Should turn red |
| --- | --- | --- |
| `onlygrey` | only AC2 mended | grey, lost, join-pushes, join-moves |
| `naive` | greys whenever the read is not whole | join-session |
| `onlymain` | greys for main alone | join-moves |
| `blink` | greys now and then with nothing new | idle |
| `asof` | says "As of", not "Checking Service-Desk…" | grey |
| `nomark` | only AC1 mended | wash |
| `marklate` | puts the mark back in the next picture | wash |
| `marktwo` | joins the mark to the address's own | wash, its last page |

**It has not been run yet.** The checks were written with no browser free, so neither today's reds nor the proof has been seen; the timings in the checks may need one tuning before they are locked.
