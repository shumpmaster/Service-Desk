// The Check author's stand-in for src/tools/join.mjs, for the proof alone (README.md, "The proof"). It says what the
// checks take as right, not how the desk must be built: it was written without reading the desk's own join.
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CODE = ['app.js', 'early.js', 'tl-build.js'];
const STYLES = ['sandbox.css', 'style.css', 'timeline.css'];
const FILES = ['app.js', 'early.js', 'index.html', 'sandbox.css', 'style.css', 'timeline.css', 'tl-build.js'];
const sha = (b) => createHash('sha256').update(b).digest('hex');
const load = (tool) => createRequire(join(resolve(tool), 'package.json'))(resolve(tool));

// Takes the notes out; gives the text without them and what it stops at.
function takeOut(css) {
  const errors = []; let out = ''; let i = 0;
  while (i < css.length) {
    const c = css[i];
    if (c === '\\') { if (css.startsWith('/*', i + 1)) errors.push('a /* after a backslash'); out += css.slice(i, i + 2); i += 2; continue; }
    if (c === '"' || c === '\'') { let j = i + 1; while (j < css.length && css[j] !== c) j += css[j] === '\\' ? 2 : 1; out += css.slice(i, j + 1); i = j + 1; continue; }
    const u = /^url\(\s*(?!["'\s])[^)]*\)/i.exec(css.slice(i, i + 4) === 'url(' ? css.slice(i) : ''); if (u) { out += u[0]; i += u[0].length; continue; }
    if (css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2); if (end < 0) { errors.push('a note without an end'); break; }
      if (i > 0 && end + 2 < css.length && !/[\s{};]/.test(css[i - 1]) && !/[\s{};]/.test(css[end + 2])) errors.push('a note alone keeps two parts apart');
      i = end + 2; continue;
    }
    out += c; i += 1;
  }
  return { out, errors };
}
// The proof: what is wrong with `without` as `withNotes` less its notes. Nothing wrong: an empty list.
export async function onlyNotesGone(withNotes, without, tool) {
  const errors = []; let i = 0; let k = 0;
  while (i < withNotes.length) {
    if (withNotes[i] === without[k] && !withNotes.startsWith('/*', i)) { i += 1; k += 1; continue; }
    if (withNotes.startsWith('/*', i) && !without.startsWith('/*', k)) { const end = withNotes.indexOf('*/', i + 2); if (end < 0) { errors.push('a note without an end'); break; } i = end + 2; continue; }
    if (withNotes[i] === without[k]) { i += 1; k += 1; continue; }
    errors.push('more than notes went'); break;
  }
  if (!errors.length && k !== without.length) errors.push('something was added');
  if (takeOut(without).out !== without) errors.push('a note is left');
  const read = []; for (const text of [withNotes, without]) { const r = await load(tool).transform(text, { loader: 'css', minify: true, legalComments: 'none', logLevel: 'silent' }).catch((e) => ({ code: null, warnings: [{ text: e.message }] })); for (const w of r.warnings) errors.push(`the joining tool warns: ${w.text}`); read.push(r.code); }
  if (read[0] !== read[1]) errors.push('the joining tool reads the two otherwise');
  return errors;
}

export function ownFiles() {
  for (const f of ['.', ...FILES]) { const at = join(SRC, 'public', f); if (!existsSync(at) || lstatSync(at).isSymbolicLink()) throw new Error(`src/public/${f} is not a plain file of its own`); }
  return null;
}
export function writeJoined(bytes) { ownFiles(); for (const f of FILES) writeFileSync(join(SRC, 'public', f), bytes[f]); }

export async function joinPage(tool) {
  ownFiles(); const pub = join(SRC, 'public'); const esbuild = load(tool); const errors = []; const bytes = {}; const files = {};
  for (const f of CODE) {
    const r = await esbuild.build({ entryPoints: [f], absWorkingDir: pub, bundle: true, format: 'esm', write: false, metafile: true, minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, legalComments: 'none', charset: 'utf8', outdir: '.', logLevel: 'silent' });
    for (const w of r.warnings) errors.push(`the joining tool warns: ${w.text}`);
    const from = Object.keys(r.metafile.inputs).sort();
    for (const i of from) if (relative(pub, resolve(pub, i)).startsWith('..')) errors.push(`${f} takes ${i}, from outside src/public/`);
    const text = r.outputFiles[0].text;
    if (/\bimport\s*[("'{*]/.test(text)) errors.push(`${f}, joined, still asks for a code file`);
    for (const m of text.matchAll(/new URL\(["'`]([^"'`]+\.m?js)["'`],\s*import\.meta\.url\)/g)) if (!/^(\.\/)?tl-build\.js$/.test(m[1])) errors.push(`${f}, joined, still asks for ${m[1]}`);
    bytes[f] = Buffer.from(text); files[f] = { from, sha256: sha(bytes[f]) };
  }
  const html = readFileSync(join(pub, 'index.html'), 'utf8').replace(/^<link rel="modulepreload"[^>]*href="([^"]+)">\n/gm, (l, h) => (CODE.includes(h) ? l : ''));
  bytes['index.html'] = Buffer.from(html); files['index.html'] = { sha256: sha(bytes['index.html']) };
  for (const f of STYLES) {
    const was = readFileSync(join(pub, f), 'utf8'); const { out: is, errors: stops } = takeOut(was); errors.push(...stops.map((e) => `src/public/${f}: ${e}`));
    errors.push(...(await onlyNotesGone(was, is, tool)).map((e) => `src/public/${f}: ${e}`));
    bytes[f] = Buffer.from(is); files[f] = { sha256: sha(bytes[f]) };
  }
  return { record: { tool: `esbuild ${esbuild.version}`, files: Object.fromEntries(FILES.map((f) => [f, files[f]])) }, bytes, errors };
}
export const recordText = (record) => `${JSON.stringify(record, null, 2)}\n`;
export function recordErrors(record) {
  const at = join(SRC, 'joined.json'); if (!existsSync(at)) return ['src/joined.json does not exist']; const text = readFileSync(at, 'utf8'); if (text === recordText(record)) return [];
  let kept; try { kept = JSON.parse(text); } catch { return ['src/joined.json is not JSON']; } const errors = [];
  if (kept.tool !== record.tool) errors.push(`the joining tool is ${record.tool}, and src/joined.json names ${kept.tool}`);
  for (const f of FILES) if (kept.files?.[f]?.sha256 !== record.files[f].sha256) errors.push(`${f}, joined, is not the file src/joined.json names`);
  return errors.length ? errors : ['src/joined.json is not the record of this join'];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tool = process.argv[process.argv.indexOf('--tool') + 1]; let errors; let bytes;
  try { const r = await joinPage(tool); bytes = r.bytes; errors = [...r.errors, ...recordErrors(r.record)]; } catch (e) { errors = [e.message]; }
  if (errors.length) { for (const e of errors) console.error(`join: ${e}`); process.exit(1); }
  if (process.argv.includes('--write')) writeJoined(bytes);
  console.log(`join: PASS (${FILES.join(', ')})`);
}
