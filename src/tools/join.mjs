// The join (spec S-029, AC2 and AC3): the page's code, put into one file for each script the page asks for. The three
// style files stay files of their own and go out without their notes (spec S-051).
//
//   node src/tools/join.mjs --tool <esbuild's folder>           join, and compare with src/joined.json
//   node src/tools/join.mjs --write --tool <esbuild's folder>   the same, then write the joined files over their own names
//
// The deploy runs the second on GitHub's machine, just before it sends the page. The joined files are never committed:
// src/joined.json, which `npm --prefix src run sync` writes, holds their fingerprints. Where anything differs from it,
// nothing is written and this ends with 1.
//
// It runs on the machine that then holds the Cloudflare key, so it is class R3 (governance/risk-paths.toml): it loads
// only Node's own parts and the joining tool, and writes only the seven files named here. So that those names can lead
// nowhere else, it stops before anything else where src/public/ holds a link (ownFiles), and writes through none.
// It can't tell when src/ itself is a link: Node has then followed it already. The config check refuses that earlier in
// the deploy.

import { createHash } from 'node:crypto';
import { closeSync, constants, existsSync, fstatSync, ftruncateSync, lstatSync, openSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(SRC, 'public');
const RECORD = join(SRC, 'joined.json');

// Every file the join writes, and how each script's file is laid out: early.js is a plain script, not a module.
const SCRIPTS = { 'app.js': 'esm', 'early.js': 'iife', 'tl-build.js': 'esm' };
const PAGE = 'index.html';
const STYLES = ['sandbox.css', 'style.css', 'timeline.css'];
const FILES = ['app.js', 'early.js', 'index.html', ...STYLES, 'tl-build.js'];
const WORKER = 'tl-build.js';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The seven files as they are on the disk: name -> which file it is there. It throws unless src/, src/public/ and
 * everything in it are plain folders and files, src/joined.json too, and each of the seven has no second name.
 */
export function ownFiles() {
  const errors = [];
  const own = new Map();
  const not = (at, what) => errors.push(`${relative(dirname(SRC), at)} is not a plain ${what} of its own`);
  const folder = (at) => {
    if (!lstatSync(at, { throwIfNoEntry: false })?.isDirectory()) { not(at, 'folder'); return; }
    for (const e of readdirSync(at, { withFileTypes: true })) {
      if (at === PUBLIC && FILES.includes(e.name)) continue;
      if (e.isDirectory()) folder(join(at, e.name)); else if (!e.isFile()) not(join(at, e.name), 'file');
    }
  };
  if (!lstatSync(SRC).isDirectory()) not(SRC, 'folder');
  folder(PUBLIC);
  if (!errors.length) for (const f of FILES) {
    const s = lstatSync(join(PUBLIC, f), { bigint: true, throwIfNoEntry: false });
    if (s?.isFile() && s.nlink === 1n) own.set(f, `${s.dev}:${s.ino}`); else not(join(PUBLIC, f), 'file');
  }
  const record = lstatSync(RECORD, { throwIfNoEntry: false });
  if (record && !record.isFile()) not(RECORD, 'file');
  if (errors.length) throw new Error(errors.join('\njoin: '));
  return own;
}

/**
 * Writes the joined files over their own names: each is opened without following a link and must still be the file `own`
 * (ownFiles) names, all seven before any is written, so nothing put in their place meanwhile is written to.
 */
export function writeJoined(bytes, own) {
  const open = [];
  try {
    for (const f of FILES) {
      const fd = openSync(join(PUBLIC, f), constants.O_RDWR | constants.O_NOFOLLOW);
      open.push([f, fd]);
      const s = fstatSync(fd, { bigint: true });
      if (!s.isFile() || s.nlink !== 1n || `${s.dev}:${s.ino}` !== own.get(f)) throw new Error(`src/public/${f} is not the file it was when the join began`);
    }
    for (const [f, fd] of open) { ftruncateSync(fd); writeFileSync(fd, bytes[f]); }
  } finally { for (const [, fd] of open) closeSync(fd); }
}

/** What a joined script still asks for beside the worker. The tool gives no warning of these, so its text is read. */
function stillAsks(text) {
  const asks = [];
  if (/\bimport\s*\(/.test(text)) asks.push('a file by import()');
  if (/\bimportScripts\s*\(/.test(text)) asks.push('a file by importScripts()');
  const its = new RegExp(`^Worker\\s*\\(\\s*new URL\\(\\s*(["'\`])(?:\\./)?${WORKER.replace('.', '\\.')}\\1\\s*,\\s*import\\.meta\\.url\\s*\\)`);
  for (const m of text.matchAll(/\b(?:Shared)?Worker\s*\(/g)) if (!its.test(text.slice(m.index))) asks.push(`a worker other than ${WORKER}`);
  for (const m of text.matchAll(/new URL\(\s*(["'`])([^"'`]*\.m?js)\1\s*,\s*import\.meta\.url\s*\)/g)) if (m[2].replace(/^\.\//, '') !== WORKER) asks.push(m[2]);
  return asks;
}

// Where the text before a place keeps apart from what comes next: after a space or line break of CSS's own, or a mark that
// stands by itself, unless that belongs to an escape (\: or the space that closes \41 ).
const APART = /(?<=^|(?<!\\)[{};:,(]|(?<!\\|\\[0-9a-f]{1,6}\r?)[ \t\n\r\f])/;
// What a style file is passed over by: a quoted text, a bare url(…), a backslash with what follows it, or a note.
const PARTS = new RegExp(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|/.source + APART.source + /url\(\s*(?!["'\s])(?:\\[\s\S]|[^)\\])*(?:\)|$)|\\(?:\/\*|[\s\S])|\/\*[\s\S]*?(?:\*\/|$)/.source, 'gi');

/**
 * The proof (S-051 AC2) that `without` is the style file `withNotes` with its notes gone and nothing else: what is wrong,
 * in words, or []. By letters it knows nothing of quotes and only puts the pieces back; the joining tool in the folder
 * `tool` then reads both, and that tells where a piece was no note.
 */
export async function onlyNotesGone(withNotes, without, tool) {
  const errors = [];
  let [i, j] = [0, 0];
  const keepsApart = (at) => { const its = new RegExp(APART.source, 'iy'); its.lastIndex = at; return its.test(withNotes); };
  const taken = () => withNotes.startsWith('/*', i) && !without.startsWith('/*', j);
  while (i < withNotes.length) {
    const from = i;
    while (taken()) {
      const end = withNotes.indexOf('*/', i + 2);
      if (end < 0) return ['a note has no end'];
      i = end + 2;
    }
    if (i > from) {
      if (withNotes[from - 1] === '\\') errors.push('/* stands after a backslash');
      const apart = i === withNotes.length || keepsApart(from) || /[ \t\n\r\f{};:,]/.test(withNotes[i]);
      if (!apart) errors.push(`a note alone keeps two parts apart, or the join can't tell; put a space beside it: ${JSON.stringify(withNotes.slice(Math.max(0, from - 20), i + 20))}`);
    } else if (withNotes[i] === without[j]) { i += 1; j += 1; } else return [`more than the notes would change, at ${JSON.stringify(withNotes.slice(i, i + 40))}`];
  }
  if (j < without.length) errors.push('more would be sent than the file holds');
  for (const [p] of without.matchAll(PARTS)) if (p.startsWith('/*')) errors.push(`a note is left: ${JSON.stringify(p.slice(0, 40))}`); else if (p === '\\/*') errors.push('/* stands after a backslash');
  const { transform } = createRequire(import.meta.url)(resolve(tool));
  const [a, b] = await Promise.all([withNotes, without].map((css) => transform(css, { loader: 'css', charset: 'utf8', minifyWhitespace: true, legalComments: 'none', tsconfigRaw: '{}', logLevel: 'silent' })));
  for (const w of [...a.warnings, ...b.warnings]) errors.push(`the joining tool warns: ${w.text}`);
  if (a.code !== b.code) errors.push('the joining tool reads it otherwise without its notes');
  return errors;
}

/**
 * Joins src/public/ with the esbuild in the folder `tool`. The scripts' spaces and comments come out and every
 * name stays: nothing else of the tool's shortening is on. The style files lose their notes only (S-051). Gives { record,
 * bytes, errors }: src/joined.json's content, each file's bytes by name, and what is wrong. Writes nothing. It throws,
 * before the tool is loaded, where ownFiles does.
 */
export async function joinPage(tool) {
  ownFiles();
  const esbuild = createRequire(import.meta.url)(resolve(tool));
  const [bytes, files, errors] = [{}, {}, []];
  for (const [f, format] of Object.entries(SCRIPTS)) {
    const r = await esbuild.build({
      entryPoints: [f], absWorkingDir: PUBLIC, bundle: true, write: false, metafile: true, format, charset: 'utf8',
      minifyWhitespace: true, minifyIdentifiers: false, minifySyntax: false, legalComments: 'none',
      tsconfigRaw: '{}', // no settings file is looked for in the folders above
      logLevel: 'silent',
    });
    for (const w of r.warnings) errors.push(`${f}: the joining tool warns: ${w.text}${w.location ? ` (${w.location.file}:${w.location.line})` : ''}`);
    const from = Object.keys(r.metafile.inputs).sort();
    for (const i of from) if (i.startsWith('..') || !existsSync(join(PUBLIC, i))) errors.push(`${f} takes in ${i}, from outside src/public/`);
    if (r.outputFiles.length !== 1) errors.push(`${f}, joined, is ${r.outputFiles.length} files, not one`);
    for (const o of Object.values(r.metafile.outputs)) for (const i of o.imports) errors.push(`${f}, joined, still asks for ${i.path}`);
    for (const a of stillAsks(r.outputFiles[0].text)) errors.push(`${f}, joined, still asks for ${a}`);
    bytes[f] = Buffer.from(r.outputFiles[0].contents);
    files[f] = { from, sha256: sha256(bytes[f]) };
  }

  // index.html loses only the early lines of the files now inside app.js (AC5).
  const inside = new Set(files['app.js'].from.filter((f) => !(f in SCRIPTS)));
  const page = readFileSync(join(PUBLIC, PAGE), 'utf8')
    .replace(/^[ \t]*<link rel="modulepreload"[^>\n]*\shref="\/?([^"\n]+)">\n/gm, (line, f) => (inside.has(f) ? '' : line));
  for (const m of page.matchAll(/<(?:link rel="modulepreload"|script)\s(?:[^>]*?\s)?(?:href|src)="\/?([^"]+)"/g)) if (!(m[1] in SCRIPTS)) errors.push(`${PAGE}, joined, still asks for ${JSON.stringify(m[1])}`);
  bytes[PAGE] = Buffer.from(page);
  files[PAGE] = { sha256: sha256(bytes[PAGE]) };

  // S-051: the style files lose their notes, and only those
  for (const f of STYLES) {
    const its = readFileSync(join(PUBLIC, f));
    const css = its.toString('utf8');
    const sent = css.replace(PARTS, (p) => (p.startsWith('/*') ? '' : p));
    if (!Buffer.from(css).equals(its)) errors.push(`${f} is not all UTF-8`);
    for (const e of await onlyNotesGone(css, sent, tool).catch((x) => [`the joining tool can't read it: ${JSON.stringify(x.message)}`])) errors.push(`${f}: ${e}`);
    bytes[f] = Buffer.from(sent);
    files[f] = { sha256: sha256(bytes[f]) };
  }
  return { record: { tool: `esbuild ${esbuild.version}`, files: Object.fromEntries(FILES.map((f) => [f, files[f]])) }, bytes, errors };
}

/** src/joined.json's text for a record. */
export const recordText = (record) => `${JSON.stringify(record, null, 2)}\n`;

/** Where src/joined.json differs from a record: [] where it is the same to the letter. */
export function recordErrors(record) {
  if (!existsSync(RECORD)) return ['src/joined.json is missing'];
  const text = readFileSync(RECORD, 'utf8');
  if (text === recordText(record)) return [];
  let kept;
  try { kept = JSON.parse(text); } catch (e) { return [`src/joined.json is not valid JSON: ${e.message}`]; }
  const errors = [];
  if (kept?.tool !== record.tool) errors.push(`src/joined.json was made with ${kept?.tool}, and the joining tool here is ${record.tool}`);
  for (const f of FILES) if (JSON.stringify(kept?.files?.[f]) !== JSON.stringify(record.files[f])) errors.push(`${f}, joined, is not the file src/joined.json names`);
  return errors.length ? errors : ['src/joined.json is not in the form sync writes'];
}

async function main(args) {
  const at = args.indexOf('--tool');
  const tool = at < 0 ? null : args[at + 1];
  const others = args.filter((a, i) => a !== '--write' && (at < 0 || (i !== at && i !== at + 1)));
  if (!tool || others.length) return ['usage: node src/tools/join.mjs [--write] --tool <esbuild\'s folder>'];
  let own;
  try { own = ownFiles(); } catch (e) { return [e.message]; }
  const { record, bytes, errors } = await joinPage(tool);
  errors.push(...recordErrors(record));
  if (errors.length) return errors;
  if (args.includes('--write')) writeJoined(bytes, own);
  console.log(`join: PASS (${FILES.map((f) => `${f} ${record.files[f].sha256.slice(0, 12)}`).join(', ')}; ${record.tool})`);
  return [];
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await main(process.argv.slice(2)).catch((e) => [e.stack || String(e)]);
  for (const e of errors) console.error(`join: ${e}`);
  if (errors.length) process.exitCode = 1;
}
