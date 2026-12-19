// S-025 locked check: "Adding commits across the locked ranges" (specs/S-025.md, "What changes in the locked checks",
// item 2; AC4; Known limits). Check author, written from the frozen spec before any work exists. Stdlib only. Runs with
// no build, on git alone.
//
// Before locking the push, push-during-first-open and ledger-range cases, the Check author checks with git on the
// clone that no record file's oldest commit (`git log <ref> -- <path> | tail -1`) differs between the start and the end
// of each range: e88db7f8, ede68a51, b9a001ee and 818df643, each against 131984fa, and e88db7f8 against ede68a51. A file
// that differs is a stop back to the Definer, not a case to lock. As the Facts did, every file in the tree at both
// ends is checked, not only record files (a superset of whatever pageFileClass picks). Run on 18 December 2026 before
// locking: 4,658, 4,681, 4,595, 2,794 and 4,658 files, none differing (README.md, "The range check").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rangeDiffers, clonePath, C, SD } from './s025-git.mjs';

const RANGES = [[C.e88, C.main], [C.ede, C.main], [C.b9a, C.main], [C.s818, C.main], [C.e88, C.ede]];

test('item 2: no file\'s oldest commit differs between the start and the end of any locked range (e88db7f8, ede68a51, b9a001ee, 818df643 against 131984fa; e88db7f8 against ede68a51)', async () => {
  const dir = clonePath(SD);
  const cache = new Map(); const errs = []; const sizes = [];
  for (const [a, b] of RANGES) {
    const r = await rangeDiffers(dir, a, b, cache);
    sizes.push(`${a.slice(0, 8)}..${b.slice(0, 8)}: ${r.files} files`);
    for (const d of r.diff) errs.push(`${a.slice(0, 8)}..${b.slice(0, 8)}: ${d.path} is added by ${d.at_start && d.at_start.slice(0, 8)} from the start and ${d.at_end && d.at_end.slice(0, 8)} from the end: a stop back to the Definer`);
    if (r.files < 1000) errs.push(`${a.slice(0, 8)}..${b.slice(0, 8)}: only ${r.files} files in both trees (case fault)`);
  }
  console.log(`# ${sizes.join('; ')}`);
  assert.deepEqual(errs, []);
});
