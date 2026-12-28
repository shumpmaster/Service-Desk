// The desk as it stood when S-047 was frozen (BEFORE): its page, its server and the stand-ins it was checked with, taken
// from Git into a folder of its own and used beside today's in the same process. "The same as today" is read off it, so no
// answer is written down here. Check author, from specs/S-047.md (frozen 2026-12-28). Not a test file.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
export const BEFORE = '99db49d96389351b0f4053a8e454dc5513724050'; // the commit the plan cites the code at
const PARTS = ['src', 'tests/desk', 'tests/acceptance/S-025', 'tests/acceptance/S-027', 'tests/acceptance/S-036'];
let held = null;
export function before() {
  if (held) return held; const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 's047-then-')); process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  let tar; try { tar = execFileSync('git', ['-C', ROOT, 'archive', BEFORE, ...PARTS], { maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { throw new Error(`the setting: this clone doesn't hold ${BEFORE.slice(0, 8)}, the desk as it was at the freeze (a full clone does): ${String(e.stderr || e).slice(0, 200)}`); }
  execFileSync('tar', ['x', '-C', dir], { input: tar }); const own = path.join(ROOT, 'src/node_modules'); if (fs.existsSync(own)) fs.symlinkSync(fs.realpathSync(own), path.join(dir, 'src/node_modules')); return (held = dir);
}
const from = (root, f) => import(pathToFileURL(path.join(root, f)).href);
// One desk of the two: how its server is called, and how its page is opened (S-027's and S-036's stand-ins).
// Its stand-ins take the machine's own clock as they load, so no page may be open then.
export async function deskOf(root) {
  const server = await from(root, 'tests/acceptance/S-027/s027-desk.mjs'); const page = await from(root, 'tests/acceptance/S-036/s036-desk.mjs');
  return { root, callFunction: server.callFunction, jwt: server.jwt, ENV: server.ENV, openDesk: page.openDesk, close: page.close };
}
