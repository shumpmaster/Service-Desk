import re,sys
D='/tmp/claude-0/s/833008158648/scratchpad/s38t/src/lib/'
def ed(f,*prs):
    s=open(D+f).read()
    for a,b in prs:
        if s.count(a)!=1: print('BAD',f,s.count(a),a[:80]); sys.exit(1)
        s=s.replace(a,b)
    open(D+f,'w').write(s)
IMP="import * as K from './notes.js';\n"
ed('eventbase.js',
 ("import config from './config.js';\n","import config from './config.js';\n"+IMP),
 ("export function makeEvent(repo, o) {\n","export function makeEvent(repo, o) {\n  K.stamp(`${repo}/${o.kind}/${o.sourceId}`);\n"),
 ("  const get = (sha) => (typeof sha","  const get = (sha) => K.ask(`m ${sha}`) || (typeof sha"),
 ("  const mainLine = [];\n","  K.rec.quiet += 1;\n  const mainLine = [];\n"),
 ("  mainLine.reverse(); // oldest first\n","  mainLine.reverse(); // oldest first\n  K.rec.quiet -= 1;\n"),
 ("  const touching = (path) => {\n","  const touching = (path) => {\n    K.ask(`a ${path}`);\n"),
 ("    if (!c) return null;\n    const by = place().get(c.sha);","    if (!c) return null;\n    K.ask(`in ${c.sha}`);\n    const by = place().get(c.sha);"),
 ("  if (!specId) return null;\n  const files = map(p.files);\n","  if (!specId) return null;\n  K.ask(`sp ${specId}`);\n  const files = map(p.files);\n"),
)
ed('events.js',
 ("import { specMilestones, runOf","import * as K from './notes.js';\nimport { specMilestones, runOf"),
 ("  const byPrefix = (sha) => (typeof sha","  const byPrefix = (sha) => K.ask(`m ${sha}`) || (typeof sha"),
 ("  const make = (o) => {\n","  const make = (o) => {\n    K.stamp(`${slug}/${o.kind}/${o.sourceId}`);\n"),
 ("    if (isMergeCommit(c)) continue;\n","    if (isMergeCommit(c)) continue;\n    K.open(); K.ask(`m ${c.sha}`, `pm ${c.sha}`, `in ${c.sha}`, `>pullof ${c.sha}`, `bh ${c.sha}`);\n"),
 ("    const c = commitIndex.get(sha);\n    const pr = mergeShaOfPull.get(sha);\n","    K.open(); K.ask(`m ${sha}`, `pm ${sha}`);\n    const c = commitIndex.get(sha);\n    const pr = mergeShaOfPull.get(sha);\n"),
 ("    const rests = list(pr.from_merge).map(commitUrl);\n","    K.open(); K.ask(`p ${n}`);\n    if (pr.merge_commit_sha) K.ask(`m ${pr.merge_commit_sha}`, `br ${pr.merge_commit_sha}`);\n    const rests = list(pr.from_merge).map(commitUrl);\n"),
 ("      const named = link && agentsOf()","      if (link) K.ask(`s ${link[1]}`);\n      const named = link && agentsOf()"),
 ("    if (!b || !b.name) continue;\n    branchNames.add(b.name);\n","    if (!b || !b.name) continue;\n    branchNames.add(b.name);\n    K.open(); K.ask(`b ${b.name}`, `ph ${b.name}`, ...(b.commit ? [`m ${b.commit.sha}`] : []));\n"),
 ("    const pr = pulls.find((x) => x.head && x.head.ref === b.name);\n","    const pr = pulls.find((x) => x.head && x.head.ref === b.name);\n    if (pr) K.ask(`p ${pr.number}`);\n"),
 ("    branchNames.add(ref);\n    // A branch seen","    branchNames.add(ref);\n    K.open(); K.ask(`b ${ref}`, `ph ${ref}`, `p ${pr.number}`, ...(pr.merge_commit_sha ? [`m ${pr.merge_commit_sha}`, `br ${pr.merge_commit_sha}`] : []));\n    // A branch seen"),
)
ed('recordevents.js',
 ("import {\n  NR, ms, repoName","import * as K from './notes.js';\nimport {\n  NR, ms, repoName"),
 # who decided: the mark is looked at first; the answer is the same in any order
 ("  if (uptake === null) return yours; // (a): until the desk can read the uptake record\n  if (line2Mark(map(p.files)[path]) !== 'proxy') return yours;\n",
  "  if (line2Mark(map(p.files)[path]) !== 'proxy') return yours;\n  K.ask('up');\n  if (uptake === null) return yours; // (a): until the desk can read the uptake record\n"),
 ("  const cardLineOf = (item, gate, n) => cardLines","  const cardLineOf = (item, gate, n) => K.ask(`lc ${item}-${gate}-${n}`) || cardLines"),
 ("    cards.set(ruling, { path, item, gate, n, kind });\n","    cards.set(ruling, { path, item, gate, n, kind });\n    K.open(); K.ask(`f ${path}`, `f ${ruling}`, `card ${item}-${gate}-${n}`);\n"),
 ("    if (!m || cards.has(path) || !/^Decision:/.test(files[path])) continue;\n","    if (!m || cards.has(path) || !/^Decision:/.test(files[path])) continue;\n    K.open(); K.ask(`f ${path}`, `card ${m[1]}-${m[2]}`);\n"),
 ("    if (!/^(Ruling|Decision):/.test(text)) continue;\n","    if (!/^(Ruling|Decision):/.test(text)) continue;\n    K.open(); K.ask(`f ${path}`);\n"),
 ("  const push = (row, kindName, path, c, word, extra = {}) => {\n","  const push = (row, kindName, path, c, word, extra = {}) => {\n    K.ask(`m ${c.sha}`, `pm ${c.sha}`);\n"),
 ("  for (const path of paths) {\n    const text = files[path];\n    let m;\n    if ((m = /^specs","  for (const path of paths) {\n    K.open(); K.ask(`f ${path}`);\n    const text = files[path];\n    let m;\n    if ((m = /^specs"),
 ("      const extra = { piece: specPiece(p, m[1]) || NR,","      K.ask('*'); // a spec changed and changed back shows in no comparison\n      const extra = { piece: specPiece(p, m[1]) || NR,"),
 ("    const text = files[path];\n    if (seen.has(text)) continue;\n    seen.add(text);\n    const w","    const text = files[path];\n    if (seen.has(text)) continue;\n    seen.add(text);\n    K.open(); K.ask(`f ${path}`, `t ${path}`, 'has decisions/', '*');\n    const w"),
 ("    if (!/^ruling\\b/i.test(e.fields.type || '')) continue;\n","    if (!/^ruling\\b/i.test(e.fields.type || '')) continue;\n    K.open(); K.ask('has decisions/', '*');\n"),
 ("    const i = log.indexOf(l);\n    return log.slice","    K.ask(`li ${l.item}`);\n    const i = log.indexOf(l);\n    return log.slice"),
 ("  for (const l of log.filter(isOutcome)) {\n","  for (const l of log.filter(isOutcome)) {\n    K.open(); K.ask(`l ${l._path}:${l._line}`);\n    if (l.record) K.ask(`f ${l.record}`);\n"),
 ("    const c = idx.addedBy(path);\n    const t = c ?","    const c = K.hush(() => idx.addedBy(path));\n    const t = c ?"),
 ("  for (const l of log.filter(isStep)) {\n","  for (const l of log.filter(isStep)) {\n    K.open(); K.ask(`l ${l._path}:${l._line}`, `ls ${l.item} ${l.route} ${l.role}`, `li ${l.item}`, `i ${l.item}`);\n"),
 ("function verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, sofar, known) {\n  const out = [];\n  for (const path of paths) {\n",
  "function verdictFileEvents(p, idx, files, paths, make, src, caseRuledOn, sofar, known) {\n  const out = [];\n  for (const path of paths) {\n    K.open(); K.ask(`f ${path}`);\n"),
 ("      const casePath = `docs/gates/${m[1]}/${m[2]}-gate-${m[3]}-case.md`;\n","      const casePath = `docs/gates/${m[1]}/${m[2]}-gate-${m[3]}-case.md`;\n      K.ask(`f ${casePath}`, `case ${casePath}`, `gk ${m[1]}-${{ design: 'dor', build: 'criteria', launch: 'launch' }[m[2]]}`, `d ${m[1]}`);\n"),
 ("      const rolls = cardEvent ? cardEvent.id : (caseRuledOn.get(casePath) || null);\n","      const rolls = cardEvent ? cardEvent.id : (caseRuledOn.get(casePath) || null);\n      K.reads(rolls);\n"),
 ("  const cs = list(map(p.pull_commits)[n]);\n","  K.ask(`p ${n}`);\n  { const x = list(p.pulls).find((y) => y && String(y.number) === String(n)); if (x && x.merge_commit_sha) K.ask(`m ${x.merge_commit_sha}`, `br ${x.merge_commit_sha}`); }\n  const cs = list(map(p.pull_commits)[n]);\n"),
 ("    const part = m[2] || 'question';\n","    const part = m[2] || 'question';\n    K.open(); K.ask(`f ${path}`, `lr ${path}`, 'has dispatch-log/');\n"),
)
ed('reviewrounds.js',
 ("import { NR, list, map, makeEvent","import * as K from './notes.js';\nimport { NR, list, map, makeEvent"),
 ("  const logNames = (rec) => paths","  const logNames = (rec) => K.ask(`lr ${rec}`) || paths"),
 ("      const target = [`decisions","      K.ask(`f decisions/questions/${name}.md`, `f queue/${name}.md`, `f questions/${name}.md`);\n      const target = [`decisions"),
 ("      if (ev) { rolls = ev.id; piece = ev.piece; }","      if (ev) { K.reads(ev.id); rolls = ev.id; piece = ev.piece; }"),
 ("  for (const path of paths) {\n    const text = files[path];\n    let m;\n\n    // (xiii)","  for (const path of paths) {\n    K.open(); K.ask(`f ${path}`, 'has dispatch-log/');\n    const text = files[path];\n    let m;\n\n    // (xiii)"),
 ("    const [, dir, name] = m;\n    // (xiv) spec","    const [, dir, name] = m;\n    if (!keepsLog && xivFile(name)) K.ask(`t ${path}`);\n    K.ask(`x ${dir}`);\n    if (name === 'critic') K.ask(`d ${dir}`, 'has queue/');\n    if (/^_critic-r\\d+/.test(name)) K.ask(`f reviews/${dir}/critic.md`);\n    // (xiv) spec"),
 ("      criticCheck(path, text, m[1], []);\n","      K.ask('has queue/');\n      criticCheck(path, text, m[1], []);\n"),
)
ed('summaryrounds.js',
 ("import { NR, makeEvent","import * as K from './notes.js';\nimport { NR, makeEvent"),
 ("  const join = (key, path, line) => {\n","  const join = (key, path, line) => {\n    K.ask(`kr ${key}`);\n"),
 ("      const record = sofar.find((e) => sourcePath(e.source) === path && ['decision', 'gate', 'stop'].includes(e.kind));\n","      const record = sofar.find((e) => sourcePath(e.source) === path && ['decision', 'gate', 'stop'].includes(e.kind));\n      if (record) K.reads(record.id);\n"),
 ("  const told = [];\n  for (const path of paths) {\n    let m;\n","  // every step whose Records a told line may join: the lines that tell of its round, and what says the round is of that kind\n  if (K.rec.on) for (const k of kept) for (const e of sofar) if (sourcePath(e.source) === k.path && (k.line === null || String(e.source).startsWith(`${k.path}:${k.line}@`))) K.add(e.id, `tl ${k.key}`, `f reviews/${k.path.split('/')[1]}/critic.md`);\n  const told = [];\n  for (const path of paths) {\n    K.open(); K.ask(`f ${path}`);\n    let m;\n"),
 ("  for (const t of told) {\n","  for (const t of told) {\n    K.open(); K.ask(`f ${t.path}`);\n"),
)
ed('sessionevents.js',
 ("import { NR, map, list, makeEvent","import * as K from './notes.js';\nimport { NR, map, list, makeEvent"),
 ("    const w = writtenBy(idx.addedBy(path));\n    // AC51","    K.open(); K.ask(`f ${path}`, `s ${id}`);\n    const w = writtenBy(idx.addedBy(path));\n    // AC51"),
 ("    const by = idx.addedBy(h.path);\n","    K.open(); K.ask(`f ${h.path}`, `hs ${h.path}`);\n    if (h.writer) { K.ask(`s ${h.writer}`); if (named.has(h.writer)) K.reads(`${repo}/session start/${h.writer}`); }\n    const by = idx.addedBy(h.path);\n"),
)
ed('eventnumbers.js',
 ("import { NR, ms, map }","import * as K from './notes.js';\nimport { NR, ms, map }"),
 ("      const basis = (e.rolls_into && byId.get(e.rolls_into)) || e;\n","      const basis = (e.rolls_into && byId.get(e.rolls_into)) || e;\n      if (basis !== e) K.takes(e.id, basis.id); else K.add(e.id, '>sprint');\n"),
 ("      const phase = code ? phaseOf(code, plan) : null;\n","      if (basis === e && code) K.add(e.id, `ms ${code}`);\n      const phase = code ? phaseOf(code, plan) : null;\n"),
)
ed('eventreader.js',
 ("import { lineMerges, rollsOf } from './pullcommits.js';\n","import { lineMerges, rollsOf } from './pullcommits.js';\nimport * as K from './notes.js';\n"),
 ("  rollCommitsIntoRowX(events);\n  for","  rollCommitsIntoRowX(events);\n  if (K.rec.on) for (const e of events) { if (e.kind === 'commit') K.add(e.id, `rx ${e.id.slice(e.id.lastIndexOf('/') + 1)}`); if (e.kind === 'merge') K.add(e.id, `in ${e.id.slice(e.id.lastIndexOf('/') + 1)}`); }\n  for"),
)
