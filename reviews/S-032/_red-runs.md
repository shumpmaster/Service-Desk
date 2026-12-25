# Two locked checks that went red on 72e5caff, and why

Runs by the Builder in a browser, 25 December 2026, both versions joined, in turns; main is bc72bc91. Causes proposed by the Reviewer (_code-round8.md), then tested here.

## 1. tests/acceptance/S-027/s027-jumps.test.mjs:152, the Close button
S-032 draws what lies ahead under a greyed list (L-0198), and with it two hidden panels that stand before the step's card in the page. The old line tapped the first Close button, hidden or not. The card itself was seen open 12 times of 12.

| Five runs each | 72e5caff | main |
|---|---|---|
| The locked line | red 5 of 5 | green 5 of 5 |
| With `.filter({ visible: true })` | green 5 of 5 | green 5 of 5 |

Corrected in 9723e8c2, as L-0203 allows; checked by the Critic (_checks-round5.md).

## 2. tests/acceptance/S-027/s027-refuse.test.mjs:102, "read twice", run on a list with a head (s032-rerun.mjs)
A race in the test that main has too. The test holds one history back past the 30 seconds after which the desk gives a call up. The seven texts in that call never reach the page, and the desk asks for them again unless the whole list lands first, which it does at nearly the same moment.

| Red runs | 72e5caff, with a head | main, same setting | 72e5caff, no head |
|---|---|---|---|
| The reruns | 1 of 1 | - | 0 of 1 |
| Locked file, five each | 2 of 5 | 0 of 5 | 0 of 5 |
| Same file with a log added, five each | 3 of 5 | 3 of 5 | - |
| List let go 6 s later (scratch), three each | 3 of 3 | 3 of 3 | - |

The question fixed before the log: does the second request start before the page has taken the whole list (the race) or after it (a fault)? Before, in all six red runs. From the list's arrival to the page asking for its second part took a median of 0.43 desk seconds on both versions. The counts are too few to say whether one version meets the race more often.

For a reader: at most 25 reads of GitHub's 5,000 an hour, when the list is over 30 seconds late and a call was itself lost. The test stays as it is and can go red again; mending it needs the owner's word, as a locked test S-032 does not name.
