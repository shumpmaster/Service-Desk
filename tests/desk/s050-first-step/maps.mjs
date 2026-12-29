// maps.mjs <copy> <esbuild's folder>: the source map of the joined app.js, so that a place in it can be named. The bytes must be the joined file's own.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import crypto from 'node:crypto';
const [copy, tool] = process.argv.slice(2); const J = process.env.B50 || '/dev/shm/b50'; const esbuild = createRequire(import.meta.url)(tool); const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const r = await esbuild.build({ entryPoints: ['app.js'], absWorkingDir: `${J}/${copy}/src/public.src`, bundle: true, write: false, format: 'esm', charset: 'utf8', minifyWhitespace: true, minifyIdentifiers: false, minifySyntax: false, legalComments: 'none', tsconfigRaw: '{}', logLevel: 'silent', sourcemap: 'external', outdir: 'x', metafile: true });
const js = r.outputFiles.find((f) => f.path.endsWith('.js')); const map = r.outputFiles.find((f) => f.path.endsWith('.map')); if (sha(js.contents) !== sha(fs.readFileSync(`${J}/${copy}/src/public/app.js`))) throw new Error(`${copy}: not the joined file's own bytes`);
fs.writeFileSync(`${J}/${copy}.map.json`, map.text); console.log(copy, 'same bytes;', js.contents.length);
