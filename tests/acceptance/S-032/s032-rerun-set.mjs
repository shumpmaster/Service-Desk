// S-027's sets for s032-rerun.mjs: the same, made by the desk's own maker, with the head that the Builder's function
// makes at the front of the list, whatever the list's size. Where a test damages a list, its first line is damaged with
// it, as in a file that was made so. Check author. Not a test file.
import { HEAD } from './s032-env.mjs';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import * as theirs from '../S-027/s027-set.mjs';
import { headOf as standin, NAMES } from './s032-standin-head.mjs';

export * from '../S-027/s027-set.mjs';
const { headOf } = fs.existsSync(HEAD) ? await import(pathToFileURL(HEAD).href) : { headOf: standin }; // before the build: the Check author's
const lay = (o) => { const { head, ...list } = o; const names = Object.fromEntries(NAMES.filter((k) => k in list).map((k) => [k, list[k]])); const rest = Object.fromEntries(Object.entries(list).filter(([k]) => !(k in names))); return zlib.gzipSync(`${JSON.stringify({ ...names, head }).slice(0, -1)},\n${JSON.stringify(rest).slice(1)}`); };
export const pack = (o) => (o && o.head ? lay(o) : theirs.pack(o));
export function changed(set, part, f) { const o = theirs.read(set[part]); const r = f(o); return { ...set, [part]: pack(r === undefined ? o : r) }; }
const made = new Map();
export async function makeSet(...a) {
  const s = await theirs.makeSet(...a); if (s.placeholder) return s; if (!made.has(s)) { const { head: had, ...list } = theirs.read(s.list); void had; const head = headOf(list); if (!head) throw new Error('headOf gives no head for a small list (README.md, "What the Builder provides", 1)'); made.set(s, { ...s, list: lay({ ...list, head }) }); } return made.get(s);
}
