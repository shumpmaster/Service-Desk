// The timeline's states and their colours (spec S-018, J2; AC5). Pure: it reads nothing.
//
// J2's closed set, each state with one word and one colour from the library's status tokens
// (docs/design/library/tokens.json, library 71). A colour is held here by its token's name, never
// as a value: the page draws the token, so there is no colour in this file that the library does not
// have. `waiting on you` shares a colour with neither `failed` nor `stalled` (AC5, AC8).

export const STATES = ['queued', 'running', 'waiting on you', 'passed', 'failed', 'stalled', 'cancelled', 'done', 'unknown', 'other'];

// Each state's token (J2; AC5): green on track, passed or done; amber waiting on you; soft red a problem;
// grey (text-2) for what is under way, queued, cancelled, stalled, unknown or other. The blue (`accent`)
// marks now, the selection, the next gate and the recommended choice, never a state.
export const STATE_TOKEN = Object.freeze({
  queued: 'text-2',
  running: 'text-2',
  'waiting on you': 'status-wait',
  passed: 'status-ok',
  failed: 'status-bad',
  stalled: 'text-2',
  cancelled: 'text-2',
  done: 'status-ok',
  unknown: 'text-2',
  other: 'text-2',
});

// The tokens of a state's other parts, where the library has them (StatusMark's disc and text tag).
// Only the waiting and failed tags are tinted; done and passed keep the green disc and take their word
// in `text-2` with no tag background, as StatusMark draws them. Work under way that waits on no one
// (running, queued) takes StatusMark's grey hourglass, `text-2` on `surface`. Other grey states have only
// the text token.
export const STATE_PARTS = Object.freeze({
  queued: { mark: 'surface', markGlyph: 'text-2', tag: 'text-2' },
  running: { mark: 'surface', markGlyph: 'text-2', tag: 'text-2' },
  'waiting on you': { mark: 'status-wait-mark', tag: 'status-wait-tag', tagBg: 'status-wait-tag-bg' },
  passed: { mark: 'status-ok-mark', tag: 'text-2' },
  done: { mark: 'status-ok-mark', tag: 'text-2' },
  failed: { mark: 'status-bad-mark', tag: 'status-bad-tag', tagBg: 'status-bad-tag-bg' },
});

/** The library token a state is drawn in; a name outside J2's set is drawn as `other`. */
export function stateToken(state) {
  return STATE_TOKEN[state] || STATE_TOKEN.other;
}

// The desk's words (StatusMark's tags). A record's own word is kept for `other`.
const WORDS = {
  queued: 'Queued',
  running: 'Running',
  'waiting on you': 'Yours · waiting',
  passed: 'Passed',
  failed: 'Failed',
  stalled: 'Stalled',
  cancelled: 'Cancelled',
  done: 'Done',
  unknown: 'Unknown',
};

/** The word shown for a state; for `other`, the record's own word. */
export function stateWord(state, own) {
  if (state === 'other') return own === undefined || own === null || own === '' ? 'Other' : String(own);
  return WORDS[state] || 'Other';
}

const word = (v) => (typeof v === 'string' && v !== '' ? v : null);

/**
 * A workflow run's state (J2): queued, requested, pending -> queued; in_progress -> running; waiting
 * -> waiting on you only when the owner is a required reviewer, else queued; success -> passed;
 * failure, timed_out, startup_failure -> failed; cancelled -> cancelled; neutral, skipped, stale,
 * action_required, and a value J2 does not list -> other with GitHub's word; no value -> unknown.
 * `{ status, conclusion }` are the run's own fields; `ownerRequired` says the owner is a required reviewer.
 */
export function runState(run, { ownerRequired = false } = {}) {
  const status = word(run && run.status);
  const conclusion = word(run && run.conclusion);
  if (status === 'completed' || (status === null && conclusion !== null)) return byConclusion(conclusion);
  if (status === null) return pack('unknown');
  switch (status) {
    case 'queued': case 'requested': case 'pending': return pack('queued');
    case 'in_progress': return pack('running');
    case 'waiting': return pack(ownerRequired ? 'waiting on you' : 'queued');
    default: return pack('other', status);
  }
}

function byConclusion(c) {
  switch (c) {
    case null: return pack('unknown');
    case 'success': return pack('passed');
    case 'failure': case 'timed_out': case 'startup_failure': return pack('failed');
    case 'cancelled': return pack('cancelled');
    default: return pack('other', c);
  }
}

/** A commit status's state (J2): pending -> running, success -> passed, failure and error -> failed. */
export function commitStatusState(value) {
  switch (word(value)) {
    case null: return pack('unknown');
    case 'pending': return pack('running');
    case 'success': return pack('passed');
    case 'failure': case 'error': return pack('failed');
    default: return pack('other', value);
  }
}

/**
 * A deployment status's state, by the same values (GitHub's `state`): queued, pending -> queued;
 * in_progress -> running; waiting -> as a run's; success -> passed; failure, error -> failed;
 * inactive -> other with its word inactive (a superseded deployment, not a failure).
 */
export function deploymentState(value, { ownerRequired = false } = {}) {
  switch (word(value)) {
    case null: return pack('unknown');
    case 'queued': case 'pending': case 'requested': return pack('queued');
    case 'in_progress': return pack('running');
    case 'waiting': return pack(ownerRequired ? 'waiting on you' : 'queued');
    case 'success': return pack('passed');
    case 'failure': case 'error': return pack('failed');
    case 'cancelled': return pack('cancelled');
    default: return pack('other', value);
  }
}

function pack(state, own) {
  return { state, word: stateWord(state, own) };
}
