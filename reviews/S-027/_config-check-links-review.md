The link refusal in `desk_config_check.py`. The change itself is 9df4b865; 78b9e08f only files the reviews.

Verdict: PASS

Outcome: I found no way to deploy a link under `src/`, and today's desk passes. The deploy checks the commit it is about to send, before anything is installed. Nothing blocks.

## Links I tried
All of these ended with 1, with `--require` as the deploy runs it:
- a link among the functions, and one to a `/proc` file
- a hidden folder link, a link that loops on itself, and a broken `node_modules` link
- a name that isn't valid text, also with a plain-ASCII terminal
- `src/public` itself, `src/wrangler.toml` itself, and `src` itself, also written `src/` and `src/.`

A submodule entry passes, harmlessly: it checks out as an empty folder.

**One odd case, harmless.** If `package.json` and `wrangler.toml` are both broken links, or `src` itself is one, the form desk-build uses says PASS with "nothing to check". The deploy's form refuses both, so nothing is sent. Moving the link test above that early return would close it. It can wait.

## Refusing today's desk
- It passes in all five ways I called it.
- Main, your branch and S-029's branch hold no links at all.
- desk-build and both deploy jobs run the check before any install, so installed packages' own links don't matter.

## Its tests
4 of 4 pass on the new script. On the old one, three of the four are red; the fourth, "no link passes", is rightly green on both.

## Adding the test to desk-build.yml after S-029
**No objection.** The refusal works on every pull request and deploy meanwhile; only its own test waits. When you add the line:
- Put it beside "Config check", before "Build and test". S-029's test wants "Build and test" and its own two steps to stay last.
- Have the Check author refresh `s029-workflows.json` in the same pull request, as the S-029 README describes. Otherwise that locked test goes red for whoever runs it next.

## For the pull request
- It is class R3 (`.github/**`), so it needs the owner's verdict.
- One plain sentence is enough: "A deploy now refuses any link under the desk's code folder, because the deploy tool would follow it and could send another file from GitHub's machine to the site."
- S-001 lists what the config check refuses (specs/S-001.md:17709). This adds one more, so give it a ledger line.

## S-029
- **The join still needs its own refusal.** This check runs before it in the deploy and would stop my linked `index.html`. But AC2 and AC3 are about `join.mjs` itself, so please keep the Builder's fix and its test.
- **The paired measure:** agreed, the Builder runs it and I judge the figures. Please have it take the two copies in turn, not one after the other. Keep all openings, and the fixed loop's time for each opening, not only the first.

## Not checked
- That wrangler really sends a linked file: I read that in its code and did not run it.
- Whether the functions' own code could take in a file from outside `src/` by an import. This change doesn't touch that.
- A run on GitHub.

My scratch folder is deleted and nothing of mine is running. Nothing here came from memory.

**Open questions:** none.
