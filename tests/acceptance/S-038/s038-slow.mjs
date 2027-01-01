// A worker as slow as the page. Chromium's own slowing (Emulation.setCPUThrottlingRate) holds back the page's main thread
// alone: S-027's trial saw it not reach the worker (docs/reports/P-005-fast-first-open-index-test.md). So the worker's own
// thread is held back by Linux: it is put in a group that may run a quarter of the time (cpu.cfs_quota_us), as the page's
// main thread is held back, and every other thread is left alone, as Chromium leaves them. It needs a machine whose groups
// this process may write; where it can't be done, `can()` says why, and no time may then be called a weak phone's.
// Check author, 30 December 2026. Not a test file; s038-grey.test.mjs tries it.
import fs from 'node:fs';
import path from 'node:path';

// PERIOD, in millionths of a second: a thread may run 1 ms in every 4, the shortest turns the kernel gives (its least share is
// 1 ms). So each burst's last part, under 1 ms, passes at full speed, and a worker with many
// short bursts is held back a little too little, never too much. `short(t)` says by how much up to a moment: three times what
// it ran, less what it was held. A time in which the worker had a part can be that much too good at the most.
const ROOT = '/sys/fs/cgroup/cpu'; const PERIOD = 4000; let n = 0; const text = (f) => { try { return fs.readFileSync(f, 'utf8').trim(); } catch { return null; } }; const list = (d) => { try { return fs.readdirSync(d); } catch { return []; } };
export function can() { try { const d = path.join(ROOT, `s038-try-${process.pid}`); fs.mkdirSync(d); try { fs.writeFileSync(path.join(d, 'cpu.cfs_quota_us'), '5000'); } finally { fs.rmdirSync(d); } return { ok: true }; } catch (e) { return { ok: false, why: `this machine doesn't let a thread be held back (${e.message})` }; } }
// The browser's processes: those this process started, and theirs. No other browser on the machine is touched.
function ours() { const kids = new Map(); for (const p of list('/proc').filter((x) => /^\d+$/.test(x))) { const s = text(`/proc/${p}/stat`); if (!s) continue; const up = s.slice(s.lastIndexOf(')') + 2).split(' ')[1]; kids.set(up, [...(kids.get(up) || []), p]); } const out = []; const walk = (p) => { for (const k of kids.get(p) || []) { out.push(k); walk(k); } }; walk(String(process.pid)); return out.filter((p) => /--type=renderer/.test(text(`/proc/${p}/cmdline`) || '')); }
// From now on every worker's thread of our browser runs one part in `rate`. `end()` lets go and tells what was done:
// { threads, ran, held, before }: how many, how long they ran, how long they were held back, and how long they ran before
// they could be, in ms, and `course`, the first two at each moment: [the clock's time, ran, held].
export function slowWorkers(rate) {
  const dir = path.join(ROOT, `s038-${process.pid}-${n += 1}`); fs.mkdirSync(dir); fs.writeFileSync(path.join(dir, 'cpu.cfs_period_us'), String(PERIOD)); fs.writeFileSync(path.join(dir, 'cpu.cfs_quota_us'), String(PERIOD / rate)); const held = new Map(); const course = []; const stopped = () => Number(((text(path.join(dir, 'cpu.stat')) || '').match(/throttled_time (\d+)/) || [0, 0])[1]) / 1e6; let pids = []; let round = 0; let over = false;
  const ms = (f) => Number((text(`${f}/schedstat`) || '0').split(' ')[0]) / 1e6; const sum = (f) => [...held.values()].reduce((a, x) => a + f(x), 0);
  const look = () => { if (over) return; if (round % (held.size ? 40 : 10) === 0) pids = ours(); round += 1; for (const p of pids) for (const t of list(`/proc/${p}/task`)) { if (held.has(t) || !/^DedicatedWorker/.test(text(`/proc/${p}/task/${t}/comm`) || '')) continue; const from = ((text(`/proc/${p}/task/${t}/cgroup`) || '').split('\n').find((l) => /^\d+:([^:]*,)?cpu(,[^:]*)?:/.test(l)) || '::/').split(':').slice(2).join(':'); try { fs.writeFileSync(path.join(dir, 'tasks'), t); held.set(t, { f: `/proc/${p}/task/${t}`, from, before: ms(`/proc/${p}/task/${t}`) }); } catch { /* it has ended */ } } if (held.size) course.push([Date.now(), sum((x) => ms(x.f)), stopped()]); setTimeout(look, held.size ? 50 : 15).unref(); };
  look();
  return { now: look, threads: () => held.size, end() { over = true; const out = { threads: held.size, ran: sum((x) => ms(x.f)), before: sum((x) => x.before), held: stopped(), course }; for (const t of (text(path.join(dir, 'tasks')) || '').split('\n').filter(Boolean)) { try { fs.writeFileSync(path.join(ROOT, held.get(t)?.from || '/', 'tasks'), t); } catch { /* it has ended */ } } try { fs.rmdirSync(dir); } catch { setTimeout(() => { try { fs.rmdirSync(dir); } catch { /* left empty */ } }, 500).unref(); } return out; } };
}
// By how much a worker was held back too little up to a moment, in seconds.
export const short = (s, t, rate) => { const at = s && s.course.filter(([x]) => x <= t).pop(); return at ? Math.max(0, (rate - 1) * at[1] - at[2]) / 1000 : 0; };
// The same fixed piece of work, in ms, in a page or in a worker.
export const spin = () => { const a = performance.now(); let k = 0; for (let j = 0; j < 3e7; j += 1) k += j % 7; return [performance.now() - a, k]; };
