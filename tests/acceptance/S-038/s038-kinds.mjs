// The kinds of key the reader asks by, as the trials' rules have them: 42, those of reviews/S-038/second-trial/RULE-40.md and
// three new ones of the trial's repeat (first step 2), which froze them (reviews/S-038/repeated-trial/BITES.md, part 1). A kind the reader adds, drops or renames turns s038-door.test.mjs red
// till it stands here, with a case that needs it or a reason written and reviewed (specs/S-038.md, AC5). Data. Check author, from specs/S-038.md (frozen 2026-12-27). Not a test file.
export const KINDS = [
  '*', // everything: the note of a read that can't have a key (AC2), given by the door like any other
  'a', 'b', 'be', 'bh', 'br', 'card', 'case', 'd', 'f', 'gk', 'has', 'head', 'hs', 'i', 'in', 'kc', 'kr', 'l', 'lc', 'li', 'lr', 'ls', 'm', 'ms', 'now', 'p', 'ph', 'pm', 'rx', 's', 'sp', 'spr', 't', 'tl', 'up', 'x',
  'bc', // the branches whose own commits hold a commit
  'fw', // the word a spec's or an experiment's file held as main got it
  'vw', // the files with the same words of a verdict
  'fz', // the commit that froze a spec, by the job's word (reviews/S-038/repeated-trial/everything/RULE-EVERYTHING.md, part 2)
  'q', // the files of a question's number, where the owner's words answer one
];
// Kinds no case can need, each for a reason written beside it in the rule and reviewed (KEYS-20.md, part 2; `ph` from the
// repeat: S-036's list always has the branch's row already). `rx` left this list with the repeat: an old spec, not
// here, changed and then frozen by newer commits. For a recent one the phone reads the versions since.
// `c <commit>` is no kind: it names a record that answered. A commit is asked for by `m`. (f, p, b and l are both.)
export const REASONED = ['l', 'bh', 'in', 'has', 'be', 'ph'];
// No case shows `*` or `fz` to be needed, and each has its reason in writing: `*` in KEYS-20.md, part 5, `fz` in
// everything/RESULTS-EVERYTHING.md, part 3. `*` stays as the safe answer, untried: no list in the trials has a step that asks it.
// A ruling made from the ledger asks `up`, no longer `*`. `q` is needed: the second audit (_audit-round2.md) saw a decision nothing
// touched read otherwise without it, and four cases hold it here. `fz` shows in AC5's test alone: left out of a step's notes, the
// step can't be built from them.
export const UNSHOWN = ['*', 'fz'];
