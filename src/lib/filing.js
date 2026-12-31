// S-038: the keys a record gives by itself. The door (door.js) files every record by this one code, for the
// job's whole reading and for the phone's alike. What takes more than one record to say (what a merge brought, a kept round,
// a step's own) is worked out by the reader through the door, and filed there with its notes.
import { commitInfo, itemOfPath, sessionIdOf } from './eventbase.js';
import { planMilestones, planSprints } from './eventnumbers.js';
import { SESSION_PATH_RE } from './pagefiles.js';
import { toldIn } from './summaryrounds.js';
import { handoverWriter } from './sessionevents.js';

/** Every kind of key the reader asks by. A new one gets a case that goes wrong without it (specs/S-038.md, AC5). */
export const KINDS = Object.freeze(['*', 'a', 'b', 'bc', 'be', 'bh', 'br', 'card', 'case', 'd', 'f', 'fw', 'fz', 'gk', 'has', 'head', 'hs', 'i', 'in', 'kc', 'kr', 'l', 'lc', 'li', 'lr', 'ls',
  'm', 'ms', 'now', 'p', 'ph', 'pm', 'q', 'rx', 's', 'sp', 'spr', 't', 'tl', 'up', 'vw', 'x']);

export const lines = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
export const sidOf = (c) => sessionIdOf(commitInfo(c).tr['Agent-Session']);
/** A session a trailer begins with, where more stands after it (`session_X (its file)`): a pull request's link finds it by that alone (events.js), and nothing else does. */
export const sidLed = (c) => { const m = /^session_[A-Za-z0-9]+/.exec(String(commitInfo(c).tr['Agent-Session'] || '').trim()); return m && m[0] !== sidOf(c) ? m[0] : null; };
/**
 * What tells a verdict from another (S-036 AC4), white space aside: its words from the exact verdict line on, the whole file
 * where none follow it; '' for a text with no such line.
 */
export function verdictWords(text) {
  const t = String(text ?? ''); const m = /(?:^\uFEFF?|[\r\n])(Verdict: (?:PASS|FAIL))(?=[\r\n]|$)/.exec(t); if (!m) return '';
  const said = (x) => x.trim().replace(/\s{2,}|[^\S ]/g, ' '); const after = m.index + m[0].length;
  return t.slice(after).trim() ? said(t.slice(after - m[1].length)) : said(t);
}
const LEDGER = 'docs/LEDGER.md'; const VERSION = 'governance/OPERATING_MODEL_VERSION';
/** Whether main holds a record in a folder, asked of its tree. */
export const HAS = ['decisions/', 'dispatch-log/', 'queue/'];
export const hasIn = (folder, paths) => paths.some((p) => p.startsWith(folder) && !(folder === 'queue/' && /README\.md$/.test(p)));

/** The keys a path alone gives: known for any file main's tree names, its text here or not. */
export function pathKeys(path, record = true) {
  const k = [`f ${path}`];
  let m = /^questions\/Q-(\d{3})-[^/]+\.md$/.exec(path); if (m) k.push(`q ${m[1]}`);
  if (!record) return k;
  m = /^specs\/(S-\d+)(?:-[^/]*)?\.md$/.exec(path); if (m) k.push(`sp ${m[1]}`);
  m = /^reviews\/([^/]+)\//.exec(path); if (m) k.push(`d ${m[1]}`);
  if (!/^dispatch-log\//.test(path) && itemOfPath(path)) k.push(`i ${itemOfPath(path)}`);
  m = /^queue\/([PQ]-\d{3})-(dor|criteria|launch)-\d+\.md$/.exec(path); if (m) k.push(`gk ${m[1]}-${m[2]}`);
  if (path === LEDGER || path === VERSION) k.push('up');
  if (/^reviews\/[^/]+\/critic\.md$/.test(path)) k.push('kc');
  return k;
}
/** The keys a record's own words give. `sameWords` and `verdict`: the two keys that stand for a text's words (door.js). */
export function textKeys(path, text, { sameWords, verdict }) {
  const k = []; const t = String(text ?? ''); const l1 = /^\uFEFF?([^\r\n]*)/.exec(t)[1];
  let m = /^queue\/([PQ]-\d{3})-([a-z-]+?)-(\d+)\.md$/.exec(path);
  if (m) { const x = /^item:\s*(\S+)\s+kind:\s*\S+\s+gate:\s*(\S+)\s+card:\s*(\d+)/m.exec(t) || m; k.push(`card ${x[1]}-${x[2]}-${x[3]}`); if (['dor', 'criteria', 'launch'].includes(x[2])) k.push(`gk ${x[1]}-${x[2]}`); }
  m = /^decisions\/questions\/([^/]+)\.md$/.exec(path);
  if (m) {
    const c = /-graduation$/.test(m[1]) && /^Case ruled on:\s*(\S+)/m.exec(t); if (c) k.push(`case ${c[1].replace(/[.,;]$/, '')}`);
  }
  if (/^experiments\/[^/_][^/]*\.md$/.test(path)) { m = /^# Experiment registration — (\S+)/.exec(l1) || /^# Experiment (\S+) —/.exec(l1); if (m) k.push(`x ${m[1]}`); }
  if (/^docs\/projects\/[^/]+\.md$/.test(path)) { for (const c of planMilestones({ [path]: t }).keys()) k.push(`ms ${c}`); for (const s of planSprints({ [path]: t })) k.push(`spr ${s.pull}`); }
  if (/^docs\/handoff\/[^/]+\.md$/.test(path)) { const w = handoverWriter(t); if (w) k.push(`s ${w}`); }
  for (const r of toldIn(path, t)) k.push(`tl ${r.subject} ${r.kind} ${r.k}`);
  if (/^reviews\//.test(path)) { k.push(sameWords(t)); if (verdict(t)) k.push(verdict(t)); }
  if (SESSION_PATH_RE.test(path)) {
    for (const l of t.split('\n')) { let o; try { o = JSON.parse(l); } catch { continue; } if (!o || typeof o !== 'object') continue; if (o.session) k.push(`s ${o.session}`); for (const x of [o.handover, o.from_handover]) if (typeof x === 'string' && x.trim()) k.push(`hs ${x}`); }
  }
  return k;
}
/** The keys of one line of the dispatch log, or null for one with none. A line that can't be read still names the records its words name. */
export function lineKeys(path, n, raw) {
  const named = raw.includes('"record":"') ? [...raw.matchAll(/"record":"([^"]*)"/g)].map((m) => `lr ${m[1]}`) : [];
  let o; try { o = JSON.parse(raw); } catch { o = null; }
  const k = [`l ${path}:${n}`, ...named];
  if (!o || typeof o !== 'object') return named.length ? k : null;
  if (o.item) k.push(`li ${o.item}`);
  if (o.role && o.item && (o.action === 'dispatch' || o.action === 'run-checks')) k.push(`ls ${o.item} ${o.route} ${o.role}`);
  if (o.trigger === 'outcome' && typeof o.session === 'string') { const [a, b] = o.session.split(':'); k.push(`ls ${a} ${b} ${o.role}`); }
  if (o.action === 'card' && o.item && o.gate && o.card !== undefined) k.push(`lc ${o.item}-${o.gate}-${o.card}`);
  if (typeof o.record === 'string') k.push(`lr ${o.record}`);
  return k;
}

