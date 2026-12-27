// S-035 AC6: the name of a review whose record holds no title of its own: who gave it, and the pull request or the spec
// its record is filed under. Check author, from specs/S-035.md (frozen 2026-12-26, L-0230). Not a test file.
const NR = 'not recorded'; const said = (x) => typeof x === 'string' && x.trim() !== '' && x !== NR;
const ROLE = { critic: 'the Critic', 'design-reviewer': 'the Design reviewer', 'chief-of-staff': 'the Chief of Staff', orchestrator: 'the scheduler' }; // the desk's own words for them
export const giver = (who) => (said(who) ? ROLE[who] || `the ${String(who).replace(/-/g, ' ')}` : null);
// Where a review's record is filed: [, the pull request's number or the spec's id, the file's name], or null. Its source
// is the file, or, for a round that a file only sums up, GitHub's page of that file.
export const filed = (e) => String(e.source).replace(/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\//, '').replace(/[@#].*$/, '').match(/^reviews\/(\d+|S-\d+)\/(.+)$/);
// -> the name, or null where the rule gives none: another kind, a title of its own, or a record filed under neither.
export function reviewName(e) {
  if (!e || e.kind !== 'review' || said(e.plain_title) || said(e.title)) return null; const m = filed(e); if (!m) return null;
  const of = /^\d/.test(m[1]) ? `#${m[1]}` : m[1]; const round = (m[2].match(/(?:^|[-_ ])(?:round|r)-?(\d+)(?=\.|[-_]|$)/i) || [])[1]; const last = round ? `, round ${Number(round)}` : '';
  return e.who === 'owner' ? `Your verdict on ${of}${last}` : `Review of ${of}${giver(e.who) ? ` by ${giver(e.who)}` : ''}${last}`;
}
// A title as the page must give it. Two names are the same whatever their capitals: the plan fixes "the Critic" and "the
// reviewer", and says nothing of the other roles' letters.
export const titleOf = (e) => (said(e.plain_title) ? e.plain_title : reviewName(e) || e.title);
export const sameTitle = (got, e) => { const want = titleOf(e); const flat = (s) => String(s).replace(/[’]/g, '\'').replace(/\s+/g, ' ').trim(); return reviewName(e) ? flat(got).toLowerCase() === flat(want).toLowerCase() : got === want; };
