// The packed file of a ready-made list's second part (spec S-033, J1): the very text of today's file, in Brotli with its
// largest standard window (16 MB), which a phone that can open it is sent in that file's place. Used by the maker
// (ready-list.mjs) and the weekly check (ready-weekly.mjs). Nothing but Node's standard library.
//
//   node src/tools/ready-pack.mjs <level> < text > file      one packing, which the maker runs so that it can be stopped

import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, brotliDecompressSync, constants, gunzipSync } from 'node:zlib';
import { STOP_REPO } from '../lib/ready.js';

const ME = fileURLToPath(import.meta.url);
export const LEVEL = 11;
export const QUICK_LEVEL = 9; // some nine times quicker, its file an eighth larger
export const LONGEST_MS = 120_000; // AC5: a level 11 that takes longer is stopped
const FIRST_PIECE_BYTES = 5_000_000; // AC6

/** `text` (bytes) packed at `level` in a process of its own: { bytes, seconds, late }, `bytes` null where it did not end, `late` where that was for taking over `limit`. */
export function packAt(text, level, limit = LONGEST_MS) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [ME, String(level)], { input: text, timeout: limit, killSignal: 'SIGKILL', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'inherit'] });
  const seconds = Math.round((performance.now() - t0) / 100) / 10;
  return { bytes: !r.error && r.status === 0 ? r.stdout : null, seconds, late: Boolean(r.error && r.error.code === 'ETIMEDOUT') };
}

/** Whether a packed file opens to `text`, byte for byte. */
export function opensTo(packed, text) {
  try { return brotliDecompressSync(packed).equals(text); } catch { return false; }
}

/**
 * Today's file of the second part (gzipped) packed again: { bytes, level, seconds, words }. `bytes` is null where today's
 * two files are to go up alone; `words` are what the job's summary is to say, none where all went well. `pack` (tests) stands in for packAt.
 */
export function packRecords(gz, pack = packAt) {
  const text = gunzipSync(gz);
  const words = [];
  let level = LEVEL;
  let made = pack(text, level);
  let { seconds } = made;
  if (made.late) {
    words.push(`Level ${LEVEL} took over ${LONGEST_MS / 60_000} minutes, so the records were packed at level ${QUICK_LEVEL}.`);
    level = QUICK_LEVEL;
    made = pack(text, level);
    seconds += made.seconds;
  }
  let { bytes } = made;
  if (!bytes) words.push(`The records could not be packed at level ${level}, so today's two files go up alone.`);
  else if (!opensTo(bytes, text)) {
    words.push("The packed records differ from today's file once opened, so today's two files go up alone.");
    bytes = null;
  }
  return { bytes, level, seconds: Math.round(seconds * 10) / 10, words };
}

/** AC6: the sign that Service-Desk's packed records have grown past 5 MB, or null. */
export const firstPiece = (repo, size) => (repo === STOP_REPO && size > FIRST_PIECE_BYTES
  ? `Time for the first piece: Service-Desk's packed records are ${(size / 1e6).toFixed(1)} MB, over ${FIRST_PIECE_BYTES / 1e6} (S-033 AC6).` : null);

if (process.argv[1] && realpathSync(process.argv[1]) === ME) {
  const parts = [];
  for await (const c of process.stdin) parts.push(c);
  const text = Buffer.concat(parts);
  process.stdout.write(brotliCompressSync(text, { params: {
    [constants.BROTLI_PARAM_QUALITY]: Number(process.argv[2]), [constants.BROTLI_PARAM_LGWIN]: constants.BROTLI_MAX_WINDOW_BITS, [constants.BROTLI_PARAM_SIZE_HINT]: text.length } }));
}
