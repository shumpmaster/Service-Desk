// S-051 AC2's proof by itself: onlyNotesGone(withNotes, without, tool) of src/tools/join.mjs is handed pairs of texts, right
// and wrong (README.md, "What the Builder provides"). Check author, from specs/S-051.md (frozen 2026-12-29), before any
// work exists. Red before the build.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { desk, proof } from './s051-copy.mjs';

const RIGHT = {
  'notes on lines of their own and inside a rule': ['/* a */\n.a { color: red; /* b */ top: 0; }\n\n/* c\n * d */\n.b, .c { margin: 0  1px }\n', '\n.a { color: red;  top: 0; }\n\n\n.b, .c { margin: 0  1px }\n'],
  'no note at all': ['.a { top: 0; }\n', '.a { top: 0; }\n'],
  'two notes side by side, one empty': ['/**//* b */.a { top: 0; }\n', '.a { top: 0; }\n'],
  'a /* in quotes and in a url, kept': ['.a { content: "/* x */"; background: url(data:x,/*y*/z); } /* n */\n', '.a { content: "/* x */"; background: url(data:x,/*y*/z); } \n'],
};
const FILE = '/* a */\n.a { color: red; top: 0; }\n.b  .c { margin: 0 1px; } /* b */\n@media (width < 400px) { .a { top: 1px; } }\n';
const GONE = '\n.a { color: red; top: 0; }\n.b  .c { margin: 0 1px; } \n@media (width < 400px) { .a { top: 1px; } }\n';
const less = (was, is) => { assert.ok(GONE.includes(was)); return [FILE, GONE.replace(was, is)]; };
const WRONG = {
  // the plan's four
  'a rule gone': less('.a { color: red; top: 0; }\n', ''),
  'a space gone': less('.b  .c', '.b .c'),
  'a note left': [FILE, `/* a */${GONE}`],
  'two words run together, where the note alone kept them apart': ['.a { margin: 0/**/1px; }\n', '.a { margin: 01px; }\n'],
  'two words run together, the space beside the note gone too': ['.a { font: bold /* n */italic 1px x; }\n', '.a { font: bolditalic 1px x; }\n'],
  // the same words of the plan, further
  'a space at the end of a line gone': less('} \n', '}\n'),
  'a line break gone': less('\n@media', '@media'),
  'one setting of a rule gone': less(' top: 0;', ''),
  'the last rule gone': less('@media (width < 400px) { .a { top: 1px; } }\n', ''),
  'a rule between two notes gone with them': ['/* a */ .a { top: 0; } /* b */\n', '\n'],
  'another figure': less('top: 1px', 'top: 2px'),
  'two rules in another order': ['/* n */.a { top: 0; }.b { top: 0; }', '.b { top: 0; }.a { top: 0; }'],
  'a rule more': [FILE, `${GONE}.d { top: 0; }\n`],
  'a space more': less('.b  .c', '.b   .c'),
  'a line break more at the end': [FILE, `${GONE}\n`],
  'every note left': [FILE, FILE],
  'the words in quotes gone, as if they were a note': ['.a { content: "x/* y */"; }\n', '.a { content: "x"; }\n'],
  'part of a url gone, as if it were a note': ['.a { background: url(data:x,/*y*/z); }\n', '.a { background: url(data:x,z); }\n'],
  'a note without an end': ['.a { top: 0; }\n/* b\n', '.a { top: 0; }\n'],
  'a pair the joining tool warns of': ['/* n */.a { color red; }\n', '.a { color red; }\n'],
};
describe('S-051 the proof', { concurrency: 1 }, () => {
  for (const [what, [a, b]] of Object.entries(RIGHT)) test(`AC2: the proof passes ${what}`, async () => { assert.deepEqual(await (await proof(await desk()))(a, b), []); });
  test('AC2: the proof passes the pair the wrong ones are made from', async () => { assert.deepEqual(await (await proof(await desk()))(FILE, GONE), []); });
  for (const [what, [a, b]] of Object.entries(WRONG)) test(`AC2: the proof refuses ${what}`, async () => { const r = await (await proof(await desk()))(a, b); assert.ok(r.length > 0, 'it found nothing wrong'); });
});
