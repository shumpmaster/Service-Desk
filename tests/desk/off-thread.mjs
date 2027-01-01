// What the code under test has asked of the machine's other threads (fingerprints, signatures) or reads out of an answer
// (unpacked on one of them), and is not done: `offThread.busy`. Such an answer comes in the machine's own time, so a test
// that waits for the desk to come to rest waits for none of them to be out, not for some milliseconds.
import assert from 'node:assert/strict';

export const offThread = { busy: 0 };
const counted = (on, names) => {
  for (const name of names) {
    const was = on[name];
    on[name] = function (...a) {
      offThread.busy += 1;
      const done = () => { offThread.busy -= 1; };
      const p = was.apply(this, a);
      p.then(done, done);
      return p;
    };
  }
};
counted(Object.getPrototypeOf(crypto.subtle), ['digest', 'importKey', 'sign', 'verify']);
counted(Response.prototype, ['arrayBuffer', 'json', 'text']);

const LIMIT_MS = 300_000;
const [wait, now] = [globalThis.setTimeout, Date.now]; // the machine's own: a test may put a page's clock in their place
const over = (until) => assert.ok(now() < until, `not at rest after ${LIMIT_MS / 1000} s: ${offThread.busy} out on another thread`);
/** Waits till `turns` turns of the thread, `ms` or more apart, have passed with nothing out on another one and `same()` the same; `each` is called at every turn. What GitHub is made to hold back is waited for by nobody. */
export async function atRest(same, { turns, ms, each = () => {} }) {
  const until = now() + LIMIT_MS;
  for (let still = 0, was = same(); still < turns; was = same()) {
    await new Promise((r) => { wait(r, ms); });
    each();
    still = offThread.busy === 0 && was === same() ? still + 1 : 0;
    if (!still) over(until);
  }
}
/** Lets `turns` turns of the thread pass, the last of them with nothing out on another one. */
export async function turnsPast(turns) {
  const until = now() + LIMIT_MS;
  for (let i = 0; i < turns; i = offThread.busy === 0 ? i + 1 : 0) { await new Promise((r) => { setImmediate(r); }); if (offThread.busy) over(until); }
}
