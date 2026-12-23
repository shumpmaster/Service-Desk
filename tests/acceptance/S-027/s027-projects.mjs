// S-027's sample projects: four small Git repositories in the desk's own record forms (S-020 J1's census), built from
// this file alone with `git fast-import`, so the checks need no copy of a real project and no network. Every record is
// a SAMPLE. Check author, written from specs/S-027.md (frozen 2026-12-22) before any work exists. Not a test file.
//
// Service-Desk holds one waiting step of each kind the desk can list today (a stop card, two questions, a gate, a hold
// card, a merge by hand, a card that went missing, an open pull request and a deploy waiting for the owner), so each
// jump has a target of its own. The other three hold less, so what waits is theirs to tell apart.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const OWNER = 'shumpmaster';
export const SD = 'Service-Desk'; export const ML = 'Model-Lab'; export const PO = 'Personal-Org-Operating-Model'; export const PF = 'portfolio';
export const HOUR = 3600000; export const DAY = 24 * HOUR;
export const T0 = Date.parse('2026-12-01T12:00:00Z');          // the first commit of every sample
export const NOW = Date.parse('2026-12-20T18:00:00Z');         // the moment the desk is opened at
const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');

export function git(dir, args, input) {
  const p = spawnSync('git', ['-C', dir, ...args], { input, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' } });
  if (p.status !== 0) throw new Error(`git ${args.slice(0, 3).join(' ')}: ${p.stderr}`);
  return p.stdout;
}
let base;
export function scratch() {
  if (!base) { base = fs.mkdtempSync(path.join(os.tmpdir(), 's027-')); process.on('exit', () => { try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* best effort */ } }); }
  return base;
}

// commits: [{ at, who, message, files: { path: text | null } , branch, from }]; null removes. Returns { dir, shas }.
export function makeRepo(name, commits) {
  const dir = path.join(fs.mkdtempSync(path.join(scratch(), 'r-')), name);
  fs.mkdirSync(dir); git(dir, ['init', '--bare', '-q', '-b', 'main']);
  return { dir, name, shas: append(dir, commits) };
}
export function append(dir, commits) {
  const tipOf = (b) => { try { return git(dir, ['rev-parse', '--verify', '-q', `refs/heads/${b}`]).trim(); } catch { return null; } };
  let s = ''; const seen = new Set(); const marks = path.join(dir, `marks-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  commits.forEach((c, i) => {
    const b = c.branch || 'main'; const t = Math.floor(c.at / 1000); const who = c.who || 'builder';
    const msg = `${c.message}\n\nOutcome: a sample\nAgent-Session: ${c.session || 's027-sample'}`;
    s += `commit refs/heads/${b}\nmark :${i + 1}\nauthor ${who} <${who}@agents.invalid> ${t} +0000\ncommitter ${who} <${who}@agents.invalid> ${t} +0000\ndata ${Buffer.byteLength(msg)}\n${msg}\n`;
    if (!seen.has(b)) { const tip = c.from || tipOf(b); if (tip) s += `from ${tip}\n`; seen.add(b); }
    for (const [p, text] of Object.entries(c.files || {})) s += text === null ? `D ${p}\n` : `M 100644 inline ${p}\ndata ${Buffer.byteLength(text)}\n${text}\n`;
    s += '\n';
  });
  git(dir, ['fast-import', '--quiet', `--export-marks=${marks}`], s);
  const m = new Map(fs.readFileSync(marks, 'utf8').trim().split('\n').map((l) => l.split(' '))); fs.rmSync(marks);
  for (const l of git(dir, ['for-each-ref', '--format=%(objectname) %(refname:short)', 'refs/heads/']).trim().split('\n')) { const [sha, b] = l.split(' '); git(dir, ['update-ref', `refs/remotes/origin/${b}`, sha]); }
  return commits.map((_, i) => m.get(`:${i + 1}`));
}

// ---------- record forms ----------
export const planDoc = (id, title, ms) => `# Project document — ${title} (${id})\n\n# Part 1 — The brief\n\n## 1. Scope\nA sample project for the S-027 checks.\n\n## 2. Strategy\nSmall and whole.\n\n## 3. The 25,000-foot plan\nThe deliverables:\n- **D1 — The sample**: one thing.\n\n${ms.map(([t, m, phase]) => `- ${t} (${m}) · done when the sample shows it · phase: ${phase} · why: the checks need it`).join('\n')}\n\n## 4. Owners\nThe owner.\n\n## 5. Limits\nNone.\n\n## 6. Value and stop rule\nNone.\n\n## 7. Solid foundation\nNone.\n\n## 8. Clear and consistent\nNone.\n\n## 9. The target user\nThe owner.\n`;
export const status = (o) => `# Written only by the Orchestrator (model S-012 AC1).\n${Object.entries({ kind: 'project', stage: 5, state: 'dispatched', role: 'builder', last_verdict: 'none', plan_round: 1, build_round: 0, confirm_used: false, attempts: 0, sessions: 1, ...o }).map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join('\n')}\n`;
export const card = (item, gate, n, title, ms = 'M1', route = gate === 'stop' ? 'triage-return' : gate === 'criteria' ? 'gate-view' : gate) => `# Decision card — ${item} ${gate}-${n}\n\nitem: ${item}   kind: project   gate: ${gate}   card: ${n}   route: ${route}\nanswer: write \`decisions/${item}/${gate}-${n}.md\`, first line \`Decision: <word>\` (one of the words below).\nMilestone: ${ms}\n\n## 1. The decision\n${title}\n\n## 2. Why it's yours\nRoute \`${route}\` of governance/ROUTING.toml (model S-012) sends this card to the owner. A sample.\n\n## 3. Background\n- stage 4, role builder, last verdict FAIL\n\n## 4. Options\n- \`retry\` — try once more.\n- \`stop\` — closed (stop).\n\n## 5. Recommendation\nThe Chief of Staff's part: \`decisions/${item}/${gate}-${n}-notes.md\`.\n\n## 6. If you don't decide\nNothing moves.\n\n## 7. Who has checked it\n- the status file: \`status/${item}.toml\`\n\n## Context\n- a sample (source: status/${item}.toml)\n`;
export const question = (title, ms = 'M1') => `# ${title}\n\nMilestone: ${ms}\n\n## In plain words\n- The idea: a sample question.\n- Established: nothing.\n- Left open: the answer.\n- Next: the sample goes on.\n- Heading: the sample.\n- Outlook: On plan.\n\nWHY: the checks need a question that waits.\nOPTIONS:\n  A. Yes (Recommended) — Brings: a yes. Asks of you: nothing. Costs: nothing.\n  B. No — Brings: a no. Asks of you: nothing. Costs: nothing.\nRECOMMENDATION: A, a sample. Sure: high. Would change it: nothing.\nRISK CLASS: R1 (answers)   REVERSIBILITY: reversible   BLAST RADIUS: the sample\nDEFAULT: none   TIMEOUT: none\n\n## Context\n- a sample (source: docs/projects/P-001.md, section 3)\n`;
export const answer = (title, words) => `# ${title}\n\nRuling: "${words}"\n\nMilestone: M1\n\nThe owner's words, in a sample.\n`;
export const holdCard = (tip) => `# Hold card — the default branch's governance run is not green\n\ntip: ${tip}   state: failed   held for: 90 minutes\n\n## 1. The decision\nThe loop has held for over 60 minutes on this tip.\n\n## 2. What to do\nOpen the governance run for this commit in the Actions tab: fix what fails, or re-run it. The loop reads no answer from this card.\n`;
export const mergeCard = (item, tip) => `# Merge card — ${item} (by-hand)\n\nitem: ${item}   tip: ${tip}   step: by-hand\n\n## The decision\n${item} is done, but the gate cannot satisfy what it needs, so the owner merges it by hand.\n\n## Why\n(sample)\n\n## What to do\nMerge item/${item} into the default branch by hand, or change the item and let the gate try again. The loop reads no answer from this card.\n`;
const PREV = '0'.repeat(64);
export const line = (o) => JSON.stringify({ prev: PREV, ...o });
export const cardLine = (item, gate, n, at, extra = {}) => line({ action: 'card', card: n, gate, item, iteration: 1, phase: 'Build', reason: 'a sample', role: 'builder', route: gate === 'stop' ? 'triage-return' : gate, stage: 4, time: iso(at), trigger: 'a sample', ...extra });
export const gateLine = (item, gate, n, at) => line({ action: 'gate', gate, gate_n: n, item, iteration: 1, phase: 'Design', role: 'critic', route: 'plan-pass', spec: 'S-002', stage: 3, time: iso(at), trigger: 'a sample' });
const ROUTING = '[limits]\nnudge_minutes = 60\nowner_nudge_hours = 24\n';
const memo = (n) => `# Sample memo ${n}\n\nMilestone: M1\n\nA short sample memo, so the list has rows.\n`;
const verdict = (v, spec) => `Reviewer: a fresh session, a sample\nReviewed: specs/${spec}.md at ${'a'.repeat(40)}\n\nVerdict: ${v}\nOutcome: a sample\n`;
export const spec = (id, title, st = 'frozen') => `# Spec ${id} — ${title}\n\nstatus: ${st}   frozen_at: 2026-12-05   workstream: P-001 (the sample)\nwork-type: feature   design_id: P-001   lineage: []\nmechanism: a sample.\nproblem: a sample.\nmilestones: M1\n\n## Acceptance criteria\n- **AC1** — When a sample is read, then it shows.\n`;

// `rows` more memos, one commit each: enough that the list is longer than one screen and has room above its Now line.
export const stopRecord = (o = {}) => `${JSON.stringify({ stopped: [], withdrawn: [], ...o }, null, 2)}\n`;
export const STOP_FILE = 'intake/desk-ready-list.json';
// `stop`: the stop record main holds from the start (null: none). `waits: false`: nothing waits on the owner.
export function serviceDesk({ rows = 24, stop = stopRecord(), waits = true } = {}) {
  const at = (h) => T0 + h * HOUR;
  const log = []; const logText = () => log.join('\n') + '\n';
  const c = [];
  c.push({ at: at(0), message: 'Start the sample', files: { 'AGENTS.md': '# Sample charter\n', 'governance/OPERATING_MODEL_VERSION': '3.10.2\n', 'governance/ROUTING.toml': ROUTING, 'docs/LEDGER.md': '# Ledger\n\n## L-0001 — The sample starts\ndate: 2026-12-01\nThe sample project starts.\n', 'intake/later-work.md': '# Later work\n', ...(stop === null ? {} : { [STOP_FILE]: stop }) } });
  c.push({ at: at(3), message: 'File the sample plan', files: { 'docs/projects/P-001.md': planDoc('P-001', 'the sample', [['The first sample milestone', 'M1', 'Build'], ['The second sample milestone', 'M2', 'Build']]) } });
  c.push({ at: at(6), message: 'File the first sample spec', files: { 'specs/S-001.md': spec('S-001', 'The first sample') } });
  c.push({ at: at(9), message: 'Record the first review', who: 'orchestrator', files: { 'reviews/S-001/plan.md': verdict('PASS', 'S-001') } });
  for (let i = 1; i <= rows; i += 1) c.push({ at: at(10 + i * 9), message: `Add sample memo ${i}`, who: i % 3 ? 'researcher' : 'chief-of-staff', files: { [`research/Q-${String(100 + i)}-memo.md`]: memo(i) } });
  const D = 10 + (rows + 1) * 9; // the hour the steps start to wait
  if (!waits) { const q = makeRepo(SD, c); return { ...q, D, at }; }
  log.push(cardLine('P-001', 'stop', 1, at(D)));
  c.push({ at: at(D), who: 'orchestrator', message: 'Orchestrator run: raise a stop card', files: { 'queue/P-001-stop-1.md': card('P-001', 'stop', 1, 'Sample stop: the first piece of work reached its stop rule. What happens next?'), 'status/P-001.toml': status({ state: 'waiting-owner', stage: 4, gate: 'stop', card: 1, spec: 'S-001' }), 'dispatch-log/2026-12.jsonl': logText() } });
  c.push({ at: at(D + 5), who: 'chief-of-staff', message: 'Ask the first sample question', files: { 'questions/P-001-first-question.md': question('Sample question one: may the sample go on?') } });
  c.push({ at: at(D + 11), who: 'chief-of-staff', message: 'Ask the second sample question', files: { 'questions/P-001-second-question.md': question('Sample question two: which colour should the sample take?', 'M2') } });
  log.push(gateLine('P-002', 'criteria', 1, at(D + 17)));
  log.push(cardLine('P-002', 'criteria', 2, at(D + 17), { phase: 'Design', role: 'critic', stage: 3, route: 'gate-view' }));
  c.push({ at: at(D + 17), who: 'orchestrator', message: 'Orchestrator run: open the Build gate', files: { 'docs/projects/P-002.md': planDoc('P-002', 'the second sample', [['The third sample milestone', 'M3', 'Build']]), 'specs/S-002.md': spec('S-002', 'The second sample'), 'queue/P-002-criteria-2.md': card('P-002', 'criteria', 2, 'Sample Build gate: the plan review passed. Proceed, hold, recycle or kill?', 'M3'), 'status/P-002.toml': status({ state: 'waiting-owner', stage: 3, gate: 'criteria', card: 2, gate_n: 1, spec: 'S-002', role: 'critic' }), 'dispatch-log/2026-12.jsonl': logText() } });
  // a card that went missing: a status file waits on a card whose file main does not hold
  c.push({ at: at(D + 23), who: 'orchestrator', message: 'Orchestrator run: P-003 waits', files: { 'docs/projects/P-003.md': planDoc('P-003', 'the third sample', [['The fourth sample milestone', 'M4', 'Build']]), 'status/P-003.toml': status({ state: 'waiting-owner', stage: 2, gate: 'stop', card: 3, role: 'critic' }) } });
  // answered steps, so "no longer waits" has a target
  c.push({ at: at(D + 26), who: 'chief-of-staff', message: 'Ask a sample question that is answered later', files: { 'questions/P-001-answered-question.md': question('Sample question three: is the sample blue?') } });
  c.push({ at: at(D + 30), who: 'chief-of-staff', message: 'Record the answer to the third sample question', files: { 'questions/P-001-answered-question.md': null, 'decisions/questions/P-001-answered-question.md': answer('Sample question three: is the sample blue?', 'Yes, blue') } });
  const r = makeRepo(SD, c);
  const mergeTip = append(r.dir, [{ branch: 'item/Q-900', from: r.shas[5], at: at(D + 31), message: 'Finish the sample by hand', files: { 'research/Q-900-memo.md': memo(900) } }])[0];
  const prTip = append(r.dir, [{ branch: 'build/builder/sample', from: r.shas[r.shas.length - 1], at: at(D + 33), message: 'Build the sample change', files: { 'src/sample.txt': 'a sample\n' } }])[0];
  const more = append(r.dir, [
    { at: at(D + 35), who: 'orchestrator', message: 'Orchestrator run: a merge card', files: { 'queue/Q-900-merge-by-hand.md': mergeCard('Q-900', mergeTip), 'status/Q-900.toml': status({ kind: 'research', state: 'done', stage: 6 }) } },
  ]);
  const holdTip = more[0];
  const last = append(r.dir, [{ at: at(D + 41), who: 'orchestrator', message: 'Orchestrator run: a hold card', files: { [`queue/ci-hold-${holdTip.slice(0, 12)}.md`]: holdCard(holdTip) } }]);
  return { ...r, shas: [...r.shas, ...more, ...last], prTip, mergeTip, holdId: `ci-hold-${holdTip.slice(0, 12)}`, D, at };
}
export function smallProject(name, { rows = 8, ask = null } = {}) {
  const at = (h) => T0 + h * HOUR;
  const c = [{ at: at(1), message: `Start ${name}'s sample`, files: { 'AGENTS.md': '# Sample charter\n', 'governance/OPERATING_MODEL_VERSION': '3.10.2\n', 'governance/ROUTING.toml': ROUTING, 'docs/LEDGER.md': '# Ledger\n\n## L-0001 — The sample starts\ndate: 2026-12-01\nThe sample project starts.\n', 'docs/projects/P-001.md': planDoc('P-001', `${name}'s sample`, [['Its only sample milestone', 'M1', 'Build']]), 'status/P-001.toml': status({}) } }];
  if (name === PO) c[0].files.VERSION = '3.10.2\n';
  for (let i = 1; i <= rows; i += 1) c.push({ at: at(5 + i * 11), message: `Add ${name} memo ${i}`, who: 'researcher', files: { [`research/Q-${100 + i}-memo.md`]: memo(i) } });
  if (ask) c.push({ at: at(330), who: 'chief-of-staff', message: 'Ask a sample question', files: { [`questions/${ask}.md`]: question(`${name} sample question: shall we?`) } });
  return makeRepo(name, c);
}
// `waits`: a stop card and a question wait in the portfolio, whose page keeps no list (J1).
export const portfolio = ({ waits = false } = {}) => makeRepo(PF, [{ at: T0, message: 'Start the portfolio', files: { 'README.md': '# Portfolio\n', 'ideas/IDEAS.md': '# Ideas\n' } },
  ...(waits ? [{ at: T0 + 300 * HOUR, who: 'orchestrator', message: 'Orchestrator run: raise a stop card', files: { 'queue/Q-026-stop-1.md': card('Q-026', 'stop', 1, 'Portfolio sample stop: what happens next?'), 'status/Q-026.toml': status({ kind: 'research', state: 'waiting-owner', stage: 2, gate: 'stop', card: 1 }) } },
    { at: T0 + 310 * HOUR, who: 'chief-of-staff', message: 'Ask a sample question', files: { 'questions/P-001-pf-question.md': question('Portfolio sample question: shall we?') } }] : [])]);

// One further push to main, `n` record files added: what is newer than a set.
export const push = (r, n, atMs, tag = 'newer') => {
  const s = append(r.dir, Array.from({ length: n }, (_, i) => ({ at: atMs + i * 60000, who: 'researcher', message: `Add ${tag} memo ${i + 1}`, files: { [`research/${tag}-${i + 1}-memo.md`]: `# ${tag} sample memo ${i + 1}\n\nMilestone: M1\n\nNewer than the set.\n` } })));
  r.shas.push(...s); return s[s.length - 1];
};
export const commitTo = (r, files, atMs, message = 'Change the records', who = 'chief-of-staff') => { const s = append(r.dir, [{ at: atMs, who, message, files }]); r.shas.push(...s); return s[0]; };
export const head = (r) => git(r.dir, ['rev-parse', 'refs/heads/main']).trim();
