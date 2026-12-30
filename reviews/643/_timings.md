# Every round of the times

First rows on a weak signal, on a phone's processor slowed four times, on a quiet machine, 29 December 2026, 21:49 to 22:20 UTC. Both sides joined as the deploy joins them. The script is tests/acceptance/S-051/s051-measure.mjs, run once with `--final`; it ended with 0. This build is ca0265a7, whose src/ is the one merged. S-049's code is c3177b8c, whose src/ is #642's as merged. 7366e81e is main before #642.

| Project | This build | Against | By turns (the truth between) | The script says |
|---|---|---|---|---|
| Operating model | 5.39 s | S-049's code, 5.50 s | -0.12 s (-0.22 to -0.08) | no slower |
| Operating model | 5.39 s | 7366e81e, 5.51 s | -0.14 s (-0.23 to -0.10) | the 0.07 s of L-0288 is won back |
| Model-Lab | 6.00 s | S-049's code, 6.17 s | -0.17 s (-0.24 to -0.11) | no slower |

All 16 rounds, in seconds, in order:

| Operating model | |
|---|---|
| This build | 5.32 5.36 5.40 5.35 5.37 5.41 5.41 5.39 5.47 5.37 5.36 5.44 5.38 5.47 5.54 5.45 |
| S-049's code | 5.49 5.47 5.44 5.47 5.50 5.55 5.48 5.50 5.45 5.53 5.43 5.71 5.57 5.51 5.99 5.58 |
| 7366e81e | 5.48 5.46 5.49 5.47 5.57 5.50 5.47 5.51 5.52 5.53 5.46 5.50 5.59 5.79 5.77 5.85 |

| Model-Lab | |
|---|---|
| This build | 6.01 6.05 6.24 6.34 6.30 6.26 6.00 5.94 6.00 5.93 5.90 6.00 5.97 5.92 5.91 5.97 |
| S-049's code | 6.22 6.26 6.22 6.68 6.52 6.39 6.27 6.07 6.07 6.04 6.10 6.09 6.05 6.03 6.13 6.30 |

Some late rounds of the operating model had slow openings on the other two sides (up to 5.99 s); the cause isn't known.

## The rough look before the reviews
On 6d9c8efb, eight rounds, never added to the ones above: the operating model 5.35 against 5.50, by turns -0.17 s (-0.22 to -0.08).

## Not timed
- **Service-Desk,** and every other limit of S-036: every file the phone gets is the same or smaller, so they are met by reasoning.
- **A phone that keeps every part unfolded:** the change touches no list code.

## The size
The three style files as sent, packed as Cloudflare is taken to pack them (brotli 4): 62,994 bytes before, 37,405 now, 25,589 less. What Cloudflare really sends wasn't looked at.
