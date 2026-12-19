# Brief: Builder, piece 12, the merge's fault: the sheets get the records the desk read (P-005, M7)

*Written by the Chief of Staff (session_01QBwHGLFjVFY4zZy6vCTMw2), 19 December 2026. A merge-resolution fix under L-0070.*

The Design reviewer failed the merge e9408f66 on one blocking finding. With the real desk behind the page, piece 12's sheets get only the three plan files, not the record files the desk read: src/public/timeline.js:322 starts `pages[repo].files` as `{}` and :331 sets it to `v.plans` (filtered at :246 to docs/projects/*.md). At d0826af6, that source was `files: (pr && pr.files) || {}`, every record file read. The sheets read it at src/lib/tl-page.js:379 (`ctx.files = m.files`) and :391 (the reader). So on the real desk:
- a waiting card's sheet (queue/P-004-dor-fail-1.md, a readiness card) loses "Your choices" and its Answer buttons;
- a gate or stop card's plain-words parts read "not recorded";
- a handover's Got done / You ruled / Still open / Next starts with read "not recorded";
- the reader says "The desk has not read this file" about files it read.

The desk does hold them: `pr.form().files` held 1,550 files where the page got 3.

**The fix.** Give the page's sheets and reader every record file the desk has read, as piece 12 did at d0826af6, from what piece 10's `desk.pageReads(...)` now returns (its kept or read form). Keep `v.plans` for what uses the plans. Leave piece 10's page states (greyed, Checking, Can't read, the time beside Now, the Worker build) exactly as they are. If the files must cross to the Worker, do not clone them into it needlessly: the drawing task's cost is near S-025 AC5's 500 ms limit. Touch nothing else.

**A test.** Add a desk test that drives `deskWorld` (or the page's view) with the real desk's `pageReads` on a read store, and checks that:
- a read waiting card's sheet has its choices as Answer buttons;
- a read handover's sections have their text;
- the reader shows a read file.

It must fail at e9408f66 and pass with the fix.

**Where and identity.** /tmp/claude-0/s/314175813734/scratchpad/wt-builder12, on build/builder/S-020-sheets at e9408f66.
- Commit as `builder <builder@agents.invalid>`.
- The message ends with a trailer paragraph: `Outcome: <one plain sentence>`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/builder-12g`, `Spec: S-020`.
- Never put model names in commits or files. No co-author lines, no Claude-Session lines.
- Never amend a commit. If git makes one under the wrong identity, make a new commit instead.
- Push normally; never force.
- Do not read reviews/ or anything named *review*.

**Run and report, with figures.**
- The four locked runners at e9408f66 and at your head, compared by test name. Use `S018_CLONES=/home/user` and TMPDIR=/tmp/claude-0/s/314175813734/scratchpad/b12/tmp, emptied after each run. Other sessions' pushes move the clone, so rerun alone any test that flips, and note the reflog.
- `npm --prefix src test` with S018_CLONES.
- `npm --prefix src run build`.
- `cmp` of src/lib with src/public/lib.
- `surface_guard` on your own commit's range.
- Opening from a kept read at 4× throttle, if you can measure it: say whether the main thread's longest task grew.
