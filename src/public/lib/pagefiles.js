// Which of a project's files the page reads as records, and in what order (S-020 round 3): apart from scheduler.js, so that what
// needs these alone (tl-build.js, the job's checks) doesn't take the desk's whole reader with it.
import { GATE_CASE_RE } from './j11.js';

export const LATER_WORK_PATH = 'intake/later-work.md';
/** A session's lines (J13, v3_checks SESSION_FILE_RE): the one rule for the desk, the job and the newest steps' check. A file with another name is no record. */
export const SESSION_PATH_RE = /^sessions\/chief-of-staff\/([A-Za-z0-9_-]{1,100})\.jsonl$/;

/**
 * Round 3 (Reviewer B3, Design B1): whether a path is a record file the event reader needs for a project's page, and in
 * which order it is read: 0 the plans, 1 the specs (their headers give the levels), 2 the cards, rulings, the dispatch
 * log and the ledger, 3 the verdict files, research, experiments, triage, the handoffs and the library. null for any
 * other path (the session lines are the desk's own records).
 */
const NO_ROUND = /\.(?:jsonl?|log|py|[cm]?js|ts|css|html?|svg|png|jpe?g|gif|webp|pdf|csv|tsv|toml|ya?ml|zip|gz)$/i;
export function pageFileClass(path) {
  if (/^docs\/projects\/[^/]+\.md$/.test(path)) return /_TEMPLATE/.test(path) ? null : 0;
  if (/^specs\/S-\d+(?:-[^/]*)?\.md$/.test(path)) return 1;
  if (/^queue\/[PQ]-\d{3}-[a-z-]+-\d+\.md$/.test(path) || /^decisions\/.+\.md$/.test(path) || /^dispatch-log\/\d{4}-\d{2}\.jsonl$/.test(path)
    || path === 'docs/LEDGER.md' || path === 'governance/OPERATING_MODEL_VERSION' || undatedPageFile(path)) return 2;
  // S-036 AC4: any file under reviews/ may hold a round, whatever its name; code, data and pictures hold none
  if (/^reviews\/.+\/?[^/]+$/.test(path)) return NO_ROUND.test(path) ? null : 3;
  if (/^library\/(?:.+\/)?(?!README|_)[^/]+\.md$/.test(path)) return 3; // S-036 AC5: the facts and patterns
  if (/^research\/[^/]+\.md$/.test(path) || /^experiments\/[^/_][^/]*\.md$/.test(path)
    || /^triage\/[^/]+\.md$/.test(path) || path === 'docs/PROJECT.md' || /^docs\/handoff\/[^/]+\.md$/.test(path)) return 3;
  return null;
}
/** A file the page reads whose text alone it draws (Ahead's "Not milestones yet", S-020 AC52, AC55): it makes no event, so the commit that added it is never asked for. */
export function undatedPageFile(path) {
  return path === LATER_WORK_PATH;
}
/** A record the page's list names but whose text it does not read for the list: a gate's case and a question's file. Read when the owner opens it (S-020 AC13). */
export const openedFile = (path) => GATE_CASE_RE.test(path) || /^questions\/[^/]+\.md$/.test(path);
