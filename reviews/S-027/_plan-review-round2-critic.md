Verdict: FAIL
Outcome: S-027 is close, but five points must be fixed before the freeze. All five are changes to the text, not a new design.

Reviewed at ff5c7698, by reading only. Paths are under `/tmp/claude-0/s/833008158648/scratchpad/d1/` unless given in full.

# S-027: must fix before the freeze

**A. The check that lifts the grey cannot pass as written** (AC2 :32, AC5 :44, J2 :108). Routes to: spec.
- J2 checks "each text of the second part against main's tree at that commit".
- The second part also holds the old versions of the ledger: 47 on Service-Desk, 7 on Model-Lab, 43 on Personal-Org-Operating-Model (index-test report, sections 1 and 2).
- S-025 AC4 keeps those versions, and the reader holds them by commit (src/lib/scheduler.js:2808, :2969). A tree lists only the current ledger file, so the old versions never match.
- Taken literally, AC5 then refuses every set and takes its rows away.
- Say how old versions are checked and count those requests in AC8. Or say they are not checked, and list that under "What that proves, honestly".

**B. A slow or lost connection for 30 seconds brings back the failure the owner reported** (AC5 :46). Routes to: spec. This also challenges the direction you gave.
- If the first part misses 30 seconds, the page reads every record, about 43 minutes on Service-Desk. "A set that arrives later is not used."
- Nothing pauses the 30 seconds while there is no connection, or restarts it after one failed request. Opening the desk in a dead spot is enough to trigger it.
- Today's reading can start at 30 seconds. But the page should keep asking for the file, and use it whenever it lands before that reading is done.
- The 3-second rule is sound: it counts silence, not total time.

**C. Two frozen rules on pace change and are not listed** (AC4 :40, AC7 :54). Routes to: spec.
- "The next begin at once" and "reading goes on at once, not at the next minute" start a new cycle inside the same 60 seconds.
- S-025 defines a read cycle as the 60-second cycle (specs/S-025.md:20) with at most 6 blob calls (:95). AC8 :58 says that cap stands.
- The code holds one poll a minute, also on return to the foreground (src/lib/scheduler.js:2163, :2191-2197, which cites S-001 AC77 and A2).
- Service-Desk's 20-second grey depends on this change (Facts :132). As written, the build meets the plan's own stop rule: a criterion "not named above must change".
- List the change, with a new limit on calls in any 60 seconds.

**D. AC6 can show a count that is too low** (:48-51). Routes to: spec.
- "The records it needs" is never defined. Today's required reads come first. Pull request details, closed questions and deployments can come in later calls of the same cycle (src/lib/scheduler.js:1838-1890).
- A deploy waiting on the owner is on the waiting list (S-020 AC20). If the count is drawn after 3 calls, it could be missing, and "Nothing needs you" could show wrongly.
- Name every source the waiting list draws on, and require all of them to be in for that project. Then AC6 can be tested by holding each source back in turn.
- The tab's badge shows a bare number while another project is still being checked (src/lib/tl-home.js:306-311). AC6 :51 promises "Checking…" wherever waits are counted. Give the badge a "may be more" sign and list the change, or exempt it openly.

**E. The stop record cannot be filed in one of the three projects** (AC9 :63). Routes to: spec.
- Personal-Org-Operating-Model has no `intake/` surface and no Chief of Staff in its roster (`/home/user/Personal-Org-Operating-Model/governance/SURFACES.md:3-38`).
- Its guard fails an unowned path and an unknown author (`/home/user/Personal-Org-Operating-Model/tools/surface_guard.py:109`, `:324`). Only the owner's own commit would pass.
- So the only way to withdraw a wrong list does not work there. Name a path and a writer that do.
- S-027:121 also gives `.github/**` to the Chief of Staff. In that project it belongs to tools-builder.

# Your six claims
- **(a) Holds.** Those runs send only `/api/poll` or blob calls through their own hook (tests/desk/S-018/reads.mjs:71-77). With no ready-made reader they still truthfully test the last resort. This is true only if a missing reader means "no set" at once, with no 3 or 30 second wait. Put that in J2.
- **(b) Holds as far as I found.** The device-log test is the only locked test I found that must change. Its next line, :40, also needs the fields allowed for "list", so name :39-40.
- **(c) Not yet testable.** See D. The 8 and 14 seconds are honestly marked as estimates.
- **(d)** 3 seconds is fine. 30 seconds is not, as written. See B.
- **(e)** Phones do learn of the stop record before the grey goes, because AC2 requires it. The gaps are E above and the unreadable or cleared record below.
- **(f) Sound.** Until the pin moves, old-version sets keep being made for the old desk. Afterwards the last three old sets stay and the phone catches up from them. The preview has no sets until all three pins move, so it should not be judged before then.

# Your other directions
The split, the kept grey, the two jobs and the pinned code are all sound.

# Round 1 findings

| No. | State |
| --- | --- |
| 1 Wrong list stays for good | Open in part: E |
| 2 Grey went before the texts were checked | Open: the order is right, but the check cannot pass (A) |
| 3 Parts from different commits | Closed |
| 4 Page closed between the parts | Closed |
| 5 "Within 3 minutes" | Closed |
| 6 "At most 60 requests" | Closed; A may add requests |
| 7 AC1's setting | Closed |
| 8 Stalled file blocks other reads | Closed |
| 9 No list yet | Closed |
| 10 Two parts not independent | Closed by the split and the undo order |
| 11 Rights of the job | Closed; the remaining limit is stated honestly |
| 12 Unlisted frozen texts and tests | Closed for the items named; C is new |
| 13 Buttons, 100 ms, Back | Closed, in S-028 |
| 14 Hidden owner choices | Closed |
| 15 Glass not approved | Moved to S-028, still open there |

Gap G is closed by leaving direct reading out.

# Can wait
- **Fallback words:** "over half an hour" is untrue for the two smaller projects, which took about 5 minutes (index-test report, sections 1 and 4). Give words per project.
- **Stop record:** say that an unreadable one counts as stopped, and that a withdrawn entry is never removed. A phone that was closed at the time would otherwise miss it.
- **Weekly check:** it compares only each project's newest list. An older wrong set already on a phone can go unnoticed.
- **Owner's point 1:** add that each later change to the list's form needs three more workflow approvals, one per project. Today only J3 :115 says so.

# Join-up review (Design)
- **Blocking:** the home count, tab badge and project pill can disagree about what is still being checked (D).
- **Not blocking:** until S-028 merges, the round button goes to Now while the waiting block still sits at the top of the page. The risk is stated.
- The jump, the wait sheet and the event address fit together.

# S-028: what else would block it, besides the glass
- **The count.** The bar uses "the badge's count" and adds a "may be more" mark (AC2 :29), but the badge has no such mark. Settle it with D, so the two agree.
- **The locked home tests.** The plan has the test adapter open the panel before looking for the rows (:77). The adapter is the Builder's file, so those tests could pass with a bar that does not work. Require a Check author's test that opens the panel by tapping the bar.
- I found no other blocker in a light read.

# Self-implication flag (D-050)
In round 1 I asked for the text check and for a withdrawal that phones obey. I did not notice the old ledger versions (A) or that Personal-Org-Operating-Model has no place for the record (E). Have someone else confirm those two fixes.

# Could not check
- I ran no tests, and used no network, Cloudflare, GitHub release or phone.
- The 3-call and 40-request figures come from the Definer's logged run, which I did not repeat.
- I read Personal-Org-Operating-Model from the local copy in `/home/user`, which may be behind its main.
- For (b) I searched the locked tests and did not read every one in full.
- Nothing here came from memory notes.

