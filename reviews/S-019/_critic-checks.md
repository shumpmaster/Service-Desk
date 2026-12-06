# S-019's locked checks: the Critics' verdicts, round 1, parts 1 and 2

*Recorded by the Chief of Staff (session_01QBwHGHsN2Jf15LUEhKnRUj), 5 December 2026: two fresh Critics' returns, verbatim, on docs/briefs/P-005-S-019-critic-checks.md, reviewing build/check-author/S-019 at 5ec656f9. Both parts FAIL.*

## Part 1 (the supersession and the standing tests)

**Critic, S-019 locked checks, round 1, Part 1 (the supersession and the standing tests)**

For the owner, in plain terms: most of Part 1 is sound. The runner works. Every old S-018 test the spec names as changed is switched off and replaced by an S-019 copy, and each switched-off test names the file that replaces it. I found no old test switched off that the spec says should keep running. No old test that reads the moved weekly count still runs. The address copies move every address under `#/t/` and change nothing else. The experiments test (J11) and the operating-notes test both pass now. One line the spec changes was never carried over. The spec says the shared sample of real waiting steps used by the alert tests must now include a real hold card, because Service-Desk's main branch has one. No S-019 test supplies it. So an alert sender that silently drops hold cards would still pass every check. That gap blocks this round. The other findings are small: wording slips, a self-check with two holes (I checked the gaps they leave by hand and found nothing slipped through), and one option in the adapter contract that the old count tests would reject.

Verdict: FAIL
Outcome: One line the spec changes, d3-README.md:38 (the sample steps gain a real hold card), has no S-019 counterpart, so the alert checks would pass a sender that drops hold cards; everything else in Part 1 holds.

**Findings**

**K1-A (blocking: would pass a build that breaks its line).**
- **What is missing.** specs/S-019.md:727 changes the contract line d3-README.md:38: `cases/d3-steps/`, "real steps of all six kinds" → nine, "where main holds one; a hold card does, SD-F02". S-018's cases cannot be edited, so S-019 needs its own steps case or added steps. None exists.
  - s019-j5-alerts.test.mjs:32 still reads S-018's `S018-D3-steps`, which has no hold entry.
  - The J5 chain (s019-j5-alerts.test.mjs:39-46, :82) adds deploys and the portfolio card, but no hold, merge or missing card.
  - README.md's supersession table (:48-67) and its moved and standing lists (:69-71) never mention d3-README.md:38.
- **Why it matters.** J4's alert route filter (specs/S-019.md:659) "adds no entry, changes no field and leaves every other kind as it is". With no hold entry in any alert-run chain, a route or sender that drops `hold` entries, or sends them more than once, passes.
- **Fix for the Check author.**
  - Add a real hold-card step: Service-Desk's queue/ci-hold-36132341d06c.md entry, which J4 already lists in cases/j4/S019-J4-sd-hold-open.
  - Either add it to an S-019 steps case, or put it into the J5 chain directly. Assert it is sent once and appears in the next run's `notified`.
  - Record d3-README.md:38 in README's table.
  - The spec asks only for kinds "where main holds one", so a merge card and a missing card are optional, as marked samples.
- Part 2 (J5) may raise the same point from its side.

**K1-B (non-blocking; README open point S19-6).**
- **The conflict.** README.md:32 lets `wait-count` list the three new kinds "either in `waits` (`timed: false`) or in a list `apart`". But the standing tests d3-ac40-wait-count.test.mjs:39 and d3-ac40b-wait-count.test.mjs:92 reject any kind outside the six in `waits`. specs/S-019.md:742 and :744 say both tests stand, and README:80 says their windows hold real hold cards.
- **Effect.** Taken as a whole, the suite accepts only `apart`. A Builder who follows the contract's first option fails standing tests.
- **Fix.** Pin the contract and S-019's AC40 check to `apart`. That matches :469's "listed apart" read together with :742's "stand".
- **Question for the Chief of Staff,** only if the Check author holds that :469 leaves `waits` open: then this is a spec gap (two locked statements that cannot both be met by a `waits` build) and needs a ruling.
- This overlaps Part 2 (the AC40 case and the contract).

**K1-C (non-blocking; s019-ledger.test.mjs holds less than it says).**
- **Hole 1, an unmoved address can slip through.** :90 exempts any line matching `/#\/['`]|'#\/'|`#\/`/`. So `{ address: '#/' }` left unmoved in a copy would pass. The line diff at :86 applies `fromT` first, so an unmoved line also equals S-018's.
- **Hole 2, no "no more" check.** Nothing checks the opposite direction: that each superseded `at` holds at least one cited line, or reads one through `via`. A test superseded without cause would pass.
- **Checked by hand.** I grepped every `s019-d*` copy and read the s019-j13 copy: no address is left outside `#/t/` anywhere but header comments. I walked every SUPERSEDED entry against CITED: each superseded test holds, or reads, a cited line.
- **Fix.**
  - Narrow the exemption to lines below the own-checks marker or to comment lines.
  - Assert that every `at` span contains a CITED line or a `via` line.

**K1-D (non-blocking; README completeness).** :727 also names the contract rows d3-README.md:85 and :124 (the J4 test's "each of the six kinds" → nine, its samples gaining hold, merge and missing cards). README:71 covers them only as "d3-README.md's other lines read with S-019's additions". **Fix:** name them in the table against s019-j4-waiting.test.mjs. Whether that test holds them is Part 2's.

**K1-E (non-blocking; text slips).**
- **ac45 header.** s019-d3-ac45-notes.test.mjs:5 says the ledger "allows exactly :33 and :34 to differ", but the ledger's HAND (s019-ledger.test.mjs:69) is `[32, 34]`, and :32 (the title) and :34 are what differ. Fix the comment.
- **README failure count.** README.md:14 says "Three of S-018's standing checks fail here for S-018's own reasons". The log shows five: four AC40 cases plus the AC61 census. Fix the count.
- **Rubric.** checks/S-019/review-rubric-d3.md:5 also changes D3-R12's heading citation and its "Test:" pointer, besides dropping "and AC41's". The pointer change is needed, since the old second test is superseded, and the meaning is unchanged. But :730 says "the rest of :29 standing", so the rubric's preamble should say the pointer changed. Its "(each word and step is named)" now spans two files; say which file holds which.

**What holds (checked)**
- **Runner and skips** (run.cjs, package.json, s019-hooks.mjs, s019-node-test.mjs).
  - The hooks redirect only modules under S-018/, and only `node:test`, `./d2-lib.mjs` and `./d3-lib.mjs`.
  - The shim skips by the line of the `test(` call, with an optional name pattern. Every skip message names its S-019 file and spec line, or says "moved".
  - The log has 79 skips: 72 "superseded", 5 "moved", and 2 that are S-018's own (J17 at log :1670, J8 at log :6759). No standing test is skipped.
  - The d3-ac38 skip matches only "kind unseen-count".
  - The d3-ac57 loop tests at :25 and :40 skip all 7 cases each; s019-ac57 runs S-018's cases again.
  - d3-ac41 is left out whole.
  - The J9 tests at :110, :115, :120 and :123 are skipped. S-019's d3-lib keeps a throwing `unseen` so that S-018's :10 import still loads.
- **Supersession against :720-744.** Every cited line falls inside a superseded or moved test, a listed non-test line, or a d2 test whose addresses come only from d2-lib. I confirmed by grep that the only `#/` literals in S-018 are in superseded tests, d2-lib, or the d3-j6 test at :102-115. So no standing test opens a `#/` address, and none reads the moved weekly count.
  - d2-ac12: :190 is limited to the six kinds and :193's sample adds the three, as :732 says. The cases at :153-154 change for that (S19-4).
  - J11: E1 must name S-019 and E2 S-018. I checked experiments/P-005-E1.md line 3 and lines 13-30 in the checkout. S-018's :32 and :68 stand.
- **Copied helpers.** d2-lib.mjs differs from S-018's only at :13, :39, :66 and :184-186. d3-lib.mjs differs only at :13, :16, :72-77, :80-87, :94-96 and :207-216, plus the insertions S19-11 discloses. Ledger results ok 500-501.
  - The added check that a merge card is named by its step follows J4 at :659 ("by the card's step").
  - J4's "whatever its name's form" for portfolio cards sits beside a `card` id rule that S-018 left unchanged and :727 does not reopen. It is not a Part 1 fault; the Part 2 case uses S-009's form.
- **J13 and AC9.** s019-j13 opens `#/` and `#/p/<name>` as the core pages, checks that core addresses never land on the timeline, checks that `""` and `"#"` land on `#/t/`, and checks that the timeline's link opens `#/`. All faithful to :668, :742 and the owner's answer 35 (decisions/questions/P-005-s019-stop-and-open.md:37).
- **Markers.** S-019/J13 (s019-j13:5) and S-019/J11 (s019-j11:1) are present, as are every other marker :742 names (J4, AC20, J6, AC62, AC63). The copies also keep S-018's markers (J13, J14, J7, J17, J6), which do no harm.
- **Privacy.** No personal e-mail address in any S-019 case file: only `redacted@invalid`, `noreply@github.com` and `orchestrator@agents.invalid`.
- **Real-on-real.** Part 1's copies run S-018's real cases unchanged. Of the cases/j4 cases Part 1's tests read, I opened S019-J4-pf-card: it is marked ALTERED with its sources named. The portfolio has no queue/ at today's tip, which agrees. Part 2 samples the rest.

**Open points in Part 1's scope**
- **S19-1 and S19-2:** the tests' markers match :742. Both are about the joins check and the spec, not about the tests.
- **S19-3:** faithful; not a spec gap.
- **S19-4:** faithful, and required for :193's sample to reach the three kinds. It is a small drafting gap (the section did not name :153-154) that needs no owner question; the Chief of Staff may record it.
- **S19-5:** faithful (tests/desk/** is in the areas). It is a drafting gap for the Chief of Staff to note, not one for the owner.
- **S19-6:** see K1-B.
- **S19-11:** faithful to J4 at :659.

**Six-part contract**
- **changed (by file):** none. Read-only review.
- **why:** the brief /home/user/Service-Desk/docs/briefs/P-005-S-019-critic-checks.md, Part 1: check that the supersession against specs/S-019.md:717-744 is sound and would catch a broken build.
- **verified (command + output):** I have no shell. I read every Part 1 file in /tmp/claude-0/s/792818640184/scratchpad/wt-review/tests/acceptance/S-019/ (run.cjs, package.json, s019-hooks.mjs, s019-node-test.mjs, s019-supersede.mjs, s019-ledger.test.mjs, d2-lib.mjs, d3-lib.mjs, the six s019-d2/d3 copies, s019-j13-addresses, s019-j11-experiments, README.md) and checks/S-019/review-rubric-d3.md, against their S-018 originals and spec lines :659, :666, :668, :717-744 and :469. In /tmp/claude-0/s/792818640184/scratchpad/s019-checks-log.txt: the ledger passes (ok 500-504), S-019's J11 passes (ok 452-458), and the 79 skips break down as 72 superseded, 5 moved and 2 of S-018's own. Grep found every `#/` literal in S-018 and the copies, every `join-test:` marker, and every case e-mail address.
- **undone:** I did not judge whether Part 2's superseding tests (j4, j5, j6, ac57) hold everything of the S-018 tests they replace; that is Part 2's. I sampled one Part 2 case only (pf-card).
- **needed outside its surface:** the Check author fixes K1-A (blocking) and K1-B to K1-E.
- **open questions:** K1-B, for the Chief of Staff, only if the Check author holds that :469 permits listing the three kinds in `waits`.

## Part 2 (the new behaviour)

**Critic: S-019 locked checks, round 1, Part 2 (the new behaviour)**

In plain words: most of the new checks are sound. Three would grade a build wrongly.
- **The fifth-project alert check (AC62) would fail a correct build.** The records it borrows for the fifth project still hold a "held loop" card, and no governance run is handed for it. Under S-019's own rule the alert job must send that card, but the check expects an exact list that leaves it out.
- **The phone-alert check (J5) lets every pull-request notice drop its title.** The spec allows that only for a pull request opened by an outside author.
- **The card check (AC57) wants the card's one-line description to be exactly "a held loop", in lower case.** A card that writes "A held loop." meets the spec and would still fail.

Each fix is small. The other findings are non-blocking, plus questions on four of the open points (S19-5, S19-6, S19-8, S19-10) that are gaps in the spec, not faults in the checks.

Verdict: FAIL
Outcome: AC62's expected list leaves out a hold card that S-019's J4 rule lists on its own records, so the check fails a correct build; J5 and AC57 each grade one line more loosely or more strictly than the spec says.

### Findings

**K2-A (blocking: fails a build that meets the spec).**
- **Where:** tests/acceptance/S-019/cases/ac62/S019-AC62-five.json:24-30 (`expect_fifth`) and :4 (`now` 2026-12-03T18:00Z), read by s019-ac62-fifth-project.test.mjs:53-54 and :84 with exact equality.
- **The fault:** the fifth project is built from S-018's cases/d3-j4/S018-D3-J4-sd-2026-11-17.json (main 02e5c964, :8). That case's files hold `queue/ci-hold-36132341d06c.md` (:138, the only hold card), and its `runs` is `[]` (:410), with nothing in `not_got`.
  - J4 (specs/S-019.md:659) lists "the newest hold card … open until the latest governance run on the default branch's head concluded success". With no run, a correct build lists `ci-hold-36132341d06c` for the fifth project.
  - AC62 (:429) then requires "one named notice for each step of that project on the waiting list", so the hold card is sent. `sent(b, fifth)` is no longer equal to `expect_fifth`, and both AC62 tests fail.
  - A second risk: `expect_fifth` copies only what S-018's case expected present at its own `now` (2026-11-17T06:00Z), but the check runs at 3 December, and S-018's expectation lists are not complete lists.
- **Fix (Check author):** take the expected set from the same adapter's `waiting-list` run on the fifth project's records at the same `now`, with J4's alert-route filter applied. That is exactly AC62's "each step of that project on the waiting list". Then keep the check that a question, a decision card and a pull request are among the steps sent. At the least, add `ci-hold-36132341d06c` to `expect_fifth`.

**K2-B (blocking: passes a build that breaks its line).**
- **Where:** s019-j5-alerts.test.mjs:176 skips the title check for every `pull request`. README.md:28 writes the same exception into the contract: "its `title` but for a pull request".
- **The spec:** J5 (:660) says each notice "names it (its `name` and `title`, AC53's words)". The only exception is J4's (:659): "The sender's leaving out an outside author's pull-request title (src/lib/waiting.js:105-106) changes how a step is worded".
- **The fault:** a build that drops the title from every pull-request notice (for example `pr:66`) passes.
- **Fix:** require the title on a pull request's notice unless the case marks its author as outside. Have one case with an owner- or agent-authored pull request and one with an outside author. Narrow README.md:28 to match.

**K2-C (blocking: fails a build that meets the spec).**
- **Where:** s019-ac57-card.test.mjs:56 compares `norm(p.kind_line)` to "a held loop", "a merge to do by hand" or "a card that went missing" exactly and case-sensitively (cases/ac57/S019-AC57-*.json, `expect.kind_line`).
- **The spec:** AC57 (:425) asks for "one line in plain words on what it is, in the desk's own words, 'a held loop' …". It quotes the words but fixes no case or punctuation, and a card line in sentence case ("A held loop.") meets it.
- **Fix:** compare without regard to case and to a trailing full stop. Alternatively, say in README.md:31 that `kind_line` carries the desk's words exactly as quoted, whatever the card draws.

**K2-D (non-blocking).**
- **Where:** s019-ac62-fifth-project.test.mjs:69-71.
- **The fault:** AC62 asks for "none of the fifth project's step ids, titles or name in the run's clear log". Titles are only reached indirectly, by splitting each notice's `words` on " — " or a new line and keeping pieces of 12 or more characters. A build whose notice joins name and title with ": " and leaks the title into the clear log passes.
- **The fault (2):** :61-65 also never checks that the fifth project's notices name their step in `words`.
- **Fix:** collect the fifth project's titles and paths from a `waiting-list` run on its records (as in K2-A) and add them to `bad`. Apply J5's `words` check (s019-j5-alerts.test.mjs:175-176) to the fifth project's notices.

**K2-E (non-blocking).**
- **Where:** s019-j5-alerts.test.mjs:58, :76.
- **The fault:** "a sealed record whose signature does not match" is made by flipping the middle character of the artifact string. That assumes every character sits under the HMAC, which J5 (:660) does not fix. Under an artifact framing with an unsigned region, a correct build could open the record and fail s4.
- **Fix:** make the mismatch a real one: open the earlier artifacts under a different `state_key`, or produce them under one. That makes no assumption about the format.

**K2-F (non-blocking).**
- **Where:** s019-j4-waiting.test.mjs:115-117.
- **The fault:** the check that "a merge card and a missing card hold up what a decision card of their item would" (J4, :659) is skipped silently when `P-004-dor-fail-1` is not on the found case's list. cases/j4/S019-J4-sd-missing-card-found.json:1503-1511 never asserts it is there.
- **Fix:** add `P-004-dor-fail-1` present to that case's `expect_waiting`, and fail when either entry is missing. A merge card's `holds_up` is not checked anywhere; adding it is optional.

**K2-G (non-blocking).**
- **Where:** s019-j4-waiting.test.mjs:158-181 and README.md:27 (core rows `{ project, id, kind, name }`).
- **The fault:** AC20 (:418) compares "the same steps, states and count". The test compares steps, order, kind, name and count, but no state.
- **Fix:** add `state` to the core rows and the timeline rows in the contract, and compare it.

**K2-H (non-blocking).**
- **Where:** s019-ac63-probe.mjs:19-28.
- **The fault:** whose read it is gets decided from `new Error().stack`, under Node's default limit of 10 frames.
  - A read the shared code makes through about 7 or more Node internal frames loses the shared code's frame and goes unrecorded.
  - If the limit is raised, Node's CJS loader, which calls the public `fs.readFileSync` for a `require()`d file, would be blamed on a CommonJS shared file (the test expects CJS: :102-104).
- **Fix:** set `Error.stackTraceLimit = Infinity` in the probe, and do not count a read whose stack passes through a `node:internal/modules/` frame between the patched call and the shared file's frame.

**K2-I (non-blocking; question for the Chief of Staff).**
- **Where:** s019-ac62-fifth-project.test.mjs:75-87 and README.md:29.
- **The fault:** AC62 (:429) asks for a case where "the run reads the fifth project through the key's read path, handed sample responses". The `alert-job` kind hands already-read project entries, or `{ "status": 404 }`, and carries no read key. So a build that still read with the workflow's own token would pass.
- **Question:** is a 404 at the adapter level, turning into a `read: false` line and a send on the next run, an acceptable reading of "the key's read path"? Or should the case carry the key and hand responses by credential?

**K2-J (non-blocking).**
- **Where:** s019-lib.mjs:97.
- **The fault:** for array-valued pull-request records it keeps any item whose first 400 JSON characters contain "473", which also matches a sha or a time. It is not reached on today's data (all three are objects keyed by number).
- **Fix:** match the pull request's number field exactly.

**K2-K (non-blocking; spec gap for the Chief of Staff, S19-6).**
- **Where:** s019-ac40-new-kinds.test.mjs:74 reads the three new kinds in `waits` (untimed) or in `apart`. This is faithful to AC40 (:469, "listed apart").
- **The gap:** S-018's d3-ac40-wait-count.test.mjs:39, which :742 says stands, rejects any kind outside six in `waits`, and its windows hold real hold cards. So only `apart` passes the whole suite. The spec decides this through a standing test rather than saying it.
- **Question:** should the owner confirm `apart`, or should d3-ac40:39 be named among the tests S-019 changes?

### Open points in my part
- **S19-1 and S19-2:** the join markers match the joins :742 names: `S-019/J4` and `S-019/AC20` (s019-j4-waiting.test.mjs:1-2), `S-019/J5`, `S-019/J6`, `S-019/AC62` and `S-019/AC63`.
- **S19-5:** the interim reading (S-018's adapter path) is faithful. It is a small spec gap (the spec names no S-019 adapter), for the Chief of Staff.
- **S19-6:** see K2-K. The check is faithful; this is a spec gap.
- **S19-7:** faithful. Each sample or altered case says so. On the samples I checked, the alteration changes only what it says.
- **S19-8:** faithful. No form is fixed for a batch 1 block in a status file. This is a spec gap for the Chief of Staff: AC57's "then with them" cannot reach a missing card.
- **S19-9:** faithful. s019-j5-alerts.test.mjs:120 tests the current pair and :123 tests by id, so an old pair is neither required nor forbidden. This is a spec gap.
- **S19-10:** faithful to :742, which names no check. This is a spec gap ("Words used throughout" :360 gives the portfolio card a reason of its own in AC40).
- **S19-11:** not in my part.

### Real records sampled
I sampled about one case in five.
- **Matched:** the hold card text in cases/j4/S019-J4-sd-hold-open.json:147 is the same as /home/user/Service-Desk/queue/ci-hold-36132341d06c.md.
- **Matched:** the sample merge cards (cases/j4 merge cases; cases/ac40 Q-099) follow /home/user/Personal-Org-Operating-Model/tools/orchestrator_git.py:3010-3014 at today's tip.
- **Matched:** cases/j4/S019-J4-pf-card.json:10 is Service-Desk's queue/Q-026-stop-1.md (route, Milestone line).
- **Matched:** /home/user/Service-Desk/status/P-004.toml (waiting-owner, dor-fail, card 1).
- **Matched:** /home/user/portfolio holds no queue/.
- **Unchecked:** commit shas, run ids (46428537474, 46538063921, 46654567598) and pull request #473's GitHub objects. I have no shell and they are not files at today's tips.

### Other checks
- **Privacy:** no personal e-mail address in any case file. Only orchestrator@agents.invalid, noreply@github.com and redacted@invalid appear.
- **Rulings:** nothing contradicts P-005-s019-stop-and-open.md (28, 31 to 35), P-005-alerts.md or P-005-pace.md.
- **Adapter contract:** the additions add and do not change, except `notices[].steps` holding exactly one step, which :736 asks for, and the `words` exception in K2-B.

---

### The six-part contract
1. **Changed:** nothing; the review was read-only.
2. **Why:** brief /home/user/Service-Desk/docs/briefs/P-005-S-019-critic-checks.md, Part 2.
3. **Verified:** by reading only, with no commands run (no shell).
   - Read: specs/S-019.md :401, :418, :421, :425, :429, :455, :460-473, :659-661, :717-744; README.md; s019-lib.mjs; d3-lib.mjs; the J4, J5, J6, AC40, AC57, AC62 and AC63 test files; s019-ac63-probe.mjs; cases/j4, ac40, ac57 and ac62; the S-018 d3-j4 cases they draw on; the log /tmp/claude-0/s/792818640184/scratchpad/s019-checks-log.txt (every Part 2 test fails "does not exist yet", as expected); the three ruling records.
   - Checkout read: /tmp/claude-0/s/792818640184/scratchpad/wt-review
4. **Undone:** the shas, run ids and pull-request objects listed under "Real records sampled" (I could not open them).
5. **Needed outside my surface:** the Check author fixes K2-A, K2-B and K2-C, and should fix K2-D to K2-H and K2-J. The Chief of Staff routes K2-I and K2-K and the spec gaps S19-5, S19-8, S19-9 and S19-10.
6. **Open questions:** K2-I (does a 404 handed to the adapter count as reading through the alert job's key?) and K2-K (should the owner confirm the `apart` list, or should d3-ac40:39 be among the tests S-019 changes?).