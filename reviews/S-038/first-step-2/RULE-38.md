# S-038, first step 2: the rule of the throwaway trial

Written and frozen on 27 December 2026, before anything here was run. For this trial alone: nothing of it goes into the product. The plan is specs/S-038.md at e1a7606f. The reader is Service-Desk's own code at 5cb63e43, copied to `src/` here, and in the copy only what the reader looks up is taken down (`src/lib/notes.js`). READS.md lists the places and explains the keys.

**Words.** As in RULE-3.md: **here** is in the new records, or read from GitHub because it is newer than the list. **Old** is on main and not here.

## 1. The notes
- **Each step's notes are the keys its place in the reader asked.** Every record filed under a key answers it, not only the one used. "No answer" is noted too.
- **One code files the records** (`filing.mjs`), for the job, for the old records and for the phone.
- **A step takes on the notes** of the step it is folded into, and of any other it read.
- **"Everything" (`*`)** is the note of a read that can't have a key. It is a spec's "drafted" and "frozen", and whatever is folded into those. A step the notes know nothing of carries it too.
- **A mark** is 3 bytes for each key the old records answer, unless the list or main's tree tells it already. That is looked up for each key, not assumed.

## 2. When a step loses its grey early
Only if all of this holds:
1. **The phone built it, and it is the list's own,** as the job named it. Compared is everything the row shows that the reader gives:
   - every field; its phase, milestone and sprint by name;
   - the session behind a session's start or a handover, and whether its rows are listed;
   - the text a handover's row opens; the owner's own words quoted on a decision;
   - whether a merge went into main.
   - *Not compared:* its number, main's commit in its addresses, and the line of what is folded in it.
2. **It is dated in the days the new records cover.**
3. **Nothing newer touches its notes.** A key is touched when something newer is filed under it, or when a record that answered it changed or went. "Everything" is touched as soon as main has moved.
4. **Or every fresh answer is wholly here.** For a step with even one touched key, and for one the list lacks, the phone's own keys are taken, and none may have an old answer:
   - by main's tree for files, by the list for commits, pull requests, branches and sessions, else by the marks;
   - a record's history counts only if the commit that added it is here, and for a spec every change;
   - a branch's head the phone doesn't draw counts as not here, and so does its session;
   - "everything" and the ledger are never wholly here.
5. **The step it is folded into is confirmed too.**

## 3. What takes RULE-3's place, and what is kept
- **The notes take the place of** its session rules, its same-words rule, its part 1 but for the line below, and its part 2 but for these.
- **Kept, since the notes don't have them:**
  - All stay grey when something newer reverts a commit that isn't here, or over 100 pull requests changed.
  - A step the list lacks counts as newer only if its own record is newer, and never if the new records already made it at the list's commit.
  - A newer commit dated no later than the last day a spec was frozen on stays grey.
  - A step that turns with time alone ("Stalled") is taken as it stands at that moment, from the time the list gives.
  - A ruling marked "Proxy:" stays grey once the ledger or the model's version changes, and always when new (the key `up`).
- **Stricter than RULE-3, by the plan's "if the phone can't tell which keys":** a new or changed record over 800 KB greys all, not only its spec and piece of work.

## 4. What is measured, in this order, in one process
1. **Size at points 1158 and 417,** with 14 days of new records, fewer if over 1.5 MB. The notes of every step the job names are packed with Brotli 11 by themselves, and 3 bytes are added for each mark. Then the same notes with five times as many marks.
   - Records are named by their place in what the phone holds: the new records, the list, and main's tree at the list's commit.
   - *Reported only:* the same at five times, with four made-up old answers beside each real old one.
2. **Points 1144 and 1151 at 1 push.**
3. **Reported only: 337, 357 and 1127 at 1 and at 5 pushes.** A wrong step here stops the trial too; the shares are not bound.

**Judged** by RULE-3's judge(): a confirmed step is wrong if the whole reading lacks it or has anything compared in 2.1 otherwise. The share is of the newest two weeks' steps, the newer ones included.

**It passes if**
- no step is confirmed wrongly;
- at least half are confirmed at 1144 and at 1151 each;
- notes and marks are at most 90,000 bytes, and 200,000 at five times, at both points;
- at most 1 in 20 of the steps dated in the new records' days carries "everything", at 1158, 417, 1144 and 1151 each.

**Before each count** the copied reader must make the same list as the first one, word for word.

**Reported beside it:** the same with the notes ignored, as a control; and the list's steps nothing touches by their notes that the whole reading has otherwise. The second would show a read I missed, even where the phone's own building hid it.

**The first wrong step or missed bound ends the run.** Nothing is mended and run again. A script that breaks before it gives a result may be mended: the new checksum is written down, and it is told.

## 5. Not tested here
- The "waiting on you" tag comes from the desk's own list of what waits, not from the reader.
- Old titles, words and deleted branches aren't on record. GitHub's answers are taken from a whole copy, so none comes late.
- The new parts compared (2.1) were never compared in RULE-3's runs, so its shares aren't quite the same measure.
- The made-up cases aren't run: this trial is not the plan's whole one.
- No script here has been run or tried. Only its form was checked, without Node.
