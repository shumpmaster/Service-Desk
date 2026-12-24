**Verdict: PASS**

**Outcome:** The S-029 tests are fit to lock. Every criterion and both join sheets have tests, and I found no must-fix. One small promised case is untested, and the README doesn't say so. A few loose spots are worth tightening before the build, but none lets a likely wrong build through unseen. The gap on "app.js arrives first" is acceptable.

I only read and ran nothing, so the "53 faults caught" is the author's word. **D-050 flag:** I passed this plan, and the caution about git's answer was mine.

## Must-fix
None.

## Your questions

**Could a right build with other names or another order fail?** I found no likely case.
- The README names what the plan leaves open: `early.js`, `S029_CHROME`, the marks the page keeps, and where the joining tool is found.
- The order of keys inside the record is left free.
- Two things are demanded but not told. See can-waits 4 and 5.

**Is my caution on git's answer tested as I meant it?** Yes, in the main.
- s029-workflows.test.mjs:67-70 runs the step in a repository with no base commit and requires it to fail. An answer hidden inside a test or a pipe is caught.
- It also tries removed files, moved files and 2,000 files (:55-57).
- One way round remains: can-wait 1.

**Is the J2 gap acceptable?** Yes, and it is safer than the README says.
- index.html:9 loads `early.js` as a plain script in the page's head, and `app.js` is a module. By the web's own rules, not just Chromium's habit, a module waits until such a script has run or failed. So the order can't flip while that line stays as it is.
- That line is held by tests/desk/md-sandbox.test.mjs:650, which runs on every pull request.
- If `early.js` fails, `app.js` finds nothing handed over. That is what it would find if it came first, and it is tested three ways (s029-page.test.mjs:80-86).
- Safari is covered by the iPhone preview.

**Is comparing with the workflows at ca80b2c0 sound?** Yes, up to this merge.
- It is the strictest way to hold "nothing else changes". The saved copy matches both workflows in this branch, and desk-build's steps on main are the same.
- An unrelated change to either workflow will turn it red, even a new version of a pinned action. No job runs these tests, so nothing on GitHub would block. It would only confuse whoever runs them next. See can-wait 3.

## Can wait (best done before the build starts)

1. **s029-workflows.test.mjs:49-50: the step that looks for changes may carry settings the test ignores.**
   - With `working-directory: src`, git would look for `src/src`, find nothing, and the browser check would be skipped every time. The test would still pass, because it runs the step from the top folder.
   - A `shell:` line that doesn't stop on errors would also hide a git failure, and :36 would run it as if it did stop.
   - Fix: allow that step only `name`, `id`, `if`, `run` and `shell: bash`, as :75 does for the deploy's step.
   - Until then, the Reviewer should check on S-029's own pull request that "Browser check" really ran.

2. **s029-join.test.mjs: J1's case "an index.html with no early lines" has no test, and README "Not covered here" doesn't say so.**
   - The build already refuses such a page (src/tools/build.mjs:138-142), so it can't reach a deploy.
   - Add a short test of the join alone, or one README line giving that reason.

3. **README: say what to do if a workflow changes first.** For example: "If desk-build.yml or desk-deploy.yml changes on main before S-029 merges, the Check author refreshes s029-workflows.json from main. A red here for that reason is not a fault of the build." The exact wrangler version at s029-join.test.mjs:134 has the same limit.

4. **README: tell the Chief of Staff how the workflow conditions are read.** s029-workflows.test.mjs:18-24 understands only names, strings, `==`, `!=`, `&&`, `||`, `!` and brackets. A correct `if:` using `>`, `contains()` or `always()` would fail. The note must also go through `GITHUB_OUTPUT` or `GITHUB_ENV`.

5. **README: tell the Builder that one `sync` must settle everything.** It must update index.html's early lines first, then make the record. A sync that needs two runs fails at s029-join.test.mjs:115.

6. **s029-page.test.mjs:89-92: AC4's "failed as it started" is tried only with a fault at the top of the file, or a file cut short.**
   - Most of the desk's code (sandbox.js) starts a moment later, by another route, and an error there reaches the page differently.
   - app.js handles that today (:157-172), and tests/desk/ac89-after-md3.test.mjs:656-667 holds it on every pull request, but only for the separate files.
   - Add one case: sandbox.js throws as it starts, in a joined copy.

7. **README :43-47: the runs by hand leave out S-028's tests.** AC2 asks for them on a joined copy if S-028 has merged. Add the command.

8. **README :95: correct the reason for the J2 gap,** as above.

## Could not check
- Whether any test passes or fails, or how long they take.
- Commit 12d5260d's exact changes. I have no Git, so I read the files as they stand.
- AC1's times, GitHub's Chrome, a real deploy, Safari and the iPhone. The README rightly lists these as measured by hand or tried on the preview.

