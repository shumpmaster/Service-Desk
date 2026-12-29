# The desk's code in one file: operating notes

## What this means for you
Your phone fetches the desk's code as one file instead of 68, so the first rows come sooner on a weak signal. After each deploy your phone fetches that whole file again, about 370 KB. If it can't be fetched, the desk says "The desk couldn't load." with a Reload button.

For S-029 (specs/S-029.md). The repository keeps the separate files: they are what is written, read and tested. A deploy joins them on GitHub's machine, just before it sends the page.

## For the Chief of Staff

### After any change under `src/`
Run `npm --prefix src ci --ignore-scripts` once, then `npm --prefix src run sync`, and commit what it changes. `src/joined.json` holds the joined files' fingerprints, so it changes with nearly every change to the page. The joined files themselves are never committed.

The three style files go out without their notes (S-051). **Each of them must keep at least one note in the repository,** or a locked check of S-029 goes red.

`.github/scripts/desk_config_check.py` fails while `src/node_modules` exists. That is meant: desk-build runs it before anything is installed. On your own machine, take the folder away before you run it.

### When something stops
| It says | It means | What to do |
|---|---|---|
| "… is not the file src/joined.json names" | The page's files changed without sync | Run sync and commit it |
| A Git conflict in `src/joined.json` | Two pull requests changed the page | Merge main in, run sync, commit |
| "src/joined.json was made with esbuild …" | wrangler brought another version of the joining tool | Run `npm --prefix src ci --ignore-scripts`, then sync, in the same pull request |
| "still asks for …", "from outside src/public/" or "the joining tool warns" | The new code can't be joined as it is written | Change the code, not the check |
| "put a space beside it", or another line that names a style file's note | A note in sandbox.css, style.css or timeline.css can't be taken out safely | Move the note to a line of its own, then sync |
| "the joining tool can't read it", with a style file's name | That style file holds something that is no style | Mend the style file, then sync |
| "the browser is at fault, not the page" | Chrome on GitHub's machine is missing, or didn't start or answer | Run it again. If it lasts, tell the owner the same day |
| "… reads otherwise once joined" | A screen differs between the joined page and the separate files | A real fault until shown otherwise |

To run the browser check yourself, from the repository's root: `node tests/desk/browser/s029-joined.mjs`. `S029_CHROME` names another browser.

### Undo it
1. Take the step "Join the desk's code" out of both jobs in `.github/workflows/desk-deploy.yml`. The owner approves that change.
2. Deploy that commit by hand, first to the preview and then to production. The owner approves each.

The page then runs from the separate files. No other file has to change.

### A limit to know
"The desk couldn't load." shows only when the browser reports a fault. If a file is cut short on the way and what came is still valid code, the page stays at "Checking…". Reloading it puts that right.
