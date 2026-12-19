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
// `waiting-list` answers J4's list as home needs it (src/lib/tl-waiting.js; AC20's `views` not yet). From S-023: every
// due time from a record, and the case's `file_history` and `files_at` read (a missing card's status file, AC2). From
// S-025, `reads` (J2): the desk's reads of a project on a fake GitHub, minute by minute (reads.mjs beside this file).

import { readFileSync, writeFileSync } from 'node:fs';
import { readTimeline } from '../../../src/lib/eventreader.js';
import { STATES, stateToken } from '../../../src/lib/states.js';
import { viewOf } from './view.mjs';
import { waitingRead } from '../../../src/lib/tl-waiting.js';
import { readsOf } from './reads.mjs';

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
    case 'reads':
      // S-025 J2: the desk's reads on the case's fake GitHub and clock, minute by minute (reads.mjs); a promise
      return readsOf(caseData);
    case 'waiting-list':
    {
      // J4's list as S-020's piece D builds it for home (src/lib/tl-waiting.js), each entry dated from a record (S-023
      // AC1, AC2); an entry the read cannot date yet is not on it, and its project is named under `checking` with the
      // records it still needs (S-023 AC3). AC20's `views` are not built yet.
      const r = waitingRead(caseData);
      if (r.cantShow.length) throw new Error(`J4: the list could not be made for ${r.cantShow.map((x) => `${x.project} (${x.error})`).join(', ')}`);
      return { waiting: r.waiting, checking: r.checking, not_built: ['views (AC20: the core screens\' and home\'s rows, J2 states)'] };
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

const [caseFile, outFile] = process.argv.slice(2);
if (caseFile && outFile) {
  const caseData = JSON.parse(readFileSync(caseFile, 'utf8'));
  const result = await run(caseData);
  writeFileSync(outFile, JSON.stringify({ case: caseData.case, result }, null, caseData.kind === 'reads' ? 0 : 2));
}
