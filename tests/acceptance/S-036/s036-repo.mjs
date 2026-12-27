// S-036's sample projects: whole Git histories with merges, branches, several authors and the record forms the plan
// names. Nothing in them is a private project's; the forms and most of the words are Service-Desk's own (README.md,
// "The samples"). Check author, from specs/S-036.md. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { git, scratch, planDoc, status, serviceDesk, smallProject, portfolio, commitTo, HOUR, SD, ML, PO, PF, NOW, OWNER } from '../S-027/s027-projects.mjs';

export { git, scratch, planDoc, status, serviceDesk, smallProject, portfolio, commitTo, HOUR, SD, ML, PO, PF, NOW, OWNER };
export const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
export const REPO = (name) => `${OWNER}/${name}`;
const address = (who) => (who === 'owner' ? `${OWNER} <1+${OWNER}@users.noreply.github.com>` : `${who} <${who}@agents.invalid>`);

// steps: [{ at, who, message, files, branch, from, merge, committer }]. `branch` is main unless given; `from` (a sha or a
// step's own `id`) starts a branch; `merge` names what is merged in. `message` is kept as it is. Returns each step's sha,
// by its place and by its `id`.
export function write(dir, steps) {
  const tipOf = (b) => { try { return git(dir, ['rev-parse', '--verify', '-q', `refs/heads/${b}`]).trim(); } catch { return null; } };
  const marks = path.join(dir, `m-${Math.random().toString(36).slice(2)}`); const ids = new Map(); const seen = new Set(); let s = '';
  const name = (x) => (ids.has(x) ? `:${ids.get(x)}` : x);
  // A merge holds what its branch changed, as Git's own does: what the branch's steps wrote, unless the merge says otherwise.
  const own = {}; for (const c of steps) if (c.branch && c.branch !== 'main') own[c.branch] = { ...own[c.branch], ...c.files };
  const brought = (m) => { const k = steps.find((x) => x.id === m); if (k) return own[k.branch] || {}; const base = git(dir, ['merge-base', 'main', m]).trim(); return Object.fromEntries(git(dir, ['diff', '--name-only', '--no-renames', '--diff-filter=AM', base, m]).trim().split('\n').filter(Boolean).map((f) => [f, git(dir, ['show', `${m}:${f}`])])); };
  steps.forEach((c, i) => {
    const b = c.branch || 'main'; const t = Math.floor(c.at / 1000); const by = address(c.who || 'builder'); const m = Buffer.from(c.message);
    s += `commit refs/heads/${b}\nmark :${i + 1}\nauthor ${by} ${t} +0000\ncommitter ${c.committer ? address(c.committer) : by} ${t} +0000\ndata ${m.length}\n${c.message}\n`;
    if (!seen.has(b)) { const tip = c.from ? name(c.from) : tipOf(b); if (tip) s += `from ${tip}\n`; seen.add(b); }
    if (c.merge) s += `merge ${name(c.merge)}\n`;
    for (const [p, text] of Object.entries({ ...(c.merge ? brought(c.merge) : {}), ...c.files })) s += text === null ? `D ${p}\n` : `M 100644 inline ${p}\ndata ${Buffer.byteLength(text)}\n${text}\n`;
    s += '\n'; if (c.id) ids.set(c.id, i + 1);
  });
  git(dir, ['fast-import', '--quiet', '--force', `--export-marks=${marks}`], s);
  const got = new Map(fs.readFileSync(marks, 'utf8').trim().split('\n').map((l) => l.split(' '))); fs.rmSync(marks); follow(dir);
  const shas = steps.map((_, i) => got.get(`:${i + 1}`)); return Object.assign(shas, { of: Object.fromEntries([...ids].map(([k, i]) => [k, shas[i - 1]])) });
}
// The project's branches as a clone sees them on GitHub.
export function follow(dir) {
  const refs = (at) => git(dir, ['for-each-ref', '--format=%(objectname) %(refname)', at]).trim().split('\n').filter(Boolean).map((l) => l.split(' ')); const here = refs('refs/heads/');
  for (const [sha, r] of here) git(dir, ['update-ref', r.replace('refs/heads/', 'refs/remotes/origin/'), sha]);
  for (const [, r] of refs('refs/remotes/origin/')) if (!here.some(([, h]) => h.replace('refs/heads/', 'refs/remotes/origin/') === r)) git(dir, ['update-ref', '-d', r]);
}
// A branch with no `from` would start from nothing: it starts from main's commit written just before it.
export function order(c) { let last = null; const seen = new Set(['main']); c.forEach((x, i) => { x.id ||= `c${i}`; const b = x.branch || 'main'; if (!seen.has(b)) { x.from = last; seen.add(b); } if (x.merge) { let k = null; for (const y of c) { if (y === x) break; if (y.branch === x.merge) k = y.id; } x.merge = k; } if (b === 'main') last = x.id; }); return c; }
export function repo(name, steps) {
  const dir = path.join(fs.mkdtempSync(path.join(scratch(), 's036-')), name); fs.mkdirSync(dir); git(dir, ['init', '--bare', '-q', '-b', 'main']);
  const shas = write(dir, steps); return { dir, name, shas, of: { ...shas.of } };
}
export const add = (r, steps) => { const s = write(r.dir, steps); r.shas.push(...s); Object.assign(r.of, s.of); return s; };
export const drop = (r, branch) => { git(r.dir, ['update-ref', '-d', `refs/heads/${branch}`]); follow(r.dir); };
export const move = (r, branch, sha) => { git(r.dir, ['update-ref', `refs/heads/${branch}`, sha]); follow(r.dir); };

// ---------- record forms ----------
export const ROUTING = '[limits]\nnudge_minutes = 60\nowner_nudge_hours = 24\n';
export const start = (at) => ({ at, who: 'chief-of-staff', message: 'Start the sample\n\nAgent-Session: session_00Start', files: { 'AGENTS.md': '# Sample charter\n', 'governance/OPERATING_MODEL_VERSION': '3.10.2\n', 'governance/ROUTING.toml': ROUTING, 'docs/LEDGER.md': '# Ledger\n\n## L-0001 — The sample starts\ndate: 2026-12-01\nThe sample project starts.\n', 'intake/later-work.md': '# Later work\n', 'intake/desk-ready-list.json': '{"stopped":[],"withdrawn":[]}\n', 'docs/projects/P-001.md': planDoc('P-001', 'the sample', [['The first sample milestone', 'M1', 'Build'], ['The second sample milestone', 'M2', 'Build']]), 'status/P-001.toml': status({}) } });
// A session's lines, in the two forms on record: [event, time, more].
export const sessionFile = (id) => `sessions/chief-of-staff/${id}.jsonl`;
export const lines = (id, ...of) => `${of.map(([event, at, more = {}]) => JSON.stringify(event === 'helper' ? { event, session: id, role: 'critic', started: iso(at - 6e5), ended: iso(at), reported: { tokens: 1000, tool_uses: 3, duration_ms: 600000 }, ...more } : { event, session: id, time: iso(at), ...(event === 'start' ? { doing: `Set out for ${id.slice(8, 14)}` } : { usage: null }), ...more })).join('\n')}\n`;
// A handover, its second line in the words Service-Desk's own have (docs/handoff/2026-12-20-chief-of-staff-p005-50.md).
export const handover = (id, at) => ({ [`docs/handoff/${iso(at).slice(0, 10)}-chief-of-staff-p001-${id.slice(8, 14).toLowerCase()}.md`]: `# Handoff: the sample's work (P-001), ${id.slice(8, 14)}\n\n*Written by the Chief of Staff (${id}). Its lines are in ${sessionFile(id)}.*\n\n## What this means for the owner\nA sample handover.\n\n## Got done\n- A sample.\n` });
export const spec = (id, title, st, day = '') => `# Spec ${id} — ${title}\n\nstatus: ${st}   frozen_at: ${day}   workstream: P-001 (the sample)\nwork-type: feature   design_id: P-001   lineage: []\nmechanism: a sample.\nproblem: a sample.\nmilestones: M1\n\n## Acceptance criteria\n- **AC1** — When a sample is read, then it shows.\n`;
export const verdict = (v, what, { role = 'a fresh session', lead = 'Outcome: ', gap = '', outcome = 'The sample holds what it says' } = {}) => `Verdict: ${v}\n${gap}${lead}${outcome}\nReviewed: ${what}\nReviewer: ${role}\n\nA sample review.\n`;
