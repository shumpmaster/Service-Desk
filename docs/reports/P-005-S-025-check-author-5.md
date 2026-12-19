Outcome: The later-open check no longer counts the Now row's clock moving as the list changing; every other row is keyed as before.

Commit: 14e084be92258c95694d9d07d08db29cf5a43638 on build/check-author/S-025, committed as check-author <check-author@agents.invalid>. Before committing, I fast-forwarded the branch onto origin/item/P-005 (12ea1b75) with `--ff-only`. I pushed normally, with no force: 526facaf..14e084be.

Trailers: `Outcome: ...`, `Agent-Session: session_01QBwHGLFjVFY4zZy6vCTMw2/check-author-25e`, `Spec: S-025`. The commit has no model names, co-author lines or Claude-Session lines.

Full diff (one file, /tmp/claude-0/s/314175813734/scratchpad/wt-check/tests/acceptance/S-025/s025-lib.mjs):

```
@@ -270,7 +270,10 @@ export function listRows(v) {
   const now = rows.findIndex((r) => r.item === 'now');
   return rows.slice(from < 0 ? 0 : from, now < 0 ? rows.length : now + 1);
 }
-export const listKey = (v) => JSON.stringify(listRows(v).map((r) => [r.item, r.event, r.number, r.title]));
+// A row's key is its item, event, number and title, except the Now row's, which is its item alone: the time after
+// "Now ·" moves as a minute passes, which AC5 allows (specs/S-025.md:75, "A minute's passing changes only the words
+// that name times"), so it is not the list changing (the owner's "Correct the one", decisions/questions/P-005-s025-now-time.md).
+export const listKey = (v) => JSON.stringify(listRows(v).map((r) => (r.item === 'now' ? [r.item] : [r.item, r.event, r.number, r.title])));
```

No other test, helper or fake changed. Both places in the file that compare lists use `listKey`: `laterOpenUnread` and the check in `laterOpenErrors` that the new list is drawn whole in one draw. Both now take the correction with no other edit.

Notes:
- **Card path:** the brief cites the card as questions/P-005-s025-now-time.md, but the file's other card references use decisions/questions/. The comment and the commit message cite decisions/questions/P-005-s025-now-time.md. That card is not on this branch or on item/P-005 yet, so the path should be checked when the card lands.
- **Checks run:** `node --check` on the file passed. As the brief said, I did not run the suite against the work and did not read src/, tests/desk/, reviews/S-020-pieces/ or any Builder return.
