// S-038's trial: which keys each record is filed under, by one code for all sides: the job's whole reading, the old
// records alone, and what the phone holds. The reader takes down only the keys it asked (src/lib/notes.js).
import { createHash } from 'node:crypto';
import { commitInfo, filesOf, itemOfPath } from './src/lib/eventbase.js';
import { lineMerges, pullOfMessage } from './src/lib/pullcommits.js';
import { planMilestones, planSprints } from './src/lib/eventnumbers.js';
import { rounds, criticCheckKind, checkTitle } from './src/lib/reviewrounds.js';
import { keptRounds, planReviewLines, pullRequestLines, roundClauses } from './src/lib/summaryrounds.js';
import { handoverWriter } from './src/lib/sessionevents.js';

const lines = (t) => String(t || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
export const sidOf = (c) => String(commitInfo(c).tr['Agent-Session'] || '').trim().split('/')[0];
export const wordsOf = (t) => createHash('sha1').update(String(t)).digest('hex').slice(0, 16);
const isCold = (t) => !/Reviewed:.*\bS-\d{3}\b/.test(t) && criticCheckKind(checkTitle(t)) === 'cold';
const LEDGER = 'docs/LEDGER.md'; const VERSION = 'governance/OPERATING_MODEL_VERSION';
const HAS = ['decisions/', 'dispatch-log/', 'queue/'];

/** The keys a path alone gives: known for any file main's tree names, its text here or not. */
export function pathKeys(path, record = true) {
  const k = [`f ${path}`];
  if (!record) return k;
  let m = /^specs\/(S-\d+)(?:-[^/]*)?\.md$/.exec(path); if (m) k.push(`sp ${m[1]}`);
  m = /^reviews\/([^/]+)\//.exec(path); if (m) k.push(`d ${m[1]}`);
  if (!/^dispatch-log\//.test(path) && itemOfPath(path)) k.push(`i ${itemOfPath(path)}`);
  m = /^queue\/([PQ]-\d{3})-(dor|criteria|launch)-\d+\.md$/.exec(path); if (m) k.push(`gk ${m[1]}-${m[2]}`);
  if (path === LEDGER || path === VERSION) k.push('up');
  return k;
}
/** The keys a record's own words give. */
export function textKeys(path, text) {
  const k = []; const t = String(text ?? ''); const l1 = lines(t)[0] || '';
  let m = /^queue\/([PQ]-\d{3})-([a-z-]+?)-(\d+)\.md$/.exec(path);
  if (m) { const x = /^item:\s*(\S+)\s+kind:\s*\S+\s+gate:\s*(\S+)\s+card:\s*(\d+)/m.exec(t) || m; k.push(`card ${x[1]}-${x[2]}-${x[3]}`); if (['dor', 'criteria', 'launch'].includes(x[2])) k.push(`gk ${x[1]}-${x[2]}`); }
  m = /^decisions\/questions\/([^/]+)\.md$/.exec(path);
  if (m) {
    const c = /-graduation$/.test(m[1]) && /^Case ruled on:\s*(\S+)/m.exec(t); if (c) k.push(`case ${c[1].replace(/[.,;]$/, '')}`);
    const l = lines(t).find((x) => /^How it was answered:/.test(x)); if (l && /cold reads?/i.test(l)) for (const r of roundClauses(l)) k.push(`tl ${m[1]} cold ${r.k}`);
  }
  if (/^experiments\/[^/_][^/]*\.md$/.test(path)) { m = /^# Experiment registration — (\S+)/.exec(l1) || /^# Experiment (\S+) —/.exec(l1); if (m) k.push(`x ${m[1]}`); }
  if (/^docs\/projects\/[^/]+\.md$/.test(path)) { for (const c of planMilestones({ [path]: t }).keys()) k.push(`ms ${c}`); for (const s of planSprints({ [path]: t })) k.push(`spr ${s.pull}`); }
  if (/^docs\/handoff\/[^/]+\.md$/.test(path)) { const w = handoverWriter(t); if (w) k.push(`s ${w}`); }
  m = /^specs\/(S-\d{3})(?:-[^/]*)?\.md$/.exec(path); if (m) for (const r of planReviewLines(t)) k.push(`tl ${m[1]} plan ${r.k}`);
  if (/^reviews\/\d+\/reviewer\.md$/.test(path)) for (const r of pullRequestLines(t)) k.push(`tl ${r.subject} ${r.kind} ${r.k}`);
  if (/^reviews\//.test(path)) k.push(`t ${wordsOf(t)}`);
  m = /^reviews\/([^/]+)\/(critic|_critic-r(\d+)(?:-verbatim)?)\.md$/.exec(path); // under its round whether or not the folder's check is here to say it is a cold reading
  if (m) for (const r of m[3] ? [Number(m[3])] : rounds(t).map((x) => (x.whole ? 1 : x.k))) k.push(`kr ${m[1]} cold ${r}`);
  if (/^sessions\/chief-of-staff\/[^/]+\.jsonl$/.test(path)) {
    for (const l of t.split('\n')) { let o; try { o = JSON.parse(l); } catch { continue; } if (!o || typeof o !== 'object') continue; if (o.session) k.push(`s ${o.session}`); for (const x of [o.handover, o.from_handover]) if (typeof x === 'string' && x.trim()) k.push(`hs ${x}`); }
  }
  return k;
}
/** The keys of one line of the dispatch log. */
export function lineKeys(path, n, raw) {
  let o; try { o = JSON.parse(raw); } catch { return null; }
  if (!o || typeof o !== 'object') return null;
  const k = [`l ${path}:${n}`];
  if (o.item) k.push(`li ${o.item}`);
  if (o.role && o.item && (o.action === 'dispatch' || o.action === 'run-checks')) k.push(`ls ${o.item} ${o.route} ${o.role}`);
  if (o.trigger === 'outcome' && typeof o.session === 'string') { const [a, b] = o.session.split(':'); k.push(`ls ${a} ${b} ${o.role}`); }
  if (o.action === 'card' && o.item && o.gate && o.card !== undefined) k.push(`lc ${o.item}-${o.gate}-${o.card}`);
  if (typeof o.record === 'string') k.push(`lr ${o.record}`);
  return k;
}

/**
 * Every record of a reading, each with the keys it is filed under: Map record -> Set of keys. `form` the reader's own form,
 * `steps` what it built, `names` every path main's tree holds. A record is named by what it is: `c` a commit, `p` a pull
 * request, `b` a branch, `f` a file, `l` a line of the log.
 */
export function fileAll({ form, steps, names, skip = null }) {
  const out = new Map(); const by = new Map(); // by: sha -> { merge }
  const put = (r, ...ks) => { if (!out.has(r)) out.set(r, new Set()); const s = out.get(r); for (const k of ks) s.add(k); };
  const commits = new Map(form.commits.filter((c) => c.sha !== skip).map((c) => [c.sha, c]));
  for (const b of form.branches) if (b.commit && !commits.has(b.commit.sha)) commits.set(b.commit.sha, b.commit);
  const at = new Map(); // path -> the sessions of the commits that added or changed it
  for (const c of commits.values()) {
    const sid = sidOf(c); put(`c ${c.sha}`, `m ${c.sha}`, ...(sid ? [`s ${sid}`] : []));
    for (const f of filesOf(c)) { put(`c ${c.sha}`, `a ${f.filename}`); if (sid) { if (!at.has(f.filename)) at.set(f.filename, new Set()); at.get(f.filename).add(sid); } }
  }
  for (let c = commits.get(form.main), seen = new Set(); c && !seen.has(c.sha); c = commits.get(((c.parents || [])[0] || {}).sha)) { seen.add(c.sha); put(`c ${c.sha}`, `in ${c.sha}`); const m = pullOfMessage(c.commit.message); if (m) put(`c ${c.sha}`, `p ${m.number}`); }
  for (const { merge, brought } of lineMerges(form.commits, form.main)) {
    if (merge.sha === skip) continue;
    put(`c ${merge.sha}`, `br ${merge.sha}`);
    for (const c of brought) if (c && c.sha !== skip) { by.set(c.sha, merge.sha); put(`c ${merge.sha}`, `in ${c.sha}`); put(`c ${c.sha}`, `br ${merge.sha}`); }
  }
  const pullAt = new Map();
  for (const p of form.pulls) { put(`p ${p.number}`, `p ${p.number}`, ...(p.head && p.head.ref ? [`ph ${p.head.ref}`] : []), ...(p.merge_commit_sha ? [`pm ${p.merge_commit_sha}`] : [])); if (p.merged_at && p.merge_commit_sha) pullAt.set(p.merge_commit_sha, p.number); }
  for (const b of form.branches) put(`b ${b.name}`, `b ${b.name}`, ...(b.commit ? [`bh ${b.commit.sha}`] : []));
  for (const p of names) if (!(p in form.files)) put(`f ${p}`, ...pathKeys(p, false));
  const texts = Object.entries(form.files).filter(([p]) => !HAS.includes(p.slice(0, -1)));
  for (const [p, t] of texts) {
    put(`f ${p}`, ...pathKeys(p), ...textKeys(p, t), ...[...(at.get(p) || [])].map((s) => `s ${s}`));
    if (/^dispatch-log\/\d{4}-\d{2}\.jsonl$/.test(p)) lines(t).forEach((raw, i) => { if (!raw.trim()) return; const k = lineKeys(p, i + 1, raw); if (k) put(`l ${p}:${i + 1}`, ...k); });
  }
  for (const k of keptRounds(form.files, Object.keys(form.files).sort(), { rounds, isCold })) put(`f ${k.path}`, `kr ${k.key}`);
  for (const e of steps.values()) if (e.kind === 'other') { const m = /\/other\/(.+)@([0-9a-f]{40})#/.exec(e.id); if (m) put(`f ${m[1]}`, `rx ${m[2]}`); }
  return { records: out, by, pullAt };
}
export function indexOf(records) { const by = new Map(); for (const [r, ks] of records) for (const k of ks) { if (!by.has(k)) by.set(k, []); by.get(k).push(r); } return by; }

/** What is asked of a whole and not of a record: whether main has any file of a folder, and whether its head commit is a sprint's. */
export function askedOfAll(form, treeNames, pullAt) {
  const n = pullAt.get(form.main);
  return new Map([...HAS.map((d) => [`has ${d}`, treeNames.some((p) => p.startsWith(d))]), ['head', n !== undefined && planSprints(form.files).some((s) => Number(s.pull) === n)]]);
}

/** Each step's notes: its own keys, and the steps whose notes it takes on. */
export function notesOf({ steps, form, by, pullAt }) {
  const { keys, hosts } = steps.reading;
  const out = new Map();
  for (const [id, e] of steps) {
    const own = keys.get(id); const all = new Set(); const from = new Set(hosts.get(id) || []);
    const queue = own ? [...own, ...(own.live || []).flatMap((s) => [...s])] : [];
    if (!own) all.add('*'); // a step the notes know nothing of
    const commit = (sha) => { all.add(`in ${sha}`); all.add(`pm ${sha}`); const m = by.get(sha); if (m) all.add(`pm ${m}`); return [pullAt.get(sha), pullAt.get(m)].filter((n) => n !== undefined); };
    for (const k of queue) {
      if (k.startsWith('>pullof ')) commit(k.slice(8));
      else if (k === '>sprint') {
        const pulls = new Set();
        for (const x of [e.id, e.source, ...(e.links || [])]) if (typeof x === 'string') {
          for (const m of x.matchAll(/\/pull\/(\d+)(?!\d)|(?:^|\/)reviews\/(\d+)\//g)) pulls.add(Number(m[1] || m[2]));
          for (const m of x.matchAll(/[0-9a-f]{40}/g)) { if (m[0] === form.main) { all.add('head'); if (!x.endsWith(`@${form.main}`)) for (const n of commit(m[0])) pulls.add(n); } else for (const n of commit(m[0])) pulls.add(n); }
        }
        for (const n of pulls) all.add(`spr ${n}`);
      } else if (k.startsWith('>')) from.add(k.slice(1));
      else if (k.startsWith('t ')) all.add(`t ${wordsOf(form.files[k.slice(2)])}`);
      else all.add(k);
    }
    if (e.kind === 'handover' && e._session && e._session.handover) all.add(`f ${e._session.handover}`); // the text its row opens
    from.delete(id);
    out.set(id, { keys: all, from: [...from].filter((x) => steps.has(x)) });
  }
  return out;
}
/** A step's notes with all it takes on. */
export function closure(notes) {
  const memo = new Map();
  return (id) => {
    if (memo.has(id)) return memo.get(id);
    const got = new Set(); const seen = new Set();
    for (const st = [id]; st.length;) { const x = st.pop(); if (seen.has(x)) continue; seen.add(x); const n = notes.get(x); if (!n) { got.add('*'); continue; } for (const k of n.keys) got.add(k); st.push(...n.from); }
    memo.set(id, got); return got;
  };
}
