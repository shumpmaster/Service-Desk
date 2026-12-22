// The adapter's `action-page` kind (tests/acceptance/S-018/d3-README.md; tests/acceptance/S-020/README.md, S-020's
// additions; J6, AC21): where a button the timeline draws leads. It draws, with the desk's own code, the place that
// holds the button, finds the button by its words, and reports what that drawn button carries: the page it opens
// (`href`), the text it copies (`data-copy`), the words it says, the project it reads again (`data-again`).
//
// A button the drawing does not hold is not answered: the result is `not_built`, so its check stays red. That is so
// today for M8's buttons: Send your words, Merge, Not yet, a deploy's Approve and Hold, and Start the next session.
//
// Most cases name a target and hand no record of it, and the desk draws a choice only where its record offers it. For a
// question and a stop, readiness or failure card this file writes the least record that offers the named choice
// (`standIn`), so the sheet can be drawn; for Ahead's two buttons, the least plan. The address, the file's name, the
// filled-in text and the words are all the desk's. That the live desk offers each of them for a real record is
// tests/desk/s020-actions-live.test.mjs's, through the desk's own reads; a gate's four rulings need no record.

import { readTimeline } from '../../../src/lib/eventreader.js';
import { waitSheet, eventSheet, readerNode, NR } from '../../../src/lib/tl-sheets.js';
import { pageModel, pageNode } from '../../../src/lib/tl-page.js';
import { homeModel, homeNode, HOME_WORDS } from '../../../src/lib/tl-home.js';
import { AHEAD_WORDS } from '../../../src/lib/tl-ahead.js';
import { GATE_NAMES } from '../../../src/lib/tl-waiting.js';
import { addressOf, place, TL_HOME } from '../../../src/lib/tl-address.js';
import { parseCardPath } from '../../../src/lib/records.js';
import { textOf } from '../../../src/lib/tl-shell.js';
import { drawnAt } from './view.mjs';

/** Every drawn node of a tree that passes `ok`, in the order drawn. */
export function nodesOf(tree, ok, out = []) {
  if (Array.isArray(tree)) for (const x of tree) nodesOf(x, ok, out);
  if (!tree || typeof tree === 'string' || Array.isArray(tree)) return out;
  if (ok(tree)) out.push(tree);
  for (const c of tree.children || []) nodesOf(c, ok, out);
  return out;
}
const attr = (x, k) => (x && x.attrs && x.attrs[k] != null ? x.attrs[k] : null);
const labelOf = (x) => textOf(x).replace(/\s*↗\s*$/, '').trim();
const isButton = (x) => x.tag === 'a' || x.tag === 'button';
const named = (tree, words) => nodesOf(tree, (x) => isButton(x) && labelOf(x) === words)[0] || null;

/** The least record that offers `choice`, where the case hands none: a question's file, or a card's. */
function standIn(path, choice) {
  return path.startsWith('questions/') ? `# Ruling needed: a question\n\nOPTIONS:\n  ${choice}. The choice the case names\n`
    : `# Decision card\n\n## 4. Options\n- \`${choice}\` — the choice the case names\n`;
}
/** The least plan that holds milestones still to come: Ahead draws its two buttons only under a plan. */
const planOf = (ids) => ({ 'docs/projects/P-001.md': `# P-001 — A plan\n\n## 3. The 25,000-foot plan\n${ids.map((id) => `- Milestone ${id} (${id}) · done when it is done · phase: Build · why: it is planned`).join('\n')}\n` });

/** The waiting step a target names, as J4 gives it, and the choice it asks for; null for any other target. */
function stepOf(c) {
  const t = c.target || {};
  const e = (o) => ({ entry: { project: c.project, title: 'The step the case names', holds_up: NR, ...o }, choice: typeof t.choice === 'string' ? t.choice : null });
  if (typeof t.question === 'string') return { ...e({ id: `question:${t.question}`, kind: 'question', name: 'Question' }), path: `questions/${t.question}.md` };
  if (typeof t.card === 'string') {
    const path = `queue/${t.card}.md`;
    const gate = (parseCardPath(path) || {}).gate;
    return { ...e({ id: t.card, kind: ['dor', 'criteria', 'launch'].includes(gate) ? 'gate' : 'card', name: GATE_NAMES[gate] }), path };
  }
  if (t.pull != null) return e({ id: `pr:${t.pull}`, kind: 'pull request', name: 'Pull request' });
  if (t.run != null) return e({ id: `deploy:${t.run}/${t.attempt}`, kind: 'deploy', name: 'Deploy' });
  if (typeof t.handover === 'string') return e({ id: `handover:${t.session}`, kind: 'handover', name: 'Start the next session' });
  return null;
}

const page = (href, copy = null, says = null) => ({ opens: href, copy, says });

/** The button's answer from what the timeline draws, or null where it draws no such button. */
export function actionOf(c) {
  const t = c && c.target && typeof c.target === 'object' ? c.target : null;
  if (!t || typeof c.button !== 'string') return null;
  const files = c.files && typeof c.files === 'object' ? c.files : {};
  const ctx = { now: c.now, closeHref: TL_HOME, files };

  // S-020's three kinds, with the case's records: the step's own sheet, on its project's page, as its address opens it
  if (typeof t.kind === 'string' && typeof t.id === 'string') {
    const at = drawnAt(c, addressOf(place('project', { project: c.project, sheet: { kind: t.kind, id: t.id } })));
    const sheet = nodesOf(at.tree, (x) => attr(x, 'data-k') === 'tl-wait-sheet')[0];
    const b = sheet ? named(sheet, c.button) : null;
    return b && attr(b, 'href') ? page(attr(b, 'href')) : null;
  }
  const step = stepOf(c);
  if (step) {
    const own = step.choice && step.path && step.entry.kind !== 'gate' && typeof files[step.path] !== 'string' ? { ...files, [step.path]: standIn(step.path, step.choice) } : files;
    const { node } = waitSheet(step.entry, { ...ctx, files: own });
    const row = step.choice ? nodesOf(node, (x) => attr(x, 'data-choice') === step.choice)[0] : node;
    // a choice's own button: "Answer A", "Answer: re-specify", or a gate's ruling by its name
    const b = row ? nodesOf(row, (x) => isButton(x) && attr(x, 'href') && (labelOf(x) === c.button || (step.choice && attr(x, 'data-k') === 'tl-answer' && /^Answer\b/.test(c.button) && /^Answer\b/.test(labelOf(x)))))[0] : null;
    return b ? page(attr(b, 'href'), attr(b, 'data-copy')) : null;
  }
  // a record, at the version read: the reader's foot
  if (typeof t.record === 'string') {
    const b = named(readerNode({ project: c.project, path: t.record, text: typeof files[t.record] === 'string' ? files[t.record] : null, version: t.commit || null, back: { href: TL_HOME, label: 'Back' }, now: c.now }), c.button);
    return b ? page(attr(b, 'href')) : null;
  }
  // a session, or a commit's event: the event's sheet (SessionLink)
  if (typeof t.session === 'string' || t.commit) {
    const e = t.commit ? readTimeline({ kind: 'read', now: c.now, projects: [{ project: c.project, main: t.commit.sha, files: {}, commits: [t.commit] }] }).events.find((x) => String(x.source).includes(t.commit.sha))
      : { id: 'e', project: c.project, kind: 'commit', title: 'A commit of the session', plain_title: NR, outcome: NR, state: 'done', state_word: 'Done', occurred_at: c.now, recorded_at: c.now, session: { id: t.session, from: 'trailer' }, source: null, links: [], supported_by: [] };
    if (!e) return null;
    const { node, tag } = eventSheet(e, ctx);
    const b = named(node, c.button);
    if (b) return { ...page(attr(b, 'href')), offered: c.button };
    // no such button on this sheet: what its session tag offers in its place (J6: Run), or nothing
    const other = tag && tag !== 'Claude' ? nodesOf(node, (x) => attr(x, 'class') === 'tl-textbtn')[0] : null;
    return { ...page(attr(other, 'href')), offered: tag && tag !== 'Claude' ? tag : null };
  }
  // a project whose reads fail: the can't-read block's Try again, which names the project it reads
  if (typeof t.project === 'string') {
    const b = named(homeNode(homeModel({ now: c.now, projects: [{ project: t.project, read: { ok: null, failed: c.now, failing: true }, events: [] }], waiting: [] })), c.button);
    return b && c.button === HOME_WORDS.tryAgain && attr(b, 'data-again') ? { ...page(null), reads: [attr(b, 'data-again')] } : null;
  }
  // Ahead's two (AheadSheets): the words the button's sheet says once it is pressed (src/public/timeline.js ahSaid)
  if (Array.isArray(t.order) || typeof t.words === 'string') {
    const m = pageModel({ now: c.now, project: c.project, events: [], levels: [], files: { ...planOf(Array.isArray(t.order) ? t.order : ['M1']), ...files }, sessions: [], runsActive: [], read: { ok: c.now, failed: null }, waiting: [], view: {} });
    const tree = pageNode(m);
    const b = named(tree, c.button);
    if (!b) return null;
    const sheet = nodesOf(tree, (x) => attr(x, 'data-ahsheet') === (c.button === AHEAD_WORDS.recordOrder ? 'order' : attr(b, 'data-ahopen')))[0];
    const said = sheet ? nodesOf(sheet, (x) => attr(x, 'data-ahsaid'))[0] : null;
    return said ? page(null, null, [attr(said, 'data-ahcant'), attr(said, 'data-ahkept')].filter(Boolean).join(' ')) : null;
  }
  return null;
}
