Verdict: FAIL

Outcome: Only words are wrong: two passages, neither changing the rule, a test or the build. A check that the words below landed is enough; I see no need for a fourth reading. This is the third plan round and a FAIL, though, so whether your stop rule allows that short check is for you, or the owner, to settle first. Nothing else in the plan stops the freeze except the known condition on S-027's step helper.

## Must fix

**1. The owner is told something untrue about their own verdicts (specs/S-028.md:179, :167)**

Line 179 says "A verdict of yours that sends work back never turns a row red." That holds for the `owner-verdict` status, but not for the pull request's checks run. governance/checks/review_check.py:347-348 adds a finding when a required verdict is FAIL, on the same list as a missing one (:346). So once GitHub's runs are read in, a FAIL from the owner or a reviewer can turn that run's row red. That is the case L-0137 rules out. The spec names only the missing verdict.

In :179, replace the second and third sentences with:

> "In M7's list, a review or a verdict that sends work back never turns a row red. Once GitHub's checks join the list, a pull request's checks could show red only because a required verdict is missing or says FAIL, yours included. The next item has to settle that before those rows are coloured."

In :167, replace "fails while a required verdict is missing, just as it does when a test fails (governance/checks/review_check.py:346)" with:

> "fails while a required verdict is missing or says FAIL, just as it does when a test fails (governance/checks/review_check.py:346-348), so a review that sends work back would show red there, against L-0137"

**2. The reason given for the `owner-verdict` exception is not always true (:66)**

The spec says the status "is not something broken". It also posts an error when the owner's state can't be worked out, when the summary is missing, or when the check on CI code can't run (governance/checks/owner_signal.py:155-162, :211). J2 already leaves those uncoloured and tests one, so only the reason needs correcting. Replace "so it is not something broken. It keeps its tag." with:

> "so it is mostly not something broken. It also fails when the desk's checks can't work out the owner's state (:155-162, :211). That is a fault, but it is left uncoloured too, so that one status has one rule. It keeps its tag."

## What you asked me to check
- **The old rule is gone.** No matching, answered failures or subjects remain. The one "later pass" rule left (:65, :179) is the new one: red stays.
- **Every kind falls in one list.** S-020 J1 has fourteen (specs/S-020.md:552): `check` and `deploy` can be red, the other twelve are named at :68, and any new kind gets no colour. In the reader's code, only `review`, `research`, `check` and `deploy` can hold `failed`, as :68 says.
- **The exception can be matched.** A commit status's event has a source id starting `status-` and a title of its name, then ": " and its words (src/lib/events.js:441-442). A run's id is a number, so the two can't be confused.
- **S-020's changed lines are listed:** AC4, AC5, J2, J3 and AC19. The J3 entry closes my round 2 point, and "They work out no field" now truly stands.
- **The two gaps can't show in M7.** The page hands its reader an empty list of runs and no statuses or deployments (src/lib/scheduler.js:3125), as L-0123 says. The refused deploy is told honestly as not checked. The checks run is told only in part (must-fix 1).
- **The three red rows are real:** dispatch-log/2026-11.jsonl:264, :270 and :282 are FAIL outcomes of the automatic checks.
- **The owner's choice is carried faithfully.** The spec matches L-0137's option C, and :9 says which mockup row no longer applies.

## Can wait
1. :69 says `other` has no colour "whatever the kind", but an open pull request on the waiting list is `other` and amber. Add "unless its step is on the waiting list". J2's order already settles it for the builders.
2. :154 cites docs/LEDGER.md:1893. L-0137 is in Service-Desk's own folder but not in this worktree's ledger, so make sure it is on the branch that is frozen.
3. For the item after M7: carry both gaps, with the FAIL verdict, into its brief, since L-0137 can't be kept there without a new way to tell those runs apart.

## Could not check
- I ran no Git, tests or GitHub calls. So I have not confirmed the commit id, the count of 294, the list of statuses posted, or the three runs on pull request #71.
- I read the verdict check's code in Service-Desk only, not in the other two projects.
- S-027's step tests, which are not in this worktree. That condition stands as you describe it.
- Anything on a real iPhone, in Safari or with VoiceOver.
- The Definer's reports stayed closed, and nothing here came from memory notes.

