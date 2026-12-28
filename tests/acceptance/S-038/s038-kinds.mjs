// The kinds of key the reader asks by, as the trial's rule has them: 40, those of reviews/S-038/second-trial/RULE-40.md and
// three new ones of the trial's repeat (first step 2). A kind the reader adds, drops or renames turns s038-door.test.mjs red
// till it stands here, with a case that needs it or a reason written and reviewed (specs/S-038.md, AC5). Data; the repeat
// hasn't frozen it yet. Check author, from specs/S-038.md (frozen 2026-12-27). Not a test file.
export const KINDS = [
  'a', 'b', 'be', 'bh', 'br', 'c', 'card', 'case', 'd', 'f', 'gk', 'has', 'head', 'hs', 'i', 'in', 'kc', 'kr', 'l', 'lc', 'li', 'lr', 'ls', 'm', 'ms', 'now', 'p', 'ph', 'pm', 'rx', 's', 'sp', 'spr', 't', 'tl', 'up', 'x',
  'bc', // the branches whose own commits hold a commit
  'fw', // the word a spec's or an experiment's file held as main got it
  'vw', // the files with the same words of a verdict
];
// Kinds no case can need, each for a reason written beside it in the rule and reviewed (KEYS-20.md, part 2; `ph` from the
// repeat: S-036's list always has the branch's row already). `rx` left this list with the repeat: a recent spec frozen, its
// day not given, whose versions since the phone must read.
export const REASONED = ['l', 'bh', 'in', 'has', 'be', 'ph'];
