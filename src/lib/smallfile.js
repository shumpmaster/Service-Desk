// The small file (S-036 AC5, J4): the last checks of each pull request, the failed checks of main and the deploys, made by
// the project's job (tools/ready-checks.mjs) beside its list and never in it. This module holds its form and its words; it
// reads nothing. Beside `project`, `version`, `run`, `made_at` and `part`:
//   pulls   [[number, commit, word, read, ended, open], …]   a pull request's checks. `read` is there where the line was taken
//                                                      from the file before, `ended` while its checks ended lately; 0 else.
//                                                      `open` is 1 where it was open then, so a newer commit may have come since
//   main    [{ run, commit, flow, word, ended }, …]    a run of a counted workflow on main that failed or ran out of time
//   deploys [{ run, commit, env, word, at, by, approved, ended }, …]   a deploy that has been decided
//   left    how many pull requests' checks this run couldn't get to; the next one reads them
// A commit is the first 12 characters of its name, a time is in seconds, and a word is a key of CHECK_WORDS or DEPLOY_WORDS.

/** What a check's step says, and its colour: S-036 AC5's table. `none` is a pull request with no check to count: no step. */
export const CHECK_WORDS = Object.freeze({
  failed: ['failed', 'Checks failed'],
  verdict: ['other', 'Checks: waiting for a verdict'],
  asked: ['other', 'Checks: you asked for changes'],
  unsaid: ['other', 'Checks not passed, reason not recorded'],
  cancelled: ['cancelled', 'Cancelled'],
  passed: ['passed', 'Checks passed'],
  none: null,
});
/** What a deploy's step says. One still waiting for the owner is never in the file. */
export const DEPLOY_WORDS = Object.freeze({
  passed: ['passed', 'Passed'], failed: ['failed', 'Failed'], refused: ['other', 'Refused'], cancelled: ['cancelled', 'Cancelled'], running: ['running', 'Running'],
});

export const SHA_KEPT = 12;
/** The small file's name on the release. */
export const smallFile = (version, run) => `${version}-checks-${run}.json.gz`;
export const SMALL_FILE_RE = /^([1-9]\d{0,5})-checks-([1-9]\d{0,19})\.json\.gz$/;

const GOVERNANCE_JOB = 'governance';
const GOVERNANCE_STEP = 'Governance checks';
const BROKE = new Set(['failure', 'timed_out', 'startup_failure']);

/**
 * The newest check of each name, those skipped left out: a check skipped since says nothing of the one before it. Each is
 * { name, status, conclusion, started, ended, id, steps }, its words as GitHub's REST gives them.
 */
export function countedChecks(checks) {
  const by = new Map();
  for (const c of checks) {
    if (c.conclusion === 'skipped') continue;
    const was = by.get(c.name);
    if (!was || c.started > was.started || (c.started === was.started && c.id > was.id)) by.set(c.name, c);
  }
  return [...by.values()];
}

/** The check whose steps have to be read before the word is known, as only its governance step may have failed; or null. */
export const hangsOn = (checks) => {
  const broke = countedChecks(checks).filter((c) => BROKE.has(c.conclusion));
  return broke.length === 1 && broke[0].name === GOVERNANCE_JOB && broke[0].conclusion === 'failure' ? broke[0] : null;
};
export const needsSteps = (checks) => hangsOn(checks) !== null;

/**
 * The word for a commit's checks by AC5's table, the first row that fits; null while one of them is still running. `verdict`
 * is what the `owner-verdict` status on that commit says, or null.
 */
export function wordOfChecks(checks, verdict = null) {
  const l = countedChecks(checks);
  if (!l.length) return 'none';
  if (l.some((c) => c.status !== 'completed')) return null;
  const broke = l.filter((c) => BROKE.has(c.conclusion));
  if (broke.length) {
    if (!needsSteps(l)) return 'failed';
    const steps = (broke[0].steps || []).filter((s) => BROKE.has(s.conclusion));
    if (steps.some((s) => s.name !== GOVERNANCE_STEP)) return 'failed';
    if (steps.length && /^Owner verdict needed(?![\w-])/.test(verdict || '')) return 'verdict'; // posted only when every test and every other rule passed
    if (steps.length && /^Owner requested changes(?![\w-])/.test(verdict || '')) return 'asked';
    return 'unsaid';
  }
  if (l.some((c) => c.conclusion === 'cancelled')) return 'cancelled';
  return l.every((c) => c.conclusion === 'success' || c.conclusion === 'neutral') ? 'passed' : 'unsaid';
}

/**
 * The word for a deploy's run ({ status, conclusion }) with what its reviews said (`approved`, `rejected`), or null where
 * it isn't decided yet: nothing in the file ever says that something waits.
 */
export function wordOfDeploy({ status, conclusion }, reviews) {
  if (reviews.includes('rejected')) return 'refused';
  if (status !== 'completed') return status !== 'waiting' && reviews.includes('approved') ? 'running' : null;
  if (conclusion === 'success') return 'passed';
  if (conclusion === 'cancelled') return 'cancelled'; // replaced before it began, where GitHub's deployment says `error`
  return BROKE.has(conclusion) ? 'failed' : null;
}

/**
 * The first version of the ready-made lists whose small file has the form it has now. The version may rise for the lists alone, and
 * the job then goes on from the small file of the version before (tools/ready-checks.mjs beforeOf). Whoever changes the form or a
 * word here sets this to the version it changes at: the job then begins from nothing. A test reminds them (tests/desk/s036-small-file.test.mjs).
 */
export const SMALL_SINCE = 2;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const COMMIT = /^[0-9a-f]{12}$/;
const RUN = /^[1-9]\d{0,19}$/;
const count = (v) => Number.isSafeInteger(v) && v >= 0;
const maybe = (v) => v === null || count(v);
/** A small file's value judged against what was asked: { ok, value } or { ok: false, reason }. */
export function judgeSmall(v, { project, version, run = null }) {
  const no = (reason) => ({ ok: false, reason });
  if (!isObj(v) || v.part !== 'checks') return no('no small file');
  if (v.project !== project) return no('of another project');
  if (v.version !== version) return no('of another version');
  if (typeof v.run !== 'string' || !RUN.test(v.run) || (run !== null && v.run !== run)) return no('of another run');
  if (typeof v.made_at !== 'string' || Number.isNaN(Date.parse(v.made_at))) return no('its time');
  if (![v.pulls, v.main, v.deploys].every(Array.isArray) || !count(v.left)) return no('its form');
  if (!v.pulls.every((l) => Array.isArray(l) && count(l[0]) && COMMIT.test(l[1]) && Object.hasOwn(CHECK_WORDS, l[2]) && l.slice(3).every(count))) return no('its pull requests');
  if (!v.main.every((x) => isObj(x) && RUN.test(x.run) && COMMIT.test(x.commit) && typeof x.flow === 'string' && Object.hasOwn(CHECK_WORDS, x.word) && CHECK_WORDS[x.word] && count(x.ended))) return no('its checks of main');
  if (!v.deploys.every((x) => isObj(x) && RUN.test(x.run) && COMMIT.test(x.commit) && typeof x.env === 'string' && Object.hasOwn(DEPLOY_WORDS, x.word)
    && count(x.at) && [x.approved, x.ended].every(maybe) && (x.by === null || typeof x.by === 'string'))) return no('its deploys');
  return { ok: true, value: v };
}
