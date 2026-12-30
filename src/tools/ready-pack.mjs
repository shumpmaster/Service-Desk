// The packed files of a ready-made list (specs S-033, S-037 and S-038, J1): the very text of each of its files, in Brotli
// with its largest standard window (16 MB), which a phone that can open it is sent in that file's place. Used by the maker
// (ready-list.mjs) and the weekly check (ready-weekly.mjs). Nothing but Node's standard library.
//
//   node src/tools/ready-pack.mjs <level> [<bytes>] < text > file      one packing, which the maker runs so that it can be
//       stopped. With <bytes>, a block is ended after that many of the text's, so that they can be opened before the rest comes

import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brotliDecompressSync, constants, createBrotliCompress } from 'node:zlib';

const ME = fileURLToPath(import.meta.url);
export const LEVEL = 11;
export const QUICK_LEVEL = 9; // some nine times quicker, its file an eighth larger
export const LONGEST_MS = 120_000; // S-037 AC5: for all packing of a set together; what would take longer is stopped
const LIST_BYTES = 850_000; // S-037 AC6
const RECORDS_BYTES = 6_500_000;

/** `text` (bytes) packed at `level` in a process of its own: { bytes, seconds, late }, `bytes` null where it did not end, `late` where that was for taking over `limit`. */
export function packAt(text, level, limit = LONGEST_MS, cut = 0) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [ME, String(level), ...(cut ? [String(cut)] : [])], { input: text, timeout: Math.max(1, Math.round(limit)), killSignal: 'SIGKILL', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'inherit'] });
  const seconds = Math.round((performance.now() - t0) / 100) / 10;
  return { bytes: !r.error && r.status === 0 ? r.stdout : null, seconds, late: Boolean(r.error && r.error.code === 'ETIMEDOUT') };
}

/** Whether a packed file opens to `text`, byte for byte. */
export function opensTo(packed, text) {
  try { return brotliDecompressSync(packed).equals(text); } catch { return false; }
}

const NAMES = { list: 'list', new: 'new records', reads: 'records' };
/**
 * A set's files packed: `texts` is { list, reads } (bytes), and `new` where its records are cut in two (S-038); `cut` the
 * length of the list's first line where that is a head. The list goes first, being the smaller and the one a phone waits
 * for, and the new records next. Returns { list, new, reads, seconds, words }: each
 * { bytes, level }, `bytes` null where the file as it is goes up alone, and `words` what the job's summary is to say, none
 * where all went well. `pack` (tests) stands in for packAt.
 */
export function packSetTexts(texts, cut = 0, pack = packAt) {
  const words = [];
  const out = {};
  let spent = 0;
  for (const part of ['list', 'new', 'reads']) {
    const text = texts[part];
    if (!text) continue;
    const name = part === 'reads' && texts.new ? 'old records' : NAMES[part];
    let level = LEVEL;
    const left = LONGEST_MS - spent * 1000;
    let made = left > 0 ? pack(text, level, left, part === 'list' ? cut : 0) : { bytes: null, seconds: 0, late: true };
    spent += made.seconds;
    if (made.late) {
      words.push(`Level ${LEVEL} took over ${LONGEST_MS / 60_000} minutes for the set, so the ${name} ${part === 'list' ? 'was' : 'were'} packed at level ${QUICK_LEVEL}.`);
      level = QUICK_LEVEL;
      made = pack(text, level, LONGEST_MS, part === 'list' ? cut : 0);
      spent += made.seconds;
    }
    let { bytes } = made;
    if (!bytes) words.push(`The ${name} could not be packed at level ${level}, so today's file of ${part === 'list' ? 'it' : 'them'} goes up alone.`);
    else if (!opensTo(bytes, text)) {
      words.push(`The packed ${name} differ${part === 'list' ? 's' : ''} from today's file once opened, so today's file goes up alone.`);
      bytes = null;
    }
    out[part] = { bytes, level };
  }
  return { ...out, seconds: Math.round(spent * 10) / 10, words };
}

/** S-037 AC6: the sign that a project's packed list or records have grown so far that older steps should wait until asked for, or null. */
export function timeToLeaveOut({ list = 0, reads = 0 }) {
  const over = [...(list > LIST_BYTES ? [`its packed list is ${Math.round(list / 1000)} KB, over ${LIST_BYTES / 1000}`] : []),
    ...(reads > RECORDS_BYTES ? [`its packed records are ${(reads / 1e6).toFixed(1)} MB, over ${RECORDS_BYTES / 1e6}`] : [])];
  return over.length ? `Time to leave old steps out: ${over.join(', and ')} (S-037 AC6).` : null;
}

if (process.argv[1] && realpathSync(process.argv[1]) === ME) {
  const parts = [];
  for await (const c of process.stdin) parts.push(c);
  const text = Buffer.concat(parts);
  const cut = Number(process.argv[3] || 0);
  const z = createBrotliCompress({ params: {
    [constants.BROTLI_PARAM_QUALITY]: Number(process.argv[2]), [constants.BROTLI_PARAM_LGWIN]: constants.BROTLI_MAX_WINDOW_BITS, [constants.BROTLI_PARAM_SIZE_HINT]: text.length } });
  z.pipe(process.stdout);
  if (cut) {
    z.write(text.subarray(0, cut));
    await new Promise((done) => { z.flush(constants.BROTLI_OPERATION_FLUSH, done); });
  }
  z.end(text.subarray(cut));
}
