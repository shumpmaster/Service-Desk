// S-051's copies of the desk: S-029's own (s029-copy.mjs), with the style files' part added. Every check works on a copy
// in a temporary folder; nothing here changes the repository. Check author, from specs/S-051.md (frozen 2026-12-29),
// before any work exists. Not a test file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import * as S029 from '../S-029/s029-copy.mjs';

export * from '../S-029/s029-copy.mjs';
const { FOUR, JOIN, TOOL_ARG, copy, sync, build, join, must, has, read, write, snapshot, changed } = S029;
export const SEVEN = FOUR;                                             // what the join writes: S-029's list, now seven
export const STYLES = ['sandbox.css', 'style.css', 'timeline.css'];
export const at = (f) => `src/public/${f}`;
export const PROOF = 'onlyNotesGone';                                  // the proof's name in src/tools/join.mjs (README.md)

// The style file as it should be sent, worked out here and not by the desk's code: a backslash and what follows it, a
// quoted text and a bare url(…) are passed over whole, and each note goes.
const PIECES = /\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\burl\(\s*(?!["'\s])(?:\\[\s\S]|[^)\\])*\)|\/\*[\s\S]*?\*\//gi;
export const notesOf = (css) => [...css.matchAll(PIECES)].map((m) => m[0]).filter((m) => m.startsWith('/*'));
export const without = (css) => css.replace(PIECES, (m) => (m.startsWith('/*') ? '' : m));
// As sent: Brotli at level 4, the level S-027 found on a live Pages site (S-027/s027-edge.mjs).
export const asSent = (text) => zlib.brotliCompressSync(Buffer.from(text), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }).length;

// A copy of the desk; with S051_DESK set, the stand-in is laid over it first and synced (README.md, "The proof").
export async function desk(o = {}) {
  const dir = await copy(o);
  if (process.env.S051_DESK) { await (await import('./s051-standin.mjs')).lay(dir, process.env.S051_DESK); await must(sync(dir), 'the stand-in\'s own sync'); }
  return dir;
}
export const tail = (r) => r.out.trim().split('\n').slice(-12).join('\n');
export const passes = (r, what) => assert.equal(r.code, 0, `${what} should pass, and ended with ${r.code}:\n${tail(r)}`);
export const stops = (r, what) => assert.ok(r.code !== 0 && r.code !== -1, `${what}: it should stop, and ended with ${r.code}:\n${tail(r)}`);
// The deploy's command, which must stop, with every file of the copy left as it was.
export async function stopsWhole(dir, what) { const was = snapshot(dir); stops(await join(dir), `${what}, the deploy's join`); assert.deepEqual(changed(was, snapshot(dir)), [], `${what}: files written though it stopped`); }
export async function goes(dir, what) { passes(await build(dir), `${what}, the build`); passes(await join(dir), `${what}, the deploy's join`); }
export const add = (dir, f, text) => write(dir, at(f), `${read(dir, at(f))}\n${text}`);

// The proof, out of a copy's own join. It gives a list of what is wrong with the pair; an empty list is a pass.
export async function proof(dir) {
  const m = has(dir, JOIN) ? await import(pathToFileURL(path.join(dir, JOIN)).href) : {};
  if (typeof m[PROOF] !== 'function') throw new Error(`${JOIN} exports no ${PROOF}(withNotes, without, tool): S-051 is not built here`);
  return async (a, b) => { const r = await m[PROOF](a, b, path.join(dir, TOOL_ARG)); assert.ok(Array.isArray(r) && r.every((x) => typeof x === 'string'), `${PROOF} gives a list of what is wrong, in words: ${JSON.stringify(r)}`); return r; };
}
// The copy's join with its proof wrapped: it goes on doing its work, and finds fault too with the one style file named.
export function refuseOne(dir, f) {
  const text = read(dir, JOIN); const head = new RegExp(`export (async )?function ${PROOF}\\s*\\(`); const m = text.match(head); assert.ok(m, `${JOIN} holds no "export function ${PROOF}(" or "export async function ${PROOF}("`);
  const n = f === null ? -1 : read(dir, at(f)).length; const [a, w] = m[1] ? ['async ', 'await '] : ['', ''];
  write(dir, JOIN, text.replace(head, `export ${a}function ${PROOF}(...x) { const r = ${w}s051Its(...x); return x[0].length === ${n} ? [...r, 'S-051 finds fault'] : r; }\n${a}function s051Its(`));
}
export const lengths = (dir) => new Set(STYLES.map((f) => read(dir, at(f)).length)).size;
export { fs, path };
