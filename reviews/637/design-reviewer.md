Verdict: PASS

 (S-036 with S-037, at 4b06cc22)

A project's timeline now shows the checks and deploys behind each piece of work, folded into the row they belong to, and says when it read them. My first look, at 7d6d9c89, failed it for one thing: while the checks weren't read, the page said nothing. That was mended, and I passed it at 039f994b. The code has changed little since. I read all of that change and looked at one of its new texts on the screen. Nothing in it changes the verdict.

**What changed from 039f994b to 4b06cc22 (commits fb0bbd57 and bff2a76b)**
- **The line under the icons** now says "The checks of N pull requests aren't read yet. Their rows don't say so." That is the owner's approved text (L-0261). I read it in the code, and saw it in a picture the S-041 Builder took of later code.
- **A pull request with no checks** now says "No checks are recorded for it, as read at 11:56 am.", also as approved. I opened one at 4b06cc22, at 440 px dark and 360 px light. It is there, with no sideways scroll.
- **A waiting step of the portfolio** now opens at its own place on the portfolio's page. Read in the code only.
- **The list job** asks again about a pull request that had no checks while it was still open. Read in the code only. It changes no layout.

**Evidence from the earlier looks**

| Point | Seen at | Result |
| --- | --- | --- |
| Folds, words and tags of pull requests 51 to 61; a failure is red from edge to edge when opened, light and dark | 7d6d9c89 | pass |
| Contrast in light: red tag 4.70:1, grey tag 5.55:1 | 7d6d9c89 | pass |
| Folds 46 to 66 px high at 440, up to 86 at 390, up to 106 at 320 with large text; no tag cut | 7d6d9c89 | pass |
| Close button of the sheets 44 by 44 px | 7d6d9c89 | pass |
| Checks file missing, damaged or old, no ready-made list, or offline: the page says so | 7d6d9c89 | pass |
| Home; the bell rings once for a red failure and lands on its row | 7d6d9c89 | pass |
| No sideways scroll at 360 and 414, three projects | c88e2af4 | pass |
| Checks file late or never coming: the line says "aren't read yet", then "Shown…" or "couldn't be read"; Now and the text being read stay on the same pixel | 039f994b | pass (FAIL at 7d6d9c89) |
| 260 changed pull requests and slow answers: the page greys once, until "Nothing newer. Read just now." | 039f994b | pass |

**Not blocking**
1. "Cancelled" on a pull request's fold can read as if the pull request was cancelled.
2. Workflow names such as "governance" and "desk-build" stand as titles.
3. The time on an opened "Checks" line is when it was read, not when the check ran.
4. "as read at …" stands inside the red tag in a pull request's sheet.
5. The grey tag has the same background as its fold.
6. A refused or cancelled deploy shows only "1 deploy" until it is opened.

**Not checked:** a real iPhone or Safari; the real projects' lists; speed; reduced motion; "Refused" on the screen; the words for a silent session; the full locked suites; a side-by-side with main. Apart from the sheet above, I rendered none of the earlier points again at 4b06cc22.

**Open questions:** none.

Pictures, in /tmp/claude-0/s/833008158648/scratchpad:
- dr36-shots/1-merge-opened-light.png, 2-pull-requests-dark.png, 3-large-text-320.png, 4-bell-light.png, 5-home-light.png (all 7d6d9c89)
- dr36-shots/6-checks-not-read-yet-dark.png (039f994b)
- dr41-shots/637-sheet79-440.png (4b06cc22)
