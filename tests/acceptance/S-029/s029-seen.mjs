// Notes every module a program loads, its children's too: NODE_OPTIONS=--import=<this file>, S029_SEEN=<file to add
// to>. Check author, from specs/S-029.md (frozen 2026-12-23). Not a test file.
import fs from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    if (process.env.S029_SEEN) fs.appendFileSync(process.env.S029_SEEN, `${r.url}\n`);
    return r;
  },
});
