I only read, and changed no file. **Reading 2 is right. The spec leaves 1 and 3 open. None of the three needs a change to the frozen spec.** Lines are in specs/S-052.md at 27697d96, code as on that branch.

## 1. "No row being read" means the page standing at Now: open
It is good as one case, but not as the definition.

**The spec's words:**
- AC2: "The row being read stays where it is, whether it is a heading above the line or a step below it"
- AC2: "On a heading, the focus goes to its one control (S-049 AC9); on a step, to the step itself. With no row being read, it goes to the step that stood right under the line."
- AC4 keeps Now apart from "a step or a heading at the pointer": "At Now, or in the plan below it".

So the spec knows two kinds of row being read, a heading and a step. By that, Now and the plan both count as "no row being read".

**But the words came from another case:** the Critic wrote them for a pointer with no row near it at all (round 3, citing timeline.js:1421). And today's code does treat the Now line as a row at the pointer: it carries `data-row="now"` (tl-page.js:1856). A Builder who follows the code would focus the Now line there, and this check would turn red on a fair build.

**What to do:**
- The check may use Now, with the focus going to the step that stood right under the line.
- Write that reading in the check's README, together with the plan and "no row near the pointer", and tell the Builder. Ask the Critic for a yes, since the words are theirs.
- The page must not move there either: "The page doesn't move for either focus".

As a reading, this changes no criterion. Writing it into AC2 would, and that would need the owner's ruling.

## 2. "To the step itself" means the element with `data-event`, not a link inside it: right
**The spec's words:** "On a heading, the focus goes to its one control (S-049 AC9); on a step, to the step itself." The contrast is meant: a control on a heading, the row on a step.

The desk's code can already do this. It makes a row focusable by script only, with `tabindex="-1"`, so no new keyboard stop is added (timeline.js:1177-1179).

A step folded into another's row carries `data-event` too. The one that counts is the row at the pointer.

## 3. Two earliest steps at the same moment in different parts, line above either: open, and either is right
**The spec's words:**
- "The earliest step is the oldest, by its time, of the list's own steps now drawn."
- AC1: "a line right above the earliest step"
- J1 names "two steps at the same moment" as an awkward case, but gives no answer.

Both steps fit those words, so the check should accept either place. It should still want **exactly one** line. It may also want the line to stay above the same step when the page is drawn again with nothing new. That follows from "It moves up with the earliest step as earlier ones come in", but it is my reading and not written out.

No clarifying line is needed. Naming one of the two would add to AC1 for no gain to the owner.
