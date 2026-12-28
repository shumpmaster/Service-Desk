# Every round of the times

Main is 1767cb4a, the build a5e096f9, the trial b9fc781c (a helper file fetched later; dropped).

## Service-Desk in turns: main 1767cb4a against the build
Eight rounds, order turned each round, all shown, in round order. First rows and grey are in ms. Whole list is in seconds, because the tool prints it only to 0.1 s.

| Signal, measure | Main | Main's middle | Build | Build's middle |
|---|---|---|---|---|
| Weak, first rows | 6911 6853 6836 7010 6940 6856 6886 6798 | 6,871 | 6945 6831 6886 6882 6893 6831 6914 6816 | 6,884 |
| Weak, whole list | 8.8 8.7 8.7 9.0 8.8 8.8 9.4 8.8 | 8.80 | 8.9 8.8 8.9 8.9 8.8 8.7 8.8 8.5 | 8.80 |
| Weak, grey gone | 42107 42061 41816 42288 42099 41737 42930 41477 | 42,080 | 41841 41870 42496 42981 43182 41984 41979 41887 | 41,982 |
| Normal, first rows | 2102 2121 2217 2502 2155 2132 2066 2090 | 2,127 | 2080 2135 2248 2151 2111 2090 2042 2095 | 2,103 |
| Normal, whole list | 3.8 4.0 4.3 4.3 4.0 3.9 3.9 3.9 | 3.95 | 3.8 3.9 4.0 4.2 3.9 4.0 3.7 3.8 | 3.90 |
| Normal, grey gone | 17915 19094 19615 19338 18231 18074 18533 17819 | 18,382 | 18383 18404 18372 19324 18724 18297 17659 18362 | 18,378 |

- **By the rule:** weak first rows are 13 ms over main (50 allowed), and the whole list is no slower. So I looked for no cause.
- **My earlier warning doesn't hold up:** I said the 7.1 against 6.9 on a weak signal might be the build's own. Those openings weren't taken in turns.
- **S-036's limits:** in these rounds both keep 7, 12 and 60 on weak, and 3.5, 4 and 20 on normal. Normal grey is over the room of 18 for both.

## Model-Lab, weak, ten rounds
First rows in ms:

| Build | Rounds | Middle | Grey gone, middle |
|---|---|---|---|
| Main 1767cb4a | 6077 6184 6024 6069 6238 6221 6230 6216 6190 6233 | 6,203 | 21.8 s |
| Build a5e096f9 | 5998 6109 6044 5991 6445 6133 6130 6124 6007 6142 | 6,117 | 21.5 s |
| Trial b9fc781c | 5993 6272 5884 5856 6144 6200 6146 6012 6034 6046 | 6,040 | 21.6 s |

The build is 87 ms under main, so it meets that half of the rule. It misses 6,000 by 117 ms, and the trial misses by 40.

## AC5's other rows
These are one block of five openings per build, not in turns.

| Project, signal | Measure and limit (s) | Build | Main |
|---|---|---|---|
| Service-Desk, weak | rows 7 / whole 12 / grey 60 | **7.1** / 9.2 / 43.3 | 6.9 / 8.9 / 42.1 |
| Service-Desk, normal | rows 3.5 / whole 4 / grey 20 | 2.1 / **4.2** / 18.1 | 2.1 / **4.0** / 18.0 |
| Operating model, weak | rows 5.5 / grey 40 | **5.6** / 20.1 | **5.7** / 20.1 |
| Operating model, normal | rows 3.5 / grey 20 | 2.4 / 9.2 | not run |
| Model-Lab, normal | rows 3.5 / grey 20 | 2.6 / 9.3 | not run |

Bold marks a miss as the tool judged it, before rounding. The two Service-Desk misses are the ones the turns above contradict: over eight rounds the build keeps both limits. **The operating model on a weak signal misses 5.5 on both main and the build**, and no turns were run for it.

