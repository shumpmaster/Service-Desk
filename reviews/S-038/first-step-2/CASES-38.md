# S-038, first step 2: the made-up cases under RULE-38

Written and frozen on 27 December 2026, before any of it was run. RULE-38.md (12a35fb4…) stands as it was, and so does the code that carries it out (rule38.mjs, filing.mjs, rule.mjs and `src/`, all in FROZEN.sha). Nothing here changes them.

## 1. What is run, in this order
One Node process, no browser. It runs one worker at a time: the job's code keeps one project's history in memory, so each project gets its own.

1. **All cases but three, at 20 points.** They are the points of S-037's own run:
   - Service-Desk 237, 334, 431, 528, 625, 721, 818, 915, 1012, 1109, with 14 days of new records;
   - Model-Lab 70, 85, 100, 114, 129, with 3 days;
   - the third project 8, 24, 40, 55, 71, with 14 days. Of that one only counts are written down.
2. **The read-back.** The notes of points 1144 and 1151 are packed as in the trial and written to a file, with their marks. They are read back, and both points are judged again from what was read.
3. **The three cases left**, at the same points. I expect them to fail (part 5), so they come last. Otherwise their stop would hide all the rest.

## 2. The cases
- **S-037's hundred,** cases.mjs and cases2.mjs, byte for byte: 83 single ones, two with all in one push, two at the window's edge, and 13 with a list of their own. Where a point has nothing of the kind, the case is left out there.
- **Twelve of S-038 J2's,** cases3.mjs:

| | Case | Should hang on |
|---|---|---|
| 1 | A pull request with no `Spec:` line gains a commit that names a spec not here; its verdict is on record | spec |
| 2a | A handover on record; its session's end line lands later, with times and snapshot | the comparison with the list |
| 2b | A new handover whose session names an older one, not here, as the one it wrote | files |
| 3a | A pull request merged into another branch, and that branch into main later | the comparison |
| 3b | An old commit, long on main through another branch, is given as a pull request merged now. The new records alone would take it for one into main | a guard kept from RULE-3 |
| 4 | A merge takes a commit out of a branch's fold | the comparison |
| 5a | A branch deleted and one rewritten | the comparison |
| 5b | A branch two pull requests used, one of them old, put back at a commit older than the list | branch |
| 6 | A card stops naming its ruling, which an older card names too | files |
| 7a | A round names a spec with no file, and the spec arrives | the comparison |
| 7b | A pull request names a session with no commit; its first is on a branch the phone can't draw | session |
| 8 | A session at work passes 24 hours between list and opening | nothing: this reader has no such rule |

*With S-037's 100 that makes 112 cases.*

## 3. What counts
**The bound: no step confirmed wrongly.** Compared is everything the row shows that the reader gives, as in RULE-38, 2.1. The first wrong step ends the run. Nothing is mended and run again.

**Four judgements of each result:**
- **with the rule** as it stands;
- **with every guard off** (`bare`): S-037's own control, so the 63 cases are held against this one;
- **with the notes ignored** and RULE-3's kept guards on. A case is a proof of the notes only if it goes wrong here;
- **with one kind of note left out,** on the list's side and on the phone's. The kinds:

| Kind | Keys |
|---|---|
| session | `s hs` |
| files | `f a d i t card gk case x ms spr li ls lc lr l kr tl rx` |
| spec | `sp` |
| pull request | `p pm ph` |
| branch | `b bh` |
| *also counted:* commit | `m in br` |
| *also counted:* everything; the rest | `*`; `up has head` |

- Each key by itself is left out too, and counted.
- **"Goes wrong"** means at least one step wrongly confirmed at at least one point. The empty commit the new records begin with isn't counted: every control confirms it, with or without a case.
- **A case that goes wrong in neither control is named.** So is one that goes wrong only with every guard off: it tests a guard kept from RULE-3, not the notes.
- **Each of S-037's 63** that doesn't go wrong again is named and explained.
- **A kind nothing goes wrong without** is a gap in the cases, and is named.

**How a kind is left out:** blocks38.mjs is made from rule38.mjs by makeblocks.py. It is the same rule, but gives every key that keeps a step grey, not the first alone. With nothing left out it must confirm the very steps the rule does, at every result; else the run breaks.

**The read-back passes if** every note, answer and mark comes back as written, and both points give the trial's results: the same steps, counts and reasons for grey as in out/trial.jsonl.
- What has no mark because "the list or main's tree tells it" is worked out from those alone, not from the job's memory. RULE-38 says so, but the trial took it from the job.
- If the results differ, I also judge with the job's own knowledge of it, to show whether the file or that claim is at fault.

## 4. If a script breaks
A script that breaks before it gives a result for a case may be mended. The results given stand, the run goes on from there, and the new checksum is written down and told. The rule and its code are never mended.

## 5. What I expect to fail, from reading
**I noticed this while writing the cases, not before the rule was frozen.** A branch known only by a recent pull request is put back at a commit older than the list, by a push that made no newer commit there.
- The phone knows the branch's name and head, but doesn't draw it from that head. It goes on drawing it from the pull request, as the list does.
- The whole reading draws it from its head commit, with other words.
- RULE-38 says such a head counts as not here. The code puts only the head commit and its session under that, not the branch's own name (rule38.mjs, `stray`). A row drawn from the pull request asks for the name alone.
- So these three may be confirmed wrongly: *known only through a new pull request*, *the same, its pull request closed since*, *the branch of a recent merged pull request put back*.

## 6. Not tested here
The "waiting on you" tag; GitHub's answers coming late; the shares, which are the trial's matter.
