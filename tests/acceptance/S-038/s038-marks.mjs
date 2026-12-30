// Where an opening's time goes: moments noted in the page by itself, from what a page can see of any desk. A record only, no
// limit rests on it. The browser keeps the times of what was fetched and of the page's long tasks anyway; the rest is a note
// at a few calls. Check author, 30 December 2026. Not a test file.
//   In the page (`marks`): `parsed`, when a text over 100 KB had been read as JSON, with its length; `worker`, when the
// worker was started and each of its first answers came, by their first words; `tasks`, [from, ms] of each task over 50 ms.
export const marks = () => {
  const m = window.__s038m = { parsed: [], worker: [], tasks: [], draws: [] }; performance.setResourceTimingBufferSize(3000); const on = () => performance.timeOrigin + performance.now();
  const parse = JSON.parse; JSON.parse = function (t, ...a) { const big = typeof t === 'string' && t.length > 1e5; const from = big ? on() : 0; const x = parse.call(this, t, ...a); if (big) m.parsed.push([on(), Math.round(on() - from), t.length]); return x; };
  const json = Response.prototype.json; Response.prototype.json = async function () { const x = await json.call(this); const at = on(); m.json = [...(m.json || []).slice(-40), [at, this.url.replace(/^https?:\/\/[^/]*/, '').slice(0, 60)]]; return x; };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) m.tasks.push([performance.timeOrigin + e.startTime, Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* none kept */ }
  const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); m.worker.push([on(), 'started']); let n = 0; const note = (e) => { n += 1; const d = e.data; m.worker.push([on(), typeof d === 'string' ? d.slice(0, 20) : d && typeof d === 'object' ? Object.entries(d).slice(0, 3).map(([k, v]) => (typeof v === 'object' ? k : `${k}=${String(v).slice(0, 16)}`)).join(',') : typeof d]); if (n >= 12) this.removeEventListener('message', note); }; this.addEventListener('message', note); this.addEventListener('error', () => m.worker.push([on(), 'refused or failed'])); } };
};
// Read once the opening's times are taken: the notes, and each file fetched from the desk's own address after its first.
export const kept = () => ({ ...window.__s038m, fetched: performance.getEntriesByType('resource').map((e) => [performance.timeOrigin + e.startTime, performance.timeOrigin + e.responseStart, performance.timeOrigin + e.responseEnd, e.name.replace(/^https?:\/\/[^/]*/, '').slice(0, 90), e.encodedBodySize]) });
// The line for an opening, in seconds from its start: `t` as s038-measured.mjs keeps it.
export function told(m, t0, t) {
  const s = (x) => (x ? ((x - t0) / 1000).toFixed(2) : 'none'); const until = t.whole || Infinity; const list = m.fetched.filter((f) => /\/api\/ready\?.*part=list/.test(f[3])).pop(); const poll = m.fetched.filter((f) => f[3].startsWith('/api/') && !f[3].startsWith('/api/ready')).slice(0, 6); const read = m.parsed.filter(([at]) => at <= until); const busy = m.tasks.filter(([at]) => at < until);
  return `    where the time went: the list asked for ${s(list && list[0])}, its first byte ${s(list && list[1])}, its last ${s(list && list[2])}; texts read: ${read.map(([at, ms, n]) => `${s(at)} (${Math.round(n / 1000)} KB, ${ms} ms)`).join(', ') || 'none'}; first frame with rows ${s(t.first)}, with the whole list ${s(t.whole)}; other answers: ${poll.map((f) => `${f[3].split('?')[0]} ${s(f[2])}`).join(', ') || 'none'}; worker: ${m.worker.map(([at, w]) => `${w} ${s(at)}`).join(', ') || 'none'}; the page's long tasks up to the whole list: ${(busy.reduce((n, [, ms]) => n + ms, 0) / 1000).toFixed(2)} s, ${busy.map(([at, ms]) => `${s(at)}+${ms}`).join(' ')}`;
}
