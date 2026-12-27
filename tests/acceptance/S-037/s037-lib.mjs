// S-037's sample Service-Desk: two months of history, with a record of each kind and a text of its own in each. It also
// says what falls on either side of the last 14 days: S-037's checks don't use that since L-0234, and S-038's need it.
// Check author, from specs/S-037.md (frozen 2026-12-26, J1), before any work exists. Stdlib only. Not a test file.
import { append, card, git, head, makeRepo, planDoc, portfolio, smallProject, spec, status, stopRecord, answer, question, cardLine, STOP_FILE, DAY, HOUR, NOW, SD, ML, PO, PF, OWNER } from '../S-027/s027-projects.mjs';
import { makeGitHub } from '../S-027/s027-github.mjs';
import { forMaker, put } from '../S-027/s027-pulls.mjs';
import { commit as gitCommit } from '../S-030/s030-samples.mjs';
import { words } from '../S-032/s032-samples.mjs';

export { SD, ML, PO, PF, OWNER, NOW, DAY, HOUR };
export const MADE = Date.parse('2026-12-20T17:42:00Z'); // when the set is made
export const back = (d) => MADE - d * DAY;              // so many days before it
export const FROM = back(14);                          // where the new records end, if nothing is too large
const memo = (t, more = '', ms = 'M1') => `# ${t}\n\nMilestone: ${ms}\n\nA sample memo.\n${more}`;
const under = (id) => `s037-sample\nSpec: ${id}`; // a commit's trailer that names a spec

// keep({ per, days, big, heavy, onBig }): the sample. `per`: characters that don't pack in each old memo; `heavy`: in each
// recent one; `wide`: in each step's title; `decisions: false`: a project whose ledger makes its steps, as it has no decisions/ files; `onBig`: share of the recent commits that name the spec too large to be among the new records.
// Gives { sample, gh, pulls, texts, says, names }: `texts[where][kind]` the records' texts that belong in the new or the
// old records; `says`, commits by a mark in their message; `prs`, pull requests by title.
export function keep({ per = 6000, heavy = 300, recent = 60, old = 60, big = 900000, onBig = 0.02, decisions = true, wide = 30, now = () => NOW } = {}) {
  const w = words(37); const t = { new: {}, old: {} }; const says = { new: [], old: [] }; const prs = { new: [], old: [] }; const c = [];
  const at = (side, kind, text) => { (t[side][kind] ||= []).push(text); return text; }; const say = (side, m) => { says[side].push(m); return m; };
  const log = (m, item) => `${cardLine(item, 'stop', 1, Date.parse(`2026-${m}-15T12:00:00Z`))}\n`;
  const ledger = (n) => `# Ledger\n\n${Array.from({ length: n }, (_, i) => `## L-${String(i + 1).padStart(4, '0')} — Sample entry ${i + 1}\ndate: 2026-11-01\nA sample ruling.\n`).join('\n')}`;
  const bigSpec = `${spec('S-190', 'The large sample').replace('milestones: M1', 'milestones: M2')}\n${big ? w(big).replace(/(.{100})/g, '$1\n') : ''}\n`; const large = Buffer.byteLength(bigSpec) > 800e3;
  c.push({ at: back(60), message: say('old', 'Start the long sample'), files: { 'AGENTS.md': '# Sample charter\n', 'governance/OPERATING_MODEL_VERSION': '3.10.2\n', 'governance/ROUTING.toml': '[limits]\nnudge_minutes = 60\nowner_nudge_hours = 24\n', 'docs/LEDGER.md': at('old', 'ledger, an older version', ledger(3)), 'intake/later-work.md': '# Later work\n', [STOP_FILE]: stopRecord() } });
  c.push({ at: back(59), message: say('old', 'File the open plan'), files: { 'docs/projects/P-001.md': at('new', 'an open project\'s plan, filed long ago', planDoc('P-001', 'the open sample', [['The first sample milestone', 'M1', 'Build'], ['The second sample milestone', 'M2', 'Build']])), 'status/P-001.toml': status({}) } });
  c.push({ at: back(58), message: say('old', 'File the finished plan'), files: { 'docs/projects/P-002.md': at('old', 'a finished project\'s plan', planDoc('P-002', 'the finished sample', [['The third sample milestone', 'M3', 'Build']])), 'status/P-002.toml': status({ state: 'closed', stage: 6 }) } });
  c.push({ at: back(57), message: say('old', 'File the specs'), files: { 'specs/S-150.md': at('new', 'a spec of October that a recent commit names', spec('S-150', 'The named sample')), 'specs/S-160.md': at('old', 'a spec no recent commit names', spec('S-160', 'The unnamed sample')), 'specs/S-190.md': at(large ? 'old' : 'new', 'a spec over 800 KB that recent commits name', bigSpec) } });
  c.push({ at: back(56), message: say('old', 'Log October'), files: { 'dispatch-log/2026-10.jsonl': at('old', 'the dispatch log of October', log('10', 'P-002')) } });
  c.push({ at: back(35), message: say('old', 'Log November'), files: { 'dispatch-log/2026-11.jsonl': at('old', 'the dispatch log of November', log('11', 'P-002')), 'docs/LEDGER.md': at('old', 'ledger, an older version', ledger(5)) } });
  c.push({ at: back(34), who: 'chief-of-staff', message: say('old', 'Ask the November question'), files: { 'questions/P-001-november.md': question('A question asked in November?') } });
  if (decisions) c.push({ at: back(33.5), who: 'chief-of-staff', message: say('old', 'Record the November ruling'), files: { 'decisions/questions/P-001-ruling.md': at('old', 'an old answer', answer('A ruling of November', 'Yes, as it stands in November')) } });
  c.push({ at: back(33), message: say('old', 'File the memo that changes later'), files: { 'research/Q-090-memo.md': memo('The memo that changes', 'As it was in November.\n') } });
  for (let i = 0; i < old; i += 1) c.push({ at: back(55 - (i * 38) / old), who: i % 2 ? 'researcher' : 'builder', message: say('old', `Old sample step ${i + 1}, ${w(wide)}`), files: i % 2 ? { [`research/Q-${100 + i}-memo.md`]: at('old', 'an old memo', memo(`Old sample memo ${i + 1}`, `${w(per)}\n`)) } : { [`src/old-${i}.txt`]: `${i}\n` } });
  for (let i = 0; i < recent; i += 1) { const large1 = onBig > 0 && i % Math.round(1 / onBig) === 2; c.push({ at: back(12.8 - (i * 12.5) / recent), who: i % 2 ? 'researcher' : 'builder', session: large1 ? under('S-190') : i % 7 === 1 ? under('S-150') : 's037-sample', message: say('new', `${large1 ? 'Large' : 'New'} sample step ${i + 1}, ${w(wide)}`), files: i % 2 && !large1 ? { [`research/Q-${600 + i}-memo.md`]: at('new', 'a recent memo', memo(`New sample memo ${i + 1}`, `${w(heavy)}\n`)) } : { [`src/new-${i}.txt`]: `${i}\n` } }); }
  c.push({ at: back(0.25), message: say('new', 'Log December'), files: { 'dispatch-log/2026-12.jsonl': at('new', 'the dispatch log of December', log('12', 'P-001')), 'docs/LEDGER.md': at('old', 'the ledger', ledger(7)) } });
  c.push({ at: back(0.2), message: say('new', 'Change the old memo'), files: { 'research/Q-090-memo.md': at('new', 'an old memo changed lately', memo('The memo that changes', 'As it is in December.\n')) } });
  c.push({ at: back(0.18), who: 'chief-of-staff', message: say('new', 'Answer the November question'), files: decisions ? { 'questions/P-001-november.md': null, 'decisions/questions/P-001-november.md': at('new', 'a recent answer', answer('A question asked in November?', 'Yes')) } : { 'src/answer.txt': 'yes\n' } });
  const r = makeRepo(SD, c); const start = r.shas[0]; const n = (s) => c.findIndex((x) => x.message.startsWith(s));
  // a branch whose commits are of November, merged yesterday; one still open, with a commit of this week; one long closed
  const line = (branch, from, days, side, say1) => append(r.dir, days.map((d, i) => ({ branch, ...(i ? {} : { from }), at: back(d), message: say(side, `${say1}, part ${i + 1}`), files: { [`research/${branch.split('/')[1]}-${i + 1}-memo.md`]: at(side, `a branch's record (${say1})`, memo(`${say1}, memo ${i + 1}`)) } })));
  const late = line('work/late', r.shas[n('Log November')], [32, 31, 30], 'new', 'Written in November, merged this week'); const open = line('work/open', r.shas[n('New sample step 30')], [3, 2], 'new', 'On a branch still open');
  const files = Object.fromEntries(late.map((_, i) => [`research/late-${i + 1}-memo.md`, memo(`Written in November, merged this week, memo ${i + 1}`)])); const title = (side, x) => { prs[side].push(x); return x; };
  const said = `Merge pull request #640 from ${OWNER}/work/late\n\n${title('new', 'Opened in November, merged this week')}`; const merge = gitCommit(r.dir, { parents: [head(r), late.at(-1)], files, message: said, who: OWNER, spec: 'S-150', at: back(0.15), ref: 'main' }); r.shas.push(merge);
  const gh = makeGitHub({ [SD]: r, [ML]: smallProject(ML), [PO]: smallProject(PO), [PF]: portfolio() }, { now }); const f = ['src/sample.txt']; const body = (x) => `${x}\n\nMilestone: M1\n`; const p = (side, number, x, o) => ({ number, title: title(side, x), body: body(x), branch: `work/pr-${number}`, tip: start, files: f, ...o });
  put(gh, SD, [{ number: 640, title: prs.new[0], body: body('The late branch'), branch: 'work/late', tip: late.at(-1), opened: back(29), updated: back(0.15), merged: back(0.15), merge, message: said, files: Object.keys(files) },
    { number: 641, title: title('new', 'Open, with a commit this week'), body: body('The open branch'), branch: 'work/open', tip: open.at(-1), opened: back(3), updated: back(2), files: ['research/open-1-memo.md'] },
    p('old', 610, 'Opened and closed in October', { opened: back(50), updated: back(48), closed: back(48) }), p('new', 611, 'Opened in October and still open', { opened: back(50), updated: back(49) }), p('new', 612, 'Opened in November, closed this week', { opened: back(30), updated: back(2), closed: back(2) }), p('new', 613, 'Opened and closed last week', { opened: back(9), updated: back(8), closed: back(8) })]);
  return { sample: r, gh, pulls: forMaker(gh, SD, r.dir, head(r)), texts: t, says, prs, start, open, late, merge };
}
export const time = (e) => Date.parse(e.recorded_at) || Date.parse(e.occurred_at);
export { git, head, append, card };
