// Makes a list's file with the desk's maker, and reads its head as the phone does: from the bytes as they come. The
// judge knows of the head only what S-032 J1 says: the first line, and steps in the list's own form. Check author, from
// specs/S-032.md (frozen 2026-12-24), before any work exists. Not a test file.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { HERE, MAKER, ROOT } from './s032-env.mjs';
import { scratch, stopRecord, OWNER, head as tip } from '../S-027/s027-projects.mjs';

export const run = (file, args, env = {}) => new Promise((k) => { const c = spawn(process.execPath, [file, ...args], { cwd: ROOT, env: { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', HTTP_PROXY: 'http://127.0.0.1:9', ...env } }); let said = ''; for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { said += d; }); c.on('close', (code) => k({ code, said })); });
// `fault`: one of s032-hook.mjs, put in what the head-making function gives back. `against`: compare with the set there.
export async function make(sample, { commit = tip(sample), pulls = [], fault = null, against = null } = {}) {
  const dir = fs.mkdtempSync(path.join(scratch(), 'hd-')); const f = (n) => path.join(dir, n); const out = against || f('out'); if (!against) fs.mkdirSync(out); fs.writeFileSync(f('pulls.json'), JSON.stringify(pulls)); fs.writeFileSync(f('stop.json'), stopRecord()); fs.writeFileSync(f('summary'), '');
  const r = await run(MAKER, ['--project', `${OWNER}/${sample.name}`, '--clone', sample.dir, '--commit', commit, '--pulls', f('pulls.json'), '--stop', f('stop.json'), '--now', '2026-12-20T17:42:00Z', '--run', '77', against ? '--against' : '--out', out], { GITHUB_STEP_SUMMARY: f('summary'), ...(fault ? { S032_FAULT: fault, NODE_OPTIONS: `--import=${pathToFileURL(path.join(HERE, 's032-hook.mjs')).href}` } : {}) });
  const n = fs.readdirSync(out).find((x) => x.endsWith('-list.json.gz')); const summary = fs.readFileSync(f('summary'), 'utf8'); return { code: r.code, summary, said: `${r.said}\n${summary}`, dir: out, commit, name: n, files: fs.readdirSync(out).sort(), ...(n ? open(fs.readFileSync(path.join(out, n))) : {}) };
}
// The list's file, taken apart. `line`: its first line, if a line break ends it and a brace closes it; `head`: its head.
export function open(bytes) {
  const text = zlib.gunzipSync(bytes).toString('utf8'); const list = JSON.parse(text); const i = text.indexOf('\n'); let line = null; if (i > 0) { const t = text.slice(0, i).trimEnd().replace(/,$/, ''); try { line = JSON.parse(`${t}}`); } catch { /* it isn't JSON by itself */ } } const { head = null, ...rest } = list; return { bytes, text, list, rest, line, breaks: text.split('\n').length - 1, head, events: list.built.value.events };
}
// How many of the file's bytes must have come before its first line can be read whole.
export function bytesToHead(bytes) {
  const got = (n) => { try { return zlib.gunzipSync(bytes.subarray(0, n), { finishFlush: zlib.constants.Z_SYNC_FLUSH }).includes(10); } catch { return false; } }; let lo = 0; let hi = bytes.length; if (!got(hi)) return Infinity; while (hi - lo > 64) { const m = (lo + hi) >> 1; if (got(m)) hi = m; else lo = m; } return hi;
}
// The steps a head holds, in the order they stand there: every object in it with a step's own form.
export function stepsOf(head) { const out = []; const walk = (x) => { if (!x || typeof x !== 'object') return; if (!Array.isArray(x) && typeof x.id === 'string' && 'number' in x && 'title' in x && 'state' in x) { out.push(x); return; } for (const y of Object.values(x)) walk(y); }; walk(head); return out; }
export const time = (e) => Date.parse(e.occurred_at) || Date.parse(e.recorded_at);
// The rows of a list, newest first: its steps but those folded into another, by a merge that brought them or by a number
// under another step's own ("3.1.328.1" under "3.1.328"). `under`: each row's folded steps. A step with no number (a session,
// a handover) is folded only by a merge or a record that names it, never under another without one.
export function rowsOf(events) {
  const byId = new Map(events.map((e) => [e.id, e])); const byNo = new Map(events.map((e) => [String(e.number), e])); const above = (n) => (/^\d.*\.\d+$/.test(n) ? byNo.get(n.replace(/\.\d+$/, '')) : null); const up = (e) => byId.get(e.rolls_into) || above(String(e.number)) || null; const under = new Map(); const rows = [];
  for (const e of events) { const u = up(e); if (u && u !== e) { if (!under.has(u.id)) under.set(u.id, []); under.get(u.id).push(e); } else rows.push(e); } return { rows: rows.sort((a, b) => time(b) - time(a)), under };
}
// The rows round one row, by time, `n` on each side. Rows of one second may stand either way round, so one that
// shares its second with the first row left out isn't asked for.
export function round(events, id, n) { const r = rowsOf(events).rows.reverse(); const t = time(r.find((e) => e.id === id) || {}); if (!t) throw new Error(`the setting: ${id} is no row`); const lo = r.findIndex((e) => time(e) === t); const same = r.filter((e) => time(e) === t).length - 1; const k = Math.max(0, n - same); const a = Math.max(0, lo - k); const b = lo + same + k + 1; return r.slice(a, b).filter((e) => !(a && time(e) === time(r[a - 1])) && !(r[b] && time(e) === time(r[b]))); }
// The newest `n` steps. The plan's "steps" are all there are, folded ones too (its own 58 KB is 300 of those, not 300 rows
// with what is under them). A head may count them by their own times or row by row, so only what both ways take is asked.
export function newestOf(events, n) { const { rows, under } = rowsOf(events); const byRow = []; const add = (e) => { byRow.push(e); for (const x of under.get(e.id) || []) add(x); }; for (const e of rows) { if (byRow.length >= n) break; add(e); } const byTime = new Set([...events].sort((a, b) => time(b) - time(a)).slice(0, n)); return byRow.filter((e) => byTime.has(e)); }
