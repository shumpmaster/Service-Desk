// The checks and deploys of a project's small file on its page (S-036 AC5): which row each is folded into, what the closed
// fold says of them, their lines once it is open, their sheet and the key's line. Pure: smallfile.js holds the file's form
// and words, smallask.js asks for it. They are never events: they have no number and no count holds them.

import { CHECK_WORDS, DEPLOY_WORDS, SHA_KEPT } from './smallfile.js';
import { clockWords } from './tl-home.js';
import { addressOf, place } from './tl-address.js';
import { STATE_CLASS, kindIcon, kindWhat, sheetFrame, whoWords, SHEET_WORDS } from './tl-sheets.js';

const n = (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children: children.flat(Infinity).filter((c) => c != null && c !== false && c !== '') });
const plural = (k, one, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
const list = (v) => (Array.isArray(v) ? v : []);
const COMMIT_ID = /\/(?:merge|commit)\/([0-9a-f]{40})$/;
const PULL_ID = /\/pull request\/(\d+)$/;
/** An address's id for a check of main or a deploy: its run's own number on GitHub, so that it outlives the file. */
const RUN_ID = /\/(check|deploy)\/([1-9]\d{0,19})$/;
export const isRunId = (id) => RUN_ID.test(String(id));

export const CHECKS_WORDS = {
  shown: 'Shown: the last checks of each pull request, failed checks of main, and deploys. Not shown: earlier runs, and checks of main that passed.',
  plain: 'They have no number and aren’t counted as events.',
  // each of these is the owner's to change, here and nowhere else
  waiting: 'Checks and deploys aren’t read yet.',
  none: 'Checks and deploys couldn’t be read.',
  unread: (k) => (k === 1 ? 'The checks of 1 pull request aren’t read yet. Its row doesn’t say so.' : `The checks of ${k} pull requests aren’t read yet. Their rows don’t say so.`),
  sheetNoChecks: (at) => `No checks are recorded for it, as read at ${at}.`,
  sheetNone: 'The desk hasn’t read this check or deploy.',
};

/** The commit a pull request's newest one is, by the first characters of its name, and when it was recorded (a rebase keeps the time it was first written), as the list has it: { sha, at } or null. */
function tipIn(e, commits) {
  const m = /\/commit\/([0-9a-f]{40})$/.exec(list(e.links)[0] || '');
  const c = m && commits.get(m[1].slice(0, SHA_KEPT));
  return m ? { sha: m[1].slice(0, SHA_KEPT), at: c ? Date.parse(Number.isFinite(Date.parse(c.recorded_at)) ? c.recorded_at : c.occurred_at) : NaN } : null;
}

/**
 * The file's lines by the row each is folded into: { value, by: Map(event id -> [line]), left (how many checks of main and deploys
 * have no such row), bare: Map(the number of a pull request whose checks were read, with none to count -> when) }. `rows` are the list's own ({ event, rolled }), `tipOf(n)` the newest commit of an open pull request
 * as just read, or null. A line is { kind, id, state, word, name, at, main, x }: `main` for a check of main.
 */
export function placeChecks(value, { project, rows, tipOf = () => null }) {
  const host = new Map(); // a commit of main -> the row it stands in
  const pulls = new Map();
  const commits = new Map();
  for (const r of rows) {
    for (const e of [r.event, ...r.rolled]) {
      const c = COMMIT_ID.exec(e.id);
      if (c) { host.set(c[1].slice(0, SHA_KEPT), r.event.id); commits.set(c[1].slice(0, SHA_KEPT), e); }
      const p = PULL_ID.exec(e.id);
      if (p) pulls.set(Number(p[1]), e);
    }
  }
  const by = new Map();
  const bare = new Map();
  let left = 0;
  const put = (id, line) => { if (!by.has(id)) by.set(id, []); by.get(id).push(line); };
  const made = Date.parse(value.made_at);
  for (const [number, sha, word, read, , open] of value.pulls) {
    const e = pulls.get(number);
    if (!e) continue;
    // a newer commit than the one the line is about: its line goes. One that was open when the file was made and has left the
    // open list since may have had one: only a merge says which was its newest. One closed by then can't have (but opened again)
    const now = tipOf(number);
    const own = now ? null : tipIn(e, commits);
    if (now ? now.slice(0, SHA_KEPT) !== sha : open ? !(e.state_word === 'Merged' && own && own.sha === sha) : own && own.sha !== sha && own.at > made) continue;
    const at = read ? read * 1000 : made;
    if (!CHECK_WORDS[word]) { bare.set(number, at); continue; }
    const [state, words] = CHECK_WORDS[word];
    put(e.id, { kind: 'check', id: `${project}/pull request/${number}`, number, state, word: words, at });
  }
  for (const x of value.main) {
    const id = host.get(x.commit);
    if (!id) { left += 1; continue; }
    const [state, words] = CHECK_WORDS[x.word] || CHECK_WORDS.unsaid;
    put(id, { kind: 'check', main: true, id: `${project}/check/${x.run}`, state, word: words, name: x.flow, at: x.ended * 1000, x });
  }
  for (const x of value.deploys) {
    const id = host.get(x.commit);
    if (!id) { left += 1; continue; }
    const [state, words] = DEPLOY_WORDS[x.word];
    put(id, { kind: 'deploy', id: `${project}/deploy/${x.run}`, state, word: words, name: x.env, at: (x.ended ?? x.at) * 1000, x });
  }
  for (const l of by.values()) l.sort((a, b) => a.at - b.at);
  return { value, by, left, bare };
}

const tag = (state, words) => n('span', { class: `tl-state ${STATE_CLASS[state] || 'q'}` }, words);
/** What a row's closed fold says of them, what failed first: [{ words, state (a tag) or null }]. */
export function foldWords(lines) {
  const of = (f) => lines.filter(f).length;
  const main = (failed) => of((l) => l.main && (l.state === 'failed') === failed);
  const [bad, grey] = [main(true), main(false)];
  const broke = of((l) => l.kind === 'deploy' && l.state === 'failed');
  const rest = of((l) => l.kind === 'deploy' && l.state !== 'failed');
  return [bad ? { words: `${plural(bad, 'check')} of main failed`, state: 'failed' } : null,
    broke ? { words: `${plural(broke, 'deploy')} failed`, state: 'failed' } : null,
    ...lines.filter((l) => l.number !== undefined).map((l) => ({ words: l.word, state: l.state })),
    grey ? { words: `${plural(grey, 'check')} of main not passed`, state: 'other' } : null,
    rest ? { words: plural(rest, 'deploy'), state: null } : null].filter(Boolean);
}
/** The closed fold's line: theirs, then `rest`, what the steps rolled into the row say. */
export const foldLine = (lines, rest) => [...foldWords(lines).map((w) => (w.state ? tag(w.state, w.words) : w.words)), rest || null].filter(Boolean).flatMap((x, i) => (i ? [' · ', x] : [x]));

const kindName = (l) => (l.kind === 'deploy' ? 'Deploy' : l.main ? 'Check of main' : 'Checks');
/** One line in the open fold; a failed one is red from edge to edge (S-028 AC7). Its title opens its sheet; a pull request's, the pull request's own. */
export function checkLine(l, { project, now, tz }) {
  return n('div', { class: `tl-ev rolled${l.state === 'failed' ? ' c-bad' : ''}`, 'data-check': l.id, 'data-k': `tl-check ${l.kind} ${l.id}` },
    n('i', { class: 'tl-ki', 'aria-hidden': 'true' }, kindIcon(l.kind)),
    n('div', { class: 'tx' }, n('span', { class: 'num ln1' }, n('span', {}, kindName(l)), tag(l.state, l.word), n('span', { class: 'tm' }, clockWords(l.at, now, tz))),
      n('a', { class: 't', href: addressOf(place('project', { project, sheet: { kind: 'event', id: l.id } })) }, l.name || SHEET_WORDS.checks)));
}

const onGitHub = (project, run) => `https://github.com/${project}/actions/runs/${run}`;
/** The sheet of a check of main or a deploy, by its address's id: `checks` is placeChecks's, or null with no file held. */
export function runSheet(id, { checks, project, now, tz, closeHref }) {
  const [, kind, run] = RUN_ID.exec(String(id));
  const l = checks ? [...checks.value.main.map((x) => ['check', x]), ...checks.value.deploys.map((x) => ['deploy', x])].find(([k, x]) => k === kind && x.run === run) : null;
  const name = kind === 'deploy' ? 'Deploy' : 'Check';
  const link = n('p', { class: 'ft' }, n('a', { class: 'tl-ink', href: onGitHub(project, run), target: '_blank', rel: 'noopener', 'data-k': 'tl-run-github' }, SHEET_WORDS.openGitHub));
  const head = [n('p', { class: 'kd' }, kindIcon(kind), name), n('p', { class: 'kl' }, kindWhat(kind))];
  if (!l) return { node: sheetFrame(name, closeHref, [head, n('p', { class: 'by' }, CHECKS_WORDS.sheetNone), link], 'tl-run-sheet'), places: { title: name } };
  const x = l[1];
  const [state, words] = (kind === 'deploy' ? DEPLOY_WORDS : CHECK_WORDS)[x.word];
  const title = kind === 'deploy' ? `Deploy to ${x.env}` : `${x.flow}, on main`;
  const at = (s) => clockWords(s * 1000, now, tz);
  const facts = [kind === 'deploy' && x.by ? `${x.word === 'refused' ? 'Refused' : 'Approved'} by ${whoWords(x.by)}${x.approved === null ? '' : `, ${at(x.approved)}`}` : null,
    x.ended === null ? null : `Ended ${at(x.ended)}`, `As read at ${clockWords(checks.value.made_at, now, tz)}`];
  return { node: sheetFrame(title, closeHref, [head, n('h2', {}, title), n('p', { class: 'by' }, tag(state, words)), facts.filter(Boolean).map((f) => n('p', { class: 'by' }, f)), link], 'tl-run-sheet'),
    places: { title, state: words } };
}

/** The key's line: whose checks aren't read yet, what is shown and when it was read, how many have no row; with none held, why. Null for a project that has none. */
export function keyWords(checks, state, { now, tz }) {
  if (!checks) return state === 'cant' ? CHECKS_WORDS.none : state === 'waiting' ? CHECKS_WORDS.waiting : null;
  const { value: v, left } = checks;
  return [v.left ? CHECKS_WORDS.unread(v.left) : null, CHECKS_WORDS.shown, `Checks and deploys as read at ${clockWords(v.made_at, now, tz)}.`, CHECKS_WORDS.plain, left ? `${left} more can’t be placed on this list.` : null].filter(Boolean).join(' ');
}
