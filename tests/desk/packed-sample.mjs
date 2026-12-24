// The packed-file trial's sample (spec S-033, part 2's first step): made-up words, about as much text as Service-Desk's
// records hold, packed as those would be: Brotli, level 11, its largest standard window (16 MB). Its first part comes
// again some 15 MB on, so an opener that keeps less than the whole window can't give it back.
//
//   node tests/desk/packed-sample.mjs      writes src/public/packed-trial.bin and says its fingerprints
import { constants, brotliCompressSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const FILE = fileURLToPath(new URL('../../src/public/packed-trial.bin', import.meta.url));
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const pack = (text, window = 24) => brotliCompressSync(text, { params: {
  [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: window, [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT, [constants.BROTLI_PARAM_SIZE_HINT]: text.length } });

/** The sample's text, the same each time. */
export function sampleText() {
  let s = 33;
  const next = (n) => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 8) % n; };
  const word = () => Array.from({ length: 2 + next(3) }, () => 'bdfgklmnprst'[next(12)] + 'aeiou'[next(5)]).join('');
  const words = Array.from({ length: 4000 }, word);
  const line = (i) => `{"row":${i},"title":"${Array.from({ length: 12 }, () => words[next(words.length)]).join(' ')}"}\n`;
  const lines = (n) => Array.from({ length: n }, (_, i) => line(i)).join('');
  const first = lines(16_400);
  const page = lines(400);
  const between = Array.from({ length: Math.ceil(14_000_000 / page.length) }, (_, i) => `# page ${i}\n${page}`).join('');
  return Buffer.from(first + between + first + between.slice(0, 5_000_000));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = sampleText();
  const file = pack(text);
  writeFileSync(FILE, file);
  console.log(JSON.stringify({ text: text.length, packed: file.length, small: pack(text, 22).length, packedSha: sha256(file), textSha: sha256(text) }));
}
