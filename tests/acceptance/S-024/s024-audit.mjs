// S-024 locked checks: the audit (specs/S-024.md item 10, :161-193), the rules s024-ledger.test.mjs runs and the set of
// reads s024-reading.test.mjs runs (item 9, :158). Check author, written from specs/S-024.md (frozen 2026-12-12 at
// draft 3) before any work exists. Stdlib only. Not a test file. It runs with no build.
//
// handedReads(): every case file S-024's runner hands any test, each as the runner redirects it (S-024's copy, else
// S-023's, else the locked file), whose `projects[]` entries hold `files`: every such file under
// tests/acceptance/S-018/cases and S-020/cases (S-023's copies are handed only in place of those locked paths, so they
// are audited there), and the reads built at test time from them: AC62's four projects and fifth project
// (`reads_from`, `fifth_from`, as s020-lib.mjs ac62Reads builds them), and the reads of `records_from` and
// `records_from19` cases (the referenced case's projects, at the referring case's `now` where it has one).
//
// auditRead(): J4's listing rules (S-020:708, with S-023 AC1 to AC3) applied statically to a read, failing each listed
// entry whose record the read does not hold; and, for `read` cases, J1's table rule (x) rows dated by a main-line
// commit and "Who decided" (b). Main's first-parent line is told in git, never from the case: a commit is on it when
// its sha is in `git rev-list --first-parent <the case's main>` in the full clone $S018_CLONES/<repo> (item 10, :163-168).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { CASES, TA, copyFor, readOwn } from './s024-supersede.mjs';
import { copyFor as copyFor23 } from '../S-023/s023-supersede.mjs';
import { COPIES, requireCopies } from '../S-020/s020-supersede.mjs';

const rel = (abs) => path.relative(TA, abs).split(path.sep).join('/');
// The bytes the runner hands for a file under tests/acceptance/ (`withS024: false` gives what S-023's runner hands,
// which the ledger uses to show the audit finds the gaps S-024 closes).
export function handedText(r, { withS024 = true } = {}) {
  const abs = path.join(TA, r);
  const c = (withS024 && copyFor(abs)) || copyFor23(abs);
  return readOwn(c ? rel(c) : r);
}
const handed = (r, o) => JSON.parse(handedText(r, o));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.json') ? [path.join(d, e.name)] : []));
const hasFiles = (d) => d && typeof d === 'object' && Array.isArray(d.projects) && d.projects.some((p) => p && typeof p === 'object' && p.files && typeof p.files === 'object');
const clone = (o) => JSON.parse(JSON.stringify(o));

// Every read the runner hands a test: { label, file, kind, now, case, projects }.
export function handedReads(o = {}) {
  const out = [];
  const byFolder = new Map();
  const files = ['S-018', 'S-020'].flatMap((s) => walk(path.join(TA, s, 'cases'))).map(rel).sort();
  const all = new Map();
  for (const f of files) {
    let d;
    try { d = handed(f, o); } catch { continue; }
    all.set(f, d);
    const folder = path.dirname(f);
    if (!byFolder.has(folder)) byFolder.set(folder, []);
    byFolder.get(folder).push({ f, d });
  }
  const entry = (folder, name) => {
    const x = (byFolder.get(folder) || []).find((y) => y.d && y.d.case === name);
    if (!x) throw new Error(`case ${name} is missing from ${folder}`);
    return x;
  };
  const byName = (folder, name) => entry(folder, name).d;
  for (const [f, d] of all) {
    if (hasFiles(d)) out.push({ label: f, file: f, kind: d.kind, now: d.now, case: d, projects: d.projects.filter((p) => p && p.files) });
    // built at test time
    if (d && d.records_from && !hasFiles(d)) {
      const { f: from, d: b } = entry('S-018/cases/d3-j4', d.records_from);
      out.push({ label: `${f} (records_from ${d.records_from})`, file: f, fromFile: from, kind: b.kind, now: d.now || b.now, case: b, projects: b.projects, built: true });
    }
    if (d && d.records_from19 && !hasFiles(d)) {
      const { f: from, d: b } = entry('S-020/cases/j4', d.records_from19);
      out.push({ label: `${f} (records_from19 ${d.records_from19})`, file: f, fromFile: from, kind: b.kind, now: d.now || b.now, case: b, projects: b.projects, built: true });
    }
    if (d && d.reads_from && d.fifth_from) {
      const reads = [];
      for (const [repo, [sub, name]] of Object.entries(d.reads_from)) {
        const b = byName(`S-018/cases/${sub}`, name);
        const p = b.projects.find((x) => x.project === repo);
        if (!p) throw new Error(`case fault: ${name} holds no ${repo}`);
        reads.push({ p: { ...clone(p), __altered: b.altered }, from: b });
      }
      const ff = d.fifth_from;
      const rb = byName(`S-018/cases/${ff.records[0]}`, ff.records[1]);
      const base = clone(rb.projects.find((x) => x.project === ff.records[2]));
      const src = byName(`S-018/cases/${ff.pull[0]}`, ff.pull[1]).projects.find((x) => x.project === ff.pull[2]);
      const num = ff.pull[3];
      base.pulls = src.pulls.filter((x) => x.number === num);
      for (const k of ['pull_events', 'pull_commits', 'reviews']) {
        const v = src[k];
        if (Array.isArray(v)) base[k] = v.filter((x) => x && (x.number === num || x.pull_number === num || (/\/pulls\/(\d+)$/.exec(String(x.pull_request_url || '')) || [])[1] === String(num)));
        else if (v && typeof v === 'object') base[k] = Object.fromEntries(Object.entries(v).filter(([kk]) => kk === String(num)));
      }
      const fifth = JSON.parse(JSON.stringify(base).split(ff.rename[0]).join(ff.rename[1]));
      fifth.project = d.fifth;
      // the fifth project's records are the renamed project's, so its commits are told in that project's clone
      fifth.__clone = ff.records[2];
      fifth.__altered = rb.altered;
      const projects = [...reads.map((x) => x.p), fifth];
      out.push({ label: `${f} (reads_from and fifth_from)`, file: f, kind: d.kind, now: d.now, case: d, projects, built: true });
    }
  }
  return out;
}

// ---- main's first-parent line, in the clone (item 10, :163-168) ----
const git = (dir, args) => spawnSync('git', ['-C', dir, '-c', 'core.quotePath=false', ...args], { encoding: 'utf8', maxBuffer: 1 << 30 });
const LINES = new Map();
export function lineOf(repo, main) {
  const key = `${repo}|${main}`;
  if (LINES.has(key)) return LINES.get(key);
  const name = repo.split('/')[1];
  let x;
  if (!COPIES.includes(name)) {
    // the portfolio (no clone under S018_CLONES): a case's `main` is on its own first-parent line by definition
    x = { repo, main, noClone: true, fp: new Set([main]), first: new Map() };
  } else {
    requireCopies();
    const dir = path.join(process.env.S018_CLONES, name);
    if (git(dir, ['cat-file', '-e', `${main}^{commit}`]).status !== 0) {
      x = { repo, main, missing: `the clone ${dir} does not hold ${repo}'s main ${main}` };
    } else {
      const fp = new Set(git(dir, ['rev-list', '--first-parent', main]).stdout.split('\n').filter(Boolean));
      // the first commit on the line whose tree holds each path: the oldest that adds it against its first parent
      const first = new Map();
      const log = git(dir, ['log', '--first-parent', '--diff-merges=first-parent', '--no-renames', '--diff-filter=A', '--name-only', '--format=%x00%H', main]).stdout;
      for (const block of log.split('\0').slice(1)) {
        const [sha, ...names] = block.split('\n');
        for (const nm of names) if (nm) first.set(nm, sha.trim());
      }
      x = { repo, main, dir, fp, first };
    }
  }
  LINES.set(key, x);
  return x;
}
function gitIn(line, args) {
  const r = git(line.dir, args);
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} in ${line.dir}: ${r.stderr}`);
  return r.stdout;
}

// ---- the audit of one read ----
const ADDS = new Set(['added', 'renamed', 'copied']);
const DECISION = new Set(['dor-fail', 'stop', 'failure']);
const GATE = new Set(['dor', 'criteria', 'launch']);
const iso = (t) => Date.parse(t);

export function auditRead(read) {
  const errs = [];
  for (const p of read.projects) {
    const altered = JSON.stringify((Object.prototype.hasOwnProperty.call(p, '__altered') ? p.__altered : read.case.altered) || '');
    const where = `${read.label} ${p.project}`;
    const say = (s) => errs.push(`${where}: ${s}`);
    const repo = p.__clone || p.project;
    const line = lineOf(repo.includes('/') ? repo : `shumpmaster/${repo}`, p.main);
    if (line.missing) { say(line.missing); continue; }
    const files = p.files || {};
    const has = (f) => Object.prototype.hasOwnProperty.call(files, f);
    const commits = p.commits || [];
    const byCommit = new Map(commits.map((c) => [c.sha, c]));
    const lists = (c, f) => (c.files || []).some((x) => x.filename === f && ADDS.has(x.status));
    // A record's main-line commit: in the case's commits, listing the path added, renamed or copied, on the line, and
    // the first on the line whose tree holds the path; unless the case's `altered` names that commit or that path.
    const mainLine = (f, what) => {
      const cand = commits.filter((c) => lists(c, f));
      if (altered.includes(f) || cand.some((c) => altered.includes(c.sha.slice(0, 8)))) {
        if (!cand.length) say(`${what}: no commit in the read lists ${f} as added (its altered note names it)`);
        return cand[0] || null;
      }
      if (line.noClone) {
        const ok = cand.find((c) => c.sha === p.main);
        if (!ok) say(`${what}: ${f}'s main-line commit cannot be checked: ${p.project} has no clone under S018_CLONES, and the read holds no commit adding it but its main`);
        return ok || null;
      }
      const want = line.first.get(f);
      const onLine = cand.filter((c) => line.fp.has(c.sha));
      const ok = onLine.find((c) => c.sha === want);
      if (!ok) {
        const held = cand.map((c) => `${c.sha.slice(0, 8)}${line.fp.has(c.sha) ? '' : ' (not on the first-parent line)'}`).join(', ');
        say(`${what}: the read does not hold ${f}'s main-line commit ${want ? want.slice(0, 8) : '(none on the line)'}${held ? `; it holds ${held}` : ''}`);
      }
      return ok || null;
    };
    const portfolio = p.project.endsWith('/portfolio');
    const queue = Object.keys(files).filter((f) => /^queue\/[^/]+\.md$/.test(f) && !/^queue\/(README|_TEMPLATE)\.md$/.test(f));
    // dispatch-log `card` entries the read holds
    const cardEntries = [];
    for (const [f, t] of Object.entries(files)) {
      if (!/^dispatch-log\//.test(f)) continue;
      for (const l of String(t).split('\n')) {
        if (!l.trim()) continue;
        let j; try { j = JSON.parse(l); } catch { continue; }
        if (j && j.action === 'card') cardEntries.push(j);
      }
    }
    const holds = [];
    for (const q of queue) {
      const id = q.slice(6, -3);
      if (portfolio) { mainLine(q, `portfolio card ${id}`); continue; }
      if (/^ci-hold-[0-9a-f]{12}$/.test(id)) { holds.push(q); continue; }
      if (/-merge-(by-hand|conflict)$/.test(id)) {
        // open until its tip is merged (S-020:708; J4's test): status/merges.jsonl records the merge of that tip
        const tip = (/\btip: ([0-9a-f]{7,40})/.exec(files[q]) || [])[1];
        const merged = tip && String(files['status/merges.jsonl'] || '').split('\n').some((l) => { try { return String(JSON.parse(l).item_tip || '').startsWith(tip); } catch { return false; } });
        if (!merged) mainLine(q, `merge card ${id}`);
        continue;
      }
      const m = /^([A-Z]+-\d+)-(dor-fail|stop|failure|dor|criteria|launch)-(\d+)$/.exec(id);
      if (!m) continue;
      const [, item, gate, num] = m;
      if (has(`decisions/${item}/${gate}-${num}.md`)) continue;
      if (GATE.has(gate)) { mainLine(q, `gate card ${id}`); continue; }
      if (DECISION.has(gate)) {
        const entry = cardEntries.find((e) => e.item === item && e.gate === gate && String(e.card) === num);
        const notes = `decisions/${item}/${gate}-${num}-notes.md`;
        if (entry) { if (has(notes)) mainLine(notes, `decision card ${id}'s notes`); } else mainLine(q, `decision card ${id} (no card entry in any dispatch-log file the read holds)`);
      }
    }
    // hold cards: each one's adding commit, while the latest governance run on the head has not concluded success
    if (holds.length) {
      const gov = [...(p.runs || [])].filter((r) => r && r.head_sha === p.main && (r.path === '.github/workflows/governance.yml' || r.name === 'governance'))
        .sort((a, b) => iso(a.created_at) - iso(b.created_at) || (a.run_attempt || 1) - (b.run_attempt || 1));
      const last = gov[gov.length - 1];
      const green = last && last.status === 'completed' && last.conclusion === 'success' && iso(last.updated_at) <= iso(read.now);
      if (!green) for (const q of holds) mainLine(q, `hold card ${q.slice(6, -3)}`);
    }
    // questions, by the question rule
    const keepsAnswers = Object.keys(files).some((f) => f.startsWith('decisions/'));
    for (const f of Object.keys(files)) {
      const m = /^questions\/([^/]+)\.md$/.exec(f);
      if (!m || m[1].startsWith('_')) continue;
      if (has(`decisions/questions/${m[1]}.md`)) continue;
      const q = /^Q-(\d+)-/.exec(m[1]);
      if (!keepsAnswers && q && Object.keys(files).some((x) => new RegExp(`^reviews/[^/]+/_owner-answer-q${q[1]}\\.md$`).test(x))) continue;
      mainLine(f, `question:${m[1]}`);
    }
    // missing cards: the status file's history and its version at the first parent (S-023 AC2; item 5)
    for (const [f, t] of Object.entries(files)) {
      const m = /^status\/([^/]+)\.toml$/.exec(f);
      if (!m) continue;
      const st = /^state = "([^"]*)"/m.exec(t), g = /^gate = "([^"]*)"/m.exec(t), c = /^card = (\d+)/m.exec(t);
      if (!st || st[1] !== 'waiting-owner' || !g || !c) continue;
      if (has(`queue/${m[1]}-${g[1]}-${c[1]}.md`)) continue;
      const hist = (p.file_history || {})[f];
      if (!Array.isArray(hist) || !hist.length) { say(`missing card status:${m[1]}: the read holds no history of ${f} (file_history)`); continue; }
      const shows = (v) => /^state = "waiting-owner"/m.test(v) && new RegExp(`^gate = "${g[1]}"`, 'm').test(v) && new RegExp(`^card = ${c[1]}\\b`, 'm').test(v);
      const before = hist.some((h) => (h.parents || []).length && typeof ((p.files_at || {})[h.parents[0].sha] || {})[f] === 'string' && !shows(p.files_at[h.parents[0].sha][f]));
      if (!before) say(`missing card status:${m[1]}: the read holds no version of ${f} at a history commit's first parent that does not show the wait (files_at)`);
    }
    // pull requests: the pull object, and its ready_for_review event when it was ever a draft
    for (const pr of p.pulls || []) {
      if (pr.state !== 'open' || pr.draft) continue;
      const evs = ((p.pull_events || {})[String(pr.number)] || []);
      if (evs.some((e) => e.event === 'convert_to_draft' || e.event === 'ready_for_review') && !evs.some((e) => e.event === 'ready_for_review')) say(`pr:${pr.number}: it was a draft, and the read holds no ready_for_review event`);
    }
    // runs waiting for the owner's review: the attempt's deployment and its waiting status
    for (const r of [...(p.runs || []), ...(p.runs_active || [])]) {
      if (!r || r.status !== 'waiting') continue;
      // J4's awkward case: a deploy whose environment asks no review of anyone is not a waiting step (GitHub gives the
      // run's pending deployments with no reviewer)
      const pend = (p.pending_deployments || {})[String(r.id)];
      if (Array.isArray(pend) && !pend.some((x) => (x.reviewers || []).length)) continue;
      const ok = (p.deployments || []).some((d) => ((p.deployment_statuses || {})[String(d.id)] || []).some((s) => s.state === 'waiting' && String(s.log_url || s.target_url || '').includes(`/runs/${r.id}/`)));
      if (!ok) say(`deploy:${r.id}/${r.run_attempt || 1}: the read holds no deployment of that run with its waiting status`);
    }
    // handovers listed by a batch 1 sample: the main-line commit holding the session file and the handover
    const lines = [];
    for (const [f, t] of Object.entries(files)) {
      if (!/^sessions\/.+\.jsonl$/.test(f)) continue;
      for (const l of String(t).split('\n')) { if (!l.trim()) continue; try { lines.push({ f, j: JSON.parse(l) }); } catch { /* not a line */ } }
    }
    const taken = new Set(lines.filter((x) => x.j && x.j.from_handover).map((x) => x.j.from_handover));
    for (const { f, j } of lines) {
      if (!j || j.event !== 'end' || !j.handover || !j.handed_on || taken.has(j.handover)) continue;
      mainLine(f, `handover:${j.session}'s session file`);
      mainLine(j.handover, `handover:${j.session}'s handover`);
    }
    // read cases: rows dated by a main-line commit (J1 table rule (x)) and "Who decided" (b)
    if (read.kind === 'read' && !read.built) {
      for (const e of read.case.expect || []) {
        const m = e.match || {}, fl = e.fields || {};
        const sp = m.source_path;
        if ((e.count ?? 1) >= 1 && (m.kind === 'other' || fl.kind === 'other') && sp && p.project === (m.project || p.project)) {
          if (line.noClone) { say(`row of ${sp}: ${p.project} has no clone under S018_CLONES`); continue; }
          if (sp === 'docs/LEDGER.md') {
            const h = /L-\d{4}/.exec(`${m.title_has || ''} ${m.source_has || ''}`);
            if (!h) { say(`row of docs/LEDGER.md: the expectation names no entry`); continue; }
            const c = gitIn(line, ['log', '--first-parent', '--reverse', '--format=%H', `-S## ${h[0]}`, p.main, '--', sp]).split('\n')[0];
            if (!byCommit.has(c)) say(`row of docs/LEDGER.md ${h[0]}: the read does not hold ${c.slice(0, 8)}, the first first-parent commit whose ledger holds its heading`);
          } else if (/^status\/[^/]+\.toml$/.test(sp) && /^superseded/m.test(files[sp] || '')) {
            const c = gitIn(line, ['log', '--first-parent', '--reverse', '--format=%H', '-Gsuperseded', p.main, '--', sp]).split('\n')[0];
            if (!byCommit.has(c)) say(`row :121 of ${sp}: the read does not hold ${c.slice(0, 8)}`);
          } else if (/^specs\/[A-Z]+-\d+(-[^/]+)?\.md$/.test(sp) && /^status: (frozen|superseded)/.test(String(files[sp] || '').split('\n')[2] || '')) {
            mainLine(sp, `row :116 of ${sp}`);
            for (const c of gitIn(line, ['rev-list', '--first-parent', p.main, '--', sp]).split('\n').filter(Boolean)) {
              if (!byCommit.has(c)) { say(`row :120 of ${sp} (S-022 AC9): the read does not hold ${c.slice(0, 8)}, a first-parent commit that changed it`); continue; }
              const v = ((p.files_at || {})[c] || {})[sp];
              const atMain = gitIn(line, ['show', `${c}:${sp}`]) === files[sp];
              if (typeof v !== 'string' && !atMain) say(`row :120 of ${sp} (S-022 AC9): the read holds no version of it at ${c.slice(0, 8)} (files_at)`);
            }
          } else if (/^(intake\/requests\/[^/]+\.toml|specs\/[A-Z]+-\d+(-[^/]+)?\.md|status\/[^/]+\.toml|library\/.+|experiments\/[^/]+\.md|docs\/handover\/experiments\/[^/]+-result\.md)$/.test(sp)) {
            mainLine(sp, `row of ${sp}`);
          }
        }
        if (fl && Object.prototype.hasOwnProperty.call(fl, 'on_behalf_of') && fl.on_behalf_of !== null && sp && /^Proxy:/.test(String(files[sp] || '').split('\n')[1] || '')) {
          const v = files['governance/OPERATING_MODEL_VERSION'];
          const ver = v && /^(\d+)\.(\d+)/.exec(v.trim());
          const up = ver && (Number(ver[1]) > 3 || (Number(ver[1]) === 3 && Number(ver[2]) >= 9)) && /S-042/.test(files['docs/LEDGER.md'] || '');
          if (!up) continue; // no uptake record in the read: (a) applies, no placement is needed
          const uptake = commits.find((c) => (c.files || []).some((x) => x.filename === 'governance/OPERATING_MODEL_VERSION') && (c.files || []).some((x) => x.filename === 'docs/LEDGER.md'));
          if (!uptake) { say(`Who decided (b) for ${sp}: the read holds no commit that put the mark in force`); continue; }
          const chain = [];
          let cur = byCommit.get(p.main);
          while (cur && cur.sha !== uptake.sha && chain.length < 10000) { chain.push(cur.sha); cur = byCommit.get(((cur.parents || [])[0] || {}).sha); }
          if (!cur) { say(`Who decided (b) for ${sp}: the read does not hold the first-parent chain from ${p.main.slice(0, 8)} back to ${uptake.sha.slice(0, 8)}`); continue; }
          if (!line.noClone && !line.fp.has(uptake.sha)) say(`Who decided (b) for ${sp}: ${uptake.sha.slice(0, 8)} is not on the first-parent line`);
          const rc = mainLine(sp, `Who decided (b) for ${sp}`);
          if (rc && !chain.includes(rc.sha)) say(`Who decided (b) for ${sp}: its main-line commit ${rc.sha.slice(0, 8)} is not on the chain from main to ${uptake.sha.slice(0, 8)}`);
        }
      }
    }
  }
  return errs;
}

// The audit over every handed read: [] when every entry the reads list has its record in the read.
export function audit(o = {}) {
  return handedReads(o).flatMap((r) => auditRead(r));
}
