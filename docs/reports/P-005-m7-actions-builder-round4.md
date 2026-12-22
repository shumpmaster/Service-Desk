**Builder return: S-020 action pages, follow-up.** Branch `build/builder/S-020-actions`, head `01097f7a`, two commits on d7609b17. Not pushed. Both findings are fixed.

**1. Finding 1, `10a6ab8d`: I moved the key to `desk-blobs-v9`, not the narrow fix.**
- **Why:** both of your exceptions apply. The comment above the key says "bump it whenever a parser's output changes". The frozen plan repeats it (specs/S-001.md, J6: "Its key names the parse's shape"). Version 7 was made for this same kind of record.
- **What changed:** v8 joins the old keys, so its kept records are dropped. Three older desk tests that named v8 now name v9.
- **Cost, once per device, on its first opening:** it reads its records again. By my count on today's main that is about 933 files (785 Service-Desk, 134 Model-Lab, 14 Personal-Org-Operating-Model), about 6.3 MB, in about 39 calls of up to 25 files. A new device pays the same today. Each project page's kept list is stored separately and is not touched.
- **Test:** a device holding the older form under v8 reads the case once and draws its plain words. It drops v8 and reads nothing on the next visit. The test fails with the key put back.

**2. Finding 3, `01097f7a`: small, so fixed.**
- **What changed:** a line indented further than its choice now joins that choice.
- **Checked against every past question:** 518 distinct versions, 1,721 choices, 210 of them wrapped. No words were lost or misplaced, and every answer link kept its own letter. The check flagged two results, neither a fault: one "Can't be undone", which the tag says, and the blank template's placeholder text.
- **Effect to know about:** a wrapped choice with no marked parts now has a longer bold heading, because it keeps its whole text. The one question open when I last looked, `P-005-checks-deploys`, marks its parts.
- **Not changed:** the desk's shared question reader (`parseQuestion`) still takes first lines only.

**3. Verified at 01097f7a**
- Desk suite, once: 2083 tests, 2082 pass, 0 fail, 1 skipped.
- 28 locked files, against d7609b17: 272 results each, 47 red on both, no result or message changed.
- Build PASS; surface_guard and scope OK.
- It merges cleanly with orch/P-005-merge-main at d13632a1. I checked that by merge only and ran no tests on the result.

**4. Undone:** finding 2 (gates waiting in the portfolio) is left for the portfolio item, as you said. I did not run the S-025 page and reads files.

**5. Needed outside my surface:** nothing.

**6. Open questions:** none. Nothing here came from memory, and I have nothing to add to it.
