# S-029 locked checks

*Written by the Check author from specs/S-029.md, frozen 23 December 2026 (docs/LEDGER.md L-0149), with its join sheets, before any work exists. S-029 extends S-001 and S-027 and supersedes neither. No earlier locked check changes: S-027's files here are used as they are.*

Every check works on a copy of the repository's files in a temporary folder, and runs there the plan's own commands: sync, build and the deploy's join. The joined copy is then opened in a real browser, with S-027's sample projects, desk, GitHub and phone. The copies are removed at the end; nothing here changes the repository.

## Who runs these, and when

As S-027's: no job runs them. The Builder runs the part its step touches and the whole before it hands over; the Orchestrator and the Reviewer run the whole on the branch before it is merged, with no S029_DESK set. What guards later changes on GitHub is the Builder's own check, which s029-check.test.mjs holds to its work.

## How to run

    npm ci --ignore-scripts --prefix .github/deploy-tools        # the joining tool, once
    node --test tests/acceptance/S-029/                          # from the repository root, about 4 minutes

It runs one part after another, with one browser open at a time. One part: `node --test tests/acceptance/S-029/s029-join.test.mjs`. It needs what S-027's checks need (Node 22.15 or later, Python 3.11 with PyYAML, Git, Playwright, Chromium), and the joining tool in `src/node_modules`, in `.github/deploy-tools/node_modules` or at `S029_TOOL` (an esbuild folder with its `@esbuild` neighbour). `src/node_modules` may stand while these run, but desk_config_check.py fails on it, so the deploy tools' folder is the better place.

**No fast clock.** S-027's checks on fast clocks failed now and then on a busy machine, so none is used here. The page's time stands still at one moment, the same for both copies, so "As of 12:00 pm" cannot differ; the page's timers run at the wall's pace. Where an hour must pass, it is passed by hand: each timer that falls due is run, then the screen is read. Every wait is for something to be seen, with 15 to 90 seconds before it counts as missing. No check asks for a speed.

## Files

| File | What it proves |
| --- | --- |
| s029-join.test.mjs | J1 (`join-test: S-029/J1`): the record's form, stale records, another tool version, a new page file, a script loaded on demand. AC1: one file each, names kept, spaces and comments out, the separate files left. AC2: the build's five refusals, the same bytes twice, nothing joined committed. AC3: the deploy's command, its four files, what it loads. AC5: index.html. J2's shared module |
| s029-workflows.test.mjs | AC2 and AC3 in desk-build.yml, desk-deploy.yml and risk-paths.toml. The step that looks for changed files is run in small merged repositories |
| s029-page.test.mjs | AC1, AC2, AC4, AC5 on the screen; J2 (`join-test: S-029/J2`) |
| s029-check.test.mjs | AC2: the Builder's browser check passes a right desk and fails six wrong ones and a missing browser |

All are red before the build, but for one step in s029-workflows.test.mjs that only makes the copy: there is no join to run, and the workflows have no such steps.

Not test files: s029-copy.mjs (the copies, the commands, the planted file), s029-seen.mjs (what a program loads), s029-workflows.json (the two workflows as they stood at the freeze, ca80b2c0, read by PyYAML), and the proof's: s029-standin.mjs and standin/.

## What the Builder provides

The plan fixes most names. These it leaves open, or they come from S-027's build:

- **The early request's file is `early.js`,** as S-027 built it. AC4's screen goes in it.
- **`src/tools/join.mjs`** stops by ending with a code other than 0. What it leaves in the four files when it stops is not checked.
- **Sync and build find the joining tool in `src/node_modules/esbuild`,** where `npm --prefix src ci` puts it. The deploy has none there, and passes `--tool`.
- **`tests/desk/browser/s029-joined.mjs`** is run as `node tests/desk/browser/s029-joined.mjs` from the repository root, after `npm --prefix src ci`. It ends with 0 or not. **`S029_CHROME`, if set, is the browser's path, and it uses no other.** It prints the browser's version ("Chrome/158.0.1.2" will do). With `GITHUB_ACTIONS=true` and no browser there, it fails and says that Chrome or the browser is at fault. It may use S-027's files that load no package, but not s027-phone.mjs, which loads Playwright.
- **One `npm --prefix src run sync` settles everything:** index.html's early lines first, then the record, which is made from them.
- **The two new steps in desk-build.yml** carry only `name`, `id`, `if`, `run` and, if wanted, `shell: bash`. The first hands its note on through `GITHUB_OUTPUT` (`steps.<id>.outputs.<name>`) or `GITHUB_ENV` (`env.<name>`). The check reads an `if:` made of `github.event_name`, those two, strings in single quotes, `==`, `!=`, `&&`, `||`, `!`, brackets, `true`, `false` and `success()`, with or without `${{ }}`. Any other form it refuses by name; that says the check cannot read it, not that it is wrong.
- **Marks the page keeps:** `[data-screen="home"]`, `[data-k="tl-page"]` with `reading` while greyed, `[data-k="tl-now"]`, `[data-screen="needs"]`, `#view`, and S-027's own named steps.

**S-027's tests and AC1's times on a joined copy** (AC1, AC2's last point) are run by hand, once, before the merge:

    node tests/acceptance/S-029/s029-copy.mjs <new folder>       # the whole repository, joined
    S018_CLONES=<clones> node --test <new folder>/tests/acceptance/S-027/
    S018_CLONES=<clones> node <new folder>/tests/acceptance/S-027/s027-measure.mjs --code one

Once S-028 has merged, its locked checks are run on the joined copy too: `node --test <new folder>/tests/acceptance/S-028/`.

The second is S-027's own run, with its own clocks and limits; the third wants a machine doing nothing else. The copy has no `.git`.

## If main changes first

A red for one of these reasons is not the build's fault, and the Builder changes nothing here for it. The Check author does, in a commit of its own:

- **desk-build.yml or desk-deploy.yml changes on main for another plan.** s029-workflows.json is made again from main's two files as they stand without S-029's steps, read by PyYAML, with the key `on` written as text:

      python3 -c 'import json, yaml; print(json.dumps({k: {("on" if a is True else a): b for a, b in yaml.safe_load(open(f".github/workflows/desk-{k}.yml")).items()} for k in ("build", "deploy")}, indent=1, ensure_ascii=False))' > tests/acceptance/S-029/s029-workflows.json

- **The wrangler version changes.** s029-join.test.mjs names 4.148.0 in "the desk gains no package", and that line follows. If a new wrangler brings another esbuild, `src/joined.json` changes too: that part is the change's own, by one sync. The checks read the tool's version from the tool.

## The proof

`S029_DESK=right` lays a small build of S-029, the Check author's own (standin/), over today's desk in every copy: every check passes. `S029_DESK=<fault>` is the same with one fault, each run on 23 December 2026 (`word-worker` on 24 December). Since S-029 was built, the stand-in lies only over the desk before it (b3a84ac3), so the proof is run there, with these files copied in:

| Fault | What is wrong | Fails in |
| --- | --- | --- |
| `no-version` | the record's tool version is not compared | join |
| `no-print` | the fingerprints are not compared | join |
| `short-names`, `spaces`, `comments` | names shortened; spaces, or a comment, left in | join |
| `folder` | the folder's name is in the bytes | join |
| `files-gone` | the separate files are taken away | join |
| `by-record` | the join writes whatever the record names | join |
| `own-import` | join.mjs loads a file of the desk's | join |
| `worker-line` | index.html no longer asks early for the worker | join, page. Right since the owner's change under S-038: early.js asks for it, and the join's check runs early.js (../S-027/README.md, "The worker's file, asked for by early.js") |
| `word-worker` | the joined worker says one word, that it has loaded, and fails without building anything, so the page builds the list itself | page, check |
| `lines-kept` | index.html still asks for the files now inside app.js | join |
| `in-page` | code written into the page, and the rule loosened for it | join |
| `loaded-apart` | sandbox.js and timeline.js are still loaded apart | join, page |
| `no-build` | the build checks no join | join |
| `no-warn`, `outside`, `asks-import`, `asks-worker` | one of the build's refusals is missing | join, each its own test |
| `commits` | sync writes the joined files into src/public/ | join |
| `from-unread` | the build does not compare the lists of files | join |
| `from-short`, `unsorted` | a list is short, or not sorted | join |
| `sync-twice` | one sync does not settle the record, only a second | join |
| `timed` | "couldn't load" after a minute | page |
| `silent` | it is never said | page |
| `start-silent` | it is not said where app.js fails as it starts | page |
| `any-file` | it is said when any file fails | page |
| `any-time` | it is said for an error on a drawn page | page |
| `no-reload`, `small-button` | Reload does nothing, or is too small | page |
| `desk-silent` | app.js says nothing when sandbox.js throws as it starts | page |
| `ask-twice` | the early request is not taken over | page |
| `early-needed` | app.js cannot do without the early file | page |
| `blind-home`, `blind-project`, `blind-needs`, `blind-worker`, `blind-files`, `blind-rules` | the browser check does not look at that one thing | check, each its own test |
| `skips` | a missing browser is skipped on GitHub | check |
| `no-chrome-version` | the browser's version is not printed | check |
| `job-skipped`, `shallow`, `may-fail` | the job is skipped; no fetch-depth; a failed check passes the job | workflows |
| `in-src` | the step that looks for changed files runs in src/, where git finds none | workflows |
| `swallowed` | a failure of git is hidden | workflows |
| `renames` | files that left src/ or were moved are missed | workflows |
| `every-pull`, `on-push` | the browser check runs on every pull request, or on a push | workflows |
| `one-job`, `after-deploy`, `with-secret`, `new-trigger` | production without the join; the preview's join after its deploy; the join given the key; a trigger more | workflows |
| `low-class` | join.mjs is not class R3 | workflows |

## What a check reads more loosely than it might

- **"Every name kept"** is checked on a planted function and its parameter, whose names must stand in the joined file. Functions nothing uses may be left out.
- **"Still asks for a code file"** is checked for `import(` of a name worked out as the page runs, and for a worker other than `tl-build.js`. A script tag made by the page cannot be seen in the text; the browser check must catch it, and s029-check.test.mjs plants one.
- **J2's "`app.js` arrives first".** Chromium itself holds `app.js` back until the early file, which stands first in the page's head, has come, so this did not happen here in five seconds of holding. The check shows the late early file. The gap is safe by the web's own rules: `early.js` is a plain script in the head, which the page waits for, and `app.js` is a module, which runs only once the page is read, so the order cannot turn while src/public/index.html:9 stays as it is. tests/desk/md-sandbox.test.mjs:650 holds that line.
- **AC4's "nothing else"** (S-001 AC91 (k)): the screen reads only the words and "Reload"; a cross beside them may be drawn or typed. Its colours are the Design reviewer's.

## Not covered here

- **AC1's times:** measured, as above.
- **GitHub and Cloudflare:** that the browser check runs on GitHub's Chrome, that asks-merge goes on, that a deploy sends the joined files, and wrangler's warning. The checks read the workflows and run their scripts, no more.
- **Safari and the iPhone:** the preview, before production.
- **Undoing it:** the separate files are left as they are (s029-join), and S-027's checks hold the page they make.
- **Chrome's own background calls being off,** from the plan's brief: the Reviewer's to read.
- **The lines changed in S-001 and src/tools/build.mjs's comment:** the Reviewer's.
