// The S-018 adapter (the locked checks' contract: tests/acceptance/S-018/README.md, "The adapter contract").
//
//   node tests/desk/S-018/adapter.mjs <case file> <output file>        (from the repository root)
//
// Reads the case file (UTF-8 JSON) and nothing else but the desk's own code in src/lib/; no network.
// Writes { "case": <the case's id>, "result": { … } } and exits 0. Each case has a `kind`; the kinds
// not built yet answer { "not_built": true, "kind": …, "reason": … }, so a check that needs them fails
// with a plain message and never with a crash.
//
// Built: `read` (J1 and J16: src/lib/eventreader.js, which reads GitHub's own kinds, each project's own
// record files, the session lines and handovers, and numbers the events, AC47), `colours` (J2:
// src/lib/states.js), and, from S-020's piece C, `view` as far as the addresses, the kept place and the shell go
// (J13, AC48, AC10, AC9's link; S-020's `surface`): see view.mjs beside this file. From piece D, `view` draws home, and
// `waiting-list` answers J4's list as home needs it (src/lib/tl-waiting.js), its `views` read off the places as drawn
// (view.mjs viewsOf), with `views.core.Waiting`, the core Waiting screen's rows read off the drawn page (core.mjs beside
// this file; AC20, AC53); and `action-page` (J6) says where each button the timeline draws leads (action.mjs). From S-023: every
// due time from a record, and the case's `file_history` and `files_at` read (a missing card's status file, AC2). From
// S-025, `reads` (J2): the desk's reads of a project on a fake GitHub, minute by minute (reads.mjs beside this file).

import { readFileSync, writeFileSync } from 'node:fs';
import { readTimeline } from '../../../src/lib/eventreader.js';
import { STATES, stateToken } from '../../../src/lib/states.js';
import { viewOf, viewsOf } from './view.mjs';
import { actionOf } from './action.mjs';
import { waitingRead } from '../../../src/lib/tl-waiting.js';
import { decodedCard, recordPathOf } from '../../../src/lib/tl-sheets.js';
import { readsOf } from './reads.mjs';
import { coreWaiting } from './core.mjs';

/**
 * The J4 entry a `decoded-card` case opens: the list's own where it holds it, else the step its id names (d3-README,
 * brief 3b: "open.id may name a step whether or not the list holds it"), told by J4's id forms.
 */
function entryOf(caseData, id) {
  let listed = [];
  try { listed = waitingRead(caseData).waiting; } catch { listed = []; }
  const e = listed.find((x) => x.id === id);
  if (e) return e;
  const project = ((caseData.projects || [])[0] || {}).project || null;
  const kind = /^question:/.test(id) ? 'question' : /^status:/.test(id) ? 'missing card' : /^pr:/.test(id) ? 'pull request' : /^deploy:/.test(id) ? 'deploy'
    : /^handover:/.test(id) ? 'handover' : /^ci-hold-/.test(id) ? 'hold' : /-merge-(by-hand|conflict)$/.test(id) ? 'merge' : /-(dor|criteria|launch)-\d+$/.test(id) ? 'gate' : 'card';
  return { id, project, kind };
}

// The sixteen kinds of the three parts' contract (part 1: read, colours; part 2: view; part 3: the rest).
export const KINDS = ['read', 'colours', 'view', 'waiting-list', 'widget-list', 'alert-run', 'action-page', 'notice-open',
  'action-lanes', 'decoded-card', 'wait-count', 'unseen-count', 'device-log', 'device-log-link', 'value-targets', 'hand-check'];

export function run(caseData) {
  switch (caseData.kind) {
    case 'read':
      return readTimeline(caseData);
    case 'colours': {
      const states = Array.isArray(caseData.states) ? caseData.states : STATES;
      const colours = {};
      for (const s of states) colours[s] = stateToken(s);
      return { colours };
    }
    case 'view':
      return viewOf(caseData);
    case 'decoded-card': {
      // AC57: the card of one waiting step, each part from its record (src/lib/tl-sheets.js decodedCard)
      const id = caseData.open && caseData.open.id;
      const e = entryOf(caseData, id);
      // the files read hand it its record, a gate's case and a handover's session lines (recordPathOf, gateCaseOf)
      const files = Object.assign({}, ...(caseData.projects || []).map((p) => (p && p.files) || {}));
      const path = recordPathOf(e, files);
      return { card: decodedCard(e, path ? files[path] : null, files) };
    }
    case 'reads':
      // S-025 J2: the desk's reads on the case's fake GitHub and clock, minute by minute (reads.mjs); a promise
      return readsOf(caseData);
    case 'waiting-list':
    {
      // J4's list as S-020's piece D builds it for home (src/lib/tl-waiting.js), each entry dated from a record (S-023
      // AC1, AC2); an entry the read cannot date yet is not on it, and its project is named under `checking` with the
      // records it still needs (S-023 AC3). `views` is what home, Needs you, the pills, the badge and home's sentence draw
      // of it (viewsOf); `answer` adds its `core` (AC20).
      const r = waitingRead(caseData);
      if (r.cantShow.length) throw new Error(`J4: the list could not be made for ${r.cantShow.map((x) => `${x.project} (${x.error})`).join(', ')}`);
      return { waiting: r.waiting, checking: r.checking, views: viewsOf(caseData),
        not_built: ['the core Waiting screen\'s deploys off main\'s head and handovers (AC20, M8)'] };
    }
    case 'action-page': {
      // J6, AC21: the button as the timeline draws it; one it does not draw (M8's) is answered with nothing
      const r = actionOf(caseData);
      if (r) return r;
      return { not_built: true, kind: 'action-page', reason: `not built: the timeline draws no "${caseData.button}" button for this target yet` };
    }
    default:
      return {
        not_built: true,
        kind: caseData.kind === undefined ? null : caseData.kind,
        reason: KINDS.includes(caseData.kind)
          ? `not built: the S-018 adapter does not answer the kind "${caseData.kind}" yet`
          : `not built: "${caseData.kind}" is none of the sixteen kinds the checks' contract names`,
      };
  }
}

/** The whole answer to a case: `run`'s, and for `waiting-list` its `views.core` (core.mjs), which waits for the page's reads. */
export async function answer(caseData) {
  const result = await run(caseData);
  if (caseData.kind !== 'waiting-list') return result;
  return { ...result, views: { ...result.views, core: { Waiting: await coreWaiting(caseData) } } };
}

const [caseFile, outFile] = process.argv.slice(2);
if (caseFile && outFile) {
  const caseData = JSON.parse(readFileSync(caseFile, 'utf8'));
  const result = await answer(caseData);
  writeFileSync(outFile, JSON.stringify({ case: caseData.case, result }, null, caseData.kind === 'reads' ? 0 : 2));
}
