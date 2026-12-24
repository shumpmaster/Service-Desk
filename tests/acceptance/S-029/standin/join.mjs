// The Check author's stand-in for src/tools/join.mjs, for the proof alone (README.md, "The proof"). It says what the
// checks take as right, not how the desk must be built.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CODE = ['app.js', 'early.js', 'tl-build.js'];
const FILES = ['app.js', 'early.js', 'index.html', 'tl-build.js'];
const sha = (b) => createHash('sha256').update(b).digest('hex');

// Joins src/public/ with the esbuild in `tool`; gives the record, the files' bytes and what is wrong with them.
export async function make(tool) {
  const pub = join(SRC, 'public'); const esbuild = createRequire(join(resolve(tool), 'package.json'))(resolve(tool)); const errors = []; const out = new Map(); const files = {};
  for (const f of CODE) {
    const r = await esbuild.build({ entryPoints: [f], absWorkingDir: pub, bundle: true, format: 'esm', write: false, metafile: true, minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, legalComments: 'none', charset: 'utf8', outdir: '.', logLevel: 'silent' });
    for (const w of r.warnings) errors.push(`the joining tool warns: ${w.text}`);
    const from = Object.keys(r.metafile.inputs).sort();
    for (const i of from) if (relative(pub, resolve(pub, i)).startsWith('..')) errors.push(`${f} takes ${i}, from outside src/public/`);
    const text = r.outputFiles[0].text;
    if (/\bimport\s*[("'{*]/.test(text)) errors.push(`${f}, joined, still asks for a code file`);
    for (const m of text.matchAll(/new URL\(["'`]([^"'`]+\.m?js)["'`],\s*import\.meta\.url\)/g)) if (!/^(\.\/)?tl-build\.js$/.test(m[1])) errors.push(`${f}, joined, still asks for ${m[1]}`);
    out.set(f, Buffer.from(text)); files[f] = { from, sha256: sha(out.get(f)) };
  }
  const html = readFileSync(join(pub, 'index.html'), 'utf8').replace(/^<link rel="modulepreload"[^>]*href="([^"]+)">\n/gm, (l, h) => (CODE.includes(h) ? l : ''));
  out.set('index.html', Buffer.from(html)); files['index.html'] = { sha256: sha(out.get('index.html')) };
  return { record: { tool: `esbuild ${esbuild.version}`, files: Object.fromEntries(FILES.map((f) => [f, files[f]])) }, out, errors };
}
export const text = (record) => `${JSON.stringify(record, null, 2)}\n`;
export function differs(record, kept) {
  const errors = [];
  if (kept.tool !== record.tool) errors.push(`the joining tool is ${record.tool}, and src/joined.json names ${kept.tool}`);
  for (const f of FILES) if (!kept.files[f] || kept.files[f].sha256 !== record.files[f].sha256) errors.push(`${f}, joined, is not the file src/joined.json names`);
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const tool = process.argv[process.argv.indexOf('--tool') + 1];
  const { record, out, errors } = await make(tool);
  const kept = JSON.parse(readFileSync(join(SRC, 'joined.json'), 'utf8'));
  errors.push(...differs(record, kept));
  if (errors.length) { for (const e of errors) console.error(`join: ${e}`); process.exit(1); }
  if (process.argv.includes('--write')) for (const f of FILES) writeFileSync(join(SRC, 'public', f), out.get(f));
  console.log(`join: ${FILES.join(', ')} with ${record.tool}`);
}
