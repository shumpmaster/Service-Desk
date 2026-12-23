// join-test: S-023/J1
// S-023 locked check, added 23 December 2026. Check author, from S-023 AC1 ("an owner question: the main-line commit
// holding its question file, questions/<name>.md, whether or not a pull request carried it") and S-020's "due" and
// question rule (J4) alone. A question's "Waiting since" is the time it reached main.
//
// The older cases show a merge as the only commit that adds a question. GitHub shows two: the branch's commit, hours
// earlier, and the merge that brings it to main; and the file's own history on main names the branch's commit alone.
// These cases hold both: Service-Desk's real #452, and a sample made with git (cases/waiting-since/). Stdlib only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { waitingOf, instant } from '../S-020/d3-lib.mjs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
const SAMPLE = read('./cases/waiting-since/S023-J4-waiting-since-sample.json');
const at = (x) => x.commit.committer.date;

// The entry for one question: listed once, waiting since the moment expected; if not, whose time it was given.
function holds(data, x) {
  const { waiting } = waitingOf(data); const e = waiting.filter((y) => y.id === x.match.id); assert.equal(e.length, 1, `${x.match.id}: ${e.length} entries, not 1`);
  const want = x.fields.due_at.instant; const path = `questions/${x.match.id.split(':')[1]}.md`;
  const whose = data.projects[0].commits.filter((c) => instant(at(c)) === instant(e[0].due_at)).map((c) => `${c.sha.slice(0, 8)}, "${c.commit.message.split('\n')[0]}"`).join(' or ') || 'no commit here';
  assert.equal(instant(e[0].due_at), instant(want), `${path} waits since ${e[0].due_at} (${whose}), not since it reached main at ${want} — ${x.why}`);
  assert.equal(instant(e[0].changed_at), instant(want), `${path}: changed_at is ${e[0].changed_at}, though no record has changed the entry since ${want}`);
}

for (const x of SAMPLE.expect_waiting) test(`S-023 AC1: ${x.match.id.replace(/^question:P-001-|-question$/g, '')}, a question waits since it reached main`, () => holds(SAMPLE, x));

test('S-023 AC1: the same whichever order the commits come in', () => {
  const data = structuredClone(SAMPLE); data.case += '-oldest-first'; data.projects[0].commits.reverse(); for (const x of data.expect_waiting) holds(data, x);
});

test('S-023 AC1: Service-Desk\'s two questions of #452 wait since the merge, 00:38:17, not since its branch\'s commit, 00:33:36', () => {
  const data = read('./cases/S-018/d3-j4/S018-D3-J4-sd-2026-11-17.json'); const real = read('./cases/waiting-since/service-desk-452.json'); const [p] = data.projects;
  data.case += '-both-commits'; const m = p.commits.findIndex((c) => c.parents.some((q) => q.sha === real.commit.sha)); assert.ok(m >= 0, 'the setting: the case holds the merge that brought this commit');
  p.commits.splice(m + 1, 0, real.commit); p.file_history = { ...(p.file_history || {}), ...real.file_history };
  for (const path of Object.keys(real.file_history)) holds(data, { match: { id: `question:${path.slice(10, -3)}` }, fields: { due_at: { instant: '2026-11-16T00:38:17Z' } }, why: 'S-023 AC1' });
});
