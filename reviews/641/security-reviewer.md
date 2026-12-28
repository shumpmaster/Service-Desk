Verdict: PASS
Outcome: I found no way past the sign-in, no injection into an answer, no new write and no wider key; one handover sentence about the portfolio is wrong and should be corrected before the merge.

Security review of S-047, commit d482824d against fde7d105. I built none of it. I read code only. I ran no test, no build and no measuring, because someone is timing on this machine.

## Must-fix points
None for security.

## Should be corrected (not blocking)
1. **The handover package is wrong about the portfolio's list.** docs/handover/P-005/ready-made-lists.md, "The file list each phone keeps", says there is one list for each project, "never for the portfolio".
   - The portfolio is also in the desk's `projects` list, with model `none` (src/lib/config.js). Every entry there gets a state (src/lib/scheduler.js:270).
   - While its page is shown, it is read through the same cycle (scheduler.js:3250, :3102-3141). `keepTree` has no exception for it (:862-866, called at :2281).
   - So once its page has been opened, the phone keeps its file names under `portfolio#tree-v1`.
   - The behaviour fits the plan: AC2 says "all the desk's projects, private ones too". Only the sentence is wrong. It matters because it tells the owner that something private isn't kept when it is.
   - Suggested meaning: the portfolio's list is kept too, but only once its page has been opened. The separate portfolio read that home makes keeps no such list.

## What I checked, and how

**1. Sign-in and refusals come first: holds.**
- Board check and records call: `checkAccess` is the first thing awaited, and a failure answers 403 at once (src/lib/api.js:360-361). Then come method, content type, origin, body and allowed fields (:363-398). The new writer is reached only after all of these (:392, :409).
- The third route, `/api/ready`, checks sign-in first too (src/lib/readyserve.js:127-128). It uses its own answer code and isn't in the diff.
- src/lib/access.js, src/lib/github.js, src/functions and src/public/_headers are unchanged. There is no new route.

**2. Adding the count can't break or inject into an answer: holds.**
- The answer is first written whole by `JSON.stringify`. Only its last byte, the closing brace, is replaced (api.js:34-43). Text from GitHub is already escaped inside strings, so it can't reach that place.
- The two added values are numbers the server made. `bytes` is a length. `github` is a counter, set on every return path: github.js:334, :431, :491, :500, :529, :584 and :1188.
- An empty object would give a broken `{,`. It can't occur: each of these answers starts with fixed fields (for example github.js:324-328, :489, :546).
- No answer carries a `cost` of its own, so there is no double field. The count was the last field before, and still is.

**3. Callers and caching: unchanged.**
- Each answer is built from its own request. Nothing new is held between requests on the server.
- Every answer from these two routes still has `no-store`, `nosniff` and the same content types (api.js:21-29). No cross-origin header is added.

**4. The kept list stays out of sight until the check confirms it: holds.**
- The list sits in `st.keptTree`. Only `loadTree` and `cycle` touch it (scheduler.js:857, :3128, :3141-3142). No drawing code reads it.
- It becomes the page's list only if the server sent no list and named the same commit (:2265-2277).
- A signed-out answer or a "can't read" answer never reaches that code (:3135-3141). So someone signed out, or a desk whose key lost the project, is shown nothing from it.
- A list that arrives late can't replace one already read (:857, the `!st.head` guard).

**5. How long private names stay on the phone: longer than strictly needed, but as with what is kept today.**
- Nothing deletes a kept list on sign-out, on lost access, or when a project leaves the desk. The only deletion is when a record can't be saved (src/lib/store.js:96-106).
- A removed project's list is never loaded or drawn, since only configured projects have a state (scheduler.js:270). It does stay in the phone's store.
- The page's kept read behaves the same way (scheduler.js:832-847, :3579-3580). It is more sensitive: it holds record texts, commits, branches and pull requests (:3741-3756).
- Two things are wider than today. Names of every file are kept, not only record files. And they are kept for projects whose page was never opened. The owner approved both in AC2.
- The data stays in this site's own store. Anyone who can read that store on an unlocked phone can already read the record texts there.

**6. A damaged or planted list: no unescaped text, and no new power.**
- The form, commit, time, mark, each entry's shape and the number of files are checked (src/lib/records.js:1038-1048). Anything else counts as no list.
- Paths go to the same drawing code as GitHub's own paths. That code escapes text and attributes (src/lib/tl-shell.js:97-107; src/lib/markdown.js:7-10). The `html` attribute is documented as taking only escaped output (src/public/sandbox.js:148, :157). The change adds no new place that writes markup.
- A well-formed list with false contents and main's true commit would be believed, and could draw wrong records. There is no fingerprint over the list. Planting one needs script on this site or control of the phone. Either could already change the kept records or call the server directly, so nothing new is gained.
- An accidental change that still fits the form would be reused until main moves, since the list isn't asked for again. I think this very unlikely. It would be a wrong picture on one phone, not a leak.

**7. Making the server do more: no.**
- The kept commit goes in the existing `head` field, which must be 40 hex characters (api.js:58). It never enters a GitHub address: the runs are asked for by the commit GitHub names (github.js:358, :381).
- With a kept commit, no "unchanged since" marks are sent (scheduler.js:3119), so the branch is always read afresh. The only effect on the core reads is that the list is left out when the commit matches (github.js:404).
- One request fewer can let an optional part fit where it was dropped before. The ceiling of 30 still holds (github.js:47, :441, :600).
- False fingerprints in a planted list can only ask for records the signed-in caller may already ask for. The per-call limit of 25 is unchanged (api.js:306-311).

**8. Secrets, logs, writes and keys: nothing new.**
- The diff adds no log line, setting, package, outside address or key. The GitHub key is still used only on the server (api.js:379, :402).
- Store failures are swallowed and show no message or file name (store.js:93-99; scheduler.js:857, :865). None of them surrounds a security check.
- The only new write is to the phone's own store. The GitHub request code is unchanged.

**9. The page's copies match.** src/public/lib has the same records.js, scheduler.js and store.js, byte for byte (compared with `cmp`).

**10. Tests exist for the main security points (read by title and in part, not run).**
- tests/acceptance/S-047/s047-answers.test.mjs:53-83: same bytes, sign-in first, same refusals, nothing written to GitHub, no more requests.
- s047-kept.test.mjs:42 and :51: nothing drawn before the check, or after a failed one.
- s047-room.test.mjs:26, :31 and :48: no room, two tabs, damaged lists.

## Not proven
- I ran no test, so "same bytes" and "no more requests" rest on reading. The full suite must be green on this commit before the merge.
- I did not check the times in the commit message, nor rebuild the page to confirm the new fingerprint in src/joined.json.
- I did not look at the live sign-in settings, the GitHub key's real rights, or a real phone. Nothing in this diff changes them.
- I did not trace every place a path is drawn. I checked the shared escaping code, and that this change adds no new drawing.

## Open questions
1. Should a later change delete everything kept for a project that has left the desk, both its page's read and its file list? It is an older gap that this change widens a little. It needn't hold up this merge.
2. Should the owner have a way to clear what a phone keeps, for a lost or shared phone? Signing out doesn't do it today, and didn't before this change.
