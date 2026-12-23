// The join (spec S-029, AC2 and AC3): the page's code, put into one file for each script the page asks for.
//
//   node src/tools/join.mjs --tool <esbuild's folder>           join, and compare with src/joined.json
//   node src/tools/join.mjs --write --tool <esbuild's folder>   the same, then write the joined files over their own names
//
// The deploy runs the second on GitHub's machine, just before it sends the page. The joined files are never committed:
// src/joined.json, which `npm --prefix src run sync` writes, holds their fingerprints. Where anything differs from it,
// nothing is written and this ends with 1.
//
// It runs on the machine that then holds the Cloudflare key, so it is class R3 (governance/risk-paths.toml): it loads
// only Node's own parts and the joining tool, and writes only the four files named here. So that those names can lead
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
const FILES = ['app.js', 'early.js', 'index.html', 'tl-build.js'];
const WORKER = 'tl-build.js';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * The four files as they are on the disk: name -> which file it is there. It throws unless src/, src/public/ and
 * everything in it are plain folders and files, src/joined.json too, and each of the four has no second name.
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
 * (ownFiles) names, all four before any is written, so nothing put in their place meanwhile is written to.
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

/**
 * Joins src/public/ with the esbuild in the folder `tool`. Spaces and comments come out and every name stays: nothing
 * else of the tool's shortening is on. Gives { record, bytes, errors }: src/joined.json's content, each file's bytes by
 * name, and what is wrong. Writes nothing. It throws, before the tool is loaded, where ownFiles does.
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
  for (const m of page.matchAll(/<(?:link rel="modulepreload"|script)\s(?:[^>]*?\s)?(?:href|src)="\/?([^"]+)"/g)) if (!(m[1] in SCRIPTS)) errors.push(`${PAGE}, joined, still asks for ${m[1]}`);
  bytes[PAGE] = Buffer.from(page);
  files[PAGE] = { sha256: sha256(bytes[PAGE]) };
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
