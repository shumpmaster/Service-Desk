// The build's check of src/config/projects.json (spec S-001, J7; AC26's limit of 5).
// Returns a list of errors; an empty list passes.

import { decodeVapidKey } from './notifyview.js';

export const MAX_PROJECTS = 5;
const MODELS = new Set(['v3', 'v2.5', 'none']);
/** Whether an entry is a project that runs an operating model: the portfolio (`"model": "none"`, S-020, S-036 AC7) runs none, so only the timeline reads it. */
export const runsModel = (p) => p.model !== 'none';
const DAYS = new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
const HHMM = /^([01][0-9]|2[0-4]):[0-5][0-9]$/;

export const REPO_RE = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;
const BRANCH_OK = (b) => typeof b === 'string' && b !== '' && !/[\s?#&%]|\.\./.test(b);
export const PORTFOLIO_KEYS = Object.freeze(['repo', 'defaultBranch']);

/** The desk's configuration as its code reads it: the entry that runs no model also stands under `portfolio`, where the reads of its ideas, cards and questions take it. */
export function withPortfolio(c) {
  const p = Array.isArray(c.projects) ? c.projects.find((x) => x && !runsModel(x)) : null;
  return p ? { ...c, portfolio: { repo: p.repo, defaultBranch: p.defaultBranch } } : c;
}

/**
 * J7's `portfolio` rules (stage 6b, J23): `{ "repo": "<owner>/<name>", "defaultBranch": "<branch>" }` and
 * nothing else; a `repo` not in owner/name form, a missing or empty `defaultBranch`, any other key, or a
 * `repo` equal to a connected project's fails the build (C: the portfolio is never a project).
 */
export function portfolioProblems(c) {
  if (!c || typeof c !== 'object' || c.portfolio === undefined) return [];
  const pf = c.portfolio;
  if (!pf || typeof pf !== 'object' || Array.isArray(pf)) return ['portfolio must be { repo, defaultBranch }'];
  const out = [];
  for (const k of Object.keys(pf)) {
    if (!PORTFOLIO_KEYS.includes(k)) out.push(`portfolio.${k} is not one of the portfolio's keys (repo, defaultBranch): the portfolio is never a project`);
  }
  if (typeof pf.repo !== 'string' || !REPO_RE.test(pf.repo)) out.push('portfolio.repo must be owner/name');
  if (!BRANCH_OK(pf.defaultBranch)) out.push('portfolio.defaultBranch must be a branch name');
  const projects = Array.isArray(c.projects) ? c.projects : [];
  if (typeof pf.repo === 'string' && projects.some((p) => p && runsModel(p) && typeof p.repo === 'string' && p.repo.toLowerCase() === pf.repo.toLowerCase())) {
    out.push(`portfolio.repo ${pf.repo} is a connected project's repository: the portfolio is never a project`);
  }
  return out;
}

export function validateConfig(c) {
  const errors = [];
  if (!c || typeof c !== 'object' || Array.isArray(c)) return ['projects.json is not a JSON object'];
  if (typeof c.ownerLogin !== 'string' || !/^[A-Za-z0-9-]+$/.test(c.ownerLogin)) errors.push('ownerLogin must be a GitHub login');
  if (typeof c.ownerTimeZone !== 'string') errors.push('ownerTimeZone must be an IANA time zone');
  else {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: c.ownerTimeZone });
    } catch {
      errors.push(`ownerTimeZone ${c.ownerTimeZone} is not a time zone`);
    }
  }
  if (c.v5Clock !== null) {
    const k = c.v5Clock;
    if (!k || typeof k !== 'object' || !Array.isArray(k.days) || !k.days.every((d) => DAYS.has(d))
        || !HHMM.test(k.from || '') || !HHMM.test(k.to || '') || k.from >= k.to) {
      errors.push('v5Clock must be null or { days: [Mon…Sun], from: "HH:MM", to: "HH:MM" } with from before to');
    }
  }
  if (!Number.isInteger(c.linkCap) || c.linkCap < 100) errors.push('linkCap must be an integer of at least 100');
  // From 2026-10-18 (AC74, AC75, J19): `push`; missing alone builds, and the desk says "Notifications aren't set up yet".
  if (c.push !== undefined) {
    const p = c.push;
    if (!p || typeof p !== 'object' || Array.isArray(p)) errors.push('push must be { vapidPublicKey, deskUrl }');
    else {
      if (!decodeVapidKey(p.vapidPublicKey)) errors.push('push.vapidPublicKey must be 87 characters of base64url decoding to 65 bytes starting 0x04 (Setup N1)');
      let u = null;
      try {
        u = typeof p.deskUrl === 'string' ? new URL(p.deskUrl) : null;
      } catch {
        u = null;
      }
      if (!u || u.protocol !== 'https:' || u.search || u.hash || u.username || u.password || !/^https:\/\/[^/]+\/?$/.test(p.deskUrl)) {
        errors.push('push.deskUrl must be the desk\'s https address, with no path, query or fragment');
      }
    }
  }
  // From 2026-10-18, draft 4 (AC78, J21): `actionsUsage`; missing builds, and the line reads "not set up
  // yet". From draft 9 (build review round 1, Sec 5) it sits in one project's entry, never at the top level.
  if (c.actionsUsage !== undefined) errors.push('actionsUsage sits in the entry of the project whose sender reads it (Service-Desk), not at the top level');
  const usageProblems = (a, at) => {
    if (!a || typeof a !== 'object' || Array.isArray(a)) return [`${at} must be { account, includedMinutes }`];
    const out = [];
    if (typeof a.account !== 'string' || !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(a.account)) out.push(`${at}.account must be a GitHub login`);
    if (!Number.isInteger(a.includedMinutes) || a.includedMinutes <= 0) out.push(`${at}.includedMinutes must be a whole number above 0`);
    if (a.reported !== undefined && typeof a.reported !== 'boolean') out.push(`${at}.reported must be true or false`);
    return out;
  };
  // From 2026-10-20 (desk mockup v2, stage 6b; J7, J23, AC87): the top-level `portfolio`, read only. It is
  // not a connected project: no `model`, no sender, no answer links, not counted toward AC26's five.
  // Absent, it builds (6a's state).
  errors.push(...portfolioProblems(c));
  if (!Array.isArray(c.projects) || c.projects.length === 0) {
    errors.push('projects must be a non-empty list');
    return errors;
  }
  if (c.projects.length > MAX_PROJECTS) {
    errors.push(`projects.json has ${c.projects.length} projects; ${MAX_PROJECTS} is the limit`);
  }
  const names = new Set();
  c.projects.forEach((p, i) => {
    const at = `projects[${i}]`;
    if (!p || typeof p !== 'object') {
      errors.push(`${at} is not an object`);
      return;
    }
    if (typeof p.name !== 'string' || !/^[A-Za-z0-9._-]+$/.test(p.name)) errors.push(`${at}.name must be a plain name`);
    else if (names.has(p.name)) errors.push(`${at}.name ${p.name} is used twice`);
    else names.add(p.name);
    if (typeof p.repo !== 'string' || !/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(p.repo)) errors.push(`${at}.repo must be owner/name`);
    if (typeof p.defaultBranch !== 'string' || p.defaultBranch === '' || /[\s?#&%]|\.\./.test(p.defaultBranch)) {
      errors.push(`${at}.defaultBranch must be a branch name`);
    }
    if (!MODELS.has(p.model)) errors.push(`${at}.model must be "v3" or "v2.5", or "none" for the portfolio, not ${JSON.stringify(p.model)}`);
    for (const k of ['planning', 'webCommitsToDefault', 'contentPrefill']) {
      if (typeof p[k] !== 'boolean') errors.push(`${at}.${k} must be true or false`);
    }
    // From 2026-10-18 (Work ahead, J7; draft 4): `planning: true` only on a v3 entry, since J4's plans,
    // J14's estimates and J15's list live in a v3 project's tree; `planning: false` on a v2.5 entry is fine.
    if (p.planning === true && p.model !== 'v3') errors.push(`${at}.planning is true on a v2.5 project: plans, estimates and the later-work list live in a v3 project`);
    // From 2026-10-18 (Terms, AC52): absent means false; a value that is not true or false fails.
    if (p.deploysNeedOwner !== undefined && typeof p.deploysNeedOwner !== 'boolean') errors.push(`${at}.deploysNeedOwner must be true or false`);
    // From 2026-10-20 (desk mockup v2, stage 3; J7, J23): the project whose root VERSION is the latest model
    // version. Absent means false; a value that is not true or false fails; allowed on a v3 entry too.
    if (p.publishesModel !== undefined && typeof p.publishesModel !== 'boolean') errors.push(`${at}.publishesModel must be true or false`);
    if (p.actionsUsage !== undefined) errors.push(...usageProblems(p.actionsUsage, `${at}.actionsUsage`));
    if (typeof p.contentParam !== 'string' || !/^[A-Za-z0-9_]+$/.test(p.contentParam)) {
      errors.push(`${at}.contentParam must be a parameter name`);
    }
  });
  if (c.projects.filter((p) => p && p.model === 'none').length > (c.portfolio === undefined ? 1 : 0)) errors.push('the portfolio is named once: one entry with "model": "none", and then no `portfolio` beside the projects');
  // J7 (Work ahead, 2026-10-18): plans, estimates and the later-work list have one home.
  if (c.projects.filter((p) => p && p.planning === true).length > 1) errors.push('only one project may hold "planning": true (plans, estimates and the later-work list have one home)');
  // J7 (stage 3, J23): one project publishes the model, as `planning`'s rule.
  if (c.projects.filter((p) => p && p.publishesModel === true).length > 1) errors.push('only one project may hold "publishesModel": true (the model is published from one repository)');
  if (c.projects.filter((p) => p && p.actionsUsage !== undefined).length > 1) errors.push('only one project\'s entry may hold actionsUsage (its sender alone reads the usage)');
  return errors;
}
