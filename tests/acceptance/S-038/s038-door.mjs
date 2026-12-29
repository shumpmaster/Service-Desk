// How S-038's checks judge what src/tools/ready-prove.mjs prints (README.md, "The command that only prints"): the command
// only gives rows, notes and requests; what is right or wrong is said here. Check author, from specs/S-038.md (frozen
// 2026-12-27), before any work exists. Not a test file.
import fs from 'node:fs';
import path from 'node:path';
import { scratch } from '../S-027/s027-projects.mjs';
// A set's files in a folder, by the names the job gave them.
export function filesOf(set) { const d = fs.mkdtempSync(path.join(scratch(), 'set-')); for (const [k, b] of Object.entries(set.files)) { const [part, form] = k.split('.'); fs.writeFileSync(path.join(d, `${set.version}-${set.commit}-${part}.json.${form}`), b); } return d; }
const short = (id) => String(id).split('/').slice(2).join('/').slice(-60); const show = (r) => JSON.stringify(r).slice(0, 160);
// What a step's row must hold for the comparing of AC3 1 to mean anything.
export const ROW = ['words', 'phase', 'milestone', 'sprint', 'listed', 'session', 'into_main', 'folded_into', 'times', 'state'];
const same = (a, b) => JSON.stringify(ROW.map((k) => a[k])) === JSON.stringify(ROW.map((k) => b[k]));
const lacks = (r) => ROW.filter((k) => !(r && k in r));
// The steps of the newest two weeks that don't come out of their notes as the full reading has them.
// A step the job can't name gets no notes and stays grey till the full check (docs/LEDGER.md, L-0284): `named: false`.
export function rebuilt(whole, re, from) {
  const out = []; const by = new Map(re.steps.map((x) => [x.id, x])); const near = whole.steps.filter((x) => Date.parse(x.recorded_at) >= from); if (!near.length) out.push('the full reading has no step of the newest two weeks');
  for (const x of near) { const y = by.get(x.id); const no = lacks(x.row); if (no.length) { out.push(`${short(x.id)}: its row lacks ${no.join(', ')}`); continue; } if (!y) out.push(`${short(x.id)}: not built again`); else if (y.named === false) continue; else if (y.failed) out.push(`${short(x.id)}: asked "${y.failed}", which isn't in its notes`); else if (!y.row || !same(x.row, y.row)) out.push(`${short(x.id)}: ${show(y.row)}, and in full ${show(x.row)}`); }
  return out.slice(0, 40);
}
const ANSWERS = ['records', 'none', 'known, not held'];
export function sayNotes(re, kinds) { const out = []; for (const x of re.steps) { if (x.named === false) continue; if (!Array.isArray(x.notes) || !x.notes.length) { out.push(`${short(x.id)}: no notes`); continue; } if (!!x.everything !== x.notes.some((n) => n.kind === '*')) out.push(`${short(x.id)}: "everything" said and not noted, or the other way round`); for (const n of x.notes) if (!kinds.has(n.kind) || typeof n.key !== 'string' || !ANSWERS.includes(n.answer) || !Array.isArray(n.records) || (n.answer === 'records' && !n.records.length) || (n.answer === 'none' && n.records.length)) out.push(`${short(x.id)}: ${show(n)}`); } return out.slice(0, 20); }
// The confirmed steps that the full reading lacks or has otherwise, and those folded into a step that isn't confirmed.
export function wrongOf(whole, phone) {
  const by = new Map(whole.steps.map((x) => [x.id, x])); const ok = new Set(phone.steps.filter((x) => x.confirmed).map((x) => x.id)); const out = [];
  for (const x of phone.steps) { if (!x.confirmed) continue; const y = by.get(x.id); if (lacks(x.row).length) out.push(`${short(x.id)}: its row lacks ${lacks(x.row).join(', ')}`); else if (!y) out.push(`${short(x.id)}: not in the full reading`); else if (!same(x.row, y.row)) out.push(`${short(x.id)}: ${show(x.row)}, and in full ${show(y.row)}`); else if (x.row.folded_into && !ok.has(x.row.folded_into)) out.push(`${short(x.id)}: folded into a step that isn't confirmed`); }
  return out.slice(0, 40);
}
// The list's steps that nothing newer touches by their notes, and that the full reading has otherwise all the same, confirmed or not.
export function otherwise(whole, phone) { const by = new Map(whole.steps.map((x) => [x.id, x])); return phone.untouched.filter((x) => lacks(x.row).length || !by.has(x.id) || !same(x.row, by.get(x.id).row)).map((x) => `${short(x.id)}: ${show(x.row)}, and in full ${show(by.get(x.id)?.row)}`).slice(0, 20); }
export const namedOf = (re) => re.steps.filter((x) => x.named !== false);
export const shareOf = (phone, whole, from) => { const near = whole.steps.filter((x) => Date.parse(x.recorded_at) >= from).map((x) => x.id); const ok = new Set(phone.steps.filter((x) => x.confirmed).map((x) => x.id)); return near.length ? near.filter((x) => ok.has(x)).length / near.length : 0; };
// What a phone may ask GitHub for: reviews/S-038/second-trial/TABLE-40.md, part 2, and what S-036 adds (checks and deploys
// come with its small file and the pull requests, from the desk's own server and these same requests).
export const GITHUB = ['main', 'tree', 'compare', 'text', 'commits of a path', 'branches', 'commit', 'pulls changed', 'pulls open'];
