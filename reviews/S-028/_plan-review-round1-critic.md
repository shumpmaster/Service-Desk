Verdict: FAIL

Outcome: Two must-fixes, then it is fit to freeze. (1) The owner has to choose what turns red, with the real numbers in front of them. (2) The scrolling limit can't be measured as written. The cards, the bar, the panel, the one glass and the joins with S-027 hold up.

**Process note:** I opened `/home/user/Service-Desk/docs/reports/P-005-S-028-definer-round3.md`, the writer's own summary, which my role says I must not see. No finding rests on it; each comes from the spec, code, tests, ledger or your message. If you need a clean reading, use a fresh Critic.

## Must fix

**1. Red rows: the owner's choice (specs/S-028.md:64, :142, :152, :160, :164)**

The owner said yes to "failed rows are red" from a mockup with two red rows. By your count, red would be 46 of 693 events on Model-Lab, 108 of 740 on Personal-Org-Operating-Model and 140 of 3,593 on Service-Desk, with up to 14 in a run of 20. Line 160 says "None", and :164 says only "a lot of red". Line 142 gives 113 log lines, which is not a count of rows. Narrowing the red changes what they approved, so neither you nor the Definer can settle it.

**Can the records tell it truthfully? For many failures, not all.**
- **Can be linked:**
  - Spec, test and build reviews whose file path, heading or log line names the spec (src/lib/reviewrounds.js:277-306, src/lib/recordevents.js:547-558).
  - Source checks, whose rounds sit in one file named for the question (recordevents.js:727-737).
- **Can't be linked:** a review that names no spec (reviewrounds.js:431).
- **Not by `piece`:** a review's `piece` is the item its spec belongs to, not the spec, so joining on it would let one spec's pass clear another's failure.
- **Not by time alone:** rounds added in one commit share a time, so round order must decide.
- **What red would mean:** "no later pass on record", not "still broken". A dropped spec stays red.

I recommend the narrower red. Put this with the freeze, replacing "None." at :160:

> "**Which failed rows are coloured red?** You approved red rows from a mockup that had two. On the real records, 140 of 3,593 events on Service-Desk failed, 46 of 693 on Model-Lab and 108 of 740 on Personal-Org-Operating-Model, where one run of 20 holds 14. Most on Service-Desk and Personal-Org-Operating-Model are ordinary review rounds.
> A (recommended): only a failure with no later pass on record gets the red row. One that later passed keeps its small red "Failed" tag. Where the records don't say what was checked, the row stays red.
> B: every failed row is red, for good."

If A, replace the last sentence of :64 with:

> "The row is red only while no later pass of the same thing is on record: the same kind of check, in the same project, on the same spec, question, or named check of the same pull request, each named by both records. Order is by round, then time. A failure whose record does not name its subject stays red. An answered failure keeps its tag and its mark. The piece of work alone never links two records."

A also needs these edits:
- **:125 (J2):** colour also reads a new event field, `passed_later`, made by the reader. Add awkward cases: two rounds in one commit; a pass, then a new failure; no subject named.
- **"What this changes":** S-020 J1 and J3 gain that field, and S-027 J2's file version rises.
- **:68:** a rolled-up line still says "1 failed".

If B, :64 stands. Either way, replace :142's count with the measured figures and the committed report that holds them, and correct :152 and :164 to match.

**2. The scrolling limit (:92, :132)**

It names no phone, no counting method and nobody to do it. It counts only repeated frames, so a recording that leaves frames out would pass a stutter. No locked test can hold it, yet it reads like the values above it, which one can. Replace the first sentence of :92 with:

> "**It may not slow scrolling.** Checked by hand on the owner's iPhone, not by a locked test; the report names the model and iOS version. Two screen recordings of 10 seconds' steady scrolling through the same stretch of Service-Desk's list are compared, one with the glass and one with it solid. From the times of the recording's frames, a frame counts as late if it repeats the one before or comes more than 1.5 times the usual gap after it. With the glass, at most 3 more in 100 are late than with it solid. The 5 in 100 is reported, not a limit."

Add to :154:

> "Only a real iPhone can show the edge swipes, VoiceOver, the phone's keyboard, Safari's drawing of the glass and the scrolling limit. The locked tests hold the rest, and the build's report lists these apart, each with what was seen."

## The Definer's four choices
- **Top row without blur: sound, no question needed.** Back sits in a row that scrolls with the page, and the pills sit on a solid band (src/public/timeline.css:96, :672; src/lib/tl-shell.js:80-90). The question in L-0136 named only the tab bar and round button, and :165 tells the owner.
- **Red after a later pass:** the owner's, as above.
- **Words on rolled-up lines: sound.** They are plain and true, and keep colour from being the only sign.
- **The scrolling limit:** the comparison is usable; the fixed 5 in 100 is not. No owner question unless it is missed, as :132 says.

## Can wait
1. :160: "what takes the glass" should say the owner was asked about the tab bar and round button; the rest follows from L-0136.
2. S-027's own locked tests come first. If they look for waiting steps on home, S-028 must list them or its stop rule fires; tell the Check author now.
3. :42: say which sheets count as "an answer's sheet", and that the bar stays over the others.
4. :57: "Glass is solid as AC8 says" sits under reduced motion, which does not make it solid. Give it its own bullet.
5. :130 names one Builder's test. Others hold "Start at the top": tests/desk/s020-actions.test.mjs:143 and s020-home.test.mjs:191, :212, :276.
6. :53: say how a reload keeps the panel open, by address or on the device.
7. Join-up, non-blocking: one count, one glass and one meaning for amber agree across home, the project page, panel and tab. Red's meaning waits on point 1.

## Checked and found sound
- The mockup's sizes, colours and line numbers match the spec, and so do the contrast figures quoted from its report.
- The locked tests named are described correctly. My searches of tests/acceptance found no other that must change, and none that holds the glass or a row's colour.
- The count, the jump and the undo order agree with S-027.

## Could not check
- I ran no tests and no Git command, so the commit ids are as you gave them.
- Your row counts are yours; I did not recount them, or how many failures can be linked to a later pass. Have that counted before the owner is asked, so A can say how many rows stay red.
- Whether an iPhone's screen recording leaves frames out or repeats them. The wording above covers both.
- Anything in Safari, on a real iPhone or with VoiceOver, and :140's worked-out contrast on coloured rows.
- Nothing here came from memory notes.

