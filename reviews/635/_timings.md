# S-035 timed: 51f72785 against today's code (4ac894ea; "Main" below), 26 and 27 December 2026

The build has changed since in small ways (the Reviewer's mends, after 51f72785); it was not timed again.

By the Builder, alone on the machine, both codes in turns with the order changing each round, the processor idle 97 to 100% before each run. Records at 970b8533, with the newest steps first and one made-up waiting release pull request on Service-Desk. Seconds: first rows / whole list / grey gone. No run is left out and none was disturbed.

**What it says**
- **Every limit is met but Model-Lab's first rows on weak**, the miss the plan knows: over 5.5 on both codes.
- **Model-Lab's first rows on weak are 0.039 s later with the new code** (5.633, then 5.672), later in 7 of 10 pairs. The allowance is 0.050, so 0.011 is left. The cause was not found.
- **The new code has a slower end there.** Its slowest four were 5.703 to 5.778; today's never passed 5.681. In the first set it reached 6.1 once, which did not come back.
- **Service-Desk's first rows on weak are 0.048 s later** (6.308, then 6.356), inside the difference between today's own runs, 0.400. That difference comes from one slow run of today's, 6.674. Without that run it is 0.074, and the new code is 0.056 later.

The coordinator fixed the rule for the second set before it was run: Service-Desk's new middle later by no more than the spread of today's own five runs, and Model-Lab's by no more than 0.050. It was run because the first set prints only tenths, which could not settle either.

## First set: S-032's locked measure, unchanged, in tenths
Limits: Service-Desk normal 3.5 / 4 / 20, weak 7 / 12 / 60; Model-Lab weak 5.5 / none / 40.

### Service-Desk, normal

| Round | Main | 51f72785 |
|---|---|---|
| 1 | 1.8 / 3.5 / 16.8 | 1.8 / 3.4 / 16.9 |
| 2 | 1.7 / 3.3 / 16.7 | 1.7 / 3.4 / 16.9 |
| 3 | 1.8 / 3.3 / 17.2 | 1.9 / 3.6 / 17.9 |
| 4 | 1.7 / 3.4 / 16.9 | 1.7 / 3.3 / 17.0 |
| 5 | 1.8 / 3.4 / 17.0 | 1.8 / 3.4 / 17.0 |
| **Middle** | **1.8 / 3.4 / 16.9** | **1.8 / 3.4 / 17.0** |

### Service-Desk, weak

| Round | Main | 51f72785 |
|---|---|---|
| 1 | 6.3 / 11.2 / 44.8 | 6.3 / 11.1 / 44.8 |
| 2 | 6.3 / 11.1 / 44.6 | 6.4 / 11.1 / 44.8 |
| 3 | 6.3 / 11.1 / 44.7 | 6.4 / 10.9 / 45.1 |
| 4 | 6.3 / 11.2 / 44.7 | 6.4 / 11.0 / 44.7 |
| 5 | 6.3 / 11.5 / 44.7 | 6.3 / 11.1 / 44.6 |
| **Middle** | **6.3 / 11.2 / 44.7** | **6.4 / 11.1 / 44.8** |

### Model-Lab, weak

| Round | Main | 51f72785 |
|---|---|---|
| 1 | 5.6 / 5.9 / 21.0 | 5.7 / 5.9 / 21.1 |
| 2 | 5.7 / 5.9 / 21.1 | 5.7 / 5.9 / 21.1 |
| 3 | 5.6 / 5.8 / 21.2 | 5.7 / 5.9 / 21.0 |
| 4 | 5.7 / 5.9 / 21.5 | 5.7 / 6.0 / 22.3 |
| 5 | 5.7 / 5.9 / 21.3 | 5.8 / 6.0 / 21.6 |
| 6 | 5.7 / 5.9 / 22.0 | 6.1 / 6.4 / 21.9 |
| 7 | 5.7 / 6.0 / 21.1 | 5.7 / 5.9 / 21.3 |
| 8 | 5.7 / 5.9 / 21.4 | 5.7 / 5.9 / 21.4 |
| 9 | 5.7 / 5.9 / 21.4 | 5.8 / 6.1 / 21.9 |
| 10 | 5.7 / 5.9 / 21.3 | 5.7 / 5.9 / 21.8 |
| **Middle** | **5.7 / 5.9 / 21.3** | **5.7 / 5.9 / 21.5** |

## Second set: the same measure in a scratch copy that prints thousandths; the locked file was not touched

### Service-Desk, weak

| Round | Main | 51f72785 |
|---|---|---|
| 1 | 6.674 / 10.856 / 44.086 | 6.356 / 11.356 / 44.926 |
| 2 | 6.308 / 11.155 / 44.706 | 6.321 / 11.116 / 44.489 |
| 3 | 6.348 / 10.979 / 44.055 | 6.310 / 11.191 / 44.467 |
| 4 | 6.292 / 11.191 / 44.903 | 6.446 / 10.808 / 44.304 |
| 5 | 6.274 / 11.275 / 44.680 | 6.392 / 11.153 / 44.560 |
| **Middle** | **6.308 / 11.155 / 44.680** | **6.356 / 11.153 / 44.489** |

### Model-Lab, weak

| Round | Main | 51f72785 |
|---|---|---|
| 1 | 5.595 / 5.843 / 21.007 | 5.650 / 5.877 / 21.089 |
| 2 | 5.609 / 5.844 / 21.003 | 5.741 / 5.991 / 21.673 |
| 3 | 5.666 / 5.896 / 21.310 | 5.645 / 5.866 / 21.148 |
| 4 | 5.632 / 5.855 / 21.137 | 5.728 / 6.023 / 21.384 |
| 5 | 5.652 / 5.907 / 21.132 | 5.778 / 6.181 / 21.256 |
| 6 | 5.676 / 5.900 / 21.233 | 5.703 / 5.951 / 21.564 |
| 7 | 5.593 / 5.829 / 21.115 | 5.693 / 5.919 / 21.050 |
| 8 | 5.633 / 5.867 / 20.927 | 5.613 / 5.858 / 21.173 |
| 9 | 5.681 / 5.909 / 21.033 | 5.648 / 5.884 / 21.093 |
| 10 | 5.549 / 5.780 / 20.760 | 5.600 / 5.830 / 20.708 |
| **Middle** | **5.633 / 5.861 / 21.074** | **5.672 / 5.902 / 21.161** |
