// The sessions of J1's join sheet, in one sample project: each silent, handed over, ended or opened again as its name says.
// Hours are before NOW. Not a test file.
import { repo, start, lines, sessionFile, handover, HOUR, NOW, SD } from './s036-repo.mjs';

export const T = (h) => NOW - h * HOUR + 7 * 60000; // seven minutes past, so a time is known by its minutes
const sid = (n) => `session_01${n}${'x'.repeat(22 - n.length)}`;
export const S = { silent: sid('SILENT'), handed: sid('HANDED'), almost: sid('ALMOST'), branch: sid('BRANCH'), twice: sid('TWICEa'), reopen: sid('REOPEN'), named: sid('NAMEDa'), back: sid('BACKaa'), ended: sid('ENDEDa') };
const own = (name) => ({ name, project: ['P-001'] });
const file = (id, at, files, message = `P-001: file ${id.slice(10, 16)}'s records`) => ({ at, who: 'chief-of-staff', message: `${message}\n\nOutcome: they are filed\nMilestone: M1\nAgent-Session: ${id}`, files });
// `named: false` leaves the newer keys out, as 82 of Service-Desk's 92 starts do.
export function people() {
  const f = (id, ...l) => ({ [sessionFile(id)]: lines(id, ...l) }); const filer = 'session_00Filer';
  return repo(SD, [start(T(400)),
    // silent for 25 hours, never handed over: its last work is a helper's end
    file(filer, T(24.5), f(S.silent, ['start', T(27), own('Went silent')], ['helper', T(25)])),
    // its handover is its last work, 26 hours ago
    file(S.handed, T(26), { ...f(S.handed, ['start', T(33), own('Handed over')]), ...handover(S.handed, T(26)) }),
    // silent for 23 hours
    file(filer, T(22.5), f(S.almost, ['start', T(40), own('Almost a day')], ['helper', T(23)])),
    // handed over 30 hours ago, and at work since: its only new commit is on a branch
    file(S.branch, T(30), { ...f(S.branch, ['start', T(50), own('Works on')]), ...handover(S.branch, T(30)) }),
    // two sittings, 2 hours and 1 hour long, both ended
    file(filer, T(28), f(S.twice, ['start', T(60), own('Sat down again')], ['end', T(58)], ['start', T(29)], ['end', T(28)])),
    // ended, opened again 29 hours ago, and silent since
    file(filer, T(28.5), f(S.reopen, ['start', T(80), own('Opened again')], ['end', T(78)], ['start', T(29)])),
    // ended, opened again 3 hours ago
    file(filer, T(2.9), f(S.back, ['start', T(81), own('Back at work')], ['end', T(79)], ['start', T(3)])),
    // open, its lines with the newer keys
    file(filer, T(2.5), f(S.named, ['start', T(5), own('Named and open')])),
    file(filer, T(9), f(S.ended, ['start', T(12), own('Over and done')], ['end', T(10)])),
    { at: T(1), who: 'chief-of-staff', branch: 'build/chief-of-staff/on', message: `P-001: work on, on a branch\n\nOutcome: more of it\nMilestone: M1\nAgent-Session: ${S.branch}`, files: { 'docs/on.md': 'more\n' } },
  ]);
}
