# S-019 plan review, round 1 (draft 1, a4be8078): the Critic's return, verbatim

*Recorded by the Chief of Staff (session_01QBwHGLLmc6gr4PPrNT6sSH), 4 December 2026. A fresh Critic, read-only, in a checkout without docs/briefs/ and docs/reports/ (the Builder's sizing report allowed), 14:27 to 14:36 UTC. The return reached this session after a worker restart and was taken from its hand-back; it follows unchanged. Its verdict is FAIL.*

---

Verdict: FAIL
Outcome: S-019 carries the owner's rulings word for word and most of its file:line citations hold, but it has five blocking problems. Its alerts promise for every connected project gives no way for the alert job to read the private repositories, which needs a credential decision only the owner can make. It sends the remaining alert decisions to a Design gate that has already passed. Its three new waiting kinds need Words-sheet entries and icons the frozen design does not have. Open question 29 is not neutral. And it does not say whether opening the desk lands on the timeline or the core home.

The spec is read from /tmp/claude-0/s/010136313693/scratchpad/critic-s019/specs/S-019.md (draft 1, a4be8078). I changed no file.

## Findings

**1. Blocking: alerts for every connected project need a credential and a workflow change that the spec never mentions.**
- What the spec promises:
  - AC23 (S-019.md:224), J5 "Which projects" (:463) and AC62 (:232) say one run of the alert job covers every project in src/config/projects.json, "with no change to the alert job's code".
- Why today's job cannot do that:
  - It stops unless the workflow's repository is the project's own (src/notify/sender.mjs:36-38).
  - It reads GitHub with the workflow's own token (sender.mjs:40; .github/workflows/desk-notify.yml:89), which reads Service-Desk only.
  - The portfolio and the operating model are private repositories (/home/user/Service-Desk/docs/projects/P-005.md:181).
- What any fix requires:
  - A key that can read the other repositories, held by the alert job. That is a new holder of a credential, and AC38 (:257) and the stop rule (:666) make it a stop. The pace ruling keeps "spend, credentials and new services" for the owner (decisions/questions/P-005-pace.md:18).
  - Or a sender in each repository. Then connecting a project means installing a workflow and secrets in that repository, which does not fit "no change".
  - Either way, .github/** is outside the areas touched (:548).
- The AC62 check (:232) would pass on a pure function while the phone gets nothing. That is exactly what the Builder warned about (builder-sizing 3.4 item 1).
- Needed: an owner question on how the alert job reads the other projects, and the areas widened if it needs .github/workflows/desk-notify.yml.

**2. Blocking: the remaining alert decisions are sent to a Design gate that has already passed.**
- S-019.md:759 says the route, its delay against V8's 5 minutes, the outside check (J7) and the Time Sensitive test "still go there", meaning the Design gate. AC23 (:224) says work on the live route waits for that ruling.
- But P-005's Design gate (`dor`) is ruled: decisions/P-005/dor-3.md:1 reads "Decision: proceed". And /home/user/Service-Desk/decisions/questions/P-005-m6-build-needs.md:18 says "Design's milestones are done; the Build gate is next".
- As written, the live route waits for a ruling no gate will put to the owner.
- J5 also contradicts itself:
  - It keeps "Whichever route the Design chooses (a sender in each repository, a program on a Cloudflare timer, or a webhook…)".
  - It also fixes the sealed record as today's workflow artifact (src/notify/state.mjs:1-5). Only the GitHub Actions route can keep a workflow artifact, and AC38 bars copies on Cloudflare.
- Needed: name where these go (the Build gate case or an owner question), and make J5 agree with the alerts ruling's route.

**3. Blocking: the three new kinds need new design.**
- AC53 (unchanged, :204) puts each waiting kind's name in the Words sheet. Its locked check fails any J4 name missing there (tests/acceptance/S-018/d2-ac12-13-53-56-words.test.mjs:190).
- The frozen Words sheet is a fixed word list (docs/design/library/components/Glossary/README.md:7, :12; the mockup at timeline-v56-craft.html:12019-12048).
- "Hold card", "Merge by hand", "Merge conflict" and "Card not found" appear nowhere in docs/design. The only mention of hold and merge cards marks them "Not drawn" (docs/design/inventory-2026-10-19.md:51).
- KindSheet's and AskSheets' shape needs "the kind's icon and word" and "one line on what this kind of thing is" (KindSheet/README.md:6; AskSheets/README.md:5). v56 draws neither for these kinds.
- So the claim "no design is added" (:228, :462) does not hold.
- The locked-check list names only d2-…words.test.mjs:193 (:533), not :190.
- J4 says the names are "the words today's desk… already use". "Card not found" is not one of them: the desk says "(card file not found)" (src/lib/model.js:753) and "a card that went missing" (src/lib/waiting.js:11).
- Needed: say where these words and icons come from, and route that to the Design reviewer and the owner, or change AC53's reach.

**4. Blocking: open question 29 gives the facts against one choice only (it fails "facts both ways").**
- Choice (iii) is labelled "a new holder of a secret, which AC38 makes a stop".
- Choice (ii) has the alert job write to a private repository. The job holds no key that writes there (desk-notify.yml:89), so (ii) also needs a new credential. The spec does not say so.
- Choice (i) runs AC41 inside the alert workflow. AC41 reads the device logs under value/P-005/ in the private portfolio (:279), so (i) needs a read credential too. It also puts code in .github/**, outside the areas.
- The question also does not say that, meanwhile, AC41 (V8's weekly count) cannot run at all.

**5. Blocking: what opening the desk shows is undecided.**
- AC9 (:189) says opening the desk shows the timeline's home.
- J13 (:471) keeps `#/` for the core home, and every unknown or empty address falls to it (src/public/sandbox.js:4813).
- No criterion says what the app opens at (the start address, a bare URL, today's `?open=` notices), or how the owner moves between the timeline and the core screens. That includes AC43's value view, the only place V7 to V9 are shown.
- By default AC9 comes out wrong, and the Builder would have to choose.

**6. Non-blocking: open question 30 leaves out the decisive cost.**
- Service-Desk has 1,737 record files (:754). Each needs a blob request, and J1's new reads add a request for the commit that added each file. That is roughly 3,500 GitHub requests for a first open of Service-Desk alone.
- The key's limit is 5,000 an hour (docs/PROJECT.md:392-393). So choice (ii), a device that keeps nothing, cannot finish a first open within an hour, and two devices would collide.
- The question gives "cycles", not minutes.
- It is unclear whether J1's "finished by further calls in the same read" (:307) lifts today's cap of 6 blob calls per cycle (src/lib/scheduler.js:22).
- "The reads add no spend" (:307) is stated with no figures.

**7. Non-blocking: open question 28 misstates one fact.** It says the sender's differences mean "fewer notices", but the deploy difference adds notices (src/lib/waiting.js:111-114). It also does not say whether J4's deploy kind holds every waiting run or the head's only, so the owner cannot tell what choice (i) gives up.

**8. Non-blocking: the portfolio as a project is underspecified.**
- Today's core screens list the portfolio's queue cards as their own group (src/lib/portfolio.js:70, :250-253; src/lib/board.js:994-997). That kind is outside J4's nine, and AC20 requires the core Waiting screen to list exactly J4's steps.
- Open question 31's "there are 4" assumes the portfolio moves into the `projects` array. The build check counts only `c.projects` (src/lib/configcheck.js:93), and today the portfolio is a separate key (src/config/projects.json:18). The spec never states the configuration's shape.

**9. Non-blocking: the read interval.** The timeline reads every 2 minutes and the core every 60 seconds, but the spec does not say whether the one page runs one reader or two. docs/PROJECT.md:286-287 says "every 1 to 2 minutes". The build-stop ruling asked for the Builder's open question 5 to be carried; the spec settles it itself. That is defensible, since nothing's meaning changes, but it should say so.

**10. Non-blocking: lines now inconsistent or missing.**
- Risks line :647 still says "grouping by name only", which now contradicts AC23 and J5. The flood risk from the no-grouping fallback (a first run, a new project, a signature mismatch) is not restated.
- J4's test sentence (:462) now reads "…a missing card once its card file is on main, including a deploy re-run with a raised attempt": S-018's clause got attached to the wrong item.
- "What changed from S-018" leaves out:
  - AC53's growth to nine names
  - AC60's "Alerts sent", which now shows a count only
  - J11's new `join-test: S-019/J11` (:469), which is also missing from "New checks" (:543)

**11. Non-blocking: locked-check list gaps.** d3-README.md:19 (the `waiting-list` contract lists six kinds), :38, :85 and :124 change too and are not named. The tests themselves are otherwise matched correctly: d3-lib.mjs:72-96, d3-j4 :77-90/:149-172/:194-201, d3-ac41 :68-72, d3-j5 :127-140, d3-j6 :102-126, and d2-lib :39/:66/:184-186 all checked.

**12. Non-blocking: citation drift.**
- The hold card's title is at model.js:813, not :808-812; its actions link is at :814, not :812.
- The portfolio quote is at github.js:382-383, not :381-382.
- waiting.js ends at :117, but the spec cites :78-121 (open question 28) and :105-121 (J5).
- AC63 cites risk-paths.toml:20-24; the three files are at :22-24.
- The missing card's id "status:<item>" is the model's internal key (model.js:752); the desk's notice key is `status/<item>.toml` (waiting.js:68-69).

**13. Non-blocking: merge cards have no census form.** J4 now reads merge cards, but they have no form in the census (:789). The first one that lands on main will fail AC61's check (M6's). The spec should say that is expected.

**14. Non-blocking: how the owner's words are shown.** J5 (:463) and AC23 (:224) quote "Sealed memory, rest changed" next to the owner's words as if the owner said it. The owner wrote their own words, and one notice per step and two levels come from the ruling's recorded first line ("A, with an addition"). That matches the record, but the quote is easy to misread.

**What held up:**
- The quotes match their ruling files word for word: the build-stop ruling, the pace ruling (one paragraph break collapsed), and the alerts ruling (curly apostrophe kept).
- Size arithmetic: 26,500 + 800 = 27,300 lines, and 33,000 is about a fifth more.
- The rounds rule matches lever 4.
- J13's core routes match sandbox.js:4786-4835.
- src/functions/** stays outside the areas.
- AC63 holds today: src/lib has no `node:` import, `fetch` or `process.env` except github.js, which neither waiting.js nor model.js imports.
- Open questions 31 and 32 are neutral.

No finding implicates an earlier check of mine.

## Contract
- **Changed:** nothing.
- **Why:** plan review, round 1, of S-019 draft 1.
- **Verified:** by reading the files cited above in the checkout and on /home/user/Service-Desk main.
- **Undone:**
  - I did not run AC61's census script or any test.
  - I did not read the whole mockup or every locked test case.
  - I did not read S-018's frozen text line by line against the "kept word for word" claim, beyond J13 and J5.
- **Needed outside my surface:**
  - An owner question on how the alert job reads the other connected projects (finding 1).
  - Where the alert route's delay, the outside check and the Time Sensitive test go now that the Design gate has passed (finding 2).
  - A Design-reviewer and owner route for the new kinds' words and icons (finding 3).
- **Open questions:**
  - Should the timeline's entry address and the links between the timeline and the core screens be a criterion (finding 5)?
  - Should open question 30 add GitHub's hourly limit and give minutes (finding 6)?