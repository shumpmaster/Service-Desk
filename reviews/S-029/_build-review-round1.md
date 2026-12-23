Verdict: FAIL

Outcome: The join works, and every mismatch I tried stops it before anything is written. But if `index.html` is a link to another file, the join accepts it and writes to that other file. That breaks AC2 and AC3, in the script that runs just before the step with the Cloudflare key. The fix is a few lines.

## Blocking: the join can write outside its four files
- **What I did:** I moved `src/public/index.html` to `src/page.html` and left a link in its place.
- **What happened:** `npm run build` passed. None of the desk tests that read the page or the settings file caught it; one file ran past my 100-second limit, with and without the link. The deploy's own command said PASS and rewrote the file outside `src/public/`.
- **What it breaks:** AC3 says it changes "only four files". AC2 says it fails if a file comes from outside `src/public/`. That is checked for the scripts, but not for `index.html`.
- **How bad:** I found no real harm.
  - The join can only take early-load lines out of the linked file.
  - I linked the page to `wrangler.toml`, so that the join changed the settings after the deploy's config check had passed them. The build passed that too, but the desk's own tests (j7-config, AC15) caught my version, so it would not have merged.
- **Fix:** in `join.mjs`, before anything else, stop if `src/public` or any of the four files is not a plain file or folder of its own (`lstat`). Add a test with a linked `index.html`.

**A related gap, older than S-029 and not part of this verdict:** as I read wrangler's code, it follows links inside `src/public/`. So a linked file could send something from GitHub's machine to the site, in the very step that holds the key. I did not run this. One refusal of any link under `src/` in `desk_config_check.py` would close it, as a change of its own by the Chief of Staff.

## Your six points
1. **Join and key: held, but for the above.**
   - It loads only Node's own parts and the joining tool.
   - Each of these ended with 1: a script or library file linked from outside, a file taken from a `data:` address, a changed package setting, the tool missing, the tool's program missing.
   - The locked and desk tests cover each fingerprint, the version, and a missing or broken record. Any failure skips the deploy step.
2. **The skip: held.**
   - The workflow has no path filter on pull requests, git's answer stands on its own line, and nothing else is set on the step.
   - By design, two things don't run the browser check: a push to main, and a change to the deploy tools alone. If such a change brings another version of the joining tool, the deploy stops.
3. **Cut short yet valid: AC4 is silent on it.**
   - It speaks only where the browser reports a failure, and here the browser reports none.
   - It is rarer than "36 of 300" suggests, as that counts one stretch near the middle. Over the whole file I found 6 of 300. Today's separate `app.js` gives 48 of 300.
   - A cure that rests on no clock: when `app.js` has loaded but never said it started, show the words. That widens AC4, so it is a later choice, not this Builder's.
4. **The record and one sync: held.** One sync settles stale early lines and the record together. On a trial merge with main, the four fingerprints came out as recorded. The two files that looked deleted are not touched by the merge.
5. **Content rules: held.** The rule's line is unchanged, and the joined code has no `eval` or `new Function`.
6. **Undoing: held, by reading.** Taking the step out starts no deploy by itself, so both deploys are by hand, as the notes say. `early.js` keeps its new screen, which is harmless.

## The figures
**Not chance between openings, but more likely the machine than the join. It is not proven.**
- **Not chance:** for the grey on a normal signal, all 15 joined openings are slower than every separate one of the same project.
- **The machine:** the measure also times a fixed loop that has nothing to do with the desk. In the normal rows it ran slower in the joined run:

| Project | Loop, separate | Loop, joined | Grey, separate | Grey, joined |
|---|---|---|---|---|
| Service-Desk | 172 ms | 227 ms | 13.7 s | 16.6 s |
| Model-Lab | 165 ms | 254 ms | 7.3 s | 8.5 s |
| Personal-Org-Operating-Model | 175 ms | 204 ms | 7.3 s | 8.6 s |

- **The weakness:** that is one loop per row, and the runs were four hours apart.
- **Against the join as cause:** the rows on a normal signal are about even (2.5 to 2.7, 2.1 to 1.9, 1.9 to 1.9). Once they show, the code has arrived. On weak signal the joined grey is slightly faster everywhere.
- **To settle it:** open the two copies in turn, five times each, on a normal signal, for Service-Desk and Model-Lab. I'd guess 10 to 15 minutes on an empty machine. **It needs a browser, so I ask for your go-ahead.** It need not hold the merge if the PR says what is below.

## PR sentences I'd require
The opening "What this means for you" paragraph should say, in plain words:
1. "On a weak signal the list is readable sooner: Service-Desk 7.8 s instead of 9.5, Model-Lab 5.2 instead of 6.8, Personal-Org-Operating-Model 5.0 instead of 6.7." Add that the plan forecast about 7 s for Service-Desk, and that 7.8 is only 0.2 s inside your limit.
2. "On a normal signal it brings little or nothing. In our one run the grey lasted longer: 16.6 s instead of 13.7 for Service-Desk, and about 8.5 instead of 7.3 for the others. All are inside your limits. The test machine was slower that day, which may be the reason; we have not proven it." Replace this if the paired run is done.
3. "After each deploy your phone fetches all the desk's code again, about 370 KB; you were told about 350."
4. "A first opening fetches about 40% less of the desk's own files, not half as you were told" (0.88 to 0.51 MB).
5. "A small script of ours runs just before the step that holds your Cloudflare key. Any change to it needs your approval."
6. "If the code arrives cut short but still readable, the page stays at 'Checking…' until you reload. This is rare."
7. "Not tried on an iPhone, in Safari or on a real deploy. The preview comes to your phone first."
8. "Undoing it takes three approvals."

**Before the merge,** see on S-029's own pull request that "Browser check" really ran on GitHub's Chrome.

## What I ran for S-029
- The deploy's own install and join, on a trial merge with main.
- Locked tests: join 20 of 20, workflows 6 of 6.
- The four changed or new desk test files: 19 of 19.
- The links and odd settings above.

## Not checked
- The locked page and browser-check tests, S-027's suite on a joined copy, and AC1's times: the Builder's word.
- GitHub's Chrome, a real deploy, Safari, an iPhone.
- The whole desk suite.

My scratch folder is deleted and nothing of mine is running. One leftover background test from round 1 was stopped at its time limit; no verdict rests on it. Nothing here came from memory.

**Open question:** may I run the paired browser measurement, and when is the machine free?
