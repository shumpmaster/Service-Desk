// A made-up project's list answered as the job sends a long one: its head on the first line, and the rest of it once `until` is over
// (S-032 J1). For tests/desk/s038-other-list.test.mjs. Not a test file.
import { createHash } from 'node:crypto';
import { createGzip } from 'node:zlib';
import { headOf } from '../../../src/lib/ready-head.js';
import { READY_HEADERS as H } from '../../../src/lib/ready.js';
import { listText } from '../../../src/tools/ready-list.mjs';

/** What answers `/api/ready` for the list of `set` (the Check author's cut set), as a new Response each time. */
export async function longList(set, until) {
  const list = set.open('list'); const plain = Buffer.from(listText(list, headOf(list))); const cut = plain.indexOf(10) + 1;
  const z = createGzip(); const parts = []; z.on('data', (b) => parts.push(b));
  await new Promise((k) => { z.write(plain.subarray(0, cut), () => z.flush(k)); }); const first = Buffer.concat(parts.splice(0));
  await new Promise((k) => { z.on('end', k); z.end(plain.subarray(cut)); }); const rest = Buffer.concat(parts); const bytes = Buffer.concat([first, rest]);
  const headers = { [H.commit]: set.commit, [H.run]: list.run, [H.at]: list.made_at, [H.size]: String(bytes.length), [H.sha256]: createHash('sha256').update(bytes).digest('hex'), [H.cut]: '1' };
  const body = () => new ReadableStream({ async start(c) { c.enqueue(new Uint8Array(first)); await until; c.enqueue(new Uint8Array(rest)); c.close(); } });
  return () => new Response(body(), { status: 200, headers });
}
