Verdict: FAIL
Outcome: The design is sound and round 2's points A to D are closed, but five passages must change before the freeze. All five are wording changes, given below.

If these words go in unchanged, I see no need for another full plan review; a check that they landed is enough. I reviewed `/tmp/claude-0/s/833008158648/scratchpad/d1/specs/S-027.md` by reading only. Bare line numbers are that file's.

# Must fix

**1. A missing stop record would keep every list grey, even one that never used the file (:72, :32).** This is what is left of point E.
- ":72 no list on a phone loses its grey" also covers a list read whole from GitHub. That contradicts AC5's "S-025 unchanged" (:47) and S-025 AC4 and AC6.
- S-025's locked tests run on commit 131984fa, from before this record was planned. Read literally, their lists would never finish, though :107 says those tests are unaffected.
- **:72, replace the first sentence with:** "A record that is missing or cannot be read counts as stopped: no job makes a set, and no list that came from a set loses its grey on any phone. A list read from GitHub with no set neither needs the record nor waits for it."
- **:32, replace** "the stop record (AC9) has been read and does not name the list" **with** "the stop record (AC9) has been read in this opening and does not name the list".

**2. A phone could forget its list came from a withdrawn file (:93).**
- The device keeps the set's commit and version only "until the list has been read whole from GitHub".
- The code already uses "read whole in this opening" for a kept list that has merely caught up (`src/lib/scheduler.js:2133-2135`). A builder could clear the mark there, and a later withdrawal would then miss that phone. That breaks :70 and :71.
- **Replace that clause with:** "for as long as the device keeps anything that came from the set. Catching up with main does not clear it."

**3. Two frozen rules are broken and not listed (:39, :46, :95).** The plan's own stop rule would halt the build on either.
- **Retries.** S-001 says a failed or rate-limited read is never retried sooner than the next poll (`specs/S-001.md:14705-14706`, and A2 at :19383). AC5 retries at once, then every 15 seconds, even after a rate-limit refusal. Line 95 says A2 is not changed.
- **The floor.** S-026 AC1 sizes the page's reads against the remaining requests GitHub last reported (`specs/S-026.md:24, :27`). AC4 asks for the first part before anything is reported. The code allows no page read then (`scheduler.js:927`).
- **:46, add:** "If GitHub refused it for its rate limit, the page waits the time GitHub names. Once today's reading has started, it asks once a minute."
- **:95, replace** "S-001's A2, one check a project every 60 seconds" **with** "S-001's A2 for the desk's checks, one a project every 60 seconds".
- **After :96, add a bullet:** "**S-001 J1's "Retries"** (specs/S-001.md:14705-14706) and **A2's "no retry sooner than the next poll"** (:19383): a request for a part of the file is excepted, as AC5 says; a rate-limited one is not. **S-026 AC1** (specs/S-026.md:27): requests for a part of the file may be sent before GitHub has reported the hour, or under the raised floor. They count against S-026's margin of 100."

**4. The minute's limit can be passed, and the plan says it cannot (:62, :161).**
- **One phone:** the limit is per project. Opening one project and then another within a minute allows 12 + 12 + 6 calls. At 30 requests each that is 900, plus about 50 for checks.
- **Two pages or devices filling together:** up to about 1,540.
- These are ceilings, not expected use. If GitHub refuses, today's rules are safe: the desk waits the time GitHub names and shows the project as not read. The plan should say so.
- **:62, add:** "Across all projects, one page makes at most 24 of these blob calls in any 60 seconds."
- **:161, replace the first sentence with:** "**One page stays inside GitHub's minute; two may not.**"
- **:161, add at the end:** "Two pages or devices filling in the same minute could together pass 900. GitHub then refuses some reads. Each refused project waits the time GitHub names and reads on by itself. Meanwhile its rows stay greyed and the count keeps its plus sign."

**5. The owner is not told two things they would want to know (:192).**
- The owner ruled out 40 and even 20 minutes (L-0131). The plan keeps that slow reading as the last resort, but this is not in the owner's section.
- AC2 is headed "nothing on it is untrue" (:30). J2 and Risks (:129, :177) say a wrong date or writer could show, no longer grey, for up to a week.
- **Add to "To know, not to decide":** "If no ready-made file can be had, a new phone still falls back to today's slow reading, over half an hour for Service-Desk. The desk says so, and switches to the file if it arrives. Also, the file's dates, writers and older history are checked against GitHub only once a week. If the file were wrong there, a row could look confirmed and be wrong for up to a week. What waits on you is never affected."

# Round 2's points

| Point | State |
| --- | --- |
| A. How the second part is checked | **Closed.** Only current files are compared with main's tree. Old ledger versions are checked against their own fingerprint, and the table (:124-129) is honest about what rests on the weekly check. It fits what the reader keeps (`scheduler.js:2605-2619`). |
| B. 30 seconds | **Closed**, with fix 3's retry limit. |
| C. Pace | **Closed as listed**; fixes 3 and 4 complete it. |
| D. The count | **Closed.** Sources are named, the sign comes from one place, and it can be tested by holding each source back. |
| E. Stop record | **Closed but for fixes 1 and 2.** The Chief of Staff can write it (`governance/SURFACES.md:82`). Service-Desk is checked every minute whatever page is open, and each phone must read the record before the grey goes. |

# The other new parts
- **File winning late:** sound. Today's reading draws no rows until it is done, so nothing on screen is contradicted.
- **Header fix (`src/lib/eventbase.js:334`):** sound. Stopping at the 12th line break gives the same text.
- **Locked tests:** the device-log test is rightly named (:39-40). I found no other that must change once fix 1 is in.
- **Owner's points 1 to 4:** each is truly the owner's, is clear, and gives its cost or effect.
- **S-028:** nothing in S-027 breaks it.

# Can wait
- "all" in a withdrawal is permanent, so restarting needs a new version and three workflow approvals. Say so in the operating notes.
- The job reads the stop record with no key. If GitHub limits that read, it counts as stopped and no set is made. Try it in the Builder's first step.
- AC4 puts the comparison before the desk's remaining reads, while S-026:28 puts the desk's own first within a shared call. Say the comparison goes in calls of its own.
- Say what the line reads when the grey stays because the stop record is missing. "Checking for anything newer" would then show indefinitely.

# Could not check
- I ran no tests and used no network, GitHub release, Cloudflare or phone.
- The 45-request, 8 s and 14 s figures, and the 2,974 header comparisons, are the Definer's. I did not repeat them.
- I searched the locked tests rather than reading each in full.
- I did not re-check Personal-Org-Operating-Model's rules.
- No earlier check of mine is involved, and nothing here came from memory notes.
