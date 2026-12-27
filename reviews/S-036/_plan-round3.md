Verdict: FAIL
Outcome: The earlier points are mended. But a phone that already holds a list never asks for a new one, so the owner's own phone wouldn't get new checks and deploys, and the "7 minutes" would be untrue there. I should have seen this in the earlier rounds.

Base: scratch/df36/. Line numbers are specs/S-036.md's unless named.

## The earlier points

1. **Failed checks of main: mended for the list,** not for the phone (must-fix 1).
2. **The stop rule: mended.** Two known misses hold back the merges, one timing decides, and it says what happens if S-037 falls short. The sum is now 11.97.
3. **The question about what goes out first: gone,** rightly.
4. **The small ones: mended.** Cancelled runs, "you asked for changes", one colour, and "seldom names a session".

## Must fix

**1. A phone that holds a list doesn't get what only the job can read.**
- S-027 AC4 says a device that holds a list "asks for no first part while it holds one it may use". The code does so (src/lib/scheduler.js:1036). After the first opening, such a phone brings itself up to date from GitHub.
- But AC5 says "the job reads the checks, never the phone", and the desk's key can't read them. So on the owner's phone, new checks, failed checks of main and new results would never come after that first opening.
- A list made again at the same commit is missed even by a phone that asks. The answer is dropped as the "same" when the commit matches (src/lib/readyset.js:68).
- J2 wants a phone brought up to date to hold "the same steps as one made new" (:134). No criterion says how. AC7's daily fetch is for home's strip alone, and once a day isn't 7 minutes.
- *Mend:* say how a phone that holds a list learns of these, how soon, and what it downloads. A small file with only the checks and deploys may do. A set made again at the same commit needs a mark the phone can tell apart. If the way is daily, question 2 must say "up to a day". Name S-027 AC4 in the table if it changes. Then sum the cost again.

**2. The new start and the job's queue clash, and the mend isn't in a criterion.**
- Today the queue belongs to the whole workflow (.github/workflows/desk-ready-list.yml:22-25). So a start that is then skipped still enters it, and can push out a waiting run.
- The plan sees the trap (:180), and AC5 says a passed run must never take a waiting one's place. But the job is two jobs, and the queue must keep "one at a time" for both together (S-027 J3).
- *Mend:* say how it is done, and give it a test in J2: a check that passes while a run waits.

## Is the hourly look needed, and is it true?

- **Needed:** yes, if failures on main are to show within the hour. 13 of the 45 failed `governance` runs came from asks-merge.
- **True to GitHub:** it agrees with the library's fact that events made with a workflow's own token start no runs, two kinds apart (library/facts/L-F8.md). That fact doesn't speak of this very case. The proof is the three runs in Facts (:179), which have no link or command. Add them.
- **"Up to an hour or so" is fair,** since GitHub's clock can run late. All of this is worth it only once must-fix 1 is settled.

## The owner's questions and what they do

- **True and complete:** questions 1 and 2 are, except the "7 minutes".
- **Together:** clear. It opens with "only together with the shorter grey", and the merges agree in both plans: four merges and one deploy.
- **Missing here:** the one-minute page on the iPhone, which S-037 asks for. Name it once in the shared list of steps.
- **Length:** question 2's A is one long paragraph. Split it into "you see", "you don't see" and "how fresh", as S-037 does.
- **For the owner's card,** put both plans' questions on one card, S-037's first, with one list of steps at the end. That makes three answers in all.

## Can wait

1. **Who may start the job:** a run on a fork's own `main` can look like one on yours. The start should count only this repository's own runs, and none of a pull request, as the alerts job does (.github/workflows/desk-notify.yml:53-63).
2. **The first timing (:144)** and S-037's first steps should be one piece of work, so the Builder doesn't time twice.

**Not checked:** the counts, the three runs, the minutes on GitHub, and the locked tests named.

**D-050 flag:** must-fix 1 stood in drafts 1 and 3, which I reviewed without seeing it. In round 1 I even asked who reads the checks after the list is made, but not how a phone that already holds one would learn of them. I also passed S-027's plan, whose AC4 it rests on.
