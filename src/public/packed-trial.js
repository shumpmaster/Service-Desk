// The packed file's trial (spec S-033, part 2's first step): whether this phone can open a file packed with Brotli in the
// page's own code. A second line on the list trial's page, apart from that trial's three tries; part 2's build takes it
// away. The sample (packed-trial.bin) is made-up words, by tests/desk/packed-sample.mjs. It keeps nothing.

export const SAMPLE = 'packed-trial.bin';
export const PACKED = '303716ae89fe75b3f2bbc1ed3218e2f2ec2abcd43ac56fdff5808b458bcbbc41'; // the sample's SHA-256 as it comes
export const TEXT = '109a893dff54e821852929b847e7e154fd01b1c6a0bb7698009a9e685588ab54'; // and once opened
export const CAN = 'Your phone can open the tighter file';
export const CANT = "Your phone can't open it";
export const LIMIT_MS = 90_000;

/** A failure in words for the page: the sample never came, so it says nothing about the phone. */
class Told extends Error {}

/**
 * The browser's and the iPhone's versions, from what the browser says of itself. Safari's version is iOS's own, and is
 * the one to go by: from iOS 26 on, the browser no longer says iOS's (it stays at 18.6 or so).
 */
export function versionOf(agent) {
  const phone = /\((iPhone|iPad|iPod)[^)]*? OS (\d+(?:_\d+)*)/.exec(agent);
  const safari = /\bVersion\/(\d+(?:\.\d+)*)(?: Mobile\/\w+)? Safari\//.exec(agent);
  if (phone && safari) return `iOS ${safari[1]}`;
  if (phone) return `iOS ${phone[2].replaceAll('_', '.')} or later`;
  if (safari) return `Safari ${safari[1]}`; // an iPhone that asks for desktop pages calls itself a Mac
  const other = /\b(Firefox|Edg|Chrome)\/(\d+)/.exec(agent);
  return other ? `${other[1] === 'Edg' ? 'Edge' : other[1]} ${other[2]}` : 'not known';
}

/** Whether the sample opens here: { can, why }, `why` in words where it can't. Throws a Told where the sample didn't come. */
export async function opens({ fetch, sha256, Opener, limit = LIMIT_MS }) {
  let bytes;
  try {
    const res = await fetch(SAMPLE, { credentials: 'same-origin', redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(limit) });
    // an address that sends the page on to the sign-in page answers 0 here
    if ([0, 401, 403].includes(res.status)) throw new Told('Your sign-in has run out. Reload this page, sign in, and try again.');
    if (res.status !== 200) throw new Told(`The sample couldn't be had (answer ${res.status}). Try again in a minute.`);
    bytes = await res.arrayBuffer();
  } catch (e) {
    throw e instanceof Told ? e : new Told("The sample didn't come. Try again.");
  }
  if (await sha256(bytes) !== PACKED) throw new Told("The sample didn't come whole. Try again.");
  let opener;
  try {
    opener = new Opener('brotli');
  } catch {
    return { can: false, why: "Its browser doesn't know this packing." };
  }
  try {
    const text = await new Response(new Blob([bytes]).stream().pipeThrough(opener)).arrayBuffer();
    return await sha256(text) === TEXT ? { can: true, why: '' } : { can: false, why: 'It opened, but not to what was packed.' };
  } catch {
    // it may only have been short of memory
    return { can: false, why: 'It knows this packing, but stopped while opening the sample. Close other tabs and try once more.' };
  }
}

/**
 * The second line: its button, its answer in large words, and the version under it. Each trial's button rests while the
 * other trial runs, so that this download never spoils the list trial's times (`go` is that trial's button).
 */
export function start(doc, { agent, Watch, ...use }) {
  const [go, answer, more, other] = ['open', 'opened', 'version', 'go'].map((id) => doc.getElementById(id));
  const say = (words, look = '') => { answer.textContent = words; answer.className = look; };
  let running = false;
  new Watch(() => { if (!running) go.disabled = other.disabled; }).observe(other, { attributes: true, attributeFilter: ['disabled'] });
  const run = async () => {
    if (running || other.disabled) return;
    running = go.disabled = other.disabled = true;
    more.textContent = '';
    say('Trying…', 'busy');
    try {
      const { can, why } = await opens(use);
      say(can ? CAN : CANT);
      more.textContent = [why, `Software: ${versionOf(agent)}.`].filter(Boolean).join(' ');
    } catch (e) {
      say(e instanceof Told ? e.message : 'Something went wrong on this page. Reload it and try again.', 'failed');
    } finally {
      running = go.disabled = other.disabled = false;
    }
  };
  go.addEventListener('click', run);
  return run;
}

if (typeof document !== 'undefined' && document.getElementById('open')) {
  start(document, { agent: navigator.userAgent, Watch: window.MutationObserver, fetch: (u, i) => window.fetch(u, i), Opener: window.DecompressionStream,
    sha256: async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('') });
}
