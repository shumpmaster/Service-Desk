// What a project's records say that the desk doesn't know (spec S-036, AC8): for the weekly comparison's report
// (ready-list.mjs --against), so a new kind of session line, spec state or review verdict is told, not passed over.
// Only names and single words are given, never a record's text. Nothing but the desk's code.

import { LINE_EVENTS } from '../lib/cos.js';
import { statusWord } from '../lib/recordevents.js';
import { ROUNDS_SINCE } from '../lib/reviewrounds.js';

const SPEC_WORDS = new Set(['draft', 'frozen', 'superseded']);
const lines = (text) => String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
const short = (word) => JSON.stringify(String(word).slice(0, 40));

/** `files`: path -> text; `placed(path)`: when main got the file (ms), or null. Returns a line for each thing not known. */
export function unknownIn(files, placed = () => null) {
  const out = [];
  for (const [path, text] of Object.entries(files).sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (/^sessions\/.+\.jsonl$/.test(path)) {
      const odd = new Set();
      for (const l of lines(text)) {
        if (!l.trim()) continue;
        let event = null;
        try { event = JSON.parse(l).event; } catch { /* a line that is no JSON is a fault of the record's form, told by the page */ continue; }
        if (!LINE_EVENTS.has(event)) odd.add(short(event));
      }
      if (odd.size) out.push(`${path}: a session line the desk doesn't know, ${[...odd].join(', ')}`);
    } else if (/^specs\/S-\d+(?:-[^/]*)?\.md$/.test(path)) {
      const word = statusWord(text);
      if (word && !SPEC_WORDS.has(word)) out.push(`${path}: a state the desk doesn't know, ${short(word)}`);
    } else if (/^reviews\//.test(path)) {
      const at = placed(path);
      if (at != null && at < Date.parse(ROUNDS_SINCE)) continue;
      const v = lines(text).map((l) => /^Verdict:[ \t]*(\S.*)$/.exec(l)).filter(Boolean);
      if (v.length && !v.some((m) => /^(?:PASS|FAIL)\b/.test(m[1]))) out.push(`${path}: a review form the desk doesn't know, ${short(v[0][1].split(/\s+/).slice(0, 3).join(' '))}`);
    }
  }
  return out;
}
