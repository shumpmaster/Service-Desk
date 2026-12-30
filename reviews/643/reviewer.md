Verdict: PASS

S-051, the whole of 7e628bc7..ca0265a7 on build/builder/S-051: two commits, round 2.

## Must fix
None. Round 1's must-fix is mended, and so are its two lesser points and security's findings 2 and 3.

## Lesser points

**1. One wrong pass is left, and it needs three rare things together.** Place: src/tools/join.mjs, `apart` in `onlyNotesGone`, the test of the character after the note.
- **The case:** an escape such as `\41`, a note directly after it, then a Windows line end. With `b` on the next line, the browser reads two words, "A b". Without the note it reads "Ab". The join passes it, both as a font name and as a selector.
- **Why:** CSS takes the whole Windows line end as the end of the escape. The joining tool seems to take only its first half, so its second reading sees no difference. With an ordinary line end or a space, the join stops, as it should.
- **Why it doesn't block:** no style file holds a Windows line end or an escape outside quotes. The note also has a line break beside it, so the plan's own stop rule lets it through. But AC2's "two words run together" is not fully met here, so it belongs on the later list.
- **Mend, if wanted:** stop at any note that directly follows an escape such as `\41`, whatever comes after it.

**2. A byte order mark directly before a note now stops the join.** Round 1 let it through. This is the safe side, no style file begins with one, and the message says what to do.

## The new pattern and the Builder's rule
- **The rule is right.** A note goes only where CSS's own space, line break or mark stands beside it, and before the note that must not belong to an escape. All of round 1's cases now stop.
- **The pattern that takes notes out:** `url(` now counts as an address only at the start, or after a space or a mark. An address directly after something else, such as `)`, could lose text that looks like a note. In my trials the proof stopped every such case, and no note was left in.
- **The four earlier readings still hold:**
  - A note beside ":" or "," or after "(" comes out.
  - Before "(", or between two selectors with no space, the join stops.
  - "/*" after a backslash stops, except inside quotes.
  - A file that isn't UTF-8 stops.

## What held up
- **Today's files:** my own separate stripper gives the same three texts to the letter: 180, 4 and 139 notes gone, none left.
- **Size:** 62,994 to 37,405 bytes at brotli level 4, 25,589 less. The plan asks for 24,000.
- **joined.json and src/public:** the same as at 6d9c8efb. The join run afresh matches the record.
- **Stopping:** three bad style files with `--write` each ended with 1 and left every file directly in src/public/ unchanged. The message names the style file, also when the joining tool can't read it.
- **Messages:** by reading and by the new test, what a file holds is printed in quotes on one line. Line 88 is left, as you said.
- **Speed:** ten hostile shapes of 300,000 to 1.2 million characters each took about a tenth of a second or less.
- **Failing halfway:** all seven files are opened and checked before the first is written. A full disk or a killed process during the writing could still leave some changed, as before S-051. By reading only.
- **A healthy deploy:** nothing in today's files stops the join. The deploy's command is unchanged, and no package or network use is added.
- **Beyond the plan:** quoting the script's name in index.html's error is older code. It is the same kind of mend, in an allowed file, and fine. Nothing else. The surface guard is OK.
- **The owner's yes:** L-0289 is in the ledger.

## What I ran
- About 73,000 random styles, half of them aimed at `url(`, quotes and line ends, against my own reader written from the CSS standard. No harmful wrong pass. What differed was only a space that means nothing where it stood.
- About 7,300 styles built around an escape followed by a note. These showed lesser point 1.
- Desk build passes. Desk tests: 2,786 pass, 0 fail, 5 skipped.
- Locked checks without a browser, all passing: S-051 join (14) and proof (25), S-029 join (20) and workflows (6).
- One browser for a few seconds, to confirm lesser point 1.

My worktree and scripts are removed.

## Not checked
- S-051's and S-029's page checks, and the desk's own browser check, were not run again. They passed at 6d9c8efb. The files the phone gets are the same to the letter, so those results still hold.
- The time gain (AC4).
- The pull request's text, which I haven't seen. It must open with a plain "What this means for you" paragraph.

## Still open
- The final timing.
- The owner's approval of the pull request, as join.mjs is class R3.
- Lesser point 1: mend now, or put on the later list. A mend now changes join.mjs again and needs another short look.

## S-033's corrected check, looked at afterwards
S-033's check (fbf57827): PASS. By reading only, with no test and no browser run. I found nowhere the check is weaker, and no fault of the desk that it caught before and would now let pass. **Line 27 of s033d-line.mjs** now counts requests for each project and each part by themselves, so the project under test has its first request slowed even when home asks for other projects' lists before it. A second request for the same project still counts as the second, as before. The checks that use this count still look only at the project under test, with the same limits: a request ends 28 to 37 seconds after its last piece, and is then asked for again. The trickle checks slow every list and never used the count, so their "asked for only once" is untouched. One side effect: the other projects' first lists are now slowed too. That can only make the check harder. If they held up the project's own list, a wait would run out and the check would go red. **Line 20 of s033d-list.test.mjs** now waits up to 5 real seconds for the painted reading to be noted before it reads when it began. The time it judges is the one stored with that painted screen, not the moment the check looked, so waiting can't hide a late start, and the limit of 26 to 42 seconds is the same. If the reading is never noted, the wait runs out and the check goes red. The commit changes these two lines and nothing else, as L-0290 allows. I have not repeated the Check author's `ninety-late` proof or the 12 of 12 run, and rely on your report for both.
