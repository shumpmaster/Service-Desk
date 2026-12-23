#!/usr/bin/env node
// The processor time of GET /api/ready alone (spec S-027, AC8: at most 10 ms a call). Cloudflare's chart mixes every
// request of the desk; its live log gives each call's own `cpuTime`. Whoever holds the Cloudflare sign-in runs, while a
// project's page is opened on the preview by a phone holding no list of it (each opening is two calls):
//   npx wrangler pages deployment tail <deployment id> --project-name <project> --format json > tail.json
//   node src/tools/ready-cpu.mjs tail.json
// It prints, for /api/ready by part and for every other address, the calls seen, the middle and the highest. It reads the
// file alone: nothing is sent. The log holds sign-in headers, so it is deleted after.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** The JSON objects of a text one after another, on one line each or printed over many; what is no JSON between them is passed over. */
export function objectsOf(text) {
  const out = [];
  let from = -1;
  let depth = 0;
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '\\') i += 1; else if (c === '"') quoted = false; continue; }
    if (c === '"' && depth) quoted = true;
    else if (c === '{') { if (!depth) from = i; depth += 1; } else if (c === '}' && depth) {
      depth -= 1;
      if (!depth) { try { out.push(JSON.parse(text.slice(from, i + 1))); } catch { /* not an event */ } }
    }
  }
  return out;
}

/** { <address>: { calls, middle, highest, untimed } } in milliseconds; `untimed` are the calls the log gave no time for. */
export function cpuOf(events) {
  const by = new Map();
  for (const e of events) {
    let u;
    try { u = new URL(e.event.request.url); } catch { continue; }
    if (!u.pathname.startsWith('/api/')) continue;
    const name = u.pathname === '/api/ready' ? `/api/ready ${u.searchParams.get('part') || ''}`.trim() : u.pathname;
    if (!by.has(name)) by.set(name, []);
    by.get(name).push(e.cpuTime);
  }
  return Object.fromEntries([...by].sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, all]) => {
    const ms = all.filter((x) => typeof x === 'number').sort((a, b) => a - b);
    return [name, { calls: all.length, middle: ms.length ? ms[Math.floor((ms.length - 1) / 2)] : null, highest: ms.length ? ms[ms.length - 1] : null, untimed: all.length - ms.length }];
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error('usage: node src/tools/ready-cpu.mjs <the live log, as JSON>'); process.exit(2); }
  const got = cpuOf(objectsOf(readFileSync(process.argv[2], 'utf8')));
  if (!Object.keys(got).length) { console.error('no call to the desk\'s addresses in that log'); process.exit(1); }
  console.log(JSON.stringify(got, null, 1));
}
