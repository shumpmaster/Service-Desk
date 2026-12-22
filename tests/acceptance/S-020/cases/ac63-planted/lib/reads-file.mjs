// S-020 AC63 planted violation 2 of 3: reads a file through node:fs.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

export function readsFile() {
  return fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').length;
}
