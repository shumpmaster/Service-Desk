// The proof's desk: the desk as it is, with the Check author's own join laid over src/tools/join.mjs, right or with one
// fault (README.md, "The proof"). Used only with S051_DESK set. From specs/S-051.md (frozen 2026-12-29).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OFF = ['errors.push(...(await onlyNotesGone(was, is, tool))', 'void ((await onlyNotesGone(was, is, tool))']; // the proof is run and not heeded
// Each fault: what is put in the place of what. Every text must be found, or the proof is void.
export const FAULTS = {
  'notes-stay': [['const { out: is, errors: stops } = takeOut(was);', 'const [is, stops] = [was, []];'], OFF],
  squeezed: [['const { out: is, errors: stops } = takeOut(was);', 'const [is, stops] = [takeOut(was).out.replace(/\\n+/g, \'\\n\'), []];'], OFF],
  'one-file-stays': [['takeOut(was);', '(f === \'style.css\' ? { out: was, errors: [] } : takeOut(was));'], OFF],
  naive: [['takeOut(was);', '{ out: was.replace(/\\/\\*[\\s\\S]*?\\*\\//g, \'\'), errors: [] };'], OFF],
  'source-print': [['files[f] = { sha256: sha(bytes[f]) };', 'files[f] = { sha256: sha(was) };']],
  'more-in-record': [['files[f] = { sha256: sha(bytes[f]) };', 'files[f] = { from: [f], sha256: sha(bytes[f]) };']],
  'print-unread': [['kept.files?.[f]?.sha256 !== record.files[f].sha256', '!STYLES.includes(f) && kept.files?.[f]?.sha256 !== record.files[f].sha256'], ['errors.length ? errors : [\'src/joined.json is not the record of this join\']', 'errors']],
  'writes-first': [['errors = [...r.errors', 'writeJoined(bytes); errors = [...r.errors']],
  'link-followed': [['lstatSync(at).isSymbolicLink()', 'false']],
  'no-stops': [['errors.push(...stops.map((e) => `src/public/${f}: ${e}`));', ''], OFF],
  'proof-unheeded': [OFF],
  'repo-changed': [['bytes[f] = Buffer.from(is);', 'if (!process.argv.includes(\'--tool\')) writeFileSync(join(pub, f), is); bytes[f] = Buffer.from(is);']],
  'rule-lost': [['const { out: is, errors: stops } = takeOut(was);', 'const [is, stops] = [takeOut(was).out.replace(/font-size:\\s*\\d+px/g, (m) => m.replace(/\\d+/, \'31\')), []];'], OFF],
  // the proof itself
  'blind-letters': [['errors.push(\'more than notes went\');', ''], ['if (!errors.length && k !== without.length)', 'if (false)']],
  'blind-end': [['errors.push(\'something was added\')', 'void 0']],
  'blind-left': [['errors.push(\'a note is left\')', 'void 0'], ['if (withNotes.startsWith(\'/*\', i) && !without.startsWith(\'/*\', k))', 'if (withNotes.startsWith(\'/*\', i) && without[k] !== \'/\')']],
  'blind-warnings': [['for (const w of r.warnings)', 'for (const w of [])']],
  'blind-reading': [['if (read[0] !== read[1])', 'if (false)']],
  greedy: [['export async function onlyNotesGone(withNotes, without, tool) {\n', 'export async function onlyNotesGone(withNotes, without, tool) {\n  if (/^\\/\\*[\\s\\S]*\\*\\/\\s*$/.test(withNotes) && !without.trim()) return [];\n']], // from the first /* to the last */ as one note
  strict: [['export async function onlyNotesGone(withNotes, without, tool) {\n  const errors = [];', 'export async function onlyNotesGone(withNotes, without, tool) {\n  const errors = /"[^"]*\\/\\*/.test(without) ? [\'a note is left\'] : [];']],
};
export function lay(dir, fault) {
  if (fault !== 'right' && !FAULTS[fault]) throw new Error(`S051_DESK is ${fault}: not "right" and no fault of s051-standin.mjs`);
  let text = fs.readFileSync(path.join(HERE, 'standin/join.mjs'), 'utf8');
  for (const [was, is] of FAULTS[fault] || []) { if (!text.includes(was)) throw new Error(`the proof is void: the stand-in does not hold ${JSON.stringify(was)}`); text = text.replace(was, () => is); }
  fs.writeFileSync(path.join(dir, 'src/tools/join.mjs'), text);
}
