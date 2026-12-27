Verdict: FAIL
Outcome: Two must-fix points, each mended with a sentence or two.

There are two must-fix points in S-038 draft 5 (5f71a364), each mended with a sentence or two. The four must-fix points of my last round are mended. I read only and ran nothing.

## Must fix

**1. A set that fails the new check leaves an old list standing, and nothing says anyone would notice** (specs/S-038.md:52).
- **What goes wrong:** if the fault is in the reader or in one odd record, every later set fails too. The newest list then ages by days. Each opening has more to read from GitHub, more stays grey, and any change to a record over 800 KB since the old list greys everything at each opening. The plan says all grey lasts "some minutes" (:169), because a new list follows. Here none does.
- **It breaks two lines:** AC6's "no more than the wait the desk has without it" (:56), and S-027 AC9's fresh set within 30 minutes (specs/S-027.md:66).
- **It could go on unseen:** :52 names no sign. The weekly report counts openings where no step was confirmed early (:55), which isn't the same thing. A slow list with a few confirmed steps wouldn't show there.
- **Mend:** put the set up, but with no step named. That is safe: all the grey then goes at once, as at :57, and the list stays fresh. The job also ends red and says which key was told by nothing, the Orchestrator is told the same day, and the weekly report counts such sets.
- If you'd rather hold the set back, you need the same red sign and a limit, such as one day, after which it goes up with no step named.

**2. The question says the 9 in 10 "hasn't been tried yet", though it was tried at a few moments and fell short at two** (:201).
- The plan's own figures (:83) are 91 to 97% at five moments, one push on. At five pushes on, three moments gave 90.5%, 73.4% and 0%.
- The owner sees neither the good figures nor the bad ones.
- **Mend:** "At five moments, one push on, 91 to 97% of the newest steps were checked early. Five pushes on, three moments gave 90, 73 and 0%. The full sets of 30, and the 3 in 30 below, haven't been tried yet."

## The three additions

**A new kind of key with no case, but a written reason (:53): a small hole, not a must-fix.**
- The other two checks don't need a case: each step built again from its notes (:49), and no old key told by nothing (:52). They cover every kind.
- The weak side is that a reason can go out of date. KEYS-20 says itself that a later change to the reader "could make one needed".
- Add: "The reason is read again at every change to the reader that touches that key, and until a case bites, the key is named in the report as not shown to be needed."
- Name `ph` too. It is one of the seven keys never shown to be needed, but it has no case that bites and isn't among the five with a reason. `be` has its reason in KEYS-20, part 3.

**A set that fails the job's check:** must-fix 1.

**AC1's moment (:22): it can be judged, with one clause added.**
- The rule is clear and was fixed beforehand. By first step 6 the two missing pushes will be there.
- But the line names 3d4c7f4f as fixed, and then gives a rule that could choose another list. S-036 plans to edit S-001 (specs/S-036.md:157, :177), so one of those two pushes may well change it.
- Add: "If one of those two changes such a record, the rule gives the next list that fits, and the report names it."

## The owner's question, read cold

- **A, B or C:** yes, someone could choose rightly from it, once must-fix 2 is in. The weak side is now told nearly as plainly as the strong: the three runs, what stays grey, the 46 cases and "no limit on how many".
- **C's last sentence means nothing to a new reader.** "The hand-written rule can still be chosen" doesn't say what that rule is. Suggested: "An earlier way, with rules written by hand, can still be chosen. It greyed more, and each later change could break it."
- **"If a wrong one slips through"** (:201) has nothing to refer to. Say "If a step is wrongly marked checked, the page corrects it and says so."
- **"Two limits change"** (:202): start with "Your yes also changes two limits you approved."

## Lesser points

1. **:21 says "but at six points".** The trial measured shares at five: 1144, 1151, 337, 357 and 1127, three of them also at 5 pushes.
2. **:50, "a case that bit and stops biting":** say where the list of biting cases is kept, one for the small made-up project. Many of the 84 may bite only on real history. A case that rightly stops biting needs a written, reviewed reason, as a new key does.
3. **:151:** "comes back to the Orchestrator" is right for the count. If fewer than 1,000 stay free, though, the limit is the owner's (specs/S-036.md:129), so the choice goes on to them.

## Last round's points

| Point | Now |
|---|---|
| The stopped run, the 5-push figure, the freeze days | Mended (:76-85, :198-199) |
| When the sets of 30 are run | Mended: in the repeat, before the reader changes (:94, :153, :157) |
| A dropped miss coming back | Mended (:50-53), but for must-fix 1 |
| No upper limit on the large file | Mended (:68, :124, :203) |
| The eight lesser points | All taken |

**What the mends broke:** only :52. The first steps still fit together. The count comes first, the rule and TABLE-40 are frozen before the repeat, and a failure leaves the reader untouched.

## Not checked
- That 3d4c7f4f is #631 and last changed S-001, and that three pushes have followed it. I have no Git.
- Whether a red run of the job already reaches you by some other way. The parts of the handover I searched don't say so.

## D-050 flag
Must-fix 1 comes from my own last review. I asked for a check in the job and didn't say what should happen when it fails.
